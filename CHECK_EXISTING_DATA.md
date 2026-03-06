# 🔍 CHECK YOUR EXISTING DATA

## 🎯 QUICK DIAGNOSTIC

Run this in Supabase SQL Editor to see what data you have:

```sql
-- ============================================
-- DIAGNOSTIC: Check Existing Data Structure
-- ============================================

-- 1. Count total entries in kv_store
SELECT 
  'Total entries in kv_store' as check_name,
  COUNT(*) as count
FROM kv_store_a195e4fb;

-- 2. Count script entries specifically
SELECT 
  'Script entries' as check_name,
  COUNT(*) as count
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%';

-- 3. Show sample script data structure
SELECT 
  key,
  value
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
LIMIT 3;

-- 4. Check what keys exist in the value JSONB
SELECT DISTINCT
  jsonb_object_keys(value) as field_name
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%';

-- 5. Check if scripts table already exists
SELECT 
  table_name,
  table_type
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('scripts', 'profiles', 'kv_store_a195e4fb');

-- 6. If scripts table exists, count entries
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'scripts'
  ) THEN
    RAISE NOTICE 'Scripts table exists!';
    PERFORM COUNT(*) FROM scripts;
  ELSE
    RAISE NOTICE 'Scripts table does NOT exist yet';
  END IF;
END $$;
```

---

## 📊 WHAT TO LOOK FOR

### Result 1: Total Entries
```
check_name                        count
--------------------------------  -----
Total entries in kv_store         12
```

### Result 2: Script Entries
```
check_name                        count
--------------------------------  -----
Script entries                    5
```
**This tells you how many scripts you have!**

### Result 3: Sample Data
```
key                               value
--------------------------------  --------------------------------
script:abc-123-def-456            {"id":"abc-123-def-456","user_id":"xyz-789",...}
script:ghi-789-jkl-012            {"id":"ghi-789-jkl-012","user_id":"xyz-789",...}
```
**This shows your actual script data!**

### Result 4: Field Names
```
field_name
--------------
id
user_id
title
type
content
word_count
page_count
created_at
updated_at
metadata
```
**These are the fields stored in each script**

### Result 5: Existing Tables
```
table_name              table_type
----------------------  ----------
kv_store_a195e4fb       BASE TABLE
scripts                 BASE TABLE  (if already created)
profiles                BASE TABLE  (if already created)
```

---

## 🎯 NEXT STEPS BASED ON RESULTS

### Scenario 1: Scripts table doesn't exist yet
**Action**: Run `/MIGRATE_EXISTING_DATA.md` script
- This will create tables AND migrate data

### Scenario 2: Scripts table exists but is empty
**Action**: Run just the migration part:

```sql
-- Migrate data from kv_store to scripts
INSERT INTO public.scripts (
  id, user_id, title, type, content, word_count, page_count,
  created_at, updated_at, copyright_status, title_page
)
SELECT 
  (value->>'id')::UUID,
  (value->>'user_id')::UUID,
  COALESCE(value->>'title', 'Untitled Script'),
  COALESCE(value->>'type', 'script'),
  COALESCE(value->'content', '[]'::jsonb),
  COALESCE((value->>'word_count')::INTEGER, 0),
  COALESCE((value->>'page_count')::INTEGER, 0),
  COALESCE((value->>'created_at')::TIMESTAMPTZ, NOW()),
  COALESCE((value->>'updated_at')::TIMESTAMPTZ, NOW()),
  value->>'copyright_status',
  value->'metadata'->'titlePage'
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
ON CONFLICT (id) DO NOTHING;

-- Verify
SELECT COUNT(*) as migrated_scripts FROM scripts;
```

### Scenario 3: Scripts table has data
**Action**: Check if migration already happened

```sql
-- Compare counts
SELECT 
  (SELECT COUNT(*) FROM kv_store_a195e4fb WHERE key LIKE 'script:%') as kv_store_scripts,
  (SELECT COUNT(*) FROM scripts) as scripts_table_count;
```

If counts match → **You're already migrated!** ✅

---

## 🔍 DETAILED DATA INSPECTION

If you want to see exactly what's in your scripts:

```sql
-- Show all your scripts with details
SELECT 
  key,
  value->>'id' as script_id,
  value->>'title' as title,
  value->>'type' as type,
  value->>'word_count' as words,
  value->>'page_count' as pages,
  value->>'created_at' as created
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
ORDER BY (value->>'updated_at')::TIMESTAMPTZ DESC;
```

---

## 🚨 COMMON DATA PATTERNS

### Pattern 1: Standard Structure
```json
{
  "id": "abc-123",
  "user_id": "xyz-789",
  "title": "My Script",
  "type": "script",
  "content": [...],
  "word_count": 1250,
  "page_count": 5,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-02T00:00:00Z"
}
```
✅ **This will migrate perfectly with standard script!**

### Pattern 2: Nested Metadata
```json
{
  "id": "abc-123",
  "user_id": "xyz-789",
  "title": "My Script",
  "metadata": {
    "titlePage": {...},
    "font": "Courier Prime",
    "fontSize": 12
  },
  "content": [...]
}
```
✅ **Migration script handles this too!**

### Pattern 3: Different Field Names
```json
{
  "scriptId": "abc-123",  ← Different field name
  "owner": "xyz-789",     ← Different field name
  "scriptTitle": "My Script",
  ...
}
```
⚠️ **Needs custom migration script** - Let me know if you see this!

---

## 📋 MIGRATION CHECKLIST

Run the diagnostic script above, then:

- [ ] I can see my script count (Result 2)
- [ ] I can see my script data (Result 3)
- [ ] Field names include: id, user_id, title, content
- [ ] Scripts table exists OR I'm ready to create it
- [ ] I've backed up my data (just in case)

Once all checked → **Run `/MIGRATE_EXISTING_DATA.md`**

---

## 🎯 QUICK SUMMARY

**Run this ONE query to get everything you need:**

```sql
-- Complete diagnostic
SELECT 
  'kv_store scripts' as source,
  COUNT(*) as count,
  jsonb_pretty(value) as sample_data
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
GROUP BY value
LIMIT 1

UNION ALL

SELECT 
  'scripts table' as source,
  COUNT(*) as count,
  NULL as sample_data
FROM scripts
WHERE EXISTS (
  SELECT 1 FROM information_schema.tables 
  WHERE table_name = 'scripts'
);
```

**This tells you:**
1. How many scripts are in kv_store
2. What the data looks like
3. How many are already in scripts table (if it exists)

---

## 🚀 READY TO MIGRATE?

Once you've run the diagnostic and confirmed you have data:

1. **Go to `/MIGRATE_EXISTING_DATA.md`**
2. **Copy the full migration script**
3. **Run in SQL Editor**
4. **Verify success**
5. **Test your app**

**Your scripts will be safe and accessible!** ✅
