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

    // මෙතනදී අපි තීරණය කරනවා මොන සර්වර් එකට යවන්නද කියලා (User ට පේන්නේ නෑ)
    const fullPath = slug.join('/'); 
    
    let targetUrl = '';
    let targetApiKey = '';

    if (fullPath.includes('ytmp4')) {
      // අර Supun ගේ එකට යන්නේ මෙතනින්
      targetUrl = `${SUPUN_API_URL}/${fullPath}`;
      targetApiKey = SUPUN_API_KEY;
    } else {
      // අනිත් හැම එකක්ම යාළුවගේ එකට යනවා
      targetUrl = `${FRIEND_API_URL}/${fullPath}`;
      targetApiKey = FRIEND_API_KEY;
    }

    const queryParams = new URLSearchParams({ ...params, api_key: targetApiKey });
    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1 } });
    await db.collection("logs").insertOne({ apiKey: api_key, path: fullPath, timestamp: new Date() });

    let finalData = { ...response.data }; 
    delete finalData.creator; 
    delete finalData.developer; 
    delete finalData.powered_by; 
    delete finalData.credit;

    finalData.creator = SITE_NAME;
    finalData.developer = SITE_OWNER;
    finalData.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(finalData);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: "Request failed", details: error.message });
  }
}
