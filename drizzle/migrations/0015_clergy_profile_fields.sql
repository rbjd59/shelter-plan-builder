ALTER TABLE public.profiles ADD COLUMN clergy_name text NOT NULL DEFAULT '' CHECK (length(clergy_name) <= 120), ADD COLUMN parish_affiliation text NOT NULL DEFAULT '' CHECK (length(parish_affiliation) <= 160);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (clergy_name, parish_affiliation) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
COMMENT ON COLUMN public.profiles.clergy_name IS 'Optional priest or clergy display name for the clergy portal.';
COMMENT ON COLUMN public.profiles.parish_affiliation IS 'Optional clergy parish or congregation affiliation; no member details.';