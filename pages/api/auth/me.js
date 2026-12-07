import clientPromise from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  
  const apiKey = req.query.apiKey;
  if (!apiKey) return res.status(401).json({ error: "No API Key" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const user = await db.collection("users").findOne({ apiKey: apiKey });
    
    if (!user) return res.status(404).json({ error: "User not found" });
    
    res.status(200).json({ 
      username: user.username, 
      requestsRemaining: user.requestsRemaining, 
      apiKey: user.apiKey 
    });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
