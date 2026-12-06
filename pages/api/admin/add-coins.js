import clientPromise from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { username, amount, adminKey } = req.body;

  // ඔයාගේ Admin Key එක (ආරක්ෂාවට)
  if (adminKey !== "0784224161") {
    return res.status(401).json({ error: "Unauthorized access" });
  }

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");

    const result = await db.collection("users").updateOne(
      { username: username },
      { $inc: { requestsRemaining: amount } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ message: "Coins added successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
