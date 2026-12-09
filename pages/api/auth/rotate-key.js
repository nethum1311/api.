import clientPromise from '../../../lib/db';
import crypto from 'crypto';
import { parse, serialize } from 'cookie';
import { encryptKey } from '../../../lib/security';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKeyHash });
    
    if (!user) return res.status(404).json({ error: "User not found" });

    // අලුත් API Key එකක් හදනවා
    const newRawKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
    const newHash = crypto.createHash('sha256').update(newRawKey).digest('hex');
    const newEncrypted = encryptKey(newRawKey);

    // Database එකේ අලුත් කරනවා
    await db.collection("users").updateOne(
      { _id: user._id }, 
      { $set: { apiKeyHash: newHash, encryptedApiKey: newEncrypted } }
    );

    // අලුත් කුකී එක සෙට් කරනවා
    res.setHeader('Set-Cookie', serialize('shaggy_token', newHash, { 
      path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800 
    }));
    
    res.status(200).json({ message: "Key rotated successfully", newApiKey: newRawKey });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
}
