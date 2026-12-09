import axios from 'axios';
import clientPromise from '../../../lib/db';
import { decryptKey } from '../../../lib/security';
import { checkRateLimit } from '../../../lib/rateLimit';
import { 
  FRIEND_API_URL, FRIEND_API_KEY, 
  SUPUN_API_URL, SUPUN_API_KEY, 
  SITE_NAME, SITE_OWNER, SITE_DOMAIN 
} from '../../../config';

// අපේ රහස් API Paths (මේවා වෙන කෙනෙකුට බලලා තේරුම් ගන්න බෑ)
const SECRET_ROUTES = {
  'v1/movies/search': { provider: 'main', path: 'sinhalasub/search' },
  'v1/movies/info': { provider: 'main', path: 'sinhalasub/movie' },
  'v1/cartoons/search': { provider: 'main', path: 'sinhalacartoons/search' },
  'v1/dl/facebook': { provider: 'secondary', path: 'api/download/facebook/dl' },
  'v1/ai/chat': { provider: 'secondary', path: 'api/ai/ai/openai' },
  'v1/papers/search': { provider: 'secondary', path: 'api/pastpapers/pastpapers/search' },
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { slug, api_key, ...params } = req.query; 
  if (!slug || slug.length === 0) return res.status(400).json({ error: "Path is required" });
  if (!api_key) return res.status(401).json({ error: "API Key required." });

  const fullPath = slug.join('/'); 

  // Rate Limit Check (IP එකෙන් හෝ API Key එකෙන්)
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const rateLimit = checkRateLimit(api_key); // API key එකෙන් ලිමිට් කරනවා
  
  if (!rateLimit.isAllowed) {
    return res.status(429).json({ 
      error: "Rate Limit Exceeded. Maximum 30 requests per minute.",
      resetIn: Math.ceil((rateLimit.resetTime - Date.now()) / 1000) + " seconds"
    });
  }

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // API Key එක Encrypt කරලා තියෙන නිසා අපි ඒක Hash එකකින් හොයනවා (ලේසි වෙන්න)
    const user = await db.collection("users").findOne({ apiKeyHash: api_key });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded." });

    // අපේ රහස් Route එකක්ද බලනවා
    const route = SECRET_ROUTES[fullPath];
    if (!route) return res.status(404).json({ error: "Endpoint not found." });

    let targetUrl = '';
    let targetApiKey = '';

    if (route.provider === 'secondary') {
      targetUrl = `${SUPUN_API_URL}/${route.path}`;
      targetApiKey = SUPUN_API_KEY;
    } else {
      targetUrl = `${FRIEND_API_URL}/${route.path}`;
      targetApiKey = FRIEND_API_KEY;
    }

    const queryParams = new URLSearchParams(params);
    if (route.provider === 'secondary') {
      queryParams.append('apikey', targetApiKey);
    } else {
      queryParams.append('api_key', targetApiKey);
    }

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`, { timeout: 15000 });
    
    await db.collection("users").updateOne(
      { _id: user._id }, 
      { $inc: { requestsRemaining: -1, totalRequests: 1 } }
    );
    
    let dataToSend = { ...response.data }; 
    delete dataToSend.creator; delete dataToSend.developer; delete dataToSend.powered_by; delete dataToSend.credit;
    
    dataToSend.creator = SITE_NAME;
    dataToSend.developer = SITE_OWNER;
    dataToSend.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(dataToSend);

  } catch (error) {
    res.status(error.response?.status || 500).json({ error: "Request failed", details: error.message });
  }
}
