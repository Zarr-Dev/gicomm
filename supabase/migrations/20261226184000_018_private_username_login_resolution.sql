BEGIN;

-- Username login resolution is deliberately server-only.
-- The Edge Function calls this using the Supabase secret key, then exchanges
-- the submitted password through Supabase Auth. No email is returned to browsers.
CREATE OR REPLACE FUNCTION public.gicomm_resolve_login_email(p_username text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
    SELECT u.email
    FROM auth.users AS u
    JOIN public.profiles AS p ON p.id = u.id
    WHERE pg_catalog.lower(p.username) = pg_catalog.lower(pg_catalog.btrim(p_username))
      AND u.email IS NOT NULL
    LIMIT 1;
$function$;

REVOKE ALL ON FUNCTION public.gicomm_resolve_login_email(text)
    FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gicomm_resolve_login_email(text) TO service_role;

COMMIT;
