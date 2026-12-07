import clientPromise from '../../../lib/db';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { orderId } = req.body;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const order = await db.collection("orders").findOne({ _id: new ObjectId(orderId) });
    if (!order) return res.status(404).json({ error: "Order not found" });

    // 1. Order එක Approve කරනවා
    await db.collection("orders").updateOne(
      { _id: new ObjectId(orderId) },
      { $set: { status: "Approved" } }
    );

    // 2. User ට Coins දෙනවා (Package එකට අනුව)
    let addCoins = 0;
    if (order.packageName === 'Starter Pack') addCoins = 2000;
    else if (order.packageName === 'Pro Plan') addCoins = 5000;
    else if (order.packageName === 'Ultimate Plan') addCoins = 999999;

    await db.collection("users").updateOne(
      { email: order.email },
      { $inc: { requestsRemaining: addCoins } }
    );

    res.status(200).json({ message: "Approved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
