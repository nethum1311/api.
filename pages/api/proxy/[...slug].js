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
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded. Please upgrade." });

    // --- RATE LIMITING (තත්පර 1ට රික්වෙස්ට් 10ක ලිමිට් එකක්) ---
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60000); // තත්පර 60කට කලින්
    
    // අන්තිම තත්පර 60 ඇතුළත මේ යූසර් යවපු රික්වෙස්ට් ගාන බලනවා
    const recentRequests = await db.collection("logs").countDocuments({
      apiKey: api_key,
      timestamp: { $gte: oneMinuteAgo }
    });

    if (recentRequests >= 60) { // තත්පර 60ට 60කට වඩා ආවොත් බ්ලොක් කරනවා
      return res.status(429).json({ 
        status: false,
        error: "Too Many Requests", 
        details: "Rate limit exceeded. Maximum 60 requests per minute allowed." 
      });
    }
    // -----------------------------------------------------------

    const fullPath = slug.join('/'); 
    let targetUrl = '';
    let targetApiKey = '';

    if (fullPath.includes('ytmp4')) {
      targetUrl = `${SUPUN_API_URL}/${fullPath}`;
      targetApiKey = SUPUN_API_KEY;
    } else {
      targetUrl = `${FRIEND_API_URL}/${fullPath}`;
      targetApiKey = FRIEND_API_KEY;
    }

    const queryParams = new URLSearchParams(params);
    if (fullPath.includes('ytmp4')) {
      queryParams.append('apikey', targetApiKey);
    } else {
      queryParams.append('api_key', targetApiKey);
    }

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 15000 });
    
    // Requests අඩු කිරීම සහ Total එක වැඩි කිරීම
    await db.collection("users").updateOne(
      { _id: user._id }, 
      { $inc: { requestsRemaining: -1, totalRequests: 1 } }
    );
    await db.collection("logs").insertOne({ apiKey: api_key, path: fullPath, timestamp: new Date() });

    let dataToSend = { ...response.data }; 
    delete dataToSend.creator; delete dataToSend.developer; delete dataToSend.powered_by; delete dataToSend.credit;

    dataToSend.creator = SITE_NAME;
    dataToSend.developer = SITE_OWNER;
    dataToSend.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(dataToSend);

  } catch (error) {
    let errorMessage = "Failed to fetch data from provider.";
    if (error.code === 'ECONNABORTED') errorMessage = "Request timed out. Provider is taking too long.";
    else if (error.response?.status === 500) errorMessage = "Upstream API server error. Provider might be down.";
    
    res.status(error.response?.status || 500).json({ 
      status: false,
      error: errorMessage, 
      details: "Please try again later."
    });
  }
}
