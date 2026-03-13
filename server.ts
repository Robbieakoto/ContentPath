import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import path from "path";
import { google } from "googleapis";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config({ path: '.env.local' });
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Google OAuth flow
  app.get("/api/auth/google/url", (req, res) => {
    const redirectUri = req.query.redirect_uri as string;
    if (!redirectUri) {
      return res.status(400).json({ error: "redirect_uri is required" });
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );

    const scopes = [
      "https://www.googleapis.com/auth/calendar.events"
    ];

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      prompt: "consent",
      state: redirectUri // Pass redirectUri in state so we can use it in the callback
    });

    res.json({ url });
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    const { code, state } = req.query;
    
    if (!code || !state) {
      return res.status(400).send("Missing code or state (redirect_uri)");
    }

    const redirectUri = state as string;

    try {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        redirectUri
      );

      const { tokens } = await oauth2Client.getToken(code as string);
      
      // Send success message to parent window and close popup
      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'GOOGLE_AUTH_SUCCESS', 
                  tokens: ${JSON.stringify(tokens)} 
                }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("Error exchanging code for tokens:", error);
      res.status(500).send("Authentication failed");
    }
  });

  app.post("/api/calendar/add", async (req, res) => {
    const { tokens, event } = req.body;
    if (!tokens || !event) {
      return res.status(400).json({ error: "Missing tokens or event details" });
    }

    try {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET
      );
      oauth2Client.setCredentials(tokens);

      const calendar = google.calendar({ version: "v3", auth: oauth2Client });
      const response = await calendar.events.insert({
        calendarId: "primary",
        requestBody: event,
      });

      res.json({ success: true, event: response.data });
    } catch (error) {
      console.error("Error adding event to calendar:", error);
      res.status(500).json({ error: "Failed to add event to calendar" });
    }
  });

  app.post("/api/auth/send-welcome-email", async (req, res) => {
    const { email, name, html } = req.body;
    
    if (!email || !html) {
      return res.status(400).json({ error: "Missing email or html content" });
    }

    try {
      if (!process.env.RESEND_API_KEY) {
        console.warn("RESEND_API_KEY is not set. Skipping email send.");
        return res.json({ success: true, simulated: true });
      }

      const data = await resend.emails.send({
        from: "ContentPath <onboarding@resend.dev>",
        to: [email],
        subject: "Welcome to ContentPath! 🚀",
        html: html,
      });

      res.json({ success: true, data });
    } catch (error) {
      console.error("Error sending email:", error);
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
