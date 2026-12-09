import axios from 'axios';
import clientPromise from '../../../lib/db';
import { SECRET_ROUTES } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query; 
  if (!slug || slug.length === 0) return res.status(400).json({ error: "Invalid Request" });
  if (!api_key) return res.status(401).json({ error: "API Key required." });

  // Rate Limit (විනාඩියකට 60)
  const rate = checkRateLimit(api_key);
  if (!rate.isAllowed) {
    return res.status(429).json({ error: "Rate limit exceeded. Max 60 requests per minute." });
  }

  const fullPath = slug.join('/'); 
  const route = SECRET_ROUTES[fullPath];
  if (!route) return res.status(404).json({ error: "Endpoint not found." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ apiKeyHash: api_key });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Limit exceeded." });

    let targetUrl = '';
    let targetApiKey = '';

    if (route.target === 'secondary') {
      targetUrl = `${process.env.UPSTREAM_SECONDARY_URL}/${route.path}`;
      targetApiKey = process.env.UPSTREAM_SECONDARY_KEY;
    } else {
      targetUrl = `${process.env.UPSTREAM_PRIMARY_URL}/${route.path}`;
      targetApiKey = process.env.UPSTREAM_PRIMARY_KEY;
    }

    const queryParams = new URLSearchParams(params);
    if (route.target === 'secondary') queryParams.append('apikey', targetApiKey);
    else queryParams.append('api_key', targetApiKey);

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 15000 });
    
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1, totalRequests: 1 } });
    await db.collection("logs").insertOne({ apiKeyHash: api_key, path: fullPath, timestamp: new Date() });

    let dataToSend = { ...response.data }; 
    delete dataToSend.creator; delete dataToSend.developer; delete dataToSend.powered_by; delete dataToSend.credit;
    
    dataToSend.creator = process.env.SITE_NAME;
    dataToSend.developer = process.env.SITE_OWNER;

    res.status(200).json(dataToSend);

  } catch (error) {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    await db.collection("error_logs").insertOne({ endpoint: fullPath, error: error.message, timestamp: new Date() });
    res.status(500).json({ error: "Service temporarily unavailable." });
  }
}
