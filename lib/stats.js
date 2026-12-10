// Platform එකේ calls ගණන් කරනවා: total එක + පැයෙන් පැයට (24h stats වලට)

export async function recordCall(db, { ok, ms }) {
  const hourKey = new Date().toISOString().slice(0, 13); // 2026-12-10T15
  try {
    await Promise.all([
      db.collection('stats').updateOne({ _id: 'global' }, { $inc: { totalCalls: 1, totalErrors: ok ? 0 : 1 } }, { upsert: true }),
      db.collection('stats_hourly').updateOne(
        { _id: hourKey },
        { $inc: { calls: 1, errors: ok ? 0 : 1, totalMs: Math.round(ms) }, $setOnInsert: { hour: new Date(`${hourKey}:00:00Z`) } },
        { upsert: true }
      ),
    ]);
  } catch (e) {}
}

// පළමු පාරට කලින් users ලා කරපු requests එකතුවෙන් total එක පටන් ගන්නවා
export async function getGlobalStats(db) {
  let g = await db.collection('stats').findOne({ _id: 'global' });
  if (!g || !g.seeded) {
    const agg = await db.collection('users').aggregate([{ $group: { _id: null, t: { $sum: '$totalRequests' } } }]).toArray();
    try {
      await db.collection('stats').updateOne(
        { _id: 'global', seeded: { $ne: true } },
        { $inc: { totalCalls: agg[0]?.t || 0 }, $set: { seeded: true } },
        { upsert: true }
      );
    } catch (e) {}
    g = await db.collection('stats').findOne({ _id: 'global' });
  }
  return { totalCalls: g?.totalCalls || 0, totalErrors: g?.totalErrors || 0 };
}

export async function getLast24h(db) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const rows = await db.collection('stats_hourly').find({ hour: { $gt: since } }).sort({ hour: 1 }).toArray();
  const calls = rows.reduce((s, r) => s + (r.calls || 0), 0);
  const errors = rows.reduce((s, r) => s + (r.errors || 0), 0);
  const totalMs = rows.reduce((s, r) => s + (r.totalMs || 0), 0);
  return {
    calls,
    errors,
    avgMs: calls ? Math.round(totalMs / calls) : 0,
    successRate: calls ? Math.round(((calls - errors) / calls) * 1000) / 10 : 100,
    hourly: rows.map((r) => ({ hour: r.hour, calls: r.calls || 0, errors: r.errors || 0 })),
  };
}
