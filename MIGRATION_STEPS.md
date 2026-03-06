# 🔄 MIGRATION GUIDE - SIMPLE STEPS

## 🎯 YOUR SITUATION

You have:
- ✅ **Existing data** in `kv_store_a195e4fb` table
- ✅ **2 tables** in your database
- ❌ **No `scripts` table yet** (need to create it)

---

## ⚡ 3 SIMPLE STEPS

### **STEP 1: Select Database**
1. Open Supabase SQL Editor
2. Select **`postgres`** from dropdown (top-left)

### **STEP 2: Run Migration Script**
1. Copy the script from **`/MIGRATE_EXISTING_DATA.md`**
2. Paste in SQL Editor
3. Click **"RUN"**

### **STEP 3: Verify**
```sql
-- Check your scripts migrated
SELECT COUNT(*) FROM scripts;
SELECT title FROM scripts LIMIT 5;
```

**That's it!** 🎉

---

## 📋 WHAT THE MIGRATION DOES

```
BEFORE:
┌─────────────────────────┐
│ kv_store_a195e4fb       │
│ ┌─────────────────────┐ │
│ │ script:abc123       │ │
│ │ script:def456       │ │
│ │ script:ghi789       │ │
│ └─────────────────────┘ │
└─────────────────────────┘

AFTER:
┌─────────────────────────┐
│ kv_store_a195e4fb       │ ← Still there (backup)
│ ┌─────────────────────┐ │
│ │ script:abc123       │ │
│ │ script:def456       │ │
│ │ script:ghi789       │ │
│ └─────────────────────┘ │
└─────────────────────────┘

┌─────────────────────────┐
│ scripts (NEW!)          │
│ ┌─────────────────────┐ │
│ │ My First Script     │ │ ← MIGRATED ✅
│ │ Action Movie        │ │ ← MIGRATED ✅
│ │ Drama Screenplay    │ │ ← MIGRATED ✅
│ └─────────────────────┘ │
└─────────────────────────┘
```

**Your data is copied, not moved!** The old data stays as backup.

---

## ✅ EXPECTED RESULTS

After running the migration, you should see:

```
status                scripts_migrated
--------------------  ----------------
Migration Complete!   5
```

And a list of your scripts:

```
id                  title                type     word_count
------------------  -------------------  -------  ----------
abc-123-def-456     My First Script      script   1250
ghi-789-jkl-012     Action Movie         script   2500
mno-345-pqr-678     Drama Screenplay     script   3200
```

---

## 🎯 OPTIONAL: Check Data First

If you want to see what you have BEFORE migrating:

```sql
-- Quick check
SELECT 
  COUNT(*) as total_scripts,
  jsonb_pretty(value) as sample_script
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
LIMIT 1;
```

**This shows you one sample script** so you know what will be migrated.

---

## 🚨 TROUBLESHOOTING

### "Error: relation 'scripts' already exists"
**Good news!** Table already exists. Just run the migration part:

```sql
-- Just migrate data (skip table creation)
INSERT INTO scripts (id, user_id, title, type, content, word_count, page_count, created_at, updated_at)
SELECT 
  (value->>'id')::UUID,
  (value->>'user_id')::UUID,
  COALESCE(value->>'title', 'Untitled'),
  COALESCE(value->>'type', 'script'),
  COALESCE(value->'content', '[]'::jsonb),
  COALESCE((value->>'word_count')::INTEGER, 0),
  COALESCE((value->>'page_count')::INTEGER, 0),
  COALESCE((value->>'created_at')::TIMESTAMPTZ, NOW()),
  COALESCE((value->>'updated_at')::TIMESTAMPTZ, NOW())
FROM kv_store_a195e4fb
WHERE key LIKE 'script:%'
ON CONFLICT (id) DO NOTHING;
```

### "Error: column 'value' does not exist"
Run diagnostic first:
```sql
SELECT * FROM kv_store_a195e4fb LIMIT 1;
```
Send me the result and I'll create a custom script.

### "Error: foreign key violation"
Your `user_id` doesn't match any user in auth.users.

Check:
```sql
-- See what user_ids you have
SELECT DISTINCT value->>'user_id' FROM kv_store_a195e4fb;

-- See what users exist
SELECT id, email FROM auth.users;
```

If they don't match, you need to create the user first or update the user_id.

---

## 🗑️ CLEANUP (Later)

**After migration works and you've tested your app:**

You can optionally delete the old kv_store table:

```sql
-- ⚠️ ONLY AFTER TESTING!
DROP TABLE kv_store_a195e4fb;
```

**But keep it for now as backup!** It doesn't hurt to have both tables.

---

## 🎯 SUMMARY

1. ✅ **Select `postgres` database**
2. ✅ **Run migration script** from `/MIGRATE_EXISTING_DATA.md`
3. ✅ **Verify scripts copied**
4. ✅ **Test app** (create/edit scripts)
5. ✅ **Optionally cleanup later**

**Your data will be safe and the app will work!** 🚀

---

## 📞 NEED HELP?

If you get an error:
1. **Copy the error message**
2. **Run** `/CHECK_EXISTING_DATA.md` diagnostic
3. **Send me the results**
4. I'll create a custom migration for your exact data structure

**Let's get your data migrated!** 💪
