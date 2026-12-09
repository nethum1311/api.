import clientPromise from './db';

export async function checkRateLimit(identifier, limit = 60, windowMs = 60000) {
  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    const now = new Date();
    const windowStart = new Date(now.getTime() - windowMs);

    // අන්තිම විනාඩියේ යවපු රික්වෙස්ට් ගාන බලනවා
    const count = await db.collection("rate_limits").countDocuments({
      identifier,
      timestamp: { $gte: windowStart }
    });

    if (count >= limit) {
      return { isAllowed: false, remaining: 0 };
    }

    // අලුත් රික්වෙස්ට් එක ලොග් කරනවා
    await db.collection("rate_limits").insertOne({ identifier, timestamp: now });

    // පරණ ඒවා අයින් කරනවා (DB එකේ ඉඩ ඉතිරි කරන්න)
    await db.collection("rate_limits").deleteMany({ timestamp: { $lt: windowStart } });

    return { isAllowed: true, remaining: limit - count - 1 };
  } catch (error) {
    return { isAllowed: true, remaining: 1 };
  }
}
