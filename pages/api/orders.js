import clientPromise from '../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { name, email, packageName, price, paymentMethod, receiptBase64 } = req.body;

  if (!name || !email || !packageName || !receiptBase64) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    await db.collection("orders").insertOne({
      name,
      email,
      packageName,
      price,
      paymentMethod,
      receiptBase64, // Base64 image string
      status: "Pending", // Pending, Approved, Rejected
      createdAt: new Date()
    });

    res.status(201).json({ message: "Order submitted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
