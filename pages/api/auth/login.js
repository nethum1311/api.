import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';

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

    res.status(200).json({ 
      message: "Login successful", 
      username: user.username, 
      apiKey: user.apiKey,
      requestsRemaining: user.requestsRemaining
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
