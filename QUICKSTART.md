# Quick Start Guide

Get your SMTP relay service up and running in 10 minutes!

## What You'll Need

- ✅ GitHub account (you have this)
- ✅ Railway account (you have this)
- ✅ Office 365 email credentials (support@rpmengage.com + password)

## 5 Simple Steps

### 1️⃣ Create GitHub Repository (2 minutes)

1. Go to https://github.com/new
2. Repository name: `smtp-relay-service`
3. Click **"Create repository"**
4. On the next page, click **"uploading an existing file"**
5. Upload all 7 files from this folder:
   - `server.js`
   - `package.json`
   - `.gitignore`
   - `README.md`
   - `DEPLOYMENT.md`
   - `INTEGRATION.md`
   - `QUICKSTART.md`
6. Click **"Commit changes"**

### 2️⃣ Deploy to Railway (3 minutes)

1. Go to https://railway.app
2. Click **"New Project"**
3. Click **"Deploy from GitHub repo"**
4. Select `smtp-relay-service`
5. Wait for deployment to complete (you'll see a green checkmark)

### 3️⃣ Get Your Service URL (1 minute)

1. Click on your project in Railway
2. Click **"Settings"** tab
3. Scroll to **"Domains"**
4. Click **"Generate Domain"**
5. Copy the URL (looks like: `https://smtp-relay-service-production-xxxx.up.railway.app`)

### 4️⃣ Test Your Service (1 minute)

Open this URL in your browser:
```
https://your-railway-url.up.railway.app/
```

You should see:
```json
{"status":"ok","service":"SMTP Relay for Office 365","version":"1.0.0"}
```

### 5️⃣ Update Loveable (3 minutes)

Tell your Loveable AI assistant:

> "Update the send-smtp-email edge function to use this SMTP relay service: https://your-railway-url.up.railway.app/send-email
> 
> Use the code from INTEGRATION.md file."

Then attach the `INTEGRATION.md` file.

## Test It!

In Loveable Admin Console:
1. Go to Settings → Email Configuration
2. Fill in your Office 365 details
3. Click "Send Test" button
4. Check nitish@rpmengage.com inbox

## ✅ Done!

Your email sending is now working! The architecture is:

```
Loveable → Railway Service → Office 365 → Recipient
```

## Need Help?

- **Deployment issues?** See `DEPLOYMENT.md`
- **Integration issues?** See `INTEGRATION.md`
- **Technical details?** See `README.md`

## What Just Happened?

You created a bridge between Loveable (which uses Deno and has a bug) and Office 365 (which requires STARTTLS). The Railway service uses Node.js, which doesn't have the bug, so it can successfully connect to Office 365.

This is exactly how professional CRM platforms handle email integration!
