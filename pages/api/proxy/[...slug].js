import axios from 'axios';
import crypto from 'crypto';
import clientPromise from '../../../lib/db';
import { SECRET_ROUTES } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';
import { FRIEND_API_URL, FRIEND_API_KEY, SUPUN_API_URL, SUPUN_API_KEY, SITE_NAME, SITE_OWNER } from '../../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query; 
  if (!slug || slug.length === 0) return res.status(400).json({ error: "Invalid Request" });
  if (!api_key) return res.status(401).json({ error: "API Key required." });

  // ඉඩ තිබ්බොත් අයින් කරලා චෙක් කරනවා
  const cleanApiKey = api_key.trim();

  const rate = await checkRateLimit(cleanApiKey);
  if (!rate.isAllowed) return res.status(429).json({ error: "Rate limit exceeded. Max 60/min." });

  const fullPath = slug.join('/'); 
  const route = SECRET_ROUTES[fullPath];
  if (!route) return res.status(404).json({ error: "Endpoint not found." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // කී එක Hash කරලා DB එකේ හොයනවා
    const incomingHash = crypto.createHash('sha256').update(cleanApiKey).digest('hex');
    const user = await db.collection("users").findOne({ apiKeyHash: incomingHash });
    
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Limit exceeded." });

    let targetUrl = route.target === 'secondary' ? `${SUPUN_API_URL}/${route.path}` : `${FRIEND_API_URL}/${route.path}`;
    let targetApiKey = route.target === 'secondary' ? SUPUN_API_KEY : FRIEND_API_KEY;

    const queryParams = new URLSearchParams(params);
    if (route.target === 'secondary') queryParams.append('apikey', targetApiKey);
    else queryParams.append('api_key', targetApiKey);

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 15000 });
    
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1, totalRequests: 1 } });
    
    let dataToSend = { ...response.data }; 
    delete dataToSend.creator; delete dataToSend.developer; delete dataToSend.powered_by; delete dataToSend.credit;
    dataToSend.creator = SITE_NAME;
    dataToSend.developer = SITE_OWNER;

    res.status(200).json(dataToSend);
  } catch (error) {
    console.error("Proxy Error:", error.message);
    res.status(500).json({ error: "Service temporarily unavailable." });
  }
}
