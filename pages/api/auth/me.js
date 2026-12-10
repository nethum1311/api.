import clientPromise from '../../../lib/db';
import { parse, serialize } from 'cookie';
import { safeDecryptKey, generateApiKeyRecord } from '../../../lib/security';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    let user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(401).json({ error: "Session expired" });

    const isAdmin = (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();

    // Key එක decrypt වෙන්නේ නැත්නම් crash වෙනවා වෙනුවට අලුත් key එකක් හදනවා
    let apiKey = safeDecryptKey(user.encryptedApiKey);
    if (!apiKey) {
      const rec = generateApiKeyRecord();
      await db.collection("users").updateOne(
        { _id: user._id },
        { $set: { apiKeyHash: rec.apiKeyHash, encryptedApiKey: rec.encryptedApiKey } }
      );
      apiKey = rec.raw;
      res.setHeader('Set-Cookie', serialize('shaggy_token', rec.apiKeyHash, {
        path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
      }));
    }

    let isActive = true;
    if (!isAdmin) {
      if (user.lastAdWatch) {
        if ((new Date() - new Date(user.lastAdWatch)) / (1000 * 60 * 60 * 24) > 3) {
          isActive = false;
          if (user.requestsRemaining !== 0) {
            await db.collection("users").updateOne({ _id: user._id }, { $set: { requestsRemaining: 0 } });
          }
          user.requestsRemaining = 0;
        }
      } else {
        isActive = false;
      }
    }

    res.status(200).json({
      username: user.username,
      email: user.email,
      apiKey,
      requestsRemaining: user.requestsRemaining,
      role: isAdmin ? 'admin' : 'user',
      isActive
    });
  } catch (error) {
    console.error("/api/auth/me error:", error);
    res.status(500).json({ error: "Server error" });
  }
}
