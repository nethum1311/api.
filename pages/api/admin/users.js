import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';
import { ObjectId } from 'mongodb';
import crypto from 'crypto';

export default async function handler(req, res) {
  const cookies = parse(req.headers.cookie || '');
  const apiKeyHash = cookies.shaggy_token;

  if (!apiKeyHash) return res.status(401).json({ error: "Unauthorized" });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // ඇඩ්මින් චෙක් එක (Hash එකෙන් හොයනවා)
    const adminUser = await db.collection("users").findOne({ apiKeyHash });
    if (!adminUser || (adminUser.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    if (req.method === 'GET') {
      const users = await db.collection("users").find({}).sort({ createdAt: -1 }).toArray();
      const safeUsers = users.map(u => {
        const { password, encryptedApiKey, apiKeyHash, ...safeUser } = u;
        return safeUser;
      });
      res.status(200).json(safeUsers);
    } 
    else if (req.method === 'POST') {
      const { userId, amount } = req.body;
      if (!userId || !amount) return res.status(400).json({ error: "Missing fields" });

      await db.collection("users").updateOne(
        { _id: new ObjectId(userId) },
        { $inc: { requestsRemaining: parseInt(amount) } }
      );
      res.status(200).json({ message: "Coins added successfully" });
    }
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
