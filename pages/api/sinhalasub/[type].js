// pages/api/sinhalasub/[type].js
import axios from 'axios';
import clientPromise from '../../../lib/db'; // Path එක වෙනස් වුණා (../../../)
import { FRIEND_API_URL, FRIEND_API_KEY, SITE_NAME, SITE_OWNER, SITE_DOMAIN } from '../../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') return res.status(200).end();

  // URL එකේ තියෙන අන්තිම කොටස අල්ලගන්නවා (උදා: /search, /movie)
  const { type, ...params } = req.query; 

  const validTypes = ['search', 'movie', 'tvshow', 'episode', 'dl'];
  if (!type || !validTypes.includes(type)) {
    return res.status(400).json({ error: "Invalid Endpoint type" });
  }

  try {
    // Database Logging (අවශ්‍ය නම් පමණක්)
    const client = await clientPromise;
    const db = client.db("shaggy_api"); 
    await db.collection("logs").insertOne({
      endpoint: type,
      query: params,
      timestamp: new Date()
    });

    // යාළුවගේ API එකට Request එක යැවීම
    const targetUrl = `${FRIEND_API_URL}/sinhalasub/${type}`;
    const queryParams = new URLSearchParams({
      ...params,
      api_key: FRIEND_API_KEY 
    });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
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
    res.status(error.response?.status || 500).json({ 
      status: false, 
      error: "Request failed", 
      details: error.message 
    });
  }
}
