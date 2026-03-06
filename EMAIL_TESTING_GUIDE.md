# 📧 Penship Email System Testing Guide

## Overview
This guide will help you verify that the Brevo email integration is working correctly after disabling IP address restrictions.

---

## ✅ Pre-Test Checklist

Before testing, ensure:

1. **Brevo IP Restriction is DISABLED**
   - Visit: https://app.brevo.com/security/authorised_ips
   - Ensure "IP Address Restriction" toggle is OFF
   - This allows API calls from any IP address

2. **BREVO_API_KEY is set**
   - The API key is already configured in your Supabase environment
   - Verify at: https://app.brevo.com/settings/keys/api

3. **Sender Email is Verified**
   - Default sender: `noreply@penship.app`
   - Check verified senders at: https://app.brevo.com/senders

---

## 🧪 Test Procedure

### Test 1: Password Reset Email Delivery

1. **Navigate to Password Reset**
   - Go to your Penship app
   - Click "Forgot Password?" on the login page

2. **Request Password Reset**
   - Enter a valid email address of an existing user
   - Click "Reset Password"

3. **Check Server Logs**
   - Open browser DevTools Console (F12)
   - Look for these log messages:
     ```
     🔐 Initiating password reset for: user@example.com
     📬 Password reset response: {success: true, emailSent: true, ...}
     ✅ Email sent successfully via Brevo
     ```

4. **Verify Success Notification**
   - You should see a green toast notification:
     - Title: "✅ Password Reset Email Sent!"
     - Description: "Check your inbox for a temporary password..."
   - Duration: 8 seconds

5. **Check Your Email Inbox**
   - Open the email inbox for the account you tested
   - Look for an email from "Penship <noreply@penship.app>"
   - Subject: "Your Penship Temporary Password"
   - Verify the email contains:
     - Professional HTML formatting with Penship branding (#f4a825 gold)
     - A temporary password in a highlighted box
     - Clear instructions for next steps
     - Security warning about changing password

---

### Test 2: Verify Server-Side Logging

1. **Open Supabase Edge Function Logs**
   - Go to: https://supabase.com/dashboard/project/[YOUR_PROJECT_ID]/functions
   - Click on the "server" function
   - Open the "Logs" tab

2. **Look for Success Indicators**
   ```
   🔐 Password reset request received
   📧 Password reset requested for: user@example.com
   ✅ User found: [user-id]
   🔑 Temporary password generated (length: 12)
   ✅ Password updated in database for user: [user-id]
   📤 Attempting to send email via Brevo...
      Recipient: user@example.com
      Sender: noreply@penship.app
   📬 Brevo API response status: 201 Created
   ✅ Email sent successfully via Brevo!
      Message ID: [brevo-message-id]
      Recipient: user@example.com
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ✅ PASSWORD RESET COMPLETE
      Email: user@example.com
      Email Sent: YES ✅
      Temp Password Generated: YES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ```

3. **If Email Fails, Look for Error Messages**
   - Status codes 4xx or 5xx from Brevo
   - Error messages about IP restrictions, authentication, or sender verification
   - Detailed error responses from Brevo API

---

### Test 3: Complete Password Reset Flow

1. **Check Email and Copy Temporary Password**
   - Open the password reset email
   - Copy the 12-character temporary password

2. **Sign In with Temporary Password**
   - Go back to Penship login page
   - Enter your email and the temporary password
   - Click "Sign in"

3. **Verify Password Change Prompt**
   - After signing in, you should see a toast notification:
     - "You're using a temporary password. Please change it in your Profile settings."
   - A modal dialog may appear prompting you to change your password

4. **Change Your Password**
   - Navigate to Profile → Security
   - Enter the temporary password as "Current Password"
   - Enter a new secure password
   - Click "Update Password"
   - Verify success message

5. **Sign Out and Sign In Again**
   - Sign out of Penship
   - Sign in with your NEW password (not the temporary one)
   - Verify successful login without password change prompts

---

## 📊 Expected Results

### ✅ Success Indicators

| Check | Expected Result |
|-------|----------------|
| Frontend Toast | Green success toast with "✅ Password Reset Email Sent!" |
| Browser Console | Logs showing `emailSent: true` |
| Server Logs | "✅ Email sent successfully via Brevo!" |
| Brevo API Response | Status 201 with messageId |
| Email Delivery | Email arrives within 1-2 minutes |
| Email Content | Professional HTML with temporary password |
| Login with Temp Password | Successfully authenticates |
| Password Change Prompt | Shows after login with temp password |
| New Password Login | Works after changing password |

### ❌ Failure Indicators

| Issue | What to Check |
|-------|--------------|
| Orange dev mode toast | IP restriction may still be enabled |
| 401 Unauthorized | API key is invalid or expired |
| 403 Forbidden | Sender email not verified in Brevo |
| No email received | Check spam folder, verify email address exists |
| tempPassword in response | Email sending failed (dev mode fallback) |

---

## 🔍 Troubleshooting

### Problem: Still Getting Development Mode Toast

**Symptoms:**
- Orange toast showing temporary password
- `emailSent: false` in logs
- Server logs show Brevo error

**Solutions:**
1. Double-check IP restriction is disabled:
   - https://app.brevo.com/security/authorised_ips
   - Toggle should be OFF (grey)

2. Verify API key is correct:
   - Get new key from: https://app.brevo.com/settings/keys/api
   - Update in Supabase: https://supabase.com/dashboard/project/[PROJECT]/settings/functions
   - Look for `BREVO_API_KEY` secret

3. Check sender email verification:
   - Go to: https://app.brevo.com/senders
   - Ensure `noreply@penship.app` or your domain is verified
   - If not verified, you may need to use a different sender email

### Problem: Email Not Received

**Possible Causes:**
1. Email in spam folder
2. Email address doesn't exist in system
3. Brevo daily sending limit reached
4. Email provider blocking incoming mail

**Solutions:**
- Check spam/junk folder
- Verify user account exists (try with a different test account)
- Check Brevo dashboard for sending statistics
- Try with different email provider (Gmail, Outlook, etc.)

### Problem: 401 Unauthorized from Brevo

**Solution:**
- API key is invalid or revoked
- Generate new API key at: https://app.brevo.com/settings/keys/api
- Update `BREVO_API_KEY` in Supabase Edge Function secrets

### Problem: 403 Forbidden from Brevo

**Solution:**
- Sender email not verified
- Add and verify sender at: https://app.brevo.com/senders
- Or change sender email in `/supabase/functions/server/index.tsx` (line 274)

---

## 📈 Monitoring Email Delivery

### Brevo Dashboard
- View real-time statistics: https://app.brevo.com/statistics
- Check email logs: https://app.brevo.com/email-logs
- Monitor bounce rates and delivery success

### Supabase Logs
- Monitor Edge Function logs for detailed request/response data
- Set up alerts for failed email attempts (optional)

---

## 🎯 Quick Test Commands

### Test with curl (Optional)
```bash
curl -X POST https://[PROJECT_ID].supabase.co/functions/v1/server/reset-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [SUPABASE_ANON_KEY]" \
  -d '{"email":"test@example.com"}'
```

Expected response when working:
```json
{
  "success": true,
  "message": "Password reset email has been sent successfully! Please check your inbox.",
  "emailSent": true
}
```

---

## 📝 Test Results Log

Document your test results:

**Date:** _____________

**Test 1: Password Reset Request**
- [ ] Success toast appeared
- [ ] Logs show emailSent: true
- [ ] No errors in console

**Test 2: Email Received**
- [ ] Email arrived in inbox
- [ ] HTML formatting correct
- [ ] Temporary password visible
- [ ] Time to receive: _______ minutes

**Test 3: Complete Flow**
- [ ] Logged in with temp password
- [ ] Password change prompt appeared
- [ ] Changed password successfully
- [ ] New password works

**Overall Status:** ✅ PASS / ❌ FAIL

**Notes:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

## 🎉 Success Criteria

Your email system is working correctly when:

1. ✅ Password reset requests show green success toast
2. ✅ Server logs show "Email sent successfully via Brevo!"
3. ✅ Emails arrive within 1-2 minutes
4. ✅ Email content is professionally formatted
5. ✅ Temporary passwords work for login
6. ✅ Password change flow works smoothly
7. ✅ No development mode toasts appear

---

## 📞 Support Resources

- **Brevo Documentation:** https://developers.brevo.com/docs
- **Brevo Support:** https://help.brevo.com
- **Supabase Functions Logs:** https://supabase.com/dashboard/project/[PROJECT]/functions
- **Penship Server Code:** `/supabase/functions/server/index.tsx` (lines 199-391)

---

**Last Updated:** February 5, 2026
**Version:** 1.0
