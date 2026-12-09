import clientPromise from './db';

export async function checkRateLimit(identifier, limit = 60, windowMs = 60000) {
  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const now = new Date();
    const windowStart = new Date(now.getTime() - windowMs);

    const count = await db.collection("rate_limits").countDocuments({
      identifier, timestamp: { $gte: windowStart }
    });

    if (count >= limit) return { isAllowed: false };

    await db.collection("rate_limits").insertOne({ identifier, timestamp: now });
    await db.collection("rate_limits").deleteMany({ timestamp: { $lt: windowStart } });

    return { isAllowed: true };
  } catch (error) {
    return { isAllowed: true };
  }
}
