# Penship API Server

Complete backend for the Penship screenplay writing application.

## Features

✅ **Authentication**
- User signup with email auto-confirmation
- Sign in via Supabase Auth (client-side)
- Password reset with temporary passwords

✅ **Script Management**
- Create, read, update, delete scripts
- Auto-save with conflict detection
- Word and page count tracking
- Multi-language support

✅ **Version History**
- Save unlimited versions
- Restore previous versions
- Label versions with custom names

✅ **Sharing**
- Generate public share links
- Track access count
- Revoke share links anytime

✅ **User Profiles**
- Store user preferences
- Track script count
- Update profile information

## API Endpoints

### Authentication

**POST** `/server/signup`
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

**POST** `/server/reset-password`
```json
{
  "email": "user@example.com"
}
```

### Scripts

**GET** `/server/scripts`  
Headers: `Authorization: Bearer <token>`

**POST** `/server/scripts`
```json
{
  "title": "My Screenplay",
  "type": "script",
  "language": "en",
  "content": []
}
```

**GET** `/server/scripts/:id`  
**PUT** `/server/scripts/:id`  
**DELETE** `/server/scripts/:id`

### Version History

**GET** `/server/scripts/:id/versions`  
**POST** `/server/scripts/:id/versions`
```json
{
  "content": [],
  "label": "Before major changes"
}
```

### Sharing

**POST** `/server/scripts/:id/share`  
Returns: `{ "share_token": "uuid" }`

**GET** `/server/shared/:token` (Public - no auth required)

**DELETE** `/server/scripts/:id/share`

### Profile

**GET** `/server/profile`  
**PUT** `/server/profile`
```json
{
  "full_name": "John Doe"
}
```

## Database Structure

Uses Supabase KV Store with the following key patterns:

- `user:{userId}:profile` - User profile data
- `script:{userId}:{scriptId}` - Script data
- `version:{userId}:{scriptId}:{versionNumber}` - Version history
- `share:{shareToken}` - Share link metadata

## Environment Variables

Required in Supabase Edge Function environment:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ANON_KEY`

## Testing

Health check:
```bash
curl https://enwtupzpimqjlqmpoglf.supabase.co/functions/v1/server/health
```

## Deployment

The function is automatically deployed when pushed to the Supabase project.

Monitor logs:
```bash
supabase functions logs make-server
```

## Security

- All authenticated endpoints require valid JWT token
- Passwords are hashed by Supabase Auth
- User data is isolated by user ID
- Share links can be revoked at any time
- Proper CORS headers for browser access
