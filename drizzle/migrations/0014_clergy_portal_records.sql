CREATE TABLE public.clergy_parish_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 parish_name text NOT NULL CHECK (length(btrim(parish_name)) BETWEEN 1 AND 160),
 city text NOT NULL DEFAULT '' CHECK (length(city) <= 120),
 language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','es','ht')),
 status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','sent','received')),
 received_on date,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((status = 'received' AND received_on IS NOT NULL) OR (status <> 'received' AND received_on IS NULL))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clergy_parish_deliveries TO authenticated;
GRANT ALL ON public.clergy_parish_deliveries TO service_role;
ALTER TABLE public.clergy_parish_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY clergy_delivery_read ON public.clergy_parish_deliveries FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff') OR public.has_role(auth.uid(),'firm'));
CREATE POLICY clergy_delivery_insert ON public.clergy_parish_deliveries FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY clergy_delivery_update ON public.clergy_parish_deliveries FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY clergy_delivery_delete ON public.clergy_parish_deliveries FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE TRIGGER clergy_delivery_updated BEFORE UPDATE ON public.clergy_parish_deliveries FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE INDEX clergy_delivery_owner_idx ON public.clergy_parish_deliveries(user_id,created_at DESC);
CREATE TABLE public.clergy_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','es','ht')),
 question text NOT NULL CHECK (length(btrim(question)) BETWEEN 5 AND 2000),
 reply text NOT NULL DEFAULT '' CHECK (length(reply) <= 4000),
 replied_by uuid,
 replied_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.clergy_questions TO authenticated;
GRANT INSERT (user_id, language, question) ON public.clergy_questions TO authenticated;
GRANT UPDATE (reply, replied_by, replied_at) ON public.clergy_questions TO authenticated;
GRANT ALL ON public.clergy_questions TO service_role;
ALTER TABLE public.clergy_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY clergy_question_read ON public.clergy_questions FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff') OR public.has_role(auth.uid(),'firm'));
CREATE POLICY clergy_question_insert ON public.clergy_questions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND reply = '' AND replied_by IS NULL AND replied_at IS NULL);
CREATE POLICY clergy_question_reply ON public.clergy_questions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff') OR public.has_role(auth.uid(),'firm')) WITH CHECK (replied_by = auth.uid());
CREATE INDEX clergy_question_owner_idx ON public.clergy_questions(user_id,created_at DESC);