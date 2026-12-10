import axios from 'axios';
import crypto from 'crypto';
import { parse, serialize } from 'cookie';
import clientPromise from '../../../../lib/db';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, redirectUri } from '../../../../lib/google';
import { generateApiKeyRecord, safeDecryptKey } from '../../../../lib/security';
import { newBatch } from '../../../../lib/credits';
import { recordLogin } from '../../../../lib/track';

const secure = process.env.NODE_ENV === 'production';
const fail = (res, code) => res.redirect(302, `/login?error=${code}`);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Google නමෙන් unique username එකක් හදනවා
async function uniqueUsername(users, name, email) {
  const base = (name || email.split('@')[0]).toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 16) || 'user';
  let candidate = base;
  for (let i = 0; i < 20; i++) {
    if (!(await users.findOne({ username: candidate }))) return candidate;
    candidate = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
  }
  return `${base}${crypto.randomBytes(3).toString('hex')}`;
}

export default async function handler(req, res) {
  const { code, state, error } = req.query;
  const cookies = parse(req.headers.cookie || '');
  res.setHeader('Set-Cookie', serialize('g_state', '', { path: '/', maxAge: 0 }));

  if (error) return fail(res, 'google_cancelled');
  if (!code || !state || state !== cookies.g_state) return fail(res, 'google_state');
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) return fail(res, 'google_config');

  try {
    // Code එක token එකකට මාරු කරනවා
    const tokenRes = await axios.post('https://oauth2.googleapis.com/token', new URLSearchParams({
      code, client_id: GOOGLE_CLIENT_ID, client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri(req), grant_type: 'authorization_code',
    }).toString(), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 10000 });

    const profileRes = await axios.get('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` }, timeout: 10000,
    });
    const g = profileRes.data; // { sub, email, email_verified, name, picture }
    if (!g.email || !g.email_verified) return fail(res, 'google_email');

    const client = await clientPromise;
    const db = client.db('shaggy_api');
    const users = db.collection('users');

    // 1. Google ID එකෙන්, 2. එකම email එකෙන් (පරණ account එකට link කරනවා)
    let user = await users.findOne({ googleId: g.sub })
      || await users.findOne({ email: { $regex: `^${escapeRegex(g.email)}$`, $options: 'i' } });

    if (user?.banned) return fail(res, 'google_banned');

    if (user) {
      const set = { googleId: g.sub, avatar: g.picture || user.avatar || null };
      if (!user.apiKeyHash || !safeDecryptKey(user.encryptedApiKey)) {
        const rec = generateApiKeyRecord();
        set.apiKeyHash = rec.apiKeyHash;
        set.encryptedApiKey = rec.encryptedApiKey;
        user.apiKeyHash = rec.apiKeyHash;
      }
      await users.updateOne({ _id: user._id }, { $set: set });
    } else {
      // අලුත් user - auto register
      const rec = generateApiKeyRecord();
      const doc = {
        username: await uniqueUsername(users, g.name, g.email),
        email: g.email,
        password: null,
        googleId: g.sub,
        avatar: g.picture || null,
        encryptedApiKey: rec.encryptedApiKey,
        apiKeyHash: rec.apiKeyHash,
        requestsRemaining: 150,
        freeBatches: [newBatch(150, 'welcome')],
        totalRequests: 0,
        createdAt: new Date(),
        lastAdWatch: new Date(),
      };
      const r = await users.insertOne(doc);
      user = { ...doc, _id: r.insertedId };
    }

    await recordLogin(db, user, req, 'google');

    res.setHeader('Set-Cookie', [
      serialize('g_state', '', { path: '/', maxAge: 0 }),
      serialize('shaggy_token', user.apiKeyHash, { path: '/', httpOnly: true, secure, sameSite: 'lax', maxAge: 604800 }),
    ]);
    res.redirect(302, '/dashboard');
  } catch (e) {
    console.error('Google login error:', e.response?.data || e.message);
    return fail(res, 'google_failed');
  }
}
