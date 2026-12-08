import axios from 'axios';
import { EMAIL_SERVER_URL } from '../config';

export async function sendVerificationEmail(email, code) {
  try {
    await axios.post(`${EMAIL_SERVER_URL}/send-otp`, { email, code });
  } catch (error) {
    console.error("OTP email failed:", error.message);
  }
}

export async function sendWelcomeEmail(email, username, apiKey) {
  try {
    await axios.post(`${EMAIL_SERVER_URL}/send-welcome`, { email, username, apiKey });
  } catch (error) {
    console.error("Welcome email failed:", error.message);
  }
}
