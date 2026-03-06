# 🎬 PENSHIP - Complete Database & API Documentation

**Version:** 1.0  
**Last Updated:** February 8, 2026  
**Project:** Penship Screenplay Writing Application

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Database Schema](#database-schema)
3. [Authentication System](#authentication-system)
4. [API Endpoints](#api-endpoints)
5. [Frontend Database Access](#frontend-database-access)
6. [Security & RLS Policies](#security--rls-policies)
7. [Storage & Encryption](#storage--encryption)
8. [Error Handling](#error-handling)

---

## 🏗️ Architecture Overview

### **Three-Tier Architecture**

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│   Frontend  │────────▶│  Supabase Edge   │────────▶│  PostgreSQL │
│  (React)    │         │  Function Server │         │  Database   │
│             │         │   (Hono API)     │         │             │
└─────────────┘         └──────────────────┘         └─────────────┘
       │                                                      │
       │                                                      │
       └─────────── Direct Supabase Client ─────────────────┘
                    (For specific operations)
```

### **Technology Stack**

- **Frontend:** React + TypeScript + Vite
- **Backend:** Deno + Hono (Supabase Edge Function)
- **Database:** Supabase PostgreSQL
- **Auth:** Supabase Auth (JWT tokens)
- **Storage:** Hybrid (IndexedDB for offline + Supabase for cloud)
- **Email:** Brevo (for password reset)

### **Data Flow**

1. **Autosave Operations:** Frontend → Direct Supabase Client → Database
2. **Authentication:** Frontend → Supabase Auth → Database
3. **Legacy/Complex Operations:** Frontend → Edge Function Server → Database
4. **Public Sharing:** Direct database access (no auth required)

---

## 🗄️ Database Schema

### **Table: `scripts`**

Primary table for storing screenplay documents.

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key, auto-generated |
| `user_id` | UUID | Foreign key to auth.users |
| `title` | TEXT | Script title |
| `type` | TEXT | `'script'` or `'super_doc'` |
| `content` | JSONB | Array of screenplay blocks |
| `word_count` | INTEGER | Total word count |
| `page_count` | INTEGER | Total page count |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last modification timestamp |
| `last_synced_at` | TIMESTAMP | Last cloud sync timestamp |
| `share_id` | TEXT | Unique share token (UUID) |
| `sharing_public` | BOOLEAN | Whether script is publicly shared |
| `sharing_edit` | BOOLEAN | Whether shared users can edit |
| `title_page` | JSONB | Title page metadata |
| `versions` | JSONB | Version history array |
| `copyright_status` | TEXT | Copyright registration status |
| `copyright_proof_hash` | TEXT | SHA-256 hash for copyright |
| `copyright_timestamp` | TIMESTAMP | Copyright registration date |
| `salt` | TEXT | Encryption salt (unused) |
| `iv` | TEXT | Initialization vector (unused) |
| `auth_tag` | TEXT | Authentication tag (unused) |
| `ciphertext` | TEXT | Encrypted content (unused) |

**Indexes:**
- Primary Key: `id`
- Index on: `user_id` (for user's scripts query)
- Unique Index on: `share_id` (for share links)

---

### **Table: `profiles`**

User profile information (extends Supabase auth.users).

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key, auto-generated |
| `user_id` | UUID | Foreign key to auth.users |
| `full_name` | TEXT | User's full name |
| `pen_name` | TEXT | Writer's pen name |
| `bio` | TEXT | User biography |
| `avatar_url` | TEXT | Profile picture URL |
| `profile_pic_url` | TEXT | Alternative profile pic URL |
| `created_at` | TIMESTAMP | Profile creation date |
| `updated_at` | TIMESTAMP | Last profile update |

**Indexes:**
- Primary Key: `id`
- Unique Index on: `user_id`

---

### **Table: `kv_store_a195e4fb`**

Legacy key-value store (being phased out).

| Column | Type | Description |
|--------|------|-------------|
| `key` | TEXT | Primary key |
| `value` | JSONB | Stored value |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

**Note:** This table was used before we migrated to the structured `scripts` table. Still used by legacy backend endpoints.

---

## 🔐 Authentication System

### **Sign Up Flow**

1. **Frontend** calls `/server/signup`
2. **Backend** validates email/password
3. **Backend** creates user via `supabase.auth.admin.createUser()`
4. User is auto-confirmed (no email verification)
5. Profile created in `kv_store_a195e4fb`
6. Returns user object with JWT token

### **Sign In Flow**

1. **Frontend** calls `supabase.auth.signInWithPassword()` directly
2. Supabase validates credentials
3. Returns session with access_token
4. Access token stored in localStorage
5. Auto-refresh token mechanism active

### **Password Reset Flow**

1. **Frontend** calls `/server/reset-password`
2. **Backend** generates temporary 12-character password
3. **Backend** updates user password
4. **Backend** sends email via Brevo API
5. User signs in with temporary password
6. Frontend prompts to set new password

### **JWT Token Structure**

```json
{
  "sub": "user-uuid-here",
  "email": "user@example.com",
  "aud": "authenticated",
  "role": "authenticated",
  "iat": 1234567890,
  "exp": 1234571490
}
```

**Token Expiry:** 1 hour  
**Refresh Token Expiry:** 30 days  
**Auto-refresh:** Enabled in Supabase client

---

## 🌐 API Endpoints

### **Base URL**

```
https://{projectId}.supabase.co/functions/v1/server
```

**Authorization Header:**
```
Authorization: Bearer {access_token}
```

---

### **1. Health & Diagnostic Endpoints**

#### `GET /health`
Check server status.

**Request:**
```bash
curl https://{projectId}.supabase.co/functions/v1/server/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-02-08T10:30:00.000Z",
  "service": "Penship API v1.0"
}
```

---

#### `GET /check-brevo`
Check Brevo email service configuration.

**Request:**
```bash
curl https://{projectId}.supabase.co/functions/v1/server/check-brevo
```

**Response (Success):**
```json
{
  "configured": true,
  "apiKeyValid": true,
  "account": {
    "email": "your@email.com",
    "firstName": "Your",
    "lastName": "Name",
    "companyName": "Company"
  },
  "senders": {
    "total": 2,
    "verified": 2,
    "hasPenshipSender": true,
    "list": [
      {
        "email": "noreply@penship.app",
        "name": "Penship",
        "active": true
      }
    ]
  },
  "recommendation": "Configuration looks good!"
}
```

---

#### `GET /test-auth`
Test JWT token authentication.

**Request:**
```bash
curl -H "Authorization: Bearer {access_token}" \
  https://{projectId}.supabase.co/functions/v1/server/test-auth
```

**Response (Success):**
```json
{
  "success": true,
  "userId": "uuid-here",
  "message": "Authentication working correctly!"
}
```

**Response (Failure):**
```json
{
  "success": false,
  "error": "Authentication failed",
  "message": "Check server logs for details"
}
```

---

### **2. Authentication Endpoints**

#### `POST /signup`
Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "secure-password",
  "fullName": "John Doe"
}
```

**Response (Success):**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "full_name": "John Doe"
  }
}
```

**Response (Error):**
```json
{
  "error": "Email already registered"
}
```

**Validation Rules:**
- Email must be valid format
- Password minimum 6 characters
- Full name optional

---

#### `POST /reset-password`
Request password reset (generates temporary password).

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (Success - Email Sent):**
```json
{
  "success": true,
  "message": "Password reset email has been sent successfully! Please check your inbox.",
  "emailSent": true
}
```

**Response (Success - Email Failed, Dev Mode):**
```json
{
  "success": true,
  "message": "Password reset successful, but email could not be sent",
  "emailSent": false,
  "tempPassword": "abc123xyz456"
}
```

**Security Note:** Always returns success even if email doesn't exist (prevents user enumeration).

---

### **3. Script Management Endpoints**

#### `GET /scripts`
Get all scripts for authenticated user.

**Request:**
```bash
curl -H "Authorization: Bearer {access_token}" \
  https://{projectId}.supabase.co/functions/v1/server/scripts
```

**Response:**
```json
[
  {
    "id": "script-uuid-1",
    "user_id": "user-uuid",
    "title": "My First Screenplay",
    "type": "script",
    "content": [
      {
        "id": "block-uuid-1",
        "type": "scene",
        "content": "INT. COFFEE SHOP - DAY",
        "language": "en"
      }
    ],
    "word_count": 1250,
    "page_count": 5,
    "created_at": "2026-01-15T10:00:00.000Z",
    "updated_at": "2026-02-08T10:30:00.000Z",
    "copyright_status": null,
    "language": "en",
    "is_shared": false
  }
]
```

**Note:** Scripts are sorted by `updated_at` (most recent first).

---

#### `POST /scripts`
Create a new script.

**Request:**
```json
{
  "id": "optional-uuid",
  "title": "New Screenplay",
  "type": "script",
  "content": [],
  "word_count": 0,
  "page_count": 0,
  "language": "en"
}
```

**Response:**
```json
{
  "id": "script-uuid",
  "user_id": "user-uuid",
  "title": "New Screenplay",
  "type": "script",
  "content": [],
  "word_count": 0,
  "page_count": 0,
  "created_at": "2026-02-08T10:30:00.000Z",
  "updated_at": "2026-02-08T10:30:00.000Z",
  "copyright_status": null,
  "language": "en",
  "is_shared": false
}
```

---

#### `GET /scripts/:id`
Get a single script by ID.

**Request:**
```bash
curl -H "Authorization: Bearer {access_token}" \
  https://{projectId}.supabase.co/functions/v1/server/scripts/{script-id}
```

**Response:**
```json
{
  "id": "script-uuid",
  "user_id": "user-uuid",
  "title": "My Screenplay",
  "type": "script",
  "content": [...],
  "word_count": 1250,
  "page_count": 5,
  "created_at": "2026-01-15T10:00:00.000Z",
  "updated_at": "2026-02-08T10:30:00.000Z"
}
```

**Error Response:**
```json
{
  "error": "Script not found"
}
```

---

#### `PUT /scripts/:id`
Update an existing script.

**Request:**
```json
{
  "title": "Updated Title",
  "content": [...],
  "word_count": 1500,
  "page_count": 6
}
```

**Response:**
```json
{
  "id": "script-uuid",
  "user_id": "user-uuid",
  "title": "Updated Title",
  "content": [...],
  "word_count": 1500,
  "page_count": 6,
  "updated_at": "2026-02-08T10:35:00.000Z"
}
```

**Note:** `id` and `user_id` cannot be changed.

---

#### `DELETE /scripts/:id`
Delete a script and all its versions.

**Request:**
```bash
curl -X DELETE \
  -H "Authorization: Bearer {access_token}" \
  https://{projectId}.supabase.co/functions/v1/server/scripts/{script-id}
```

**Response:**
```json
{
  "success": true
}
```

**Side Effects:**
- Deletes all version history
- Updates user's script count
- Removes share links

---

### **4. Version History Endpoints**

#### `POST /scripts/:id/versions`
Save a version of the script.

**Request:**
```json
{
  "content": [...],
  "label": "First Draft Complete"
}
```

**Response:**
```json
{
  "id": "version-uuid",
  "script_id": "script-uuid",
  "user_id": "user-uuid",
  "version_number": 1,
  "content": [...],
  "created_at": "2026-02-08T10:40:00.000Z",
  "label": "First Draft Complete"
}
```

---

#### `GET /scripts/:id/versions`
Get all versions for a script.

**Request:**
```bash
curl -H "Authorization: Bearer {access_token}" \
  https://{projectId}.supabase.co/functions/v1/server/scripts/{script-id}/versions
```

**Response:**
```json
[
  {
    "id": "version-uuid-2",
    "script_id": "script-uuid",
    "user_id": "user-uuid",
    "version_number": 2,
    "content": [...],
    "created_at": "2026-02-08T10:45:00.000Z",
    "label": "Second Draft"
  },
  {
    "id": "version-uuid-1",
    "script_id": "script-uuid",
    "user_id": "user-uuid",
    "version_number": 1,
    "content": [...],
    "created_at": "2026-02-08T10:40:00.000Z",
    "label": "First Draft Complete"
  }
]
```

**Note:** Versions are sorted by `version_number` (descending).

---

### **5. Sharing Endpoints** (DEPRECATED)

**⚠️ IMPORTANT:** Share functionality now uses direct database access instead of API endpoints. See [Frontend Database Access](#frontend-database-access) section.

---

## 🔌 Frontend Database Access

### **Supabase Client Setup**

```typescript
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '/utils/supabase/info';

const SUPABASE_URL = `https://${projectId}.supabase.co`;

export const supabase = createClient(SUPABASE_URL, publicAnonKey, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
```

---

### **Autosave Operation**

**Location:** `src/app/components/editor/ScriptEditor.tsx`

```typescript
const saveToSupabase = async (elements: ScriptElement[]) => {
  if (!currentUser?.id || !currentScriptId) return;

  try {
    const { data, error } = await supabase
      .from('scripts')
      .update({
        content: elements,
        word_count: calculateWordCount(elements),
        page_count: calculatePageCount(elements),
        updated_at: new Date().toISOString(),
        last_synced_at: new Date().toISOString(),
      })
      .eq('id', currentScriptId)
      .eq('user_id', currentUser.id)
      .select()
      .single();

    if (error) throw error;
    console.log('✅ Autosave successful');
  } catch (error) {
    console.error('❌ Autosave failed:', error);
  }
};
```

**Trigger:** Debounced after 2 seconds of inactivity.

---

### **Load User Scripts**

```typescript
const loadScripts = async () => {
  const { data, error } = await supabase
    .from('scripts')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error loading scripts:', error);
    return;
  }

  setScripts(data);
};
```

---

### **Share Functionality**

#### **Generate Share Link**

**Location:** `src/app/components/ShareDialog.tsx`

```typescript
const generateShareLink = async () => {
  const shareToken = crypto.randomUUID();
  
  const { error } = await supabase
    .from('scripts')
    .update({
      share_id: shareToken,
      sharing_public: true,
    })
    .eq('id', scriptId)
    .eq('user_id', userId);

  if (error) throw error;
  
  setShareToken(shareToken);
  const shareUrl = `${window.location.origin}/shared/${shareToken}`;
  return shareUrl;
};
```

---

#### **Toggle Sharing On/Off**

```typescript
const toggleSharing = async (enabled: boolean) => {
  const { error } = await supabase
    .from('scripts')
    .update({ sharing_public: enabled })
    .eq('id', scriptId)
    .eq('user_id', userId);

  if (error) throw error;
};
```

---

#### **Revoke Share Link**

```typescript
const revokeShareLink = async () => {
  const { error } = await supabase
    .from('scripts')
    .update({
      share_id: null,
      sharing_public: false,
    })
    .eq('id', scriptId)
    .eq('user_id', userId);

  if (error) throw error;
};
```

---

#### **View Shared Script (Public Access)**

**Location:** `src/app/pages/SharedView.tsx`

```typescript
const fetchSharedScript = async (token: string) => {
  const { data, error } = await supabase
    .from('scripts')
    .select('*')
    .eq('share_id', token)
    .eq('sharing_public', true)
    .maybeSingle();

  if (error || !data) {
    throw new Error('Script not available');
  }

  return data;
};
```

**Note:** This query works for anonymous users (no authentication required).

---

## 🔒 Security & RLS Policies

### **Row Level Security (RLS)**

All tables have RLS enabled. Policies control access at the database level.

---

### **Policy: User Scripts Access**

```sql
-- Users can only see their own scripts
CREATE POLICY "Users can view own scripts"
ON scripts FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own scripts
CREATE POLICY "Users can insert own scripts"
ON scripts FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own scripts
CREATE POLICY "Users can update own scripts"
ON scripts FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own scripts
CREATE POLICY "Users can delete own scripts"
ON scripts FOR DELETE
USING (auth.uid() = user_id);
```

---

### **Policy: Public Shared Scripts**

```sql
-- Anyone can view publicly shared scripts (anonymous access)
CREATE POLICY "Enable read access for publicly shared scripts"
ON scripts FOR SELECT
USING (sharing_public = true);
```

**⚠️ CRITICAL:** This policy allows incognito/anonymous users to view shared scripts.

**To Apply:**
1. Go to Supabase Dashboard → SQL Editor
2. Run the SQL from `/SHARED_SCRIPTS_RLS_POLICY.sql`
3. Verify with: `SELECT * FROM pg_policies WHERE tablename = 'scripts';`

---

### **Policy: User Profiles**

```sql
-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = user_id);
```

---

## 💾 Storage & Encryption

### **Hybrid Storage Strategy**

| Storage Type | Purpose | Sync |
|--------------|---------|------|
| **IndexedDB** | Offline cache, fast reads | Read-first |
| **Supabase** | Cloud backup, cross-device | Write-through |

### **Data Flow**

1. **Load:** Check IndexedDB → Fetch from Supabase → Update IndexedDB
2. **Save:** Update IndexedDB → Debounced sync to Supabase
3. **Offline:** All operations on IndexedDB, queue sync for later

---

### **IndexedDB Schema**

**Database Name:** `penship-db`  
**Version:** 1

**Object Store: `scripts`**
- Key Path: `id`
- Indexes: `user_id`, `updated_at`

**Object Store: `offline-queue`**
- Key Path: `id`
- Stores pending sync operations

---

### **Encryption (Planned, Not Implemented)**

The database has columns for encryption:
- `salt` - For key derivation
- `iv` - Initialization vector
- `auth_tag` - Authentication tag
- `ciphertext` - Encrypted content

**Current Status:** Not implemented. Content stored in plaintext in `content` column.

---

## ⚠️ Error Handling

### **HTTP Status Codes**

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful operation |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid JWT token |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side error |

---

### **Error Response Format**

```json
{
  "error": "Human-readable error message",
  "details": "Optional technical details",
  "code": "ERROR_CODE"
}
```

---

### **Common Errors**

#### **Authentication Errors**

```json
{
  "error": "Unauthorized",
  "message": "Invalid or missing JWT token"
}
```

**Causes:**
- No Authorization header
- Expired JWT token
- Invalid token format
- User deleted

**Solution:**
- Refresh token via `supabase.auth.refreshSession()`
- Sign in again

---

#### **RLS Policy Errors**

```json
{
  "error": "Failed to load the shared script. Please check the database policies.",
  "code": "42501"
}
```

**Causes:**
- Missing RLS policy for anonymous access
- User trying to access another user's private script

**Solution:**
- Run RLS policy SQL from `/SHARED_SCRIPTS_RLS_POLICY.sql`

---

#### **Database Connection Errors**

```json
{
  "error": "Failed to fetch scripts",
  "details": "Connection timeout"
}
```

**Causes:**
- Network issues
- Supabase service down
- Invalid database credentials

**Solution:**
- Check network connection
- Verify Supabase project status
- Check environment variables

---

## 📊 Data Models

### **ScriptElement Interface**

```typescript
interface ScriptElement {
  id: string;              // UUID
  type: ElementType;       // 'scene' | 'action' | 'character' | 'dialogue' | 'parenthetical'
  content: string;         // Text content
  language?: string;       // 'en' | 'ta' | 'te' | 'hi'
  metadata?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
  };
}
```

---

### **Script Interface**

```typescript
interface Script {
  id: string;
  user_id: string;
  title: string;
  type: 'script' | 'super_doc';
  content: ScriptElement[];
  word_count: number;
  page_count: number;
  created_at: string;      // ISO 8601
  updated_at: string;      // ISO 8601
  last_synced_at?: string; // ISO 8601
  share_id?: string;       // UUID for sharing
  sharing_public: boolean;
  sharing_edit: boolean;
  language: string;        // Default 'en'
  title_page?: {
    title: string;
    written_by: string;
    contact: string;
  };
  versions?: Version[];
  copyright_status?: string;
  copyright_proof_hash?: string;
  copyright_timestamp?: string;
}
```

---

### **User Profile Interface**

```typescript
interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  pen_name?: string;
  bio?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}
```

---

## 🔧 Environment Variables

### **Required Variables**

```bash
# Supabase Configuration
SUPABASE_URL=https://{project-id}.supabase.co
SUPABASE_ANON_KEY={public-anon-key}
SUPABASE_SERVICE_ROLE_KEY={service-role-key}  # Backend only!
SUPABASE_DB_URL=postgresql://...

# Email Service (Brevo)
BREVO_API_KEY={brevo-api-key}

# Environment
ENVIRONMENT=development  # or 'production'
```

### **Security Notes**

⚠️ **NEVER** expose `SUPABASE_SERVICE_ROLE_KEY` to frontend!
- Service role key bypasses RLS
- Only use in backend/edge functions
- Frontend uses `SUPABASE_ANON_KEY`

---

## 📈 Performance Optimization

### **Query Optimization**

1. **Indexes:** All queries use indexed columns (`user_id`, `share_id`)
2. **Pagination:** Not yet implemented (future enhancement)
3. **Caching:** IndexedDB acts as local cache

### **Autosave Debouncing**

```typescript
const AUTOSAVE_DELAY = 2000; // 2 seconds
const debouncedSave = debounce(saveToSupabase, AUTOSAVE_DELAY);
```

### **Offline Queue**

```typescript
// Queue operations when offline
if (!navigator.onLine) {
  await queueOperation({
    type: 'update',
    table: 'scripts',
    data: {...}
  });
}

// Sync when back online
window.addEventListener('online', syncOfflineQueue);
```

---

## 🐛 Debugging Tips

### **Enable Verbose Logging**

```typescript
// In Supabase client
const supabase = createClient(url, key, {
  auth: {
    debug: true  // Enable auth debug logs
  }
});
```

### **Check JWT Token**

```typescript
const { data: { session } } = await supabase.auth.getSession();
console.log('Current token:', session?.access_token);
console.log('Token expires at:', new Date(session?.expires_at * 1000));
```

### **Test RLS Policies**

```sql
-- Test as authenticated user
SET LOCAL role TO authenticated;
SET LOCAL request.jwt.claims TO '{"sub": "user-uuid-here"}';

-- Try to query scripts
SELECT * FROM scripts WHERE user_id = 'user-uuid-here';

-- Test as anonymous user
SET LOCAL role TO anon;
SELECT * FROM scripts WHERE sharing_public = true;
```

---

## 📞 Support & Troubleshooting

### **Common Issues**

1. **"Script Not Available" in shared link**
   - Solution: Run RLS policy SQL

2. **"Unauthorized" errors**
   - Solution: Check JWT token expiry, refresh session

3. **Autosave not working**
   - Solution: Check network tab, verify RLS policies

4. **Email not sending**
   - Solution: Verify BREVO_API_KEY, check IP restrictions

---

## 🔄 Migration Notes

### **From KV Store to Scripts Table**

The project is migrating from `kv_store_a195e4fb` to structured `scripts` table:

**Old:** `kv.set('script:userId:scriptId', data)`  
**New:** `supabase.from('scripts').insert(data)`

**Migration Status:**
- ✅ Autosave: Using `scripts` table
- ✅ Share: Using `scripts` table
- ⚠️ Legacy endpoints: Still use KV store

---

## 📝 Changelog

### **v1.0 (February 2026)**
- ✅ Migrated share functionality to direct DB access
- ✅ Removed JWT dependencies from sharing
- ✅ Added RLS policy for anonymous shared access
- ✅ Implemented autosave with debouncing
- ✅ Added comprehensive error logging

---

## 🎯 Future Enhancements

- [ ] Pagination for script lists
- [ ] Real-time collaboration
- [ ] End-to-end encryption
- [ ] Advanced search/filtering
- [ ] Export to Final Draft format
- [ ] Integration with cloud storage (Dropbox, Google Drive)

---

**Document End** | Last Updated: February 8, 2026 | Version 1.0
