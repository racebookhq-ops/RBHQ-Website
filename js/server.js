const express = require('express');
const cors = require('cors');
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Limit request size
app.use(express.static('.')); // Serve your static files from current directory

// Initialize SES client
const sesClient = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

app.get('/healthcheck', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Anti-spam validation functions
function validateRecaptcha(token, secretKey, clientIP) {
  return new Promise((resolve) => {
    if (!token) {
      resolve(false);
      return;
    }
    
    const https = require('https');
    const postData = JSON.stringify({
      secret: secretKey,
      response: token,
      remoteip: clientIP
    });

    const options = {
      hostname: 'www.google.com',
      port: 443,
      path: '/recaptcha/api/siteverify',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result.success && result.score > 0.5);
        } catch (e) {
          resolve(false);
        }
      });
    });

    req.on('error', () => resolve(false));
    req.write(postData);
    req.end();
  });
}


function validateFormData(data) {
  const errors = [];

  // Check honeypot
  if (data.website && data.website.trim() !== '') {
    errors.push('Bot detected via honeypot');
  }

  // Validate required fields
  if (!data.first_name || data.first_name.trim().length < 2 || data.first_name.length > 50) {
    errors.push('Invalid first name');
  }
  
  if (!data.last_name || data.last_name.trim().length < 2 || data.last_name.length > 50) {
    errors.push('Invalid last name');
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email address');
  }

  if (!data.message || data.message.trim().length < 10 || data.message.length > 1000) {
    errors.push('Invalid message length');
  }

  // Validate phone if provided
  if (data.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(data.phone)) {
    errors.push('Invalid phone number format');
  }


  return errors;
}

// Contact form endpoint with enhanced anti-spam
app.post('/api/contact', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      phone,
      message,
      website, // honeypot
      recaptcha_token
    } = req.body;

    // Log submission attempt for monitoring
    console.log(`Contact form submission attempt from IP: ${req.ip}, User-Agent: ${req.headers['user-agent'] || 'Not provided'}`);

    // Server-side validation
    const validationErrors = validateFormData(req.body);
    if (validationErrors.length > 0) {
      console.log('Validation errors:', validationErrors);
      return res.status(400).json({ 
        error: 'Invalid form data', 
        details: validationErrors 
      });
    }

    // Verify reCAPTCHA if token provided
    if (process.env.RECAPTCHA_SECRET_KEY && recaptcha_token) {
      const recaptchaValid = await validateRecaptcha(recaptcha_token, process.env.RECAPTCHA_SECRET_KEY, req.ip);
      if (!recaptchaValid) {
        console.log('reCAPTCHA verification failed');
        return res.status(400).json({ 
          error: 'reCAPTCHA verification failed' 
        });
      }
    }

    // Sanitize inputs
    const sanitizedData = {
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      message: message.trim()
    };

    // Prepare email content
    const emailContent = `
      <h3>New Contact From RBHQ Website</h3>
      <p><strong>Name:</strong> ${sanitizedData.first_name} ${sanitizedData.last_name}</p>
      <p><strong>Email:</strong> ${sanitizedData.email}</p>
      <p><strong>Phone:</strong> ${sanitizedData.phone || 'Not provided'}</p>
      <p><strong>Message:</strong></p>
      <p>${sanitizedData.message.replace(/\n/g, '<br>')}</p>
    `;

    const params = {
      Source: process.env.SENDER_EMAIL,
      Destination: {
        ToAddresses: [process.env.RECIPIENT_EMAIL]
      },
      Message: {
        Subject: {
          Data: `New Contact From RBHQ Website - ${sanitizedData.first_name} ${sanitizedData.last_name}`,
          Charset: 'UTF-8'
        },
        Body: {
          Html: {
            Data: emailContent,
            Charset: 'UTF-8'
          },
          Text: {
            Data: `
              New Contact From RBHQ Website
              
              Name: ${sanitizedData.first_name} ${sanitizedData.last_name}
              Email: ${sanitizedData.email}
              Phone: ${sanitizedData.phone || 'Not provided'}
              Message: ${sanitizedData.message}
            `,
            Charset: 'UTF-8'
          }
        }
      }
    };

    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    
    console.log(`Email sent successfully for contact: ${sanitizedData.email}`);
    res.status(200).json({ message: 'Email sent successfully' });

  } catch (error) {
    console.error('Error processing contact form:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});