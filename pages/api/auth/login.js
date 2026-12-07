import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { username, password } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ username });
    
    if (!user) return res.status(400).json({ error: "User not found" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: "Invalid password" });

    // සෙෂන් එක කුකී එකක් විදියට සේව් කරනවා (LocalStorage එකේ නෙවෙයි)
    const cookie = serialize('shaggy_token', user.apiKey, {
      path: '/',
      httpOnly: true, // JavaScript වලින් කියවන්න බෑ (Security)
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7 // දවස් 7ක් වලංගුයි
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Login successful" });
    
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
