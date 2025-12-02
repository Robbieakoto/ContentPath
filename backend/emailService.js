/**
 * BACKEND EMAIL SERVICE
 * 
 * In a production environment, this file would reside on your Node.js server.
 * 
 * Dependencies to install:
 * npm install nodemailer dotenv
 */

const nodemailer = require('nodemailer');
// require('dotenv').config(); // Ensure you load environment variables

// 1. Service Configuration
// We use a transporter to connect to an email provider (SendGrid, Mailgun, Gmail, etc.)
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.sendgrid.net',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || 'apikey', // 'apikey' is the user for SendGrid
    pass: process.env.EMAIL_PASS, // Your SendGrid API Key
  },
});

/**
 * 2. Backend Email Utility
 * Sends an email using the configured transporter.
 * 
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject line
 * @param {string} htmlBody - The full HTML content of the email
 */
const sendEmail = async (to, subject, htmlBody) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || '"ContentPath Team" <no-reply@contentpath.app>',
    to: to,
    subject: subject,
    html: htmlBody,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    // 5. Handle Errors
    // We log the error but return false so the calling function handles it gracefully
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Example usage in a signup route:
/*
app.post('/api/signup', async (req, res) => {
    // ... create user in db ...
    
    // 3. Add the email trigger
    const { generateWelcomeEmail } = require('../utils/emailTemplates');
    const emailHtml = generateWelcomeEmail(req.body.name);
    
    // Call utility - don't await if you don't want to block the response
    sendEmail(req.body.email, 'Welcome to ContentPath! 🚀', emailHtml);

    res.json({ success: true });
});
*/

module.exports = { sendEmail };
