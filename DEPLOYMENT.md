# Step-by-Step Deployment Guide

## Prerequisites

- GitHub account (you have this ✓)
- Railway account (you have this ✓)
- Git installed on your computer

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** button in the top right corner
3. Select **"New repository"**
4. Name it: `smtp-relay-service`
5. Keep it **Public** or **Private** (your choice)
6. **Do NOT** initialize with README (we already have one)
7. Click **"Create repository"**

## Step 2: Upload Code to GitHub

You have two options:

### Option A: Using Git Command Line

If you have the files on your computer:

```bash
cd path/to/smtp-relay-service
git init
git add .
git commit -m "Initial commit: SMTP relay service"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smtp-relay-service.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

### Option B: Upload via GitHub Web Interface

1. On your new repository page, click **"uploading an existing file"**
2. Drag and drop all these files:
   - `server.js`
   - `package.json`
   - `.gitignore`
   - `README.md`
   - `DEPLOYMENT.md`
   - `.env.example`
3. Click **"Commit changes"**

## Step 3: Deploy to Railway

1. Go to [Railway.app](https://railway.app)
2. Sign in with your GitHub account
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. You may need to click **"Configure GitHub App"** to give Railway access to your repositories
6. Select the `smtp-relay-service` repository
7. Railway will automatically:
   - Detect it's a Node.js project
   - Install dependencies (`npm install`)
   - Start the server (`npm start`)
   - Assign a public URL

## Step 4: Get Your Service URL

1. Once deployed, click on your project in Railway
2. Click on the **"Settings"** tab
3. Scroll down to **"Domains"**
4. Click **"Generate Domain"**
5. Railway will give you a URL like: `https://smtp-relay-service-production-xxxx.up.railway.app`
6. **Copy this URL** - you'll need it for your Loveable integration

## Step 5: Test Your Service

Open your browser or use curl to test:

```bash
curl https://your-railway-url.up.railway.app/
```

You should see:
```json
{
  "status": "ok",
  "service": "SMTP Relay for Office 365",
  "version": "1.0.0"
}
```

## Step 6: Test Sending an Email

Use this curl command to test sending an email:

```bash
curl -X POST https://your-railway-url.up.railway.app/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "to": "nitish@rpmengage.com",
    "from": "support@rpmengage.com",
    "subject": "Test from SMTP Relay",
    "body": "<h1>Success!</h1><p>Your SMTP relay is working!</p>",
    "smtp_username": "support@rpmengage.com",
    "smtp_password": "YOUR_PASSWORD_HERE"
  }'
```

Replace `YOUR_PASSWORD_HERE` with your actual Office 365 password.

If successful, you should see:
```json
{
  "success": true,
  "messageId": "...",
  "message": "Email sent successfully"
}
```

## Step 7: Integrate with Loveable

Now that your service is running, you need to update your Loveable edge function to use it. See the next section for integration code.

## Troubleshooting

### Railway Build Failed
- Check that `package.json` is in the root directory
- Make sure all files were uploaded correctly

### Email Not Sending
- Verify your Office 365 credentials are correct
- Check that SMTP AUTH is enabled for your Office 365 account
- Look at Railway logs: Click your project → **"Deployments"** → Click latest deployment → **"View Logs"**

### Service Not Accessible
- Make sure you generated a domain in Railway settings
- Check that the service is running (green status in Railway dashboard)

## Cost

Railway offers a generous free tier:
- $5 of free usage per month
- This service uses minimal resources
- Should stay within free tier for moderate email sending

## Next Steps

Once your service is deployed and tested, proceed to integrate it with your Loveable application using the code in `INTEGRATION.md`.
