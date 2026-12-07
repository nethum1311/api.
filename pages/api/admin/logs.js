import clientPromise from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // අන්තිම ලොග් 20 විතර ගන්නවා (අලුත්ම එක උඩින් එන්න)
    const logs = await db.collection("logs")
      .find({})
      .sort({ timestamp: -1 })
      .limit(20)
      .toArray();

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch logs" });
  }
}
