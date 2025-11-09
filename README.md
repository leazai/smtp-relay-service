# SMTP Relay Service for Office 365

A simple Node.js microservice that acts as an SMTP relay for Office 365, allowing Supabase Edge Functions (Deno) to send emails via Office 365 without encountering the Deno STARTTLS bug.

## Features

- ✅ Works with Office 365 SMTP (smtp.office365.com:587)
- ✅ Uses STARTTLS for secure connections
- ✅ Simple REST API
- ✅ No domain verification required
- ✅ CORS enabled for web applications

## Deployment to Railway

### Step 1: Push to GitHub

1. Create a new repository on GitHub (e.g., `smtp-relay-service`)
2. Initialize git and push this code:

```bash
cd smtp-relay-service
git init
git add .
git commit -m "Initial commit: SMTP relay service"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smtp-relay-service.git
git push -u origin main
```

### Step 2: Deploy to Railway

1. Go to [Railway.app](https://railway.app) and sign in
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `smtp-relay-service` repository
5. Railway will automatically detect it's a Node.js app and deploy it
6. Once deployed, Railway will give you a public URL (e.g., `https://your-service.up.railway.app`)

### Step 3: Test the Service

Test the health endpoint:
```bash
curl https://your-service.up.railway.app/
```

You should see:
```json
{
  "status": "ok",
  "service": "SMTP Relay for Office 365",
  "version": "1.0.0"
}
```

## API Usage

### Send Email Endpoint

**POST** `/send-email`

**Request Body:**
```json
{
  "to": "recipient@example.com",
  "from": "support@rpmengage.com",
  "subject": "Test Email",
  "body": "<h1>Hello!</h1><p>This is a test email.</p>",
  "smtp_username": "support@rpmengage.com",
  "smtp_password": "your-password-here"
}
```

**Optional Fields:**
```json
{
  "smtp_host": "smtp.office365.com",  // default
  "smtp_port": 587                     // default
}
```

**Success Response:**
```json
{
  "success": true,
  "messageId": "<message-id@outlook.com>",
  "message": "Email sent successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message here",
  "details": "Detailed error information"
}
```

## Integration with Supabase Edge Function

Update your Supabase edge function to call this service:

```typescript
const SMTP_RELAY_URL = 'https://your-service.up.railway.app/send-email';

const handler = async (request: Request): Promise<Response> => {
  try {
    const { to, subject, body } = await request.json();

    // Get email settings from your database
    const { data: settings } = await supabaseClient
      .from('email_settings')
      .select('*')
      .eq('is_active', true)
      .single();

    if (!settings) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email settings not configured' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get SMTP password from environment
    const smtpPassword = Deno.env.get('SMTP_PASSWORD');

    // Call the SMTP relay service
    const response = await fetch(SMTP_RELAY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: to,
        from: settings.from_email,
        subject: subject,
        body: body,
        smtp_username: settings.smtp_username,
        smtp_password: smtpPassword,
      }),
    });

    const result = await response.json();

    return new Response(JSON.stringify(result), {
      status: response.ok ? 200 : 500,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

Deno.serve(handler);
```

## Security Notes

- Credentials are passed in the request body over HTTPS
- Railway provides automatic HTTPS for all deployments
- Consider adding API key authentication if you want to restrict access to your service
- The service does not store any credentials

## Local Development

```bash
npm install
npm run dev
```

The service will run on `http://localhost:3000`

## Environment Variables

No environment variables are required. All configuration is passed in the request body.

## License

MIT
