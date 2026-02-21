
-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create drops table
CREATE TABLE public.drops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('image', 'link', 'text', 'audio', 'file')),
  content TEXT,
  file_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_archived BOOLEAN NOT NULL DEFAULT false
);

ALTER TABLE public.drops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own drops"
  ON public.drops FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own drops"
  ON public.drops FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own drops"
  ON public.drops FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own drops"
  ON public.drops FOR DELETE
  USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_drops_user_id ON public.drops(user_id);
CREATE INDEX idx_drops_created_at ON public.drops(created_at DESC);

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for drops
INSERT INTO storage.buckets (id, name, public) VALUES ('drops', 'drops', false);

CREATE POLICY "Users can upload their own drop files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'drops' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own drop files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'drops' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own drop files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'drops' AND auth.uid()::text = (storage.foldername(name))[1]);
