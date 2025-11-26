-- Fix profiles table SELECT policy to restrict to own profile only
DROP POLICY "Users can view all profiles" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);