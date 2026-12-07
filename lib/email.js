import { Resend } from 'resend';
import { RESEND_API_KEY, EMAIL_FROM, SITE_NAME } from '../config';

const resend = new Resend(RESEND_API_KEY);

// ... (කලින් තිබ්බ sendWelcomeEmail සහ sendLowBalanceEmail එහෙමම තියන්න)

export async function sendVerificationEmail(email, code) {
  try {
    await resend.emails.send({
      from: EMAIL_FROM,
      to: email,
      subject: `Your Verification Code - ${SITE_NAME}`,
      html: `
        <div style="background-color: #050505; color: #ffffff; padding: 40px; font-family: sans-serif; border-radius: 10px; text-align: center;">
          <h2 style="color: #ef4444;">Verify Your Email</h2>
          <p>Please use the following 6-digit code to verify your account. This code expires in 10 minutes.</p>
          <div style="background-color: #1a1a1a; padding: 20px; border-radius: 8px; font-family: monospace; font-size: 32px; letter-spacing: 5px; color: #22d3ee; border: 1px solid #333; margin: 20px 0;">
            <b>${code}</b>
          </div>
          <p style="color: #666; font-size: 12px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `
    });
  } catch (error) {
    console.error("Verification email failed:", error);
  }
}
