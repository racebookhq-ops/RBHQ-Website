# Anti-Spam Setup Guide for RacebookHQ Contact Form

## Overview
Your contact form now includes multiple layers of anti-spam protection:

1. **Honeypot Field** - Hidden field that bots fill but humans don't see
2. **Google reCAPTCHA v3** - Invisible bot detection (optional but recommended)
3. **Rate Limiting** - Prevents rapid submissions (client-side and server-side)
4. **Content Filtering** - Detects spam keywords and patterns
5. **Enhanced Validation** - Comprehensive form validation
6. **Server-side Protection** - Backend spam detection and rate limiting

## Setup Instructions

### 1. Google reCAPTCHA v3 Setup (Recommended)

1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
2. Create a new site with reCAPTCHA v3
3. Add your domain(s) to the site list
4. Copy your **Site Key** and **Secret Key**

#### Update Your Code:
Replace `YOUR_RECAPTCHA_SITE_KEY` in `index.html` with your actual site key:
```html
<!-- Line 39 in index.html -->
<script src="https://www.google.com/recaptcha/api.js?render=YOUR_ACTUAL_SITE_KEY"></script>

<!-- Line 556 in index.html -->
grecaptcha.execute('YOUR_ACTUAL_SITE_KEY', { action: 'contact_form' })
```

#### Add to Environment Variables:
Create or update your `.env` file:
```env
RECAPTCHA_SECRET_KEY=your_secret_key_here
```

### 2. Install Dependencies

If you're using the local server, install the new dependency:
```bash
npm install express-rate-limit
```

### 3. Environment Variables

Make sure your `.env` file contains all required variables:
```env
# AWS SES Configuration
AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
SENDER_EMAIL=your_verified_sender_email
RECIPIENT_EMAIL=your_recipient_email

# Anti-Spam Configuration (Optional)
RECAPTCHA_SECRET_KEY=your_recaptcha_secret_key
```

## How the Anti-Spam Protection Works

### 1. Honeypot Field
- A hidden field that bots typically fill automatically
- If this field contains any value, the submission is rejected
- Completely invisible to human users

### 2. Rate Limiting
- **Client-side**: Prevents more than 3 submissions per 5 minutes per browser
- **Server-side**: Prevents more than 5 submissions per 15 minutes per IP address
- Uses localStorage for client-side tracking

### 3. Content Filtering
- Detects common spam keywords (viagra, casino, bitcoin, etc.)
- Flags messages with excessive repetition
- Blocks messages containing URLs
- Analyzes message patterns for suspicious content

### 4. Enhanced Validation
- Real-time field validation with visual feedback
- Character length limits for all fields
- Email format validation
- Phone number format validation
- Required field checking

### 5. reCAPTCHA v3
- Invisible to users (no checkbox)
- Analyzes user behavior to detect bots
- Provides a score from 0.0 (likely bot) to 1.0 (likely human)
- Only blocks submissions with scores below 0.5

## Customization Options

### Adjust Rate Limits
In `index.html` (client-side):
```javascript
const RATE_LIMIT_WINDOW = 5 * 60 * 1000; // 5 minutes
const MAX_SUBMISSIONS = 3; // Max submissions per window
```

In `server.js` (server-side):
```javascript
windowMs: 15 * 60 * 1000, // 15 minutes
max: 5, // Max requests per IP per window
```

### Modify Spam Keywords
In both `index.html` and `server.js`:
```javascript
const spamKeywords = [
  'viagra', 'casino', 'lottery', 'winner', 'congratulations',
  // Add or remove keywords as needed
];
```

### Adjust reCAPTCHA Score Threshold
In `server.js`:
```javascript
resolve(result.success && result.score > 0.5); // Change 0.5 to your preferred threshold
```

## Monitoring and Logs

### Server Logs
The server logs all submission attempts with:
- IP address
- User agent
- Timestamp
- Validation results
- Success/failure status

### Email Notifications
Each contact form submission includes:
- Form data
- IP address
- Timestamp
- User agent
- Submission details

## Testing the Anti-Spam Protection

### Test Honeypot
1. Fill out the form normally - should work
2. Use browser dev tools to make the honeypot field visible
3. Fill it with any value - should be rejected

### Test Rate Limiting
1. Submit the form 3 times quickly
2. 4th submission should be blocked with rate limit message

### Test Content Filtering
1. Try submitting a message with spam keywords
2. Try submitting a message with URLs
3. Try submitting a message with excessive repetition

### Test reCAPTCHA
1. Without reCAPTCHA setup - form should still work
2. With reCAPTCHA setup - bot-like behavior should be blocked

## Troubleshooting

### reCAPTCHA Not Working
- Check that your site key is correct
- Verify your domain is added to the reCAPTCHA site list
- Check browser console for JavaScript errors

### Rate Limiting Too Strict
- Adjust the rate limit values in both client and server code
- Clear localStorage to reset client-side limits

### False Positives
- Review and adjust spam keyword list
- Increase reCAPTCHA score threshold
- Check server logs for blocked legitimate submissions

## Security Notes

- The honeypot field is completely hidden and won't affect user experience
- Rate limiting helps prevent abuse while allowing legitimate use
- Content filtering catches most automated spam
- reCAPTCHA provides additional bot protection
- All validation happens on both client and server sides
- Server-side validation is the final authority

## Support

If you need to adjust any of these settings or encounter issues:
1. Check the browser console for client-side errors
2. Check server logs for backend issues
3. Review the customization options above
4. Test each protection layer individually

The anti-spam system is designed to be robust while maintaining a good user experience for legitimate visitors.
