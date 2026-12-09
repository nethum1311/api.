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

    // ඇකවුන්ට් එක ඇක්ටිව්ද බලනවා
    if (!user.lastAdWatch || (new Date() - new Date(user.lastAdWatch)) / (1000 * 60 * 60 * 24) > 3) {
      return res.status(403).json({ error: "Account inactive. Please watch ads to activate." });
    }

    // දවස් 1කට සැරයක් විතරක් Spin
    const lastSpin = user.lastSpin ? new Date(user.lastSpin) : new Date(0);
    if ((new Date() - lastSpin) / (1000 * 60 * 60) < 24) {
      return res.status(400).json({ error: "You can only spin once every 24 hours." });
    }

    const reward = Math.random() > 0.5 ? 40 : 20; // 20 හෝ 40

    await db.collection("users").updateOne(
      { _id: user._id },
      { $inc: { requestsRemaining: reward }, $set: { lastSpin: new Date() } }
    );

    res.status(200).json({ reward });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
