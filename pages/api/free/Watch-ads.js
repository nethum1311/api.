import clientPromise from '../../../lib/db';
import { parse } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKeyHash });
    if (!user) return res.status(404).json({ error: "User not found" });

    await db.collection("users").updateOne(
      { _id: user._id },
      { $set: { lastAdWatch: new Date() } }
    );

    res.status(200).json({ message: "Account Activated for 3 days!" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
