const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');

const app = express();
app.use(cors());
app.use(express.json());

// Render එකේ Env Variable එකෙන් ගන්නවා
const resend = new Resend(process.env.RESEND_API_KEY);

// OTP එක යවන API එක
app.post('/send-otp', async (req, res) => {
  const { email, code } = req.body;
  try {
    await resend.emails.send({
      from: 'SHAGGY API noreply@email.shaggytech.online',
      to: email,
      subject: 'Your Verification Code - SHAGGY API',
      html: `<div style="padding: 20px; font-family: sans-serif;"><h2>Your Code: <b>${code}</b></h2></div>`
    });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Welcome Email එක යවන API එක
app.post('/send-welcome', async (req, res) => {
  const { email, username, apiKey } = req.body;
  try {
    await resend.emails.send({
      from: 'SHAGGY API <onboarding@resend.dev>',
      to: email,
      subject: 'Welcome to SHAGGY API',
      html: `<div style="padding: 20px;"><h2>Welcome ${username}!</h2><p>Your API Key: ${apiKey}</p></div>`
    });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Email server running on port ${PORT}`));
