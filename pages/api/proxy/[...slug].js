import axios from 'axios';
import clientPromise from '../../../lib/db';
import { FRIEND_API_URL, FRIEND_API_KEY, SITE_NAME, SITE_OWNER, SITE_DOMAIN } from '../../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query; 

  if (!slug || slug.length === 0) return res.status(400).json({ error: "Path is required" });
  if (!api_key) return res.status(401).json({ error: "API Key required. Please login." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ apiKey: api_key });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded" });

    // URL එක හැදීම (උදා: https://api.laksidu.site/api/facebook/dl)
    const targetUrl = `${FRIEND_API_URL}/${slug.join('/')}`;
    const queryParams = new URLSearchParams({ ...params, api_key: FRIEND_API_KEY });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1 } });
    await db.collection("logs").insertOne({ apiKey: api_key, path: slug.join('/'), timestamp: new Date() });

    let finalData = { ...response.data }; 
    delete finalData.creator; delete finalData.developer; delete finalData.powered_by; delete finalData.credit;

    finalData.creator = SITE_NAME;
    finalData.developer = SITE_OWNER;
    finalData.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(finalData);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: "Request failed", details: error.message });
  }
}
