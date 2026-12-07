import axios from 'axios';
import clientPromise from '../../../lib/db';
import { 
  FRIEND_API_URL, FRIEND_API_KEY, 
  SUPUN_API_URL, SUPUN_API_KEY, 
  SITE_NAME, SITE_OWNER, SITE_DOMAIN 
} from '../../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query; 

  if (!slug || slug.length === 0) return res.status(400).json({ error: "Path is required" });
  if (!api_key) return res.status(401).json({ error: "API Key required." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ apiKey: api_key });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded" });

    const fullPath = slug.join('/'); 
    let targetUrl = '';
    let finalResponseData = null;

    if (fullPath.includes('ytmp4')) {
      // Supun API එකට යද්දී 'apikey' පාවිච්චි කරනවා
      targetUrl = `${SUPUN_API_URL}/${fullPath}`;
      const queryParams = new URLSearchParams({ ...params, apikey: SUPUN_API_KEY });
      const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
      finalResponseData = response.data;
    } else {
      // අනිත් හැම එකක්ම Laksidu එකට යද්දී 'api_key' පාවිච්චි කරනවා
      targetUrl = `${FRIEND_API_URL}/${fullPath}`;
      const queryParams = new URLSearchParams({ ...params, api_key: FRIEND_API_KEY });
      const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
      finalResponseData = response.data;
    }
    
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1 } });
    await db.collection("logs").insertOne({ apiKey: api_key, path: fullPath, timestamp: new Date() });

    // අර අයගේ නම් අයින් කරලා අපේ නම් දානවා
    let dataToSend = { ...finalResponseData }; 
    delete dataToSend.creator; 
    delete dataToSend.developer; 
    delete dataToSend.powered_by; 
    delete dataToSend.credit;

    dataToSend.creator = SITE_NAME;
    dataToSend.developer = SITE_OWNER;
    dataToSend.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(dataToSend);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: "Request failed", details: error.message });
  }
}
