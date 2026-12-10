import crypto from 'crypto';

// Claim කරන හැම request batch එකක්ම දවස් 3කින් expire වෙනවා
export const BATCH_LIFETIME_MS = 3 * 24 * 60 * 60 * 1000;
export const DAILY_REWARD = 1000;
export const AD_SECONDS = 5;
export const AD_VALID_MS = 60 * 60 * 1000; // ads බලලා පැයක් ඇතුළත claim කරන්න ඕන

export function newBatch(amount, source) {
  const now = new Date();
  return {
    id: crypto.randomBytes(8).toString('hex'),
    amount, left: amount, source,
    claimedAt: now,
    expiresAt: new Date(now.getTime() + BATCH_LIFETIME_MS),
  };
}

// Expire වුණ batches අයින් කරලා balance එක අඩු කරනවා
export async function expireCredits(db, user) {
  const now = Date.now();
  const batches = user.freeBatches || [];
  const expired = batches.filter((b) => new Date(b.expiresAt).getTime() <= now);
  if (!expired.length) return user;

  const lost = expired.reduce((sum, b) => sum + Math.max(0, b.left || 0), 0);
  const ids = expired.map((b) => b.id);
  const newTotal = Math.max(0, (user.requestsRemaining || 0) - lost);

  await db.collection('users').updateOne(
    { _id: user._id },
    { $pull: { freeBatches: { id: { $in: ids } } }, $set: { requestsRemaining: newTotal } }
  );
  user.freeBatches = batches.filter((b) => !ids.includes(b.id));
  user.requestsRemaining = newTotal;
  return user;
}

// Request එකක් කපනවා - මුලින්ම ඉක්මනින් expire වෙන free batch එකෙන්
export async function consumeCredit(db, user) {
  const now = Date.now();
  const batch = (user.freeBatches || [])
    .filter((b) => b.left > 0 && new Date(b.expiresAt).getTime() > now)
    .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt))[0];

  if (batch) {
    await db.collection('users').updateOne(
      { _id: user._id, 'freeBatches.id': batch.id },
      { $inc: { requestsRemaining: -1, totalRequests: 1, 'freeBatches.$.left': -1 } }
    );
  } else {
    await db.collection('users').updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1, totalRequests: 1 } });
  }
}

const fresh = (t) => !!(t && t.doneAt && Date.now() - new Date(t.doneAt).getTime() < AD_VALID_MS);

export function adTaskStatus(user) {
  const t = user.adTasks || {};
  return { s1: fresh(t.s1), s2: fresh(t.s2) };
}

export function adsReady(user) {
  const s = adTaskStatus(user);
  return s.s1 && s.s2;
}
