import crypto from 'crypto';
import { serialize } from 'cookie';
import { GOOGLE_CLIENT_ID, redirectUri } from '../../../../lib/google';

export default function handler(req, res) {
  if (!GOOGLE_CLIENT_ID) return res.redirect(302, '/login?error=google_config');

  // CSRF වලින් ආරක්ෂා වෙන්න state එකක්
  const state = crypto.randomBytes(16).toString('hex');
  res.setHeader('Set-Cookie', serialize('g_state', state, {
    path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 600,
  }));

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri(req),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  res.redirect(302, `https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}
