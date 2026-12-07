import clientPromise from '../../../lib/db';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { email, code } = req.body;

  if (!email || !code) return res.status(400).json({ error: "Email and code required" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.isVerified) return res.status(400).json({ error: "Email already verified. Please login." });

    // කේතය වැරදි නම් හෝ කල් ඉකුත් වෙලා නම්
    if (user.verificationCode !== code) return res.status(400).json({ error: "Invalid verification code" });
    if (new Date() > new Date(user.codeExpiresAt)) return res.status(400).json({ error: "Code expired. Please register again." });

    // සාර්ථක නම්, යූසර්ව තහවුරු කරනවා
    await db.collection("users").updateOne(
      { _id: user._id },
      { $set: { isVerified: true }, $unset: { verificationCode: 1, codeExpiresAt: 1 } }
    );

    // ඔටෝම ලොග් කරනවා (Cookie එක සෙට් කරනවා)
    const cookie = serialize('shaggy_token', user.apiKey, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(200).json({ message: "Verified and logged in", apiKey: user.apiKey });
    
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
