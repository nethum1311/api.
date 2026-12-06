import axios from 'axios';
import clientPromise from '../../lib/db'; // <--- මෙතන 'lib' folder එකෙන් ගන්න විදියට වෙනස් කරලා තියෙනවා
import { FRIEND_API_URL, FRIEND_API_KEY } from '../../config';

export default async function handler(req, res) {
  // CORS enable කිරීම
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // query එකෙන් type එක ගන්නවා (උදා: search, movie, dl)
  const { type, ...params } = req.query; 

  if (!type) {
    return res.status(400).json({ error: "Endpoint type is required" });
  }

  try {
    // 1. MongoDB Database එකට Connect වීම
    const client = await clientPromise;
    const db = client.db("shaggy_api"); 
    
    // Request එක Log කිරීම (ඔයාට ඕන නම් මේක පස්සේ අයින් කරන්න පුළුවන්)
    await db.collection("logs").insertOne({
      endpoint: type,
      query: params,
      timestamp: new Date(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });

    // 2. යාළුවගේ API එකට Request එක හදනවා
    const targetUrl = `${FRIEND_API_URL}/sinhalasub/${type}`;
    
    // යාළුවගේ API Key එක (config.js එකේ තියෙන)
    const queryParams = new URLSearchParams({
      ...params,
      api_key: FRIEND_API_KEY 
    });

    // 3. Request එක යැවීම
    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    // 4. එන response එක user ට යැවීම
    res.status(200).json(response.data);
    
  } catch (error) {
    console.error("API Error: ", error.message);
    res.status(error.response?.status || 500).json({ 
      status: false, 
      error: "Request failed", 
      details: error.message 
    });
  }
}
