import clientPromise from '../../../lib/db';
import { serialize } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';
import { generateApiKeyRecord, safeDecryptKey } from '../../../lib/security';
import { recordLogin } from '../../../lib/track';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { pin } = req.body;
  if (pin !== "25/04/2011") return res.status(401).json({ error: "Access Denied." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    // Email එකේ capital/simple වෙනස නිසා අහුනොවෙන එක නවත්තනවා
    const adminUser = await db.collection("users").findOne({
      email: { $regex: `^${escapeRegex(ADMIN_EMAIL.trim())}$`, $options: 'i' }
    });

    if (!adminUser) return res.status(404).json({ error: "Admin account not found. Please register with " + ADMIN_EMAIL + " first." });

    let apiKeyHash = adminUser.apiKeyHash;

    // පරණ account එකක නම් apiKeyHash / encryptedApiKey නැති වෙන්න පුළුවන් → අලුතෙන් හදනවා
    if (!apiKeyHash || !safeDecryptKey(adminUser.encryptedApiKey)) {
      const rec = generateApiKeyRecord();
      await db.collection("users").updateOne(
        { _id: adminUser._id },
        { $set: { apiKeyHash: rec.apiKeyHash, encryptedApiKey: rec.encryptedApiKey, email: ADMIN_EMAIL, lastAdWatch: new Date() } }
      );
      apiKeyHash = rec.apiKeyHash;
    }

    const cookie = serialize('shaggy_token', apiKeyHash, {
      path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
    });

    await recordLogin(db, adminUser, req, 'admin-pin');
    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Admin access granted" });
  } catch (error) {
    console.error("Secret login error:", error);
    res.status(500).json({ error: "Server error" });
  }
}
