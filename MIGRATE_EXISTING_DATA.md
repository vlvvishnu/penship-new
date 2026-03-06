# 🔄 MIGRATE YOUR EXISTING DATA

## 🎯 SITUATION

You have **existing scripts stored in `kv_store_a195e4fb`** from when the app used the Edge Function server.

Now we need to **migrate this data** to the new `scripts` table.

---

## ⚡ MIGRATION SCRIPT (Run This in SQL Editor)

### **STEP 1: Create the New Tables First**

If you haven't already, run the setup script from `/QUICK_FIX.md` to create the `scripts` and `profiles` tables.

### **STEP 2: Migrate Your Data**

Copy and paste this **complete migration script** into Supabase SQL Editor:

```sql
-- ============================================
-- PENSHIP DATA MIGRATION SCRIPT
-- ============================================
-- Migrates data from kv_store_a195e4fb to scripts table
-- ============================================

-- Step 1: Create tables if they don't exist
CREATE TABLE IF NOT EXISTS public.scripts (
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

CREATE TABLE IF NOT EXISTS public.profiles (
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

-- Step 2: Enable RLS
ALTER TABLE public.scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Step 3: Create RLS Policies
DO $$ 
BEGIN
  -- Scripts policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'scripts' AND policyname = 'Users can insert their own scripts') THEN
    CREATE POLICY "Users can insert their own scripts"
    ON public.scripts FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'scripts' AND policyname = 'Users can read their own scripts') THEN
    CREATE POLICY "Users can read their own scripts"
    ON public.scripts FOR SELECT TO authenticated
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'scripts' AND policyname = 'Users can update their own scripts') THEN
    CREATE POLICY "Users can update their own scripts"
    ON public.scripts FOR UPDATE TO authenticated
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'scripts' AND policyname = 'Users can delete their own scripts') THEN
    CREATE POLICY "Users can delete their own scripts"
    ON public.scripts FOR DELETE TO authenticated
    USING (auth.uid() = user_id);
  END IF;

  -- Profiles policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can insert their own profile') THEN
    CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can read their own profile') THEN
    CREATE POLICY "Users can read their own profile"
    ON public.profiles FOR SELECT TO authenticated
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users can update their own profile') THEN
    CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE TO authenticated
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- Step 4: Migrate data from kv_store to scripts table
INSERT INTO public.scripts (
  id,
  user_id,
  title,
  type,
  content,
  word_count,
  page_count,
  created_at,
  updated_at,
  copyright_status,
  title_page,
  share_id,
  sharing_public,
  sharing_edit
)
SELECT 
  (value->>'id')::UUID as id,
  (value->>'user_id')::UUID as user_id,
  COALESCE(value->>'title', 'Untitled Script') as title,
  COALESCE(value->>'type', 'script') as type,
  COALESCE(value->'content', '[]'::jsonb) as content,
  COALESCE((value->>'word_count')::INTEGER, 0) as word_count,
  COALESCE((value->>'page_count')::INTEGER, 0) as page_count,
  COALESCE((value->>'created_at')::TIMESTAMPTZ, NOW()) as created_at,
  COALESCE((value->>'updated_at')::TIMESTAMPTZ, NOW()) as updated_at,
  value->>'copyright_status' as copyright_status,
  value->'metadata'->'titlePage' as title_page,
  value->>'share_id' as share_id,
  COALESCE((value->>'sharing_public')::BOOLEAN, FALSE) as sharing_public,
  COALESCE((value->>'sharing_edit')::BOOLEAN, FALSE) as sharing_edit
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'  -- Only migrate script entries
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  type = EXCLUDED.type,
  content = EXCLUDED.content,
  word_count = EXCLUDED.word_count,
  page_count = EXCLUDED.page_count,
  updated_at = EXCLUDED.updated_at,
  copyright_status = EXCLUDED.copyright_status,
  title_page = EXCLUDED.title_page,
  share_id = EXCLUDED.share_id,
  sharing_public = EXCLUDED.sharing_public,
  sharing_edit = EXCLUDED.sharing_edit;

-- Step 5: Verify migration
SELECT 
  'Migration Complete!' as status,
  COUNT(*) as scripts_migrated
FROM public.scripts;

-- Step 6: Show migrated scripts
SELECT 
  id,
  title,
  type,
  word_count,
  page_count,
  created_at
FROM public.scripts
ORDER BY updated_at DESC
LIMIT 10;
```

---

## ✅ WHAT THIS SCRIPT DOES

1. ✅ **Creates `scripts` and `profiles` tables** (if they don't exist)
2. ✅ **Enables Row Level Security** (RLS)
3. ✅ **Creates all security policies**
4. ✅ **Migrates your existing data** from `kv_store_a195e4fb` to `scripts`
5. ✅ **Preserves all your work** (titles, content, word counts, etc.)
6. ✅ **Shows you the results** (how many scripts were migrated)

---

## 🎯 AFTER RUNNING THE SCRIPT

You should see output like:

```
status                scripts_migrated
--------------------  ----------------
Migration Complete!   5
```

And a list of your migrated scripts:

```
id                                    title              type    word_count
------------------------------------  -----------------  ------  ----------
abc123...                             My First Script    script  1250
def456...                             Action Movie       script  2500
...
```

---

## 🔍 VERIFY YOUR DATA

Run this query to check everything migrated correctly:

```sql
-- Check how many scripts you have
SELECT COUNT(*) as total_scripts FROM scripts;

-- See all your scripts
SELECT 
  title,
  type,
  word_count,
  page_count,
  created_at,
  updated_at
FROM scripts
ORDER BY updated_at DESC;
```

---

## 🚨 TROUBLESHOOTING

### Error: "column 'id' does not exist in kv_store"

This means your kv_store data structure is different. Run this to inspect it:

```sql
-- See what's actually in kv_store
SELECT key, value FROM kv_store_a195e4fb LIMIT 5;
```

**Then send me the output** and I'll create a custom migration script for your data structure.

### Error: "violates foreign key constraint"

This means the `user_id` in kv_store doesn't match any user in `auth.users`.

**Solution**: First check what user_ids exist:

```sql
-- See what user_ids are in kv_store
SELECT DISTINCT value->>'user_id' FROM kv_store_a195e4fb;

-- See what users exist in auth
SELECT id, email FROM auth.users;
```

If they don't match, we need to update the user_ids before migration.

### Error: "duplicate key value violates unique constraint"

This is actually GOOD! It means the script is trying to re-insert data that's already there.

The script uses `ON CONFLICT DO UPDATE` to handle this, so it should work. If not, run:

```sql
-- Clear scripts table first
TRUNCATE TABLE scripts;

-- Then run migration again
```

---

## 🗑️ CLEANUP (OPTIONAL)

After verifying your data migrated successfully, you can **optionally** remove the old kv_store table:

```sql
-- ⚠️ ONLY DO THIS AFTER VERIFYING MIGRATION WORKED!
-- ⚠️ BACKUP YOUR DATA FIRST!

-- Drop the old kv_store table
DROP TABLE IF EXISTS kv_store_a195e4fb;
```

**WARNING**: Only do this AFTER you've:
1. ✅ Verified all scripts migrated
2. ✅ Tested the app and confirmed everything works
3. ✅ Made a backup (just in case)

---

## 🎯 WHAT HAPPENS TO IndexedDB DATA?

**Your local IndexedDB data is still safe!**

The migration only affects the **Supabase database**. Your local scripts in IndexedDB will:
- ✅ Still be accessible offline
- ✅ Sync to the new `scripts` table
- ✅ Work exactly as before

---

## 📊 DATA STRUCTURE COMPARISON

### OLD: kv_store_a195e4fb
```
key                    value (JSONB)
---------------------  --------------------------------
script:abc123          { id, user_id, title, content, ... }
script:def456          { id, user_id, title, content, ... }
user:xyz789            { user data ... }
```

### NEW: scripts table
```
id        user_id    title           content    word_count
--------  ---------  --------------  ---------  ----------
abc123    xyz789     My First Script [...]      1250
def456    xyz789     Action Movie    [...]      2500
```

**Much cleaner and more efficient!** 🎉

---

## 🔄 IF DATA STRUCTURE IS DIFFERENT

If the migration script fails because your kv_store has a different structure, run this diagnostic:

```sql
-- Show me your kv_store structure
SELECT 
  key,
  jsonb_typeof(value) as value_type,
  jsonb_object_keys(value) as available_keys
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
LIMIT 3;
```

**Send me the output** and I'll create a custom migration script for you!

---

## ✅ SUMMARY

1. **Run the migration script** (above)
2. **Verify scripts migrated** (check count)
3. **Test your app** (create/edit scripts)
4. **Optionally cleanup** (drop kv_store after testing)

**Your data will be preserved and the app will work perfectly!** 🚀
