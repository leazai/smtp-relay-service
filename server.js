const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'SMTP Relay for Office 365',
    version: '1.0.0'
  });
});

// Email sending endpoint
app.post('/send-email', async (req, res) => {
  try {
    const { 
      to, 
      from, 
      subject, 
      body, 
      smtp_username, 
      smtp_password,
      smtp_host = 'smtp.office365.com',
      smtp_port = 587
    } = req.body;

    // Validate required fields
    if (!to || !from || !subject || !body || !smtp_username || !smtp_password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: to, from, subject, body, smtp_username, smtp_password' 
      });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtp_host,
      port: smtp_port,
      secure: false, // Use STARTTLS
      auth: {
        user: smtp_username,
        pass: smtp_password,
      },
      tls: {
        ciphers: 'SSLv3',
        rejectUnauthorized: false
      }
    });

    // Verify connection
    await transporter.verify();

    // Send email
    const info = await transporter.sendMail({
      from: from,
      to: to,
      subject: subject,
      html: body,
    });

    console.log('Email sent successfully:', info.messageId);

    res.json({ 
      success: true, 
      messageId: info.messageId,
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('Error sending email:', error);
    
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: error.toString()
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`SMTP Relay Service running on port ${PORT}`);
});
