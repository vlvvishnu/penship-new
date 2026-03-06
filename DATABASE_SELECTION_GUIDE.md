# 🎯 HOW TO SELECT THE CORRECT DATABASE

## 🚨 You Have Multiple Databases

Supabase SQL Editor needs to know which database to use!

---

## ⚡ QUICK FIX (3 Steps)

### **Step 1: Look at the Top of SQL Editor**

In the Supabase SQL Editor, you'll see a **dropdown at the top** that says something like:
```
🗄️ [Database Name] ▼
```

### **Step 2: Click the Dropdown**

You should see a list like:
- `postgres` (default main database) ✅ **← SELECT THIS ONE**
- `another_database_name`
- Or other databases you created

### **Step 3: Select "postgres"**

**Click on `postgres`** - this is your main database where Penship should store data.

---

## 📍 DETAILED INSTRUCTIONS WITH SCREENSHOTS

### Option A: Database Dropdown (Top-Left Corner)

```
┌─────────────────────────────────────┐
│  Supabase SQL Editor                │
├─────────────────────────────────────┤
│                                      │
│  [🗄️ postgres ▼]  [New Query]     │  ← Click here!
│                                      │
│  SELECT * FROM ...                   │
│                                      │
└─────────────────────────────────────┘
```

**Location**: Top-left corner of SQL Editor interface

### Option B: Connection String Method

If you don't see a dropdown, you need to ensure you're connected to the right project:

1. **Check Project Name**
   - Look at the top-left corner of Supabase Dashboard
   - Make sure you're in your **Penship project**

2. **Verify Database Connection**
   - In SQL Editor, look for connection info
   - Should show: `postgresql://...@db.[project-id].supabase.co:5432/postgres`

---

## 🔍 HOW TO IDENTIFY THE CORRECT DATABASE

### ✅ Use "postgres" Database

For Penship, you should use the **default `postgres` database** because:
- ✅ It's the main database created by Supabase
- ✅ Supabase Auth tables (`auth.users`) are here
- ✅ Your app is configured to use this database
- ✅ RLS and authentication work here

### ❌ Don't Use Other Databases

If you have other databases like:
- `database_2`
- `test_db`
- Custom database names

**These are separate databases** and won't work with your Penship app.

---

## 🧪 VERIFY YOU'RE IN THE RIGHT DATABASE

### Test Query

After selecting `postgres`, run this simple test:

```sql
-- This should return your Supabase project info
SELECT current_database();
```

**Expected Result:**
```
current_database
----------------
postgres
```

If you see `postgres`, you're in the right place! ✅

---

## 🎯 NOW RUN THE SETUP SCRIPT

Once you've selected `postgres`:

1. **Clear the SQL Editor** (delete any existing queries)
2. **Copy the script from `/QUICK_FIX.md`**
3. **Paste it into SQL Editor**
4. **Click "RUN"** (or Cmd/Ctrl + Enter)

You should see:
```
✅ Setup complete!
```

---

## 🔧 ALTERNATIVE: USE SCHEMA SELECTOR

If you're in the right database but still having issues, check the **schema**:

### Supabase Uses Schemas (Not Multiple Databases)

You might actually have multiple **schemas**, not databases:
- `public` schema (your tables) ✅ **← TARGET THIS**
- `auth` schema (Supabase Auth)
- `storage` schema (Supabase Storage)
- Other custom schemas

### How to Select Schema

The setup script already targets `public` schema:
```sql
CREATE TABLE public.scripts (...)
```

So you don't need to change anything!

---

## 🚨 TROUBLESHOOTING SPECIFIC ERRORS

### Error: "database 'X' does not exist"

**Solution**: Select `postgres` from the dropdown

### Error: "permission denied for schema public"

**Solution**: 
1. Make sure you're the project owner
2. Or have your admin run the script
3. Check: Settings → Database → Connection String

### Error: "relation 'auth.users' does not exist"

**Solution**: You're in the wrong database. Switch to `postgres`

### Error: "syntax error near..."

**Solution**: Make sure you copied the ENTIRE script from `/QUICK_FIX.md`

---

## 📊 UNDERSTANDING SUPABASE DATABASE STRUCTURE

### What You Actually Have

```
Supabase Project: "Penship"
    ↓
PostgreSQL Server
    ↓
Database: "postgres" (main) ← YOU ARE HERE
    ↓
    ├── Schema: public (your tables)
    ├── Schema: auth (Supabase Auth)
    ├── Schema: storage (Supabase Storage)
    └── Schema: extensions
```

### Where Tables Should Be Created

```sql
-- Tables go in public schema of postgres database
CREATE TABLE public.scripts (...);
CREATE TABLE public.profiles (...);
```

This is what the setup script does automatically!

---

## ✅ STEP-BY-STEP WITH PICTURES

### 1. Open SQL Editor
- Dashboard → SQL Editor (left sidebar)

### 2. Look for Database Selector
```
┌─────────────────────────────────┐
│ [Project: Penship]              │
│                                  │
│ [🗄️ postgres ▼]  ← CLICK HERE  │
└─────────────────────────────────┘
```

### 3. Select "postgres"
```
┌─────────────────┐
│ 🗄️ postgres    │ ✅
│   database_2    │
│   test_db       │
└─────────────────┘
```

### 4. Confirm Selection
- Top of editor should now show: `🗄️ postgres`

### 5. Run Setup Script
- Paste script from `/QUICK_FIX.md`
- Click "RUN"
- See success message ✅

---

## 🎯 QUICK CHECKLIST

Before running the script, verify:

- [ ] I'm in the **Penship project** (check top-left corner)
- [ ] I selected **`postgres`** database (check dropdown)
- [ ] SQL Editor is empty and ready for the script
- [ ] I copied the **ENTIRE script** from `/QUICK_FIX.md`
- [ ] I'm the **project owner** or admin

---

## 💡 PRO TIP: Connection String Method

If you want to be 100% sure you're using the right database:

### 1. Get Your Connection String
- Go to: **Settings → Database → Connection String**
- Copy the URI (should end with `/postgres`)

### 2. Verify It Ends with "/postgres"
```
postgresql://postgres:[password]@db.[project-id].supabase.co:5432/postgres
                                                                    ↑
                                                            This is your database!
```

If it says `/postgres` at the end, you're good! ✅

---

## 🔄 STILL HAVING ISSUES?

### Try This Alternative Approach

**Method 1: Create Tables Via Dashboard UI**

1. Go to **Table Editor** (left sidebar)
2. Click **"New Table"**
3. Create manually:
   - Table name: `scripts`
   - Add columns from `/QUICK_FIX.md` one by one

❌ **Not Recommended** - SQL script is easier!

### Method 2: Use Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref [your-project-ref]

# Run migration
supabase db push
```

❌ **Also complex** - SQL Editor is simpler!

---

## ✅ FINAL ANSWER

**Just select `postgres` from the dropdown and run the script!**

That's it! 🎉

---

## 📞 WHAT IF THERE'S NO DROPDOWN?

If you don't see a database dropdown:

### Option 1: You're Already in postgres
- The default is `postgres`
- Just run the script directly

### Option 2: Check Supabase Version
- Older Supabase projects might not show dropdown
- Connection info should be in Settings → Database

### Option 3: Verify Project
- Make sure you're in the right Supabase project
- Check project name at top of dashboard

---

## 🚀 AFTER SELECTING THE RIGHT DATABASE

Run the setup script and you should see:

```sql
✅ Setup complete!
✅ Tables created: scripts, profiles
✅ RLS enabled on all tables
✅ Security policies created
✅ Your app is now ready to use!
```

**Then refresh your Penship app - no more errors!** 🎉
