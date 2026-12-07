import clientPromise from '../../../lib/db';
import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../../../config';

export default async function handler(req, res) {
  const cookies = parse(req.headers.cookie || '');
  const apiKey = cookies.shaggy_token;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const adminUser = await db.collection("users").findOne({ apiKey });
    
    if (!adminUser || adminUser.email !== ADMIN_EMAIL) {
      return res.status(403).json({ error: "Access Denied. Admin only." });
    }

    if (req.method === 'GET') {
      const users = await db.collection("users").find({}).sort({ createdAt: -1 }).toArray();
      res.status(200).json(users);
    } 
    else if (req.method === 'POST') {
      // කොයින්ස් දෙන කොටස
      const { userId, amount } = req.body;
      if (!userId || !amount) return res.status(400).json({ error: "Missing fields" });

      const { ObjectId } = require('mongodb');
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
