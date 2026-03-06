# 🔒 PENSHIP SECURITY SETUP

## ⚠️ CRITICAL: Row Level Security (RLS) MUST BE ENABLED

Your app currently accesses the Supabase database directly from the frontend. This is **INSECURE** unless you enable Row Level Security (RLS) policies.

---

## 🚨 CURRENT SECURITY STATUS

### WITHOUT RLS (DANGER):
- ❌ Any user can read ALL scripts in the database
- ❌ Any user can modify/delete OTHER users' scripts
- ❌ Anyone with your Supabase URL can access data
- ❌ **CRITICAL SECURITY VULNERABILITY**

### WITH RLS (SECURE):
- ✅ Users can ONLY see their own scripts
- ✅ Users can ONLY edit their own scripts
- ✅ Database enforces security at PostgreSQL level
- ✅ Even if frontend is compromised, data is safe

---

## 🔧 HOW TO ENABLE RLS (Required Steps)

### Step 1: Open Supabase Dashboard

1. Go to: https://supabase.com/dashboard
2. Select your Penship project
3. Click **"Table Editor"** in left sidebar

---

### Step 2: Enable RLS on `scripts` Table

1. Click on the **`scripts`** table
2. Click the **lock icon** or **"Enable RLS"** button at the top
3. Confirm to enable Row Level Security

---

### Step 3: Create Security Policies

Go to **"Authentication" → "Policies"** in the left sidebar, then click **"New Policy"** for the `scripts` table.

#### **Policy 1: Users can INSERT their own scripts**

```sql
-- Policy Name: "Users can insert their own scripts"
-- Allowed operation: INSERT
-- Target roles: authenticated

-- Policy definition:
CREATE POLICY "Users can insert their own scripts"
ON scripts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
```

#### **Policy 2: Users can SELECT (read) their own scripts**

```sql
-- Policy Name: "Users can read their own scripts"
-- Allowed operation: SELECT
-- Target roles: authenticated

-- Policy definition:
CREATE POLICY "Users can read their own scripts"
ON scripts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
```

#### **Policy 3: Users can UPDATE their own scripts**

```sql
-- Policy Name: "Users can update their own scripts"
-- Allowed operation: UPDATE
-- Target roles: authenticated

-- Policy definition:
CREATE POLICY "Users can update their own scripts"
ON scripts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

#### **Policy 4: Users can DELETE their own scripts**

```sql
-- Policy Name: "Users can delete their own scripts"
-- Allowed operation: DELETE
-- Target roles: authenticated

-- Policy definition:
CREATE POLICY "Users can delete their own scripts"
ON scripts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
```

---

### Step 4: Enable RLS on `profiles` Table (if you have one)

Repeat the same process for the `profiles` table:

```sql
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read their own profile"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
ON profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
```

---

## 🧪 TESTING RLS (Verify It Works)

### Test 1: Create a Script
1. Sign in to your app
2. Create a new script
3. Check browser console - should see: `✅ Synced to Supabase!`

### Test 2: Verify Isolation
1. Sign in with User A
2. Create a script
3. Sign out, sign in with User B
4. User B should NOT see User A's scripts

### Test 3: Attempt Unauthorized Access
Open browser console and try:
```javascript
// This should FAIL if RLS is working
const { data } = await supabase
  .from('scripts')
  .select('*')
  .neq('user_id', 'your-user-id');

// If RLS is working correctly, data will be empty []
console.log(data); // Should be []
```

---

## 🎯 QUICK SETUP (SQL Script)

Copy and paste this entire script in **Supabase SQL Editor**:

```sql
-- ============================================
-- PENSHIP SECURITY POLICIES
-- ============================================

-- Enable RLS on scripts table
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;

-- Enable RLS on profiles table (if exists)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- SCRIPTS TABLE POLICIES
-- ============================================

-- Allow users to insert their own scripts
CREATE POLICY "Users can insert their own scripts"
ON scripts
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to read their own scripts
CREATE POLICY "Users can read their own scripts"
ON scripts
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to update their own scripts
CREATE POLICY "Users can update their own scripts"
ON scripts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own scripts
CREATE POLICY "Users can delete their own scripts"
ON scripts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ============================================
-- PROFILES TABLE POLICIES (if you have one)
-- ============================================

-- Allow users to read their own profile
CREATE POLICY "Users can read their own profile"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Allow users to insert their own profile
CREATE POLICY "Users can insert their own profile"
ON profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check that RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('scripts', 'profiles');

-- List all policies
SELECT * FROM pg_policies 
WHERE tablename IN ('scripts', 'profiles');
```

---

## ✅ SECURITY CHECKLIST

Before deploying to production, verify:

- [ ] RLS is enabled on `scripts` table
- [ ] RLS is enabled on `profiles` table
- [ ] INSERT policy created for scripts
- [ ] SELECT policy created for scripts
- [ ] UPDATE policy created for scripts
- [ ] DELETE policy created for scripts
- [ ] Tested with multiple user accounts
- [ ] Verified users can't see each other's scripts
- [ ] All policies use `auth.uid() = user_id`

---

## 🔐 ADDITIONAL SECURITY BEST PRACTICES

### 1. **Never Expose Service Role Key**
- ✅ Service role key stays in server only
- ✅ Frontend uses anon key only
- ✅ RLS protects data even with anon key

### 2. **Use HTTPS Only**
- ✅ Supabase provides HTTPS by default
- ✅ Never use HTTP in production

### 3. **Validate Data in Database**
- ✅ Use PostgreSQL constraints
- ✅ Add `NOT NULL` to required fields
- ✅ Use `CHECK` constraints for validation

### 4. **Regular Security Audits**
```sql
-- Check for tables without RLS
SELECT tablename 
FROM pg_tables 
WHERE schemaname = 'public' 
AND rowsecurity = false;
```

---

## 📞 NEED HELP?

If you encounter issues:
1. Check Supabase logs: Dashboard → Logs → Database
2. Verify auth token: Dashboard → Authentication → Users
3. Test policies: Dashboard → SQL Editor → Run test queries

---

## 🎉 AFTER SETUP

Once RLS is enabled and policies are created:
- ✅ Your app is **PRODUCTION READY**
- ✅ Data is **FULLY SECURE**
- ✅ Users are **COMPLETELY ISOLATED**
- ✅ No server needed - direct database is **SAFE**

**Your app will continue working exactly the same, but now it's secure!** 🔒
