# ⚡ QUICK FIX - Create Missing Tables

## 🚨 ERROR: "Could not find the table 'public.scripts'"

**The database tables don't exist yet!**

---

## 🔧 FIX IN 30 SECONDS

### Step 1: Open Supabase
Go to: **https://supabase.com/dashboard** → Your Project → **SQL Editor**

### Step 2: Copy & Paste This
Click **"New Query"** and paste:

```sql
-- Create scripts table
CREATE TABLE public.scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Script',
  type TEXT NOT NULL DEFAULT 'script',
  content JSONB DEFAULT '[]'::jsonb,
  word_count INTEGER DEFAULT 0,
  page_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  copyright_status TEXT,
  title_page JSONB,
  share_id TEXT,
  sharing_public BOOLEAN DEFAULT FALSE,
  sharing_edit BOOLEAN DEFAULT FALSE
);

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name TEXT,
  pen_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  profile_pic_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Scripts policies
CREATE POLICY "Users can insert their own scripts"
ON public.scripts FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own scripts"
ON public.scripts FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own scripts"
ON public.scripts FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scripts"
ON public.scripts FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Profiles policies
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read their own profile"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

SELECT 'Setup complete!' as status;
```

### Step 3: Click "RUN"

You should see: **"Setup complete!"**

---

## ✅ DONE!

Now refresh your Penship app and:
- ✅ No more "table not found" errors
- ✅ Scripts sync to cloud
- ✅ Data is secure (RLS enabled)
- ✅ Works across devices

**That's it!** 🎉
