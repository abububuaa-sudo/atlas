-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  university TEXT NOT NULL,
  program TEXT NOT NULL,
  specialty TEXT NOT NULL,
  gpa NUMERIC(3,2),
  citizenship TEXT NOT NULL,
  update_freq TEXT NOT NULL CHECK (update_freq IN ('daily', 'weekly')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Create internships table
CREATE TABLE public.internships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  role_url TEXT,
  location TEXT NOT NULL,
  target_year INTEGER NOT NULL,
  skills_required TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for internships (public read)
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view internships"
  ON public.internships FOR SELECT
  USING (true);

-- Create applications table
CREATE TABLE public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  internship_id UUID NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'interview', 'offer', 'reject')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, internship_id)
);

-- Enable RLS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Applications policies
CREATE POLICY "Users can view own applications"
  ON public.applications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications"
  ON public.applications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
  ON public.applications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own applications"
  ON public.applications FOR DELETE
  USING (auth.uid() = user_id);

-- Create calc_clicks table
CREATE TABLE public.calc_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  price_usd NUMERIC(10,2) NOT NULL DEFAULT 5.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.calc_clicks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own calc clicks"
  ON public.calc_clicks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own calc clicks"
  ON public.calc_clicks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create subscriptions table
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription"
  ON public.subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription"
  ON public.subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

-- Create digests table
CREATE TABLE public.digests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content JSONB NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.digests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own digests"
  ON public.digests FOR SELECT
  USING (auth.uid() = user_id);

-- Insert sample internships for 2026
INSERT INTO public.internships (company, role, role_url, location, target_year, skills_required) VALUES
  ('Google', 'Software Engineering Intern', 'https://careers.google.com', 'Mountain View, CA', 2026, ARRAY['Python', 'Java', 'Algorithms']),
  ('Meta', 'Product Management Intern', 'https://careers.meta.com', 'Menlo Park, CA', 2026, ARRAY['Product', 'Analytics', 'Communication']),
  ('Amazon', 'SDE Intern', 'https://amazon.jobs', 'Seattle, WA', 2026, ARRAY['Java', 'AWS', 'Distributed Systems']),
  ('Microsoft', 'Software Engineer Intern', 'https://careers.microsoft.com', 'Redmond, WA', 2026, ARRAY['C++', 'Azure', 'Data Structures']),
  ('Apple', 'Software Engineering Intern', 'https://jobs.apple.com', 'Cupertino, CA', 2026, ARRAY['Swift', 'iOS', 'Design Patterns']),
  ('Stripe', 'Software Engineering Intern', 'https://stripe.com/jobs', 'San Francisco, CA', 2026, ARRAY['Ruby', 'APIs', 'Payments']),
  ('Palantir', 'Forward Deployed Engineer Intern', 'https://palantir.com/careers', 'Denver, CO', 2026, ARRAY['Java', 'Data', 'Problem Solving']),
  ('Databricks', 'Software Engineering Intern', 'https://databricks.com/company/careers', 'San Francisco, CA', 2026, ARRAY['Scala', 'Spark', 'Distributed Systems']),
  ('Snowflake', 'Software Engineer Intern', 'https://careers.snowflake.com', 'San Mateo, CA', 2026, ARRAY['Python', 'Databases', 'Cloud']),
  ('Coinbase', 'Software Engineering Intern', 'https://coinbase.com/careers', 'San Francisco, CA', 2026, ARRAY['TypeScript', 'Blockchain', 'APIs']),
  ('Jane Street', 'Software Engineering Intern', 'https://janestreet.com/join-jane-street', 'New York, NY', 2026, ARRAY['OCaml', 'Algorithms', 'Finance']),
  ('Ramp', 'Software Engineering Intern', 'https://ramp.com/careers', 'New York, NY', 2026, ARRAY['React', 'TypeScript', 'FinTech']),
  ('Netflix', 'Software Engineering Intern', 'https://jobs.netflix.com', 'Los Gatos, CA', 2026, ARRAY['Java', 'Streaming', 'Microservices']),
  ('Uber', 'Software Engineer Intern', 'https://uber.com/careers', 'San Francisco, CA', 2026, ARRAY['Go', 'Distributed Systems', 'Mobile']),
  ('Airbnb', 'Software Engineering Intern', 'https://airbnb.com/careers', 'San Francisco, CA', 2026, ARRAY['React', 'Ruby', 'Full Stack']);

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();