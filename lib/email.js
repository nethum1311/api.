import axios from 'axios';
import { EMAIL_SERVER_URL } from '../config';

// OTP කේතය යවන ෆන්ක්ෂන් එක
export async function sendVerificationEmail(email, code) {
  try {
    await axios.post(`${EMAIL_SERVER_URL}/send-otp`, { email, code });
  } catch (error) {
    console.error("OTP email failed:", error.message);
  }
}

// Welcome ඊමේල් එක යවන ෆන්ක්ෂන් එක
export async function sendWelcomeEmail(email, username, apiKey) {
  try {
    await axios.post(`${EMAIL_SERVER_URL}/send-welcome`, { email, username, apiKey });
  } catch (error) {
    console.error("Welcome email failed:", error.message);
  }
}

// Low Balance Alert එක යවන ෆන්ක්ෂන් එක
export async function sendLowBalanceEmail(email, username, remaining) {
  try {
    await axios.post(`${EMAIL_SERVER_URL}/send-low-balance`, { email, username, remaining });
  } catch (error) {
    console.error("Low balance email failed:", error.message);
  }
}
