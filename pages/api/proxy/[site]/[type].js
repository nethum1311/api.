import axios from 'axios';
import clientPromise from '../../../../lib/db';
import { FRIEND_API_URL, FRIEND_API_KEY, SITE_NAME, SITE_OWNER, SITE_DOMAIN } from '../../../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { site, type, ...params } = req.query; 
  const userApiKey = req.query.api_key || req.headers['x-api-key'];

  if (!site || !type) return res.status(400).json({ error: "Site and type required" });
  if (!userApiKey) return res.status(401).json({ error: "API Key required. Please log in." });

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api");
    
    // User ව හොයනවා සහ Requests ඉතුරුව තියෙනවද බලනවා
    const user = await db.collection("users").findOne({ apiKey: userApiKey });
    if (!user) return res.status(401).json({ error: "Invalid API Key" });
    if (user.requestsRemaining <= 0) return res.status(403).json({ error: "Request limit exceeded" });

    // යාළුවගේ API එකට Request එක යැවීම
    const targetUrl = `${FRIEND_API_URL}/${site}/${type}`;
    const queryParams = new URLSearchParams({ ...params, api_key: FRIEND_API_KEY });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    // Request count එක අඩු කිරීම සහ Log කිරීම
    await db.collection("users").updateOne({ _id: user._id }, { $inc: { requestsRemaining: -1 } });
    await db.collection("logs").insertOne({
      apiKey: userApiKey,
      site: site,
      endpoint: type,
      timestamp: new Date()
    });

    // අර අයගේ නම් අයින් කරලා අපේ නම් දානවා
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
