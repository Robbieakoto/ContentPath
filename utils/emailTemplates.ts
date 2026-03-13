// 4. Build the email template
export const generateWelcomeEmail = (userName: string, appUrl: string): string => {
  const appName = "ContentPath";
  const primaryColor = "#3B82F6"; // Calm Blue from your design
  const backgroundColor = "#F8FAFC";
  const white = "#FFFFFF";
  const currentYear = new Date().getFullYear();

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to ${appName}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: ${backgroundColor}; color: #334155; }
    .container { max-width: 600px; margin: 0 auto; background-color: ${white}; border-radius: 8px; overflow: hidden; margin-top: 20px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    .header { background-color: ${primaryColor}; padding: 30px; text-align: center; }
    .header h1 { color: ${white}; margin: 0; font-size: 24px; font-weight: bold; }
    .body { padding: 40px 30px; line-height: 1.6; }
    .button { display: inline-block; background-color: ${primaryColor}; color: ${white}; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 20px; }
    .footer { background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
    .highlight { color: ${primaryColor}; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to ${appName}!</h1>
    </div>
    <div class="body">
      <p>Hi <strong>${userName}</strong>,</p>
      <p>We are thrilled to have you on board! Your account has been successfully created and you are now ready to start your content creation journey.</p>
      
      <p>With <strong>${appName}</strong>, you can now:</p>
      <ul>
        <li>Capture content ideas instantly.</li>
        <li>Draft and format posts with AI assistance.</li>
        <li>Schedule and track your content calendar.</li>
      </ul>

      <p>Ready to create your first post?</p>
      <div style="text-align: center;">
        <a href="${appUrl}/dashboard" class="button">Go to Dashboard</a>
      </div>
      
      <p style="margin-top: 30px;">If you have any questions, simply reply to this email. We're here to help!</p>
      <p>Happy creating,<br>The ${appName} Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${currentYear} ${appName}. All rights reserved.</p>
      <p>123 Creator Street, Digital City</p>
    </div>
  </div>
</body>
</html>
  `;
};
