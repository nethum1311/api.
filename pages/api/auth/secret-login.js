import clientPromise from '../../../lib/db';
import { serialize } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { pin } = req.body;

  // PIN එක චෙක් කිරීම (atob පාවිච්චි කරන්නේ නැතුව කෙලින්ම)
  const correctPin = "25/04/2011";
  
  // ඉඩ තියෙනවා නම් ඒක අයින් කරලා චෙක් කරනවා
  if (!pin || pin.trim() !== correctPin) {
    return res.status(401).json({ error: "Access Denied. Invalid PIN." });
  }

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඔයාගේ ඇඩ්මින් ඊමේල් එකට අදාළ ඇකවුන්ට් එක ඩේටාබේස් එකෙන් හොයනවා
    const adminUser = await db.collection("users").findOne({ email: ADMIN_EMAIL });
    
    if (!adminUser) {
      return res.status(404).json({ error: "Admin account not found. Please register with " + ADMIN_EMAIL + " first." });
    }

    const cookie = serialize('shaggy_token', adminUser.apiKey, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Admin access granted" });
    
  } catch (error) {
    console.error("Secret Login Error:", error);
    res.status(500).json({ error: "Server error" });
  }
}
