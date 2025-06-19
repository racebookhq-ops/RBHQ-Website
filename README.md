racebookhq.com.au static webpage with Express.JS REST API

# RacebookHQ Website

This repository contains the RacebookHQ website and its backend server. The website showcases RacebookHQ's sports betting trading platform features, and includes a contact form that uses AWS SES for email notifications.

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- AWS Account with SES configured
- AWS CLI configured with appropriate credentials

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/RacebookHQ-Website.git
   cd RacebookHQ-Website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   AWS_REGION=your-aws-region
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   SENDER_EMAIL=your-verified-ses-email
   RECIPIENT_EMAIL=where-to-receive-emails
   PORT=3000
   ```

## Running the Website in Development

If you want to work on the frontend only:

1. **Use a local development server**
   ```bash
   npx http-server
   ```
   This will serve the static files on `http://localhost:8080`

2. **Or use Visual Studio Code's Live Server extension**
   - Right-click on `index.html`
   - Select "Open with Live Server"

## Running the Server

1. **Start the Node.js server**
   ```bash
   node server.js
   ```
   The server will start on port 3000 (or your specified PORT in .env)

2. **Verify the server is running**
   - Open a browser and navigate to `http://localhost:3000`
   - You should see the RacebookHQ website

## Project Structure

```
RacebookHQ-Website/
├── css/
│   ├── style.css
│   └── bootstrap.css
├── js/
│   ├── global-advantage-map.js
│   └── other js files...
├── images/
├── index.html
├── server.js
├── .env
└── README.md
```

## Contact Form Configuration

The contact form sends emails using AWS SES. Ensure your AWS SES is:
1. Out of sandbox mode, or
2. Your sender and recipient emails are verified in SES sandbox

## Troubleshooting

1. **Server won't start**
   - Check if port 3000 is already in use
   - Verify all environment variables are set
   - Check AWS credentials are correct

2. **Contact form not working**
   - Verify AWS SES is properly configured
   - Check browser console for errors
   - Verify email addresses are verified in SES

3. **Map not displaying**
   - Check browser console for errors
   - Verify all JavaScript files are properly loaded

## Development

To modify the website:
1. Edit HTML/CSS/JS files directly
2. Use Live Server for instant preview
3. Test contact form with the Node.js server running

To modify the server:
1. Edit `server.js`
2. Restart the server to apply changes

   ```

## License

[Your License Type]