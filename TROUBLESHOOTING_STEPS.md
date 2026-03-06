# 🔍 Email Not Received - Troubleshooting Steps

## Quick Diagnostic Tool

I've created a dedicated diagnostic page at:
**`/email-test`**

Navigate to: `http://your-app-url/email-test`

This page will help you:
1. **Check Brevo Configuration** - Verify API key, account info, and verified senders
2. **Test Email Sending** - Send a test password reset and see detailed response
3. **View Error Details** - See exactly what's failing and why

## Step-by-Step Troubleshooting

### Step 1: Check Brevo Configuration

1. Go to `/email-test` in your Penship app
2. Click **"Check Configuration"** button
3. Review the results:
   - ✅ **Green** = Everything configured correctly
   - ❌ **Red** = Configuration issue found

### Step 2: Common Issues & Solutions

#### Issue: "Sender email not verified"

**Problem:** `noreply@penship.app` is not verified in your Brevo account

**Solution:**
- **Option A:** Verify `noreply@penship.app` in Brevo:
  1. Go to https://app.brevo.com/senders
  2. Click "Add a sender"
  3. Add `noreply@penship.app`
  4. Verify the sender (may require domain verification)

- **Option B:** Use an email you already own:
  1. Check which senders are verified (shown in diagnostic tool)
  2. Update `/supabase/functions/server/index.tsx` line ~275:
     ```typescript
     sender: {
       name: 'Penship',
       email: 'your-verified-email@yourdomain.com', // Use your verified email
     },
     ```

#### Issue: "Invalid API key" or "401 Unauthorized"

**Problem:** BREVO_API_KEY is invalid or expired

**Solution:**
1. Go to https://app.brevo.com/settings/keys/api
2. Generate a new API key
3. Update in Supabase:
   - Dashboard → Your Project → Edge Functions → Secrets
   - Find `BREVO_API_KEY`
   - Update with new key
4. Redeploy the Edge Function

#### Issue: "IP restriction" error

**Problem:** IP Address Restriction is still enabled (you mentioned you disabled it)

**Solution:**
1. Double-check at https://app.brevo.com/security/authorised_ips
2. Ensure the toggle is **OFF** (grey, not blue)
3. Save changes
4. Wait a few minutes for changes to propagate

#### Issue: Email not in inbox

**Possible Causes:**
1. **Spam folder** - Check your junk/spam folder
2. **Brevo daily limit** - Free accounts have sending limits
3. **Email provider blocking** - Some providers block transactional emails

**Solution:**
- Check spam folder first
- View Brevo logs: https://app.brevo.com/email-logs
- Try with a different email provider (Gmail, Outlook, etc.)

### Step 3: Test with Diagnostic Tool

1. On `/email-test` page, enter your email address
2. Click "Test Email"
3. Watch for results:
   - `emailSent: true` ✅ = Email was sent successfully
   - `emailSent: false` ❌ = Email failed (see error details)

4. If `emailSent: true`:
   - Check inbox (and spam)
   - Email should arrive within 1-2 minutes

5. If `emailSent: false`:
   - Look at "Email Error Details" section
   - Follow the troubleshooting tips shown
   - Check Supabase Function logs for more details

### Step 4: Check Server Logs

For detailed error information:

1. Go to your Supabase dashboard
2. Navigate to Edge Functions
3. Click on your function
4. View the "Logs" tab
5. Look for:
   - `✅ Email sent successfully via Brevo!` = Success
   - `❌ Brevo email sending failed` = Error (read the details)
   - Brevo API response status codes

### Step 5: Manual Brevo Test

Test Brevo directly (outside of Penship):

1. Go to https://app.brevo.com/camp/template/create/email
2. Create a simple test email
3. Send it to your email address
4. If this works, the issue is in the code
5. If this fails, the issue is in your Brevo account settings

## Most Likely Issues

Based on "mail not received" with IP restrictions disabled:

### 1. **Sender Email Not Verified** (80% likely)
   - Brevo requires sender email verification
   - `noreply@penship.app` needs to be added and verified
   - **Quick fix:** Use a verified sender from your diagnostic results

### 2. **Domain Not Verified** (10% likely)
   - If using custom domain, it needs DNS verification
   - Check: https://app.brevo.com/senders

### 3. **Free Account Limits** (5% likely)
   - Free Brevo accounts have daily sending limits
   - Check your usage: https://app.brevo.com/account

### 4. **Email in Spam** (5% likely)
   - Check spam/junk folder
   - Add Penship to safe senders list

## Quick Fix: Use Your Verified Email

If you want a quick solution:

1. Run the diagnostic tool and note one of your verified sender emails
2. Edit `/supabase/functions/server/index.tsx`
3. Find line ~275 (in the password reset email section)
4. Change:
   ```typescript
   sender: {
     name: 'Penship',
     email: 'noreply@penship.app',
   },
   ```
   To:
   ```typescript
   sender: {
     name: 'Penship',
     email: 'your-verified-email@example.com', // From diagnostic tool
   },
   ```
5. Test again

This should work immediately if the API key and IP settings are correct.

## Need More Help?

If none of these solutions work:

1. Run the diagnostic tool and screenshot the results
2. Check Supabase Edge Function logs
3. Note the exact error message from "Email Error Details"
4. Check your Brevo account status at https://app.brevo.com

The diagnostic tool will tell you exactly what's wrong!
