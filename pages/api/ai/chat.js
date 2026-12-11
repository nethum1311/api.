import { parse } from 'cookie';
import clientPromise from '../../../lib/db';
import { askAI } from '../../../lib/aiProvider';
import { buildSystemPrompt } from '../../../lib/aiKnowledge';
import { getClientInfo } from '../../../lib/track';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } }, maxDuration: 60 };

const LIMIT_USER = 40;  // පැයකට messages (login වෙලා)
const LIMIT_GUEST = 10; // පැයකට messages (login නැතුව)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');

  // Client එකෙන් එන messages පිරිසිදු කරනවා
  const raw = Array.isArray(req.body?.messages) ? req.body.messages.slice(-12) : [];
  const messages = raw
    .filter((m) => m && ['user', 'assistant'].includes(m.role))
    .map((m, i, arr) => ({
      role: m.role,
      text: String(m.text || '').slice(0, 6000),
      // Photos යවන්නේ අන්තිම message එකේ විතරයි, උපරිම 3යි
      images: i === arr.length - 1 && Array.isArray(m.images)
        ? m.images.filter((d) => typeof d === 'string' && d.startsWith('data:image/')).slice(0, 3)
        : [],
    }));
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user' || (!last.text.trim() && !last.images.length)) {
    return res.status(400).json({ error: 'Message is empty.' });
  }

  const client = await clientPromise;
  const db = client.db('shaggy_api');
  const token = parse(req.headers.cookie || '').shaggy_token;
  const user = token ? await db.collection('users').findOne({ apiKeyHash: token }, { projection: { username: 1, requestsRemaining: 1, banned: 1 } }) : null;
  if (user?.banned) return res.status(403).json({ error: 'Your account is banned.' });

  const info = getClientInfo(req);
  const who = user ? `u:${user._id}` : `ip:${info.ip}`;
  const hourWin = Math.floor(Date.now() / 3600000);
  const rl = await db.collection('rate_limits').findOneAndUpdate(
    { _id: `ai:${who}:${hourWin}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((hourWin + 2) * 3600000) } },
    { upsert: true, returnDocument: 'after' }
  );
  const limit = user ? LIMIT_USER : LIMIT_GUEST;
  if ((rl?.count || 0) > limit) {
    return res.status(429).json({ error: user ? 'You have reached the AI limit for this hour. Try again later.' : 'Guest limit reached. Log in to keep chatting.' });
  }

  const t0 = Date.now();
  let reply, provider, ok = true, errMsg = null;
  try {
    ({ text: reply, provider } = await askAI(buildSystemPrompt(user), messages));
  } catch (e) {
    ok = false;
    errMsg = e.message;
  }
  const ms = Date.now() - t0;

  db.collection('ai_logs').insertOne({
    at: new Date(), userId: user?._id || null, username: user?.username || null, ip: info.ip, country: info.country,
    question: last.text.slice(0, 300), images: last.images.length, ok, ms, provider: provider || null, error: errMsg,
  }).catch(() => {});

  if (!ok) {
    const msg = errMsg === 'IMAGES_DISABLED' ? 'Photo reading is not enabled yet. Please send your question as text.'
      : errMsg === 'IMAGE_FAILED' ? 'Could not read that photo right now. Try again, or send it as text.'
      : 'The AI is busy right now. Please try again in a moment.';
    return res.status(503).json({ error: msg });
  }
  res.status(200).json({ reply, provider });
}
