-- 019: private message attachments and bounded view semantics.
BEGIN;

CREATE TABLE IF NOT EXISTS public.message_attachment_controls (
  id uuid PRIMARY KEY,
  message_id uuid NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 8388608),
  view_mode text NOT NULL CHECK (view_mode IN ('once','twice','spoiler','full')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS message_attachment_controls_message_idx
  ON public.message_attachment_controls(message_id);

CREATE TABLE IF NOT EXISTS public.message_attachment_views (
  attachment_id uuid NOT NULL REFERENCES public.message_attachment_controls(id) ON DELETE CASCADE,
  viewer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  view_count integer NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  last_viewed_at timestamptz,
  PRIMARY KEY (attachment_id, viewer_id)
);

ALTER TABLE public.message_attachment_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachment_views ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.message_attachment_controls, public.message_attachment_views
  FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON public.message_attachment_controls, public.message_attachment_views
  TO service_role;

DROP POLICY IF EXISTS "Conversation participants can read chat attachments" ON storage.objects;

CREATE OR REPLACE FUNCTION public.gicomm_consume_message_attachment_view(
  p_attachment_id uuid,
  p_viewer_id uuid
)
RETURNS TABLE (
  storage_path text,
  mime_type text,
  size_bytes bigint,
  view_mode text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  a public.message_attachment_controls%ROWTYPE;
  next_view_count integer;
BEGIN
  SELECT controls.*
    INTO a
    FROM public.message_attachment_controls AS controls
    JOIN public.conversations AS c ON c.id = controls.conversation_id
   WHERE controls.id = p_attachment_id
     AND (c.participant_a_id = p_viewer_id OR c.participant_b_id = p_viewer_id);

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF a.sender_id <> p_viewer_id AND a.view_mode IN ('once','twice') THEN
    INSERT INTO public.message_attachment_views (
      attachment_id, viewer_id, view_count, last_viewed_at
    )
    VALUES (p_attachment_id, p_viewer_id, 1, now())
    ON CONFLICT (attachment_id, viewer_id)
    DO UPDATE SET
      view_count = public.message_attachment_views.view_count + 1,
      last_viewed_at = now()
    WHERE public.message_attachment_views.view_count <
      CASE WHEN a.view_mode = 'once' THEN 1 ELSE 2 END
    RETURNING view_count INTO next_view_count;

    IF next_view_count IS NULL THEN
      RETURN;
    END IF;
  END IF;

  RETURN QUERY SELECT a.storage_path, a.mime_type, a.size_bytes, a.view_mode;
END;
$function$;

REVOKE ALL ON FUNCTION public.gicomm_consume_message_attachment_view(uuid, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gicomm_consume_message_attachment_view(uuid, uuid)
  TO service_role;

COMMIT;