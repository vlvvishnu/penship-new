# 📧 Brevo Email Service - Complete Setup Guide

**For:** Penship Password Reset Email Functionality  
**Time Required:** 10-15 minutes  
**Difficulty:** Easy

---

## 🎯 What This Enables

Once configured, your Penship app will:
- ✅ Send professional password reset emails
- ✅ Include temporary passwords in HTML-formatted emails
- ✅ Deliver emails reliably via Brevo's infrastructure
- ✅ Support all users who forget their passwords

---

## 📋 Prerequisites

- ✅ Penship app is already running
- ✅ You have access to Supabase dashboard
- ✅ You can receive emails (for testing)

---

## 🚀 Step-by-Step Setup

### **Step 1: Create Brevo Account (5 minutes)**

1. **Visit Brevo:**
   - Go to: https://www.brevo.com
   - Click "Sign up free"

2. **Create Account:**
   - Enter your details (name, email, password)
   - Verify your email address
   - Complete the onboarding wizard

3. **Free Tier Limits:**
   - ✅ 300 emails per day (more than enough for personal use)
   - ✅ No credit card required
   - ✅ All features included

---

### **Step 2: Get Your API Key (2 minutes)**

1. **Navigate to API Keys:**
   - Log in to Brevo
   - Go to: https://app.brevo.com/settings/keys/api
   - Or: Click your name → Settings → SMTP & API → API Keys

2. **Create New API Key:**
   - Click "Generate a new API key"
   - Give it a name: `Penship Password Reset`
   - Copy the key immediately (you won't see it again!)
   - Example format: `xkeysib-abc123def456...`

3. **Save It Somewhere Safe:**
   - Store in password manager or notes
   - You'll need this in Step 4

---

### **Step 3: Configure Sender Email (3 minutes)**

#### **Option A: Use Your Own Email (Recommended for Testing)**

1. **Go to Senders:**
   - Visit: https://app.brevo.com/senders
   - Click "Add a new sender"

2. **Add Your Email:**
   - Enter your real email (e.g., `yourname@gmail.com`)
   - Enter sender name: `Penship`
   - Click "Add"

3. **Verify:**
   - Check your inbox for verification email
   - Click the verification link
   - Wait for "Active" status (green checkmark)

4. **Update Backend Code:**
   - The sender email is currently hardcoded to `vlvvishnu@gmail.com`
   - If you want to use your email, you'll need to update it

**To change sender email:**

Edit `/supabase/functions/server/index.tsx` around line 391-393:

```typescript
// Change from:
sender: {
  name: 'Penship',
  email: 'vlvvishnu@gmail.com',
},

// To your verified email:
sender: {
  name: 'Penship',
  email: 'your@email.com',  // ← Your verified email
},
```

#### **Option B: Use Custom Domain (Advanced)**

If you own a domain (e.g., `penship.app`):

1. **Add Custom Sender:**
   - Sender email: `noreply@yourdomain.com`
   - Add DNS records (SPF, DKIM, DMARC)
   - Wait for verification (24-48 hours)

2. **Update Backend:**
   - Change sender email to your custom domain

---

### **Step 4: Disable IP Restrictions (1 minute)**

⚠️ **IMPORTANT:** Supabase Edge Functions run on dynamic IPs.

1. **Go to Security Settings:**
   - Visit: https://app.brevo.com/security/authorised_ips

2. **Disable IP Restrictions:**
   - Ensure "IP Address Restriction" is **DISABLED** or **OFF**
   - If enabled, Brevo will block requests from Supabase

3. **Save Changes**

---

### **Step 5: Add API Key to Supabase (2 minutes)**

You've already done this! The `BREVO_API_KEY` is in your secrets list.

**To verify or update:**

1. **Go to Supabase Dashboard:**
   - Visit: https://supabase.com/dashboard
   - Select your Penship project

2. **Navigate to Edge Functions:**
   - Click "Edge Functions" in sidebar
   - Click on `server`
   - Go to "Secrets" or "Environment Variables"

3. **Check for `BREVO_API_KEY`:**
   - Should already exist
   - If not, add it:
     - Name: `BREVO_API_KEY`
     - Value: Your API key from Step 2

4. **Redeploy Function:**
   - Click "Deploy" or it auto-deploys on save
   - Wait for deployment to complete (~30 seconds)

---

## 🧪 Testing Your Setup

### **Method 1: Use the Email Test Page (Easiest)**

1. **Navigate to Test Page:**
   - Go to: `http://localhost:5173/email-test` (or your app URL)
   - Or add `/email-test` to your app URL

2. **Check Brevo Configuration:**
   - Click "Check Configuration" button
   - Should show:
     - ✅ Brevo Configured
     - ✅ API key valid
     - ✅ Account information
     - ✅ List of verified senders

3. **Test Email Sending:**
   - Enter an email of an **existing Penship user**
   - Click "Test Email"
   - Wait 2-5 seconds

4. **Review Results:**
   - If `emailSent: true` → ✅ SUCCESS! Check your inbox
   - If `emailSent: false` → See troubleshooting section below

---

### **Method 2: Test via Password Reset Flow**

1. **Go to Login Page:**
   - Navigate to your Penship auth page
   - Click "Forgot Password?"

2. **Enter Email:**
   - Enter your registered email
   - Click "Reset Password"

3. **Check Your Inbox:**
   - Email should arrive within 1-2 minutes
   - Check spam folder if not in inbox
   - Email subject: "Your Penship Temporary Password"

4. **Verify Email Content:**
   - Should show temporary password in a styled box
   - Should have Penship branding (#f4a825 orange)
   - Should include instructions

---

## 🔍 Troubleshooting

### **Issue: `emailSent: false`**

#### **Cause 1: Sender Not Verified**

**Symptoms:**
```json
{
  "emailError": "sender email not verified"
}
```

**Solution:**
1. Go to https://app.brevo.com/senders
2. Check for green checkmark next to sender email
3. If not verified, check your inbox for verification email
4. Click verification link and wait for "Active" status

---

#### **Cause 2: IP Restrictions Enabled**

**Symptoms:**
```json
{
  "emailError": "IP not authorized" 
}
```

**Solution:**
1. Go to https://app.brevo.com/security/authorised_ips
2. Disable "IP Address Restriction"
3. Save changes
4. Test again

---

#### **Cause 3: Invalid API Key**

**Symptoms:**
```json
{
  "emailError": "unauthorized"
}
```

**Solution:**
1. Go to https://app.brevo.com/settings/keys/api
2. Verify API key is active (not deleted)
3. Generate new API key if needed
4. Update `BREVO_API_KEY` in Supabase secrets
5. Redeploy edge function

---

#### **Cause 4: Daily Limit Reached**

**Symptoms:**
```json
{
  "emailError": "daily limit reached"
}
```

**Solution:**
1. Free tier: 300 emails/day
2. Wait until next day (resets at midnight UTC)
3. Or upgrade to paid plan for higher limits

---

#### **Cause 5: User Doesn't Exist**

**Symptoms:**
```json
{
  "success": true,
  "message": "If the email exists, a password reset email will be sent"
}
```

**This is NOT an error!** 
- For security, we don't reveal if an email exists
- If user doesn't exist, no email is sent
- If user exists, email is sent

---

### **Issue: Email Not Received**

#### **Check 1: Spam Folder**

Brevo emails sometimes land in spam initially.

**Solution:**
1. Check spam/junk folder
2. Mark as "Not Spam"
3. Add sender to contacts

---

#### **Check 2: Email Delay**

Brevo usually delivers instantly, but can take up to 5 minutes.

**Solution:**
- Wait 5 minutes
- Check spam folder
- Try sending again

---

#### **Check 3: Server Logs**

**Solution:**
1. Go to: https://supabase.com/dashboard
2. Select your project
3. Click "Edge Functions" → `server`
4. Click "Logs"
5. Look for:
   - ✅ "Email sent successfully via Brevo!"
   - ❌ Error messages with details

---

## 📊 What the Email Looks Like

### **Email Subject:**
```
Your Penship Temporary Password
```

### **Email Preview:**

```
━━━━━━━━━━━━━━━━━━━━━━━━━━
  🎬 Penship
  Password Reset Request
━━━━━━━━━━━━━━━━━━━━━━━━━━

Hello [Name],

We received a request to reset your Penship account password. 
Here's your temporary password:

┌──────────────────────────┐
│   abc123xyz456           │  ← Temporary Password
│   (Copy this to sign in) │
└──────────────────────────┘

⚠️ Important: For security reasons, you'll be prompted to 
create a new password when you sign in with this temporary 
password.

Next steps:
1. Go to Penship Sign In
2. Enter your email and the temporary password above
3. You'll be prompted to create a new secure password

━━━━━━━━━━━━━━━━━━━━━━━━━━
© 2026 Penship - Professional Screenplay Writing
This is an automated message, please do not reply.
━━━━━━━━━━━━━━━━━━━━━━━━━━
```

*(Actual email is HTML-formatted with Penship branding)*

---

## 🎨 Customizing Email Template

Want to change the email design or content?

**Location:** `/supabase/functions/server/index.tsx`  
**Lines:** 402-454

**What you can customize:**
- Subject line (line 401)
- Sender name (line 392)
- Email HTML template (lines 402-454)
- Colors, fonts, layout
- Email copy/text

**Example customization:**

```typescript
// Change subject
subject: 'Reset Your Penship Password',

// Change colors
background: 'linear-gradient(135deg, #YOUR_COLOR 0%, #YOUR_COLOR2 100%)',

// Change copy
<p>Hi there! Let's get you back into your account...</p>
```

---

## 💰 Brevo Pricing

### **Free Tier** (Current)
- ✅ 300 emails/day
- ✅ All features
- ✅ No credit card required
- ✅ Perfect for personal/testing

### **If You Need More**
- **Lite:** $25/month → 10,000 emails/month
- **Premium:** $65/month → 20,000 emails/month
- **Enterprise:** Custom pricing

For Penship, free tier is usually sufficient unless you have hundreds of users.

---

## 🔐 Security Best Practices

### **API Key Security**
- ✅ Never commit API key to Git
- ✅ Store only in Supabase secrets
- ✅ Don't expose to frontend
- ✅ Rotate key if compromised

### **Email Security**
- ✅ Temporary passwords expire (users create new password)
- ✅ Generic error messages (don't reveal if user exists)
- ✅ Rate limiting (built into Brevo)
- ✅ HTTPS only (enforced by Supabase)

---

## 📞 Support

### **Brevo Support**
- Docs: https://developers.brevo.com
- Support: https://help.brevo.com
- Status: https://status.brevo.com

### **Common Questions**

**Q: Can I use a different email service?**  
A: Yes! You can replace Brevo with SendGrid, AWS SES, Mailgun, etc. Just update the API call in `/supabase/functions/server/index.tsx`

**Q: Is Brevo GDPR compliant?**  
A: Yes, Brevo is fully GDPR compliant.

**Q: Can I use this for other emails (not just password reset)?**  
A: Yes! You can use the same setup for welcome emails, notifications, etc.

**Q: What if I already have a Brevo account?**  
A: Perfect! Just get your API key from existing account and add to Supabase.

---

## ✅ Checklist

Before going to production, ensure:

- [ ] Brevo account created
- [ ] API key generated and saved
- [ ] Sender email added and verified (green checkmark)
- [ ] IP restrictions disabled
- [ ] API key added to Supabase secrets
- [ ] Edge function deployed
- [ ] Test email sent successfully
- [ ] Email received in inbox
- [ ] Email template looks good
- [ ] Temporary password works for sign in

---

## 🎉 You're Done!

Once all checkmarks above are complete, your email system is fully operational!

Users can now:
1. Click "Forgot Password" on login
2. Receive professional password reset emails
3. Use temporary password to sign in
4. Set new secure password

**Need help?** Check the troubleshooting section or review server logs in Supabase.

---

**Document Version:** 1.0  
**Last Updated:** February 10, 2026  
**Status:** Production Ready ✅
