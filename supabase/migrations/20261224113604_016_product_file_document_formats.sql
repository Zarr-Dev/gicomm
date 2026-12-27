BEGIN;

-- Extend the private product-files bucket for Word, office, text, and common media formats.
-- Keep the existing private access model and the existing 500 MiB file-size limit.
UPDATE storage.buckets
SET allowed_mime_types = (
  SELECT array_agg(DISTINCT mime_type ORDER BY mime_type)
  FROM unnest(
    COALESCE(allowed_mime_types, ARRAY[]::text[]) ||
    ARRAY[
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/rtf',
      'text/rtf',
      'application/vnd.oasis.opendocument.text',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.oasis.opendocument.presentation',
      'application/vnd.oasis.opendocument.spreadsheet',
      'text/plain',
      'text/markdown',
      'text/csv',
      'audio/wav',
      'audio/ogg',
      'audio/mp4',
      'audio/aac',
      'video/webm'
    ]::text[]
  ) AS mime_type
)
WHERE id = 'product-files';

COMMIT;