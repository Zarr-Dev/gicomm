BEGIN;

CREATE TABLE IF NOT EXISTS public.seller_application_details (
  user_id uuid PRIMARY KEY REFERENCES public.seller_profiles(user_id) ON DELETE CASCADE,
  motivation_codes jsonb NOT NULL DEFAULT '[]'::jsonb,
  experience_level text NOT NULL DEFAULT '',
  payout_method text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT seller_application_motivations_array CHECK (
    jsonb_typeof(motivation_codes) = 'array'
    AND jsonb_array_length(motivation_codes) <= 8
  ),
  CONSTRAINT seller_application_experience_length CHECK (char_length(experience_level) <= 80),
  CONSTRAINT seller_application_payout_length CHECK (char_length(payout_method) <= 80)
);

ALTER TABLE public.seller_application_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.seller_application_details FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.seller_application_details TO authenticated;
GRANT ALL PRIVILEGES ON public.seller_application_details TO service_role;

CREATE POLICY "Applicants and admins read own seller application details"
ON public.seller_application_details
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR ((SELECT auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
);

CREATE POLICY "Applicants insert own seller application details"
ON public.seller_application_details
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.seller_profiles AS sp
    WHERE sp.user_id = (SELECT auth.uid())
      AND sp.status = 'pending'
      AND sp.accepted_seller_policy_version <> ''
      AND sp.accepted_seller_policy_text <> ''
  )
);

CREATE POLICY "Applicants update own pending seller application details"
ON public.seller_application_details
FOR UPDATE
TO authenticated
USING (
  user_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.seller_profiles AS sp
    WHERE sp.user_id = (SELECT auth.uid())
      AND sp.status = 'pending'
  )
)
WITH CHECK (
  user_id = (SELECT auth.uid())
);

CREATE TRIGGER seller_application_details_set_updated_at
BEFORE UPDATE ON public.seller_application_details
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMIT;