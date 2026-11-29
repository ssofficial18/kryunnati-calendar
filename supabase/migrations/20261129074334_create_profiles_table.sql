/*
# Create profiles table for user display names

1. Plain-English summary
   KRYUNNATI Calendar now has real user accounts. When someone registers we
   want to store their chosen display name and show it in the app. Supabase
   already keeps the secure account records (email + password) in its own
   `auth.users` system table, which applications must not duplicate. This
   migration adds a small public "profiles" table that is linked 1-to-1 with
   each account and holds the extra, non-sensitive profile information.

2. New Tables
   - `profiles`
     - `id` (uuid, primary key) — same value as the account's id in
       `auth.users`; enforced with a foreign key that deletes the profile if
       the account is deleted.
     - `display_name` (text, not null, default '') — the name the user chose
       at registration; shown in greetings and the sidebar.
     - `created_at` (timestamptz, default now()) — when the profile was made.
     - `updated_at` (timestamptz, default now()) — last profile change.

3. Automation
   - Adds a trigger on `auth.users`: whenever a new account is created, a
     matching profile row is inserted automatically, carrying over the
     `display_name` value that the registration form passes in the signup
     metadata. Safe to run repeatedly (skips if the profile already exists).

4. Security
   - Row Level Security is ENABLED on `profiles`.
   - Only signed-in (`authenticated`) users get access, and each user can
     read or change ONLY their own profile row (`auth.uid() = id`).
     - SELECT policy: "Users can view own profile"
     - UPDATE policy: "Users can update own profile"
   - Grants are column-restricted: users may update only `display_name`,
     never the id or timestamps. No INSERT/DELETE grants: profiles are
     created exclusively by the automatic trigger.
   - The trigger function is SECURITY DEFINER (it must write on behalf of the
     auth system), has a pinned search_path, and EXECUTE is revoked from
     public/anon so it cannot be called directly.

5. Important notes
   - No existing tables are modified; nothing is dropped. Safe on both this
     database and a fresh rebuild.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT (id, display_name, created_at, updated_at) ON public.profiles TO authenticated;
GRANT UPDATE (display_name) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'display_name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
