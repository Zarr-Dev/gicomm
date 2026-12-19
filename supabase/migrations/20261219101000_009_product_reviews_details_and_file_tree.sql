BEGIN;

-- Gicomm marketplace experience enhancement (Supabase schema track).
-- This migration is separate from the active same-origin SQLite API and is NOT applied automatically.

ALTER TABLE public.products
  ADD COLUMN details text NOT NULL DEFAULT '',
  ADD CONSTRAINT products_details_length_check CHECK (char_length(details) <= 10000);

ALTER TABLE public.product_revisions
  ADD COLUMN proposed_details text NOT NULL DEFAULT '',
  ADD CONSTRAINT product_revisions_details_length_check CHECK (char_length(proposed_details) <= 10000);

ALTER TABLE public.product_files
  ADD COLUMN relative_path text NOT NULL DEFAULT '',
  ADD CONSTRAINT product_files_relative_path_length_check CHECK (char_length(relative_path) <= 500),
  ADD CONSTRAINT product_files_relative_path_safe_check CHECK (
    relative_path !~ '(^/|(^|/)\.\.?(/|$)|\\)'
  );

CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewer_name text NOT NULL DEFAULT 'Pengguna Gicomm',
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title text NOT NULL DEFAULT '',
  body text NOT NULL,
  status text NOT NULL DEFAULT 'published'
    CHECK (status IN ('published', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_reviews_title_length_check CHECK (char_length(title) <= 100),
  CONSTRAINT product_reviews_body_length_check CHECK (char_length(body) BETWEEN 20 AND 2000),
  CONSTRAINT product_reviews_unique_user_product UNIQUE (product_id, user_id)
);

CREATE INDEX product_reviews_public_listing_idx
  ON public.product_reviews (product_id, status, created_at DESC);
CREATE INDEX product_reviews_user_listing_idx
  ON public.product_reviews (user_id, created_at DESC);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published reviews and own reviews are readable"
ON public.product_reviews
FOR SELECT
TO anon, authenticated
USING (
  status = 'published'
  OR user_id = (SELECT auth.uid())
  OR ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
);

CREATE POLICY "Authenticated buyers and sellers can review other sellers products"
ON public.product_reviews
FOR INSERT
TO authenticated
WITH CHECK (
  ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') IN ('buyer', 'seller')
  AND user_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.products AS p
    WHERE p.id = product_reviews.product_id
      AND p.status = 'published'
      AND p.seller_id <> (SELECT auth.uid())
  )
);

CREATE POLICY "Only admins can moderate product reviews"
ON public.product_reviews
FOR UPDATE
TO authenticated
USING ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin')
WITH CHECK ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin');

-- Snapshot the public display name and enforce reviewer identity server-side.
CREATE OR REPLACE FUNCTION private.set_product_review_identity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.user_id := auth.uid();
  SELECT COALESCE(NULLIF(btrim(p.display_name), ''), 'Pengguna Gicomm')
    INTO NEW.reviewer_name
  FROM public.profiles AS p
  WHERE p.id = auth.uid();

  IF NEW.reviewer_name IS NULL OR NEW.reviewer_name = '' THEN
    NEW.reviewer_name := 'Pengguna Gicomm';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.set_product_review_identity()
FROM PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER product_reviews_set_identity
BEFORE INSERT ON public.product_reviews
FOR EACH ROW
EXECUTE FUNCTION private.set_product_review_identity();

-- Do not expose the internal user_id column through the Data API.
REVOKE ALL PRIVILEGES ON TABLE public.product_reviews
FROM PUBLIC, anon, authenticated;

GRANT SELECT (
  id, product_id, reviewer_name, rating, title, body, status, created_at
) ON public.product_reviews TO anon, authenticated;

GRANT INSERT (product_id, rating, title, body)
ON public.product_reviews TO authenticated;

GRANT UPDATE (status)
ON public.product_reviews TO authenticated;

GRANT ALL PRIVILEGES ON TABLE public.product_reviews TO service_role;

-- Published products can expose safe file metadata only, not Storage object paths.
-- Existing owner/admin policies remain available; these additional SELECT grants/policies
-- permit the public file tree while preserving the private source objects.
CREATE POLICY "Published product file metadata is readable"
ON public.product_files
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.products AS p
    WHERE p.id = product_files.product_id
      AND p.status = 'published'
  )
);

REVOKE SELECT ON public.product_files FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id, product_id, relative_path, file_name, mime_type,
  size_bytes, version, is_primary, created_at
) ON public.product_files TO anon, authenticated;

-- A safe read-only view exposes only directory/file metadata for published products.
-- It deliberately omits object_path and obeys the caller's underlying table RLS.
CREATE VIEW public.product_file_tree
WITH (security_invoker = true, security_barrier = true)
AS
SELECT
  pf.id,
  pf.product_id,
  pf.relative_path,
  pf.file_name,
  pf.mime_type,
  pf.size_bytes,
  pf.version,
  pf.is_primary,
  pf.created_at
FROM public.product_files AS pf
JOIN public.products AS p ON p.id = pf.product_id
WHERE p.status = 'published';

GRANT SELECT ON public.product_file_tree TO anon, authenticated;

COMMIT;
