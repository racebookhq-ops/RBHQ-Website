const express = require('express');
const cors = require('cors');
const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve your static files from current directory

// Initialize SES client
// No credentials block: AWS SDK will pick up the instance profile.
const sesClient = new SESClient({
  region: process.env.AWS_REGION
});

app.get('/healthcheck', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { first_name, last_name, email, phone, message } = req.body;

  const params = {
    Source: process.env.SENDER_EMAIL, // Must be verified in SES
    Destination: {
      ToAddresses: [process.env.RECIPIENT_EMAIL] // Where you want to receive the emails
    },
    Message: {
      Subject: {
        Data: `New Contact From RBHQ Website`,
        Charset: 'UTF-8'
      },
      Body: {
        Html: {
          Data: `
            <h3>New Contact From RBHQ Website</h3>
            <p><strong>Name:</strong> ${first_name} ${last_name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Message:</strong> ${message}</p>
          `,
          Charset: 'UTF-8'
        },
        Text: {
          Data: `
            Name: ${first_name} ${last_name}
            Email: ${email}
            Phone: ${phone}
            Message: ${message}
          `,
          Charset: 'UTF-8'
        }
      }
    }
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    res.status(200).json({ message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
}); 