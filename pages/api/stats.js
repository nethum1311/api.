import clientPromise from '../../lib/db';

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const totalUsers = await db.collection("users").countDocuments();
    const totalLogs = await db.collection("logs").countDocuments();
    
    res.status(200).json({ 
      users: totalUsers, 
      requests: totalLogs,
      uptime: "99.9%",
      freeReqs: 150
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
}
