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

  const fullPath = slug.join('/'); 
  let targetUrl = '';
  let targetApiKey = '';
  let isSupunApi = false;

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    const user = await db.collection("users").findOne({ apiKey: api_key });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded." });

    // --- ROUTING LOGIC ---
    let response;
    
    if (fullPath === 'api/facebook/dl') {
      // Auto Fallback Logic for Facebook
      try {
        // 1. මුලින්ම යාළුවගේ (Laksidu) එකට යනවා
        const friendParams = new URLSearchParams({ ...params, api_key: FRIEND_API_KEY });
        response = await axios.get(`${FRIEND_API_URL}/${fullPath}?${friendParams.toString()}`, { timeout: 10000 });
      } catch (err) {
        // 2. ඒක ෆේල් උනොත් Supun ගේ V3 එකට යනවා
        const supunParams = new URLSearchParams(params);
        supunParams.append('apikey', SUPUN_API_KEY);
        response = await axios.get(`${SUPUN_API_URL}/api/download/facebook/dl?${supunParams.toString()}`, { timeout: 15000 });
      }
    } 
    else if (fullPath.includes('ytmp4') || fullPath.includes('ai/ai/openai') || fullPath.includes('download/facebook')) {
      // Supun ගේ අනිත් APIs
      isSupunApi = true;
      targetUrl = `${SUPUN_API_URL}/${fullPath}`;
      const queryParams = new URLSearchParams(params);
      queryParams.append('apikey', SUPUN_API_KEY);
      response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 15000 });
    } 
    else {
      // අනිත් හැම එකක්ම යාළුවගේ එකට
      targetUrl = `${FRIEND_API_URL}/${fullPath}`;
      const queryParams = new URLSearchParams({ ...params, api_key: FRIEND_API_KEY });
      response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 10000 });
    }

    // DB අප්ඩේට් කිරීම
    await db.collection("users").updateOne(
      { _id: user._id }, 
      { $inc: { requestsRemaining: -1, totalRequests: 1 } }
    );
    await db.collection("logs").insertOne({ apiKey: api_key, path: fullPath, timestamp: new Date() });

    let dataToSend = { ...response.data }; 
    // අර අයගේ නම් අයින් කරනවා
    delete dataToSend.creator; 
    delete dataToSend.developer; 
    delete dataToSend.powered_by; 
    delete dataToSend.credit;
    
    dataToSend.creator = SITE_NAME;
    dataToSend.developer = SITE_OWNER;
    dataToSend.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(dataToSend);

  } catch (error) {
    // --- ERROR LOGGING (මොන API එකේ හරි අවුලක් ගියොත් මෙතනින් සේව් වෙනවා) ---
    try {
      const client = await clientPromise;
      const db = client.db("shaggy_api");
      await db.collection("error_logs").insertOne({
        endpoint: fullPath,
        error: error.message,
        details: error.response?.data || "No details",
        timestamp: new Date()
      });
    } catch (logErr) {
      console.error("Failed to log error to DB", logErr);
    }
    // -------------------------------------------------------------------------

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
