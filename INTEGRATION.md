# Loveable Integration Guide

This guide shows you how to update your Loveable edge function to use the SMTP relay service.

## Step 1: Update Your Edge Function

Replace the content of your `supabase/functions/send-smtp-email/index.ts` file with this code:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Your Railway SMTP Relay Service URL
const SMTP_RELAY_URL = 'https://your-railway-url.up.railway.app/send-email';

const handler = async (request: Request): Promise<Response> => {
  try {
    // Parse request body
    const { to, subject, body } = await request.json();

    // Validate input
    if (!to || !subject || !body) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Missing required fields: to, subject, body' 
        }),
        { 
          status: 400, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create Supabase client with service role key
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get email settings from database
    const { data: settings, error: settingsError } = await supabaseClient
      .from('email_settings')
      .select('*')
      .eq('is_active', true)
      .single();

    if (settingsError || !settings) {
      console.error('Email settings error:', settingsError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Email settings not configured' 
        }),
        { 
          status: 400, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get SMTP password from environment
    const smtpPassword = Deno.env.get('SMTP_PASSWORD');

    if (!smtpPassword) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'SMTP password not configured' 
        }),
        { 
          status: 500, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
    }

    // Call the SMTP relay service
    const response = await fetch(SMTP_RELAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: to,
        from: `${settings.from_name} <${settings.from_email}>`,
        subject: subject,
        body: body,
        smtp_username: settings.smtp_username,
        smtp_password: smtpPassword,
        smtp_host: settings.smtp_host || 'smtp.office365.com',
        smtp_port: settings.smtp_port || 587,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('SMTP relay error:', result);
      return new Response(
        JSON.stringify(result),
        { 
          status: 500, 
          headers: { 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Email sent successfully:', result);

    return new Response(
      JSON.stringify(result),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Function error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
};

serve(handler);
```

## Step 2: Update the SMTP_RELAY_URL

In the code above, replace:
```typescript
const SMTP_RELAY_URL = 'https://your-railway-url.up.railway.app/send-email';
```

With your actual Railway URL:
```typescript
const SMTP_RELAY_URL = 'https://smtp-relay-service-production-xxxx.up.railway.app/send-email';
```

## Step 3: Deploy the Updated Edge Function

In Loveable, the edge function will be automatically deployed when you save the changes.

## Step 4: Test the Integration

In your Loveable Admin Console:

1. Go to **Admin Console → Settings**
2. Fill in the email configuration:
   - From Email: `support@rpmengage.com`
   - From Name: `RPM ENGAGE`
   - Use SMTP: `ON`
   - SMTP Host: `smtp.office365.com`
   - SMTP Port: `587`
   - SMTP Username: `support@rpmengage.com`
   - SMTP Password: `[your password]`
   - Active: `ON`
3. Click **Save Email Settings**
4. Use the **Send Test** button to send a test email to `nitish@rpmengage.com`

## How It Works

```
┌─────────────────────────────────────┐
│  Loveable Frontend                  │
│  (Admin Console)                    │
└──────────────┬──────────────────────┘
               │
               │ 1. User clicks "Send Test"
               ↓
┌─────────────────────────────────────┐
│  Supabase Edge Function             │
│  (send-smtp-email)                  │
│  - Gets email settings from DB      │
│  - Gets SMTP password from secrets  │
└──────────────┬──────────────────────┘
               │
               │ 2. HTTP POST to Railway
               ↓
┌─────────────────────────────────────┐
│  Railway SMTP Relay Service         │
│  (Node.js + nodemailer)             │
│  - Receives email request           │
│  - Connects to Office 365 SMTP      │
└──────────────┬──────────────────────┘
               │
               │ 3. SMTP connection (port 587)
               ↓
┌─────────────────────────────────────┐
│  Office 365 SMTP Server             │
│  (smtp.office365.com)               │
│  - Authenticates with credentials   │
│  - Sends email                      │
└─────────────────────────────────────┘
```

## Benefits of This Architecture

✅ **Bypasses Deno Bug**: Node.js handles SMTP perfectly
✅ **No Domain Verification**: Uses your Office 365 credentials directly
✅ **Secure**: Credentials sent over HTTPS
✅ **Scalable**: Railway auto-scales as needed
✅ **Free**: Stays within Railway's free tier
✅ **Simple**: Just one HTTP call from your edge function

## Troubleshooting

### "Email settings not configured"
- Make sure you saved the email settings in Admin Console
- Check that `is_active` is set to `true` in the database

### "SMTP password not configured"
- Verify you added `SMTP_PASSWORD` as a secret in Supabase
- Make sure the secret name is exactly `SMTP_PASSWORD`

### "Connection refused" or timeout
- Check that your Railway URL is correct
- Make sure the Railway service is running (check Railway dashboard)
- Verify the URL ends with `/send-email`

### "Authentication failed"
- Verify your Office 365 credentials are correct
- Make sure SMTP AUTH is enabled for your Office 365 account
- If you have 2FA enabled, you may need an app-specific password

### Check Railway Logs
1. Go to Railway dashboard
2. Click on your project
3. Click **"Deployments"**
4. Click the latest deployment
5. Click **"View Logs"**
6. Look for error messages

## Security Considerations

- The SMTP relay service is public, but requires valid Office 365 credentials to send emails
- Consider adding API key authentication if you want to restrict access
- Credentials are transmitted over HTTPS
- The service does not log or store credentials

## Optional: Add API Key Authentication

If you want to add an extra layer of security, you can add API key authentication to the relay service. Let me know if you'd like instructions for this.
