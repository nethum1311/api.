import clientPromise from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // හැම user කෙනෙක්වම ගන්නවා (password එක අයින් කරලා)
    const users = await db.collection("users")
      .find({})
      .project({ password: 0 })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
