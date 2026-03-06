# 🎬 PENSHIP - Professional Screenplay Writing App

A comprehensive screenplay writing application built with React, TypeScript, and Supabase.

---

## ⚡ QUICK START

### 🚨 IMPORTANT: Database Setup Required

Before using the app, you need to create the database tables:

1. **Open**: [Supabase Dashboard](https://supabase.com/dashboard)
2. **Go to**: SQL Editor
3. **Run**: The script from `/QUICK_FIX.md`
4. **Done**: Tables created, RLS enabled, ready to use!

**See `/START_HERE.md` for detailed instructions.**

---

## ✨ FEATURES

### 📝 Core Writing Features
- **Single Infinite Page Editor** - No pagination, infinite vertical scroll
- **Block-Based Structure** - Scene, Action, Character, Dialogue, Parenthetical, Transition
- **Auto-Save** - Every 1 second to local storage + cloud
- **Offline Mode** - Full functionality without internet (IndexedDB)
- **Cross-Device Sync** - Access your scripts from any device
- **Title Page Editor** - Professional screenplay title pages

### 🌍 Advanced Features
- **11 Language Support** - English, Hindi, Tamil, Telugu, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Urdu
- **Transliteration** - Type in English, get native script
- **Version History** - Track changes and restore previous versions
- **Copyright Protection** - Blockchain-based timestamp proof
- **PDF Export** - Industry-standard screenplay format
- **Script Sharing** - Public sharing with view/edit permissions

### 🎨 Customization
- **Dark/Light Theme** - Cinematic dark theme with blue tints
- **Font Selection** - Courier Prime, Courier New, Times New Roman, Arial, Helvetica
- **Font Size** - 10pt to 18pt
- **Mobile Responsive** - Full-featured mobile editor

### 🔐 Security
- **User Authentication** - Supabase Auth with email/password
- **Row Level Security** - Database-enforced data isolation
- **Encrypted Cloud Storage** - HTTPS for all connections
- **Local Backup** - IndexedDB for offline access

---

## 🏗️ ARCHITECTURE

### Tech Stack
```
Frontend:  React 18 + TypeScript + Vite
Database:  Supabase (PostgreSQL)
Storage:   IndexedDB (offline) + Supabase (cloud)
Styling:   Tailwind CSS v4
Auth:      Supabase Auth
```

### Architecture Diagram
```
┌─────────────────────────────────────────┐
│         PENSHIP APPLICATION              │
│                                          │
│  ┌──────────┐        ┌──────────┐      │
│  │ Browser  │◄──────►│IndexedDB │      │
│  │ Frontend │ Offline│ (Local)  │      │
│  └────┬─────┘        └──────────┘      │
│       │                                  │
│       │ Direct Access                   │
│       │ (with RLS)                      │
│       ▼                                  │
│  ┌─────────────────────────────┐       │
│  │  Supabase PostgreSQL        │       │
│  │  ┌──────────┐               │       │
│  │  │ scripts  │ Your data     │       │
│  │  │ profiles │               │       │
│  │  └──────────┘               │       │
│  │  🔒 Protected by RLS        │       │
│  └─────────────────────────────┘       │
└─────────────────────────────────────────┘
```

### Data Flow
```
User Action: Create/Edit Script
     ↓
1. Save to IndexedDB (instant, local)
     ↓
2. Sync to Supabase (cloud backup)
     ↓
3. Supabase validates JWT token
     ↓
4. PostgreSQL checks RLS policy
     ↓
5. Data saved if authorized ✅
```

---

## 📁 PROJECT STRUCTURE

```
/src
  /app
    /components       - React components
      /editor         - Editor-specific components
      /landing        - Landing page components
      /ui             - Reusable UI components
    /pages            - Page components
      Dashboard.tsx   - Script management
      Editor.tsx      - Main editor
      Auth.tsx        - Authentication
  /contexts           - React contexts (Auth, Theme, Encryption)
  /hooks              - Custom React hooks
  /integrations
    /supabase         - Supabase client and types
  /lib                - Utilities
    indexeddb.ts      - IndexedDB operations
    screenplay-utils.ts - Screenplay formatting
    encryption.ts     - Client-side encryption
  /styles             - Global styles
  /types              - TypeScript types

/supabase
  /functions
    /server           - Edge Function (not actively used)

/utils
  /supabase
    info.tsx          - Supabase project config

Documentation Files:
  /START_HERE.md              - Quick start guide
  /QUICK_FIX.md              - 30-second database setup
  /DATABASE_SETUP.md         - Complete database schema
  /SECURITY_SETUP.md         - Security configuration
  /SECURITY_SUMMARY.md       - Security explanation
  /RLS_QUICK_SETUP.md        - Row Level Security guide
```

---

## 🔐 SECURITY

### How It Works
1. **Frontend** uses Supabase anon key (public, safe to expose)
2. **Authentication** via Supabase Auth (JWT tokens)
3. **Authorization** via PostgreSQL Row Level Security (RLS)
4. **Data Isolation** - Users can only access their own scripts
5. **Encryption** - HTTPS for all network traffic

### Is It Safe?
**YES** - as long as RLS is enabled (see `/SECURITY_SUMMARY.md`)

- ✅ Same security model as Netflix, Airbnb, Uber
- ✅ Database-enforced access control
- ✅ Battle-tested PostgreSQL RLS
- ✅ Industry-standard authentication
- ✅ No custom security code = fewer bugs

---

## 🚀 DEPLOYMENT

### Prerequisites
1. Supabase account and project
2. Database tables created (run `/QUICK_FIX.md` script)
3. RLS policies enabled
4. Authentication configured

### Environment Variables
```bash
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Build
```bash
npm install
npm run build
```

### Deploy
Deploy to:
- Vercel
- Netlify
- Cloudflare Pages
- Any static hosting

---

## 📚 DOCUMENTATION

### Setup Guides
- **`/START_HERE.md`** - Complete getting started guide
- **`/QUICK_FIX.md`** - 30-second database setup
- **`/DATABASE_SETUP.md`** - Detailed database schema

### Security Guides
- **`/SECURITY_SUMMARY.md`** - Is it safe? Complete explanation
- **`/SECURITY_SETUP.md`** - Step-by-step security configuration
- **`/RLS_QUICK_SETUP.md`** - Quick RLS explanation

### Architecture Docs
- This README - Overview and quick reference
- Code comments - Inline documentation

---

## 🎯 KEY FEATURES EXPLAINED

### 1. Single Infinite Page Model
- No pagination during editing
- Infinite vertical scroll
- Discrete blocks for each element
- Each block is contentEditable
- Natural writing flow

### 2. Hybrid Storage Strategy
- **IndexedDB**: Local, offline, instant
- **Supabase**: Cloud, sync, cross-device
- Best of both worlds: speed + reliability

### 3. Direct Database Access
- No middleware server needed
- Faster queries (no extra hop)
- Simpler architecture
- RLS handles security

### 4. Transliteration Support
- 11 Indian languages
- Type in English (romanized)
- Get native script output
- Real-time conversion

---

## 🔧 TROUBLESHOOTING

### Error: "Could not find the table 'public.scripts'"
**Solution**: Run the database setup script from `/QUICK_FIX.md`

### Scripts not syncing?
**Check**:
1. Internet connection
2. Supabase project is active
3. RLS policies are enabled
4. Browser console for errors

### Authentication issues?
**Check**:
1. Supabase Auth is enabled
2. Email provider configured (for production)
3. User exists in database
4. JWT token is valid

### RLS blocking access?
**This is actually GOOD!** It means security is working. Make sure:
1. User is authenticated
2. user_id matches auth.uid()
3. Policies are correctly configured

---

## 📊 DATABASE SCHEMA

### scripts table
```sql
id                 UUID PRIMARY KEY
user_id            UUID (Foreign Key → auth.users)
title              TEXT
type               TEXT ('script' or 'super_doc')
content            JSONB (screenplay elements array)
word_count         INTEGER
page_count         INTEGER
created_at         TIMESTAMPTZ
updated_at         TIMESTAMPTZ
copyright_status   TEXT
title_page         JSONB
share_id           TEXT (unique sharing link)
sharing_public     BOOLEAN
sharing_edit       BOOLEAN
```

### profiles table
```sql
id                 UUID PRIMARY KEY
user_id            UUID (Foreign Key → auth.users)
full_name          TEXT
pen_name           TEXT
bio                TEXT
avatar_url         TEXT
profile_pic_url    TEXT
created_at         TIMESTAMPTZ
updated_at         TIMESTAMPTZ
```

---

## 🎨 THEME

### Brand Color
- Primary: `#f4a825` (Orange/Gold)

### Dark Theme
- Cinematic blue-tinted dark mode
- Custom HSL color tokens
- Paper-style editor with proper contrast

### Fonts
- UI: System fonts, Kyiv Type Serif (logo)
- Editor: Courier Prime, Courier New, Times New Roman, Arial, Helvetica

---

## 🤝 CONTRIBUTING

This is a private project, but if you want to contribute:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📝 LICENSE

Proprietary - All rights reserved

---

## 🎬 CREDITS

Built with:
- React + TypeScript
- Vite
- Supabase
- Tailwind CSS
- Lucide Icons
- Shadcn UI Components

---

## 📞 SUPPORT

For issues:
1. Check `/TROUBLESHOOTING_STEPS.md`
2. Check browser console for errors
3. Verify database setup (run `/QUICK_FIX.md`)
4. Check Supabase logs

---

## ✅ CHECKLIST FOR PRODUCTION

- [ ] Database tables created (`/QUICK_FIX.md`)
- [ ] RLS policies enabled
- [ ] Test with multiple user accounts
- [ ] Verify cross-device sync works
- [ ] Test offline mode
- [ ] Configure email provider (for password reset)
- [ ] Set up custom domain (optional)
- [ ] Enable analytics (optional)
- [ ] Set up error tracking (optional)

---

## 🚀 YOU'RE READY!

After running the database setup script, your Penship app is:
- ✅ Fully functional
- ✅ Secure (RLS enabled)
- ✅ Production-ready
- ✅ Offline-capable
- ✅ Cross-device sync

**Start writing amazing screenplays!** 🎥✨
