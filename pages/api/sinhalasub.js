import axios from 'axios';
import clientPromise from '../../lib/db';
import { FRIEND_API_URL, FRIEND_API_KEY, SITE_NAME, SITE_OWNER, SITE_DOMAIN } from '../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { type, api_key, ...params } = req.query; 

  if (!type) {
    return res.status(400).json({ error: "Endpoint type is required" });
  }

  try {
    const client = await clientPromise;
    const db = client.db("shaggy_api"); 
    
    await db.collection("logs").insertOne({
      endpoint: type,
      query: params,
      timestamp: new Date(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });

    const targetUrl = `${FRIEND_API_URL}/sinhalasub/${type}`;
    
    const queryParams = new URLSearchParams({
      ...params,
      api_key: FRIEND_API_KEY 
    });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    // ---------------------------------------------------------
    // මෙතන තමයි වෙනසක් කරලා තියෙන්නේ (අර අයගේ නම් අයින් කරනවා)
    // ---------------------------------------------------------
    let finalData = { ...response.data }; 
    
    // යාළුවගේ API එකේ තියෙන විස්තර අයින් කරනවා
    delete finalData.creator;
    delete finalData.developer;
    delete finalData.powered_by;
    delete finalData.credit;

    // අපේ site එකේ විස්තර දානවා
    finalData.creator = SITE_NAME;
    finalData.developer = SITE_OWNER;
    finalData.website = `https://${SITE_DOMAIN}`;

    res.status(200).json(finalData);
    
  } catch (error) {
    console.error("API Error: ", error.message);
    res.status(error.response?.status || 500).json({ 
      status: false, 
      error: "Request failed", 
      details: error.message 
    });
  }
}
