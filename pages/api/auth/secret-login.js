import clientPromise from '../../../lib/db';
import { serialize } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { pin } = req.body;
  if (pin !== "25/04/2011") return res.status(401).json({ error: "Access Denied." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඇඩ්මින් ඊමේල් එකෙන් ඇකවුන්ට් එක හොයනවා
    const adminUser = await db.collection("users").findOne({ email: ADMIN_EMAIL });
    
    if (!adminUser) return res.status(404).json({ error: "Admin account not found. Please register with " + ADMIN_EMAIL + " first." });

    const cookie = serialize('shaggy_token', adminUser.apiKeyHash, {
      path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 604800
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Admin access granted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
}
