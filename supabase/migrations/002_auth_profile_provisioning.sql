-- NET-LAB Phase 3.2: Supabase Auth profile provisioning and role protection.
-- This migration is intentionally committed as source only. It has NOT been applied
-- to any Supabase project or production database.

-- Create a profile automatically for each new email-auth user. Never accept a
-- role from user_metadata: every newly provisioned account starts as student.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  profile_name text;
BEGIN
  profile_name := COALESCE(
    NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'NET-LAB Student'
  );

  IF NEW.email IS NULL OR BTRIM(NEW.email) = '' THEN
    RAISE EXCEPTION 'NET-LAB profile provisioning requires an email address';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, profile_name, 'student')
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(public.profiles.full_name, ''), EXCLUDED.full_name),
        updated_at = pg_catalog.now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_netlab ON auth.users;
CREATE TRIGGER on_auth_user_created_netlab
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_auth_user();

-- Backfill existing email-auth users who do not yet have a profile. Existing
-- profile roles are preserved; missing profiles are always assigned student.
INSERT INTO public.profiles (id, email, full_name, role)
SELECT
  users.id,
  users.email,
  COALESCE(
    NULLIF(BTRIM(users.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(SPLIT_PART(users.email, '@', 1), ''),
    'NET-LAB Student'
  ),
  'student'
FROM auth.users AS users
WHERE users.email IS NOT NULL
  AND BTRIM(users.email) <> ''
ON CONFLICT (id) DO NOTHING;

-- Remove the broad UPDATE grant before granting only the safe profile field.
-- RLS alone is insufficient here: the old policy let users update their own
-- role column, which could allow self-promotion to admin/engineer/educator.
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

REVOKE INSERT, UPDATE, DELETE ON TABLE public.profiles FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.profiles FROM authenticated;
GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name) ON TABLE public.profiles TO authenticated;

-- Trigger functions are not callable as ordinary client RPCs.
REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;

-- Keep non-privileged profile fields aligned when a user changes their email
-- or display name through Supabase Auth. Never copy role from metadata.
CREATE OR REPLACE FUNCTION public.handle_auth_user_profile_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET email = NEW.email,
      full_name = COALESCE(
        NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
        public.profiles.full_name
      ),
      updated_at = pg_catalog.now()
  WHERE id = NEW.id
    AND NEW.email IS NOT NULL
    AND BTRIM(NEW.email) <> '';

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_updated_netlab ON auth.users;
CREATE TRIGGER on_auth_user_updated_netlab
AFTER UPDATE OF email, raw_user_meta_data ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_auth_user_profile_update();

REVOKE ALL ON FUNCTION public.handle_auth_user_profile_update() FROM PUBLIC, anon, authenticated;
