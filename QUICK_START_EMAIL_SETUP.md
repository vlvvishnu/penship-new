# ⚡ Quick Start: Email Setup (5 Minutes)

**Already have BREVO_API_KEY configured!** Just need to verify senders.

---

## 🎯 Current Status

✅ **Backend configured** - Email sending code is ready  
✅ **API key set** - BREVO_API_KEY is in Supabase secrets  
⚠️ **Sender verification needed** - Last step!

---

## 🚀 Quick Setup (3 Steps)

### **Step 1: Login to Brevo (1 min)**

Go to: https://app.brevo.com  
(Use the account associated with your BREVO_API_KEY)

---

### **Step 2: Verify Sender Email (2 min)**

1. **Go to Senders:**
   - https://app.brevo.com/senders

2. **Check Current Sender:**
   - Look for `vlvvishnu@gmail.com` (currently used in backend)
   - Should have green ✅ checkmark

3. **If NOT Verified:**
   - Check inbox for verification email
   - Click verification link
   - Wait for "Active" status

**OR Use Your Own Email:**

4. **Add Your Email:**
   - Click "Add a new sender"
   - Enter your email + name "Penship"
   - Verify via email link

5. **Update Backend:**
   - Edit `/supabase/functions/server/index.tsx` line 391-393
   - Change sender email to your verified email

---

### **Step 3: Disable IP Restrictions (1 min)**

1. **Go to Security:**
   - https://app.brevo.com/security/authorised_ips

2. **Disable IP Restrictions:**
   - Turn OFF "IP Address Restriction"
   - Save changes

**Why?** Supabase Edge Functions use dynamic IPs.

---

## 🧪 Test It Now!

### **Option 1: Test Page (Recommended)**

1. Go to: `http://localhost:5173/email-test`
2. Click "Check Configuration"
3. Should show: ✅ Brevo Configured
4. Enter an existing user's email
5. Click "Test Email"
6. Check inbox (or spam folder)

### **Option 2: Password Reset Flow**

1. Go to login page
2. Click "Forgot Password"
3. Enter your email
4. Check inbox for email with temporary password

---

## ✅ Success Indicators

### **In Test Page:**
```json
{
  "emailSent": true,
  "message": "Password reset email has been sent successfully!"
}
```

### **In Your Inbox:**
- Email from "Penship"
- Subject: "Your Penship Temporary Password"
- Contains temporary password in styled box

---

## ⚠️ Troubleshooting

### **Problem: `emailSent: false`**

**Quick Fixes:**

1. **Check Sender Status:**
   - https://app.brevo.com/senders
   - Must have green ✅ checkmark

2. **Check IP Restrictions:**
   - https://app.brevo.com/security/authorised_ips
   - Must be DISABLED

3. **Check API Key:**
   - https://app.brevo.com/settings/keys/api
   - Must be active (not deleted)

4. **Check Logs:**
   - https://supabase.com/dashboard → Edge Functions → Logs
   - Look for detailed error messages

---

### **Problem: Email Not Received**

**Quick Fixes:**

1. **Check Spam Folder** (most common!)
2. Wait 2-5 minutes (can be delayed)
3. Verify email address exists in Penship
4. Check Brevo sender is verified

---

## 📋 Current Configuration

**Sender Email:** `vlvvishnu@gmail.com` (in backend code)  
**Sender Name:** `Penship`  
**API Key:** Already configured in Supabase  
**Status:** Ready to test ✅

---

## 🔧 Need to Change Sender Email?

**Current sender in code:** `vlvvishnu@gmail.com`

**To use your own:**

1. Verify your email in Brevo senders
2. Edit `/supabase/functions/server/index.tsx`
3. Find line 391-393:
   ```typescript
   sender: {
     name: 'Penship',
     email: 'vlvvishnu@gmail.com',  // ← Change this
   },
   ```
4. Replace with your verified email
5. Redeploy (auto-happens on save)

---

## 📚 Full Documentation

For detailed setup, customization, and advanced features:  
See `/EMAIL_SERVICE_SETUP_GUIDE.md`

---

**Ready?** Go test at `/email-test` page! 🚀
