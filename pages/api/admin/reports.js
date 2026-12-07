import clientPromise from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const reports = await db.collection("reports").find({}).sort({ createdAt: -1 }).toArray();
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
