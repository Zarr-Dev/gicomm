BEGIN;

-- Every self-service signup receives a trusted application role.
-- Admin/seller roles are preserved only when provisioned by trusted server-side code.
CREATE OR REPLACE FUNCTION private.gicomm_assign_default_buyer_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    existing_role text;
BEGIN
    existing_role := COALESCE(NEW.raw_app_meta_data ->> 'role', '');

    IF existing_role NOT IN ('admin', 'seller') THEN
        NEW.raw_app_meta_data := pg_catalog.jsonb_set(
            COALESCE(NEW.raw_app_meta_data, '{}'::jsonb),
            '{role}',
            '"buyer"'::jsonb,
            true
        );
    END IF;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION private.gicomm_assign_default_buyer_role()
    FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS gicomm_auth_default_buyer_role ON auth.users;
CREATE TRIGGER gicomm_auth_default_buyer_role
BEFORE INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION private.gicomm_assign_default_buyer_role();


-- Complete the Auth -> Gicomm identity bootstrap.
-- The Auth trigger is authoritative for username, onboarding defaults,
-- and the exact policy text/version accepted at signup.
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
    meta jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
    registration_enabled text;
    terms_version text;
    terms_text text;
    privacy_version text;
    privacy_text text;
    username_value text;
    username_base text;
    favorite_values jsonb := COALESCE(meta -> 'favorite_categories', '[]'::jsonb);
    accepted_at_value timestamptz := pg_catalog.now();
BEGIN
    SELECT COALESCE((
        SELECT value FROM public.app_meta
        WHERE key = 'marketplace_buyer_registration_enabled'
    ), '0')
    INTO registration_enabled;

    IF registration_enabled <> '1' THEN
        RAISE EXCEPTION USING
            ERRCODE = 'P0001',
            MESSAGE = 'GICOMM_REGISTRATION_CLOSED';
    END IF;

    SELECT value INTO terms_version
    FROM public.app_meta WHERE key = 'marketplace_terms_version';
    SELECT value INTO terms_text
    FROM public.app_meta WHERE key = 'marketplace_terms_text';
    SELECT value INTO privacy_version
    FROM public.app_meta WHERE key = 'marketplace_privacy_version';
    SELECT value INTO privacy_text
    FROM public.app_meta WHERE key = 'marketplace_privacy_text';

    IF COALESCE(terms_version, '') = ''
       OR COALESCE(privacy_version, '') = ''
       OR COALESCE(terms_text, '') = ''
       OR COALESCE(privacy_text, '') = ''
       OR terms_version ILIKE '%draft%'
       OR privacy_version ILIKE '%draft%'
       OR pg_catalog.upper(pg_catalog.left(pg_catalog.btrim(terms_text), 5)) = 'DRAFT'
       OR pg_catalog.upper(pg_catalog.left(pg_catalog.btrim(privacy_text), 5)) = 'DRAFT' THEN
        RAISE EXCEPTION USING
            ERRCODE = 'P0001',
            MESSAGE = 'GICOMM_POLICIES_REQUIRE_APPROVAL';
    END IF;

    IF COALESCE(meta ->> 'accepted_terms', 'false') <> 'true'
       OR COALESCE(meta ->> 'accepted_privacy', 'false') <> 'true'
       OR COALESCE(meta ->> 'terms_version', '') <> terms_version
       OR COALESCE(meta ->> 'privacy_version', '') <> privacy_version THEN
        RAISE EXCEPTION USING
            ERRCODE = 'P0001',
            MESSAGE = 'GICOMM_POLICY_CONSENT_REQUIRED';
    END IF;

    IF pg_catalog.jsonb_typeof(favorite_values) <> 'array'
       OR pg_catalog.jsonb_array_length(favorite_values) > 3 THEN
        RAISE EXCEPTION USING
            ERRCODE = '22023',
            MESSAGE = 'GICOMM_INVALID_ONBOARDING_PREFERENCES';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM pg_catalog.jsonb_array_elements_text(favorite_values) AS preferred(slug)
        LEFT JOIN public.categories AS c
          ON c.slug = preferred.slug
         AND c.is_active = true
        WHERE c.id IS NULL
    ) THEN
        RAISE EXCEPTION USING
            ERRCODE = '22023',
            MESSAGE = 'GICOMM_INVALID_ONBOARDING_PREFERENCES';
    END IF;

    username_value := pg_catalog.lower(pg_catalog.btrim(COALESCE(meta ->> 'username', '')));

    IF username_value <> '' THEN
        IF username_value !~ '^[a-z0-9_]{3,30}$' THEN
            RAISE EXCEPTION USING
                ERRCODE = '22023',
                MESSAGE = 'GICOMM_INVALID_USERNAME';
        END IF;

        IF EXISTS (
            SELECT 1 FROM public.profiles AS p
            WHERE pg_catalog.lower(p.username) = username_value
        ) THEN
            RAISE EXCEPTION USING
                ERRCODE = '23505',
                MESSAGE = 'GICOMM_USERNAME_ALREADY_EXISTS';
        END IF;
    ELSE
        username_base := pg_catalog.lower(
            pg_catalog.regexp_replace(
                pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1),
                '[^a-z0-9_]+',
                '_',
                'g'
            )
        );
        username_base := pg_catalog.btrim(username_base, '_');
        IF pg_catalog.char_length(username_base) < 3 THEN
            username_base := 'user';
        END IF;
        username_value := pg_catalog.left(username_base, 21)
            || '_'
            || pg_catalog.substr(pg_catalog.replace(NEW.id::text, '-', ''), 1, 8);
    END IF;

    INSERT INTO public.profiles (id, username, display_name)
    VALUES (
        NEW.id,
        username_value,
        COALESCE(
            NULLIF(pg_catalog.btrim(meta ->> 'display_name'), ''),
            NULLIF(pg_catalog.btrim(meta ->> 'name'), ''),
            NULLIF(pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1), ''),
            'New user'
        )
    )
    ON CONFLICT (id) DO UPDATE
        SET username = EXCLUDED.username,
            display_name = EXCLUDED.display_name;

    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_onboarding (
        user_id,
        favorite_categories,
        discovery_source,
        completed_at
    )
    VALUES (
        NEW.id,
        favorite_values,
        COALESCE(meta ->> 'discovery_source', ''),
        accepted_at_value
    )
    ON CONFLICT (user_id) DO UPDATE
        SET favorite_categories = EXCLUDED.favorite_categories,
            discovery_source = EXCLUDED.discovery_source,
            completed_at = EXCLUDED.completed_at,
            updated_at = accepted_at_value;

    INSERT INTO public.policy_acceptances (
        user_id, policy_key, policy_version, accepted_text, accepted_at
    )
    VALUES
        (NEW.id, 'terms', terms_version, terms_text, accepted_at_value),
        (NEW.id, 'privacy', privacy_version, privacy_text, accepted_at_value)
    ON CONFLICT (user_id, policy_key, policy_version) DO NOTHING;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION private.handle_new_user()
    FROM PUBLIC, anon, authenticated, service_role;

COMMIT;
