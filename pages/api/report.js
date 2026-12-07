import clientPromise from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { message, email } = req.body;

  if (!message) return res.status(400).json({ error: "Message required" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    await db.collection("reports").insertOne({
      message, email: email || "Anonymous", status: "Pending", createdAt: new Date()
    });
    res.status(201).json({ message: "Report submitted" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
