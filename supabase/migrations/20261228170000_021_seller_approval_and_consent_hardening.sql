BEGIN;

DROP POLICY IF EXISTS "Owners and admins can update seller profile"
ON public.seller_profiles;

CREATE POLICY "Owners and admins can update seller profile"
ON public.seller_profiles
FOR UPDATE
TO authenticated
USING (
  (
    user_id = (SELECT auth.uid())
    AND status <> 'suspended'
  )
  OR (SELECT private.gicomm_app_role()) = 'admin'
)
WITH CHECK (
  (
    user_id = (SELECT auth.uid())
    AND status <> 'suspended'
  )
  OR (SELECT private.gicomm_app_role()) = 'admin'
);

CREATE OR REPLACE FUNCTION private.gicomm_protect_seller_profile_review_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  trusted_actor boolean :=
    COALESCE((SELECT auth.role()), '') = 'service_role'
    OR COALESCE((SELECT private.gicomm_app_role()), '') = 'admin';
  current_policy_version text;
  current_policy_text text;
  applications_enabled text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT trusted_actor AND (
      NEW.status IS DISTINCT FROM 'pending'
      OR NEW.reviewed_at IS NOT NULL
      OR NEW.reviewed_by IS NOT NULL
      OR NEW.review_note IS NOT NULL
    ) THEN
      RAISE EXCEPTION USING
        ERRCODE = '42501',
        MESSAGE = 'Seller review fields are controlled by Gicomm Admin.';
    END IF;

    SELECT value INTO applications_enabled
    FROM public.app_meta
    WHERE key = 'marketplace_seller_applications_enabled';

    SELECT value INTO current_policy_version
    FROM public.app_meta
    WHERE key = 'marketplace_seller_policy_version';

    SELECT value INTO current_policy_text
    FROM public.app_meta
    WHERE key = 'marketplace_seller_policy_text';

    IF applications_enabled IS DISTINCT FROM '1'
      OR current_policy_version IS NULL
      OR current_policy_version = ''
      OR current_policy_version ~* 'draft'
      OR current_policy_text IS NULL
      OR current_policy_text ~* '^[[:space:]]*draft([[:space:]]|$)'
      OR NEW.accepted_seller_policy_version IS DISTINCT FROM current_policy_version
      OR NEW.accepted_seller_policy_text IS DISTINCT FROM current_policy_text
    THEN
      RAISE EXCEPTION USING
        ERRCODE = '23514',
        MESSAGE = 'Seller application must accept the currently published Seller Policy.';
    END IF;

  ELSIF TG_OP = 'UPDATE' THEN
    IF NOT trusted_actor AND (
      NEW.status IS DISTINCT FROM OLD.status
      OR NEW.reviewed_at IS DISTINCT FROM OLD.reviewed_at
      OR NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by
      OR NEW.review_note IS DISTINCT FROM OLD.review_note
      OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at
    ) THEN
      RAISE EXCEPTION USING
        ERRCODE = '42501',
        MESSAGE = 'Seller approval and review metadata can only be changed by Gicomm Admin.';
    END IF;

    IF NEW.accepted_seller_policy_version IS DISTINCT FROM OLD.accepted_seller_policy_version
      OR NEW.accepted_seller_policy_text IS DISTINCT FROM OLD.accepted_seller_policy_text
    THEN
      SELECT value INTO current_policy_version
      FROM public.app_meta
      WHERE key = 'marketplace_seller_policy_version';

      SELECT value INTO current_policy_text
      FROM public.app_meta
      WHERE key = 'marketplace_seller_policy_text';

      IF current_policy_version IS NULL
        OR current_policy_version = ''
        OR current_policy_version ~* 'draft'
        OR current_policy_text IS NULL
        OR current_policy_text ~* '^[[:space:]]*draft([[:space:]]|$)'
        OR NEW.accepted_seller_policy_version IS DISTINCT FROM current_policy_version
        OR NEW.accepted_seller_policy_text IS DISTINCT FROM current_policy_text
      THEN
        RAISE EXCEPTION USING
          ERRCODE = '23514',
          MESSAGE = 'Seller policy acceptance must match the currently published Seller Policy.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.gicomm_protect_seller_profile_review_fields()
FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS seller_profiles_protect_review_fields
ON public.seller_profiles;

CREATE TRIGGER seller_profiles_protect_review_fields
BEFORE INSERT OR UPDATE ON public.seller_profiles
FOR EACH ROW
EXECUTE FUNCTION private.gicomm_protect_seller_profile_review_fields();

-- Keep applicant/admin detail reads owner-scoped and evaluate JWT helpers once per statement.
DROP POLICY IF EXISTS "Applicants and admins read own seller application details"
ON public.seller_application_details;

CREATE POLICY "Applicants and admins read own seller application details"
ON public.seller_application_details
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR (SELECT private.gicomm_app_role()) = 'admin'
);

DROP POLICY IF EXISTS "Applicants update own pending seller application details"
ON public.seller_application_details;

CREATE POLICY "Applicants update own pending seller application details"
ON public.seller_application_details
FOR UPDATE
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.seller_profiles AS sp
    WHERE sp.user_id = (SELECT auth.uid())
      AND sp.status = 'pending'
  )
)
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.seller_profiles AS sp
    WHERE sp.user_id = (SELECT auth.uid())
      AND sp.status = 'pending'
  )
);

CREATE INDEX IF NOT EXISTS message_attachment_controls_conversation_id_idx
  ON public.message_attachment_controls (conversation_id);

CREATE INDEX IF NOT EXISTS message_attachment_controls_sender_id_idx
  ON public.message_attachment_controls (sender_id);

CREATE INDEX IF NOT EXISTS message_attachment_views_viewer_id_idx
  ON public.message_attachment_views (viewer_id);

COMMIT;
