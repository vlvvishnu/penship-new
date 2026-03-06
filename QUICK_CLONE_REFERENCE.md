# ⚡ Quick Clone Reference Card

**Can your partner clone this project? YES! ✅**

---

## 📋 5-Step Setup (30 minutes)

### **1. Clone & Install**
```bash
git clone <repo-url>
cd penship
pnpm install
```

---

### **2. Create Supabase Project**
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Wait for setup (2-3 min)
4. Copy from Settings → API:
   - Project Reference ID
   - anon public key

---

### **3. Update ONE File**
Edit `/utils/supabase/info.tsx`:

```typescript
export const projectId = "YOUR_PROJECT_ID"
export const publicAnonKey = "YOUR_SUPABASE_ANON_KEY"
```

**That's the ONLY file to change!** ✅

---

### **4. Run 2 SQL Scripts**
Go to Supabase Dashboard → SQL Editor

**Script 1: Create Tables** (in `/DEPLOYMENT_GUIDE_FOR_CLONING.md`)
- Creates: `scripts`, `profiles`, `kv_store_a195e4fb` tables

**Script 2: Set Up Security** (in `/DEPLOYMENT_GUIDE_FOR_CLONING.md`)
- Enables Row Level Security (RLS)
- Allows share links to work

---

### **5. Deploy Edge Function**
```bash
# Install CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref YOUR_PROJECT_ID

# Deploy
supabase functions deploy server

# Set secrets
supabase secrets set SUPABASE_URL=https://YOUR_PROJECT.supabase.co
supabase secrets set SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
```

---

## ✅ Done! Test It:

```bash
pnpm dev
```

Visit `http://localhost:5173` and:
1. Sign up for account ✅
2. Create a script ✅
3. Type something → autosaves ✅
4. Generate share link → works in incognito ✅

---

## 📄 Full Guide

See `/DEPLOYMENT_GUIDE_FOR_CLONING.md` for:
- Detailed SQL scripts
- Troubleshooting
- Production deployment
- Security best practices

---

## 🎯 What Gets Transferred?

### ✅ Included (All Code):
- React components & UI
- Editor functionality
- Authentication logic
- Database schema
- Backend API code

### ⚠️ NOT Included (Fresh Start):
- User accounts
- Script data
- Supabase configuration

**This is normal!** Each person gets their own isolated instance.

---

## 💰 Cost: FREE

- Supabase Free Tier: Perfect for personal use
- 500 MB database
- 50,000 monthly users
- Edge Functions included

---

## 🚨 Common Issues

**"Failed to fetch"**
→ Check `/utils/supabase/info.tsx` credentials

**"RLS policy violation"**
→ Re-run SQL Script 2 (security policies)

**"Share links don't work"**
→ Run this in SQL Editor:
```sql
CREATE POLICY "Enable read access for publicly shared scripts"
ON scripts FOR SELECT
USING (sharing_public = true);
```

---

## 📞 Help

- Full guide: `/DEPLOYMENT_GUIDE_FOR_CLONING.md`
- API docs: `/DATABASE_AND_API_DOCUMENTATION.md`
- Email setup: `/EMAIL_SERVICE_SETUP_GUIDE.md`

---

**YES, it's easily clonable!** ✅  
Your partner will have their own independent Penship instance in 30-45 minutes.
