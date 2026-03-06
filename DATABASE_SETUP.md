# 🗄️ DATABASE SETUP - CREATE TABLES

## 🚨 ERROR: Table 'scripts' doesn't exist

You need to create the database tables first!

---

## ⚡ QUICK SETUP (Copy & Paste)

### **Step 1:** Open Supabase SQL Editor
1. Go to: **https://supabase.com/dashboard**
2. Select your **Penship project**
3. Click **"SQL Editor"** in left sidebar
4. Click **"New Query"**

### **Step 2:** Copy & Paste This Entire Script

```sql
-- ============================================
-- PENSHIP DATABASE SCHEMA
-- ============================================
-- This creates all tables needed for Penship
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- SCRIPTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.scripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Script',
  type TEXT NOT NULL DEFAULT 'script',
  content JSONB DEFAULT '[]'::jsonb,
  word_count INTEGER DEFAULT 0,
  page_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Optional fields
  copyright_status TEXT,
  copyright_proof_hash TEXT,
  copyright_timestamp TIMESTAMPTZ,
  title_page JSONB,
  last_synced_at TIMESTAMPTZ,
  
  -- Sharing
  share_id TEXT UNIQUE,
  sharing_public BOOLEAN DEFAULT FALSE,
  sharing_edit BOOLEAN DEFAULT FALSE,
  
  -- Encryption (optional)
  ciphertext TEXT,
  iv TEXT,
  auth_tag TEXT,
  salt TEXT,
  
  -- Version history
  versions JSONB DEFAULT '[]'::jsonb
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_scripts_user_id ON public.scripts(user_id);
CREATE INDEX IF NOT EXISTS idx_scripts_updated_at ON public.scripts(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_scripts_share_id ON public.scripts(share_id);

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name TEXT,
  pen_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  profile_pic_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES FOR SCRIPTS
-- ============================================

-- Users can insert their own scripts
CREATE POLICY "Users can insert their own scripts"
ON public.scripts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can read their own scripts
CREATE POLICY "Users can read their own scripts"
ON public.scripts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own scripts
CREATE POLICY "Users can update their own scripts"
ON public.scripts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own scripts
CREATE POLICY "Users can delete their own scripts"
ON public.scripts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Allow public read for shared scripts
CREATE POLICY "Anyone can read public shared scripts"
ON public.scripts
FOR SELECT
TO anon, authenticated
USING (sharing_public = true);

-- ============================================
-- RLS POLICIES FOR PROFILES
-- ============================================

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can read their own profile
CREATE POLICY "Users can read their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for scripts table
DROP TRIGGER IF EXISTS update_scripts_updated_at ON public.scripts;
CREATE TRIGGER update_scripts_updated_at
  BEFORE UPDATE ON public.scripts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for profiles table
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- AUTO-CREATE PROFILE ON USER SIGNUP
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, created_at, updated_at)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NOW(),
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check that tables exist
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('scripts', 'profiles');

-- Check that RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('scripts', 'profiles');

-- List all policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename IN ('scripts', 'profiles')
ORDER BY tablename, policyname;

-- ✅ SUCCESS MESSAGE
DO $$ 
BEGIN 
  RAISE NOTICE '✅ DATABASE SETUP COMPLETE!';
  RAISE NOTICE '✅ Tables created: scripts, profiles';
  RAISE NOTICE '✅ RLS enabled on all tables';
  RAISE NOTICE '✅ Security policies created';
  RAISE NOTICE '✅ Your app is now ready to use!';
END $$;
```

### **Step 3:** Click "RUN" (or press Cmd/Ctrl + Enter)

You should see:
```
✅ DATABASE SETUP COMPLETE!
✅ Tables created: scripts, profiles
✅ RLS enabled on all tables
✅ Security policies created
✅ Your app is now ready to use!
```

---

## ✅ WHAT THIS SCRIPT DOES

### Creates 2 Tables:

#### 1. **scripts** table
- Stores all screenplay/document data
- User ID, title, content, word count, page count
- Copyright protection fields
- Sharing settings
- Encryption support (optional)

#### 2. **profiles** table
- User profile information
- Full name, pen name, bio, avatar
- Auto-created when user signs up

### Security Features:

- ✅ **RLS Enabled** - Users can only access their own data
- ✅ **Policies Created** - Insert, Select, Update, Delete policies
- ✅ **Public Sharing** - Shared scripts can be viewed publicly
- ✅ **Automatic Timestamps** - updated_at auto-updates
- ✅ **Auto Profile Creation** - Profile created on signup

---

## 🧪 VERIFY IT WORKED

After running the script, run this query to verify:

```sql
-- Check tables exist
SELECT COUNT(*) as script_count FROM scripts;
SELECT COUNT(*) as profile_count FROM profiles;

-- Should return 0 (empty tables, but tables exist!)
```

---

## 🚀 NOW TEST YOUR APP

1. **Sign in to Penship**
2. **Create a new script**
3. **Check browser console** - should see:
   ```
   ✅ Script saved to IndexedDB: [id]
   ✅ Script synced to Supabase!
   ```
4. **No more errors!** 🎉

---

## 🔧 TROUBLESHOOTING

### Error: "relation 'auth.users' does not exist"
**Solution:** You need to enable Supabase Auth first
1. Go to Authentication → Settings
2. Enable Email authentication
3. Run the script again

### Error: "permission denied for schema public"
**Solution:** You need admin access
1. Make sure you're the project owner
2. Or ask the owner to run this script

### Error: "uuid-ossp extension not found"
**Solution:** Enable UUID extension
1. Run: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`
2. Then run the full script again

---

## 📊 TABLE STRUCTURE

### **scripts** table columns:
```
id                    UUID (Primary Key)
user_id               UUID (Foreign Key → auth.users)
title                 TEXT
type                  TEXT ('script' or 'super_doc')
content               JSONB (screenplay elements)
word_count            INTEGER
page_count            INTEGER
created_at            TIMESTAMPTZ
updated_at            TIMESTAMPTZ
copyright_status      TEXT
title_page            JSONB
share_id              TEXT (unique sharing link)
sharing_public        BOOLEAN
sharing_edit          BOOLEAN
```

### **profiles** table columns:
```
id                    UUID (Primary Key)
user_id               UUID (Foreign Key → auth.users)
full_name             TEXT
pen_name              TEXT
bio                   TEXT
avatar_url            TEXT
profile_pic_url       TEXT
created_at            TIMESTAMPTZ
updated_at            TIMESTAMPTZ
```

---

## ✅ AFTER SETUP

Your app will have:
- ✅ Full database structure
- ✅ Row Level Security enabled
- ✅ Cross-device sync working
- ✅ User data isolation
- ✅ Public script sharing support
- ✅ Production-ready security

**Go create some amazing screenplays!** 🎬
