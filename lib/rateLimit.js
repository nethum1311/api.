// විනාඩියකට requests 60 - එකම DB operation එකකින් (කලින් 3ක් තිබ්බා)
export async function checkRateLimit(db, identifier, limit = 60) {
  const win = Math.floor(Date.now() / 60000);
  try {
    const doc = await db.collection('rate_limits').findOneAndUpdate(
      { _id: `${identifier}:${win}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((win + 2) * 60000) } },
      { upsert: true, returnDocument: 'after' }
    );
    return { isAllowed: (doc?.count || 0) <= limit };
  } catch (e) {
    return { isAllowed: true };
  }
}
