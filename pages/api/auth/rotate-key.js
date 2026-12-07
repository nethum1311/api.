import clientPromise from '../../../lib/db';
import crypto from 'crypto';
import { parse, serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const cookies = parse(req.headers.cookie || '');
  const apiKey = cookies.shaggy_token;

  if (!apiKey) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ apiKey });
    if (!user) return res.status(404).json({ error: "User not found" });

    // අලුත් API Key එකක් හදනවා
    const newApiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;

    // Database එකේ අලුත් කරනවා
    await db.collection("users").updateOne(
      { _id: user._id },
      { $set: { apiKey: newApiKey } }
    );

    // අලුත් කී එක Cookie එකට සෙට් කරනවා
    const cookie = serialize('shaggy_token', newApiKey, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Key rotated successfully", newApiKey });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
