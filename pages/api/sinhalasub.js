import axios from 'axios';
import clientPromise from '../../lib/db'; // <--- ⬅️ මෙතන වෙනස් වුණා
import { FRIEND_API_URL, FRIEND_API_KEY } from '../../config';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { type, api_key, ...params } = req.query; 

  if (!type) {
    return res.status(400).json({ error: "Endpoint type is required" });
  }

  try {
    // MongoDB Database එකට Connect වීම
    const client = await clientPromise;
    const db = client.db("shaggy_api"); 
    
    // Request එක Log කිරීම
    await db.collection("logs").insertOne({
      endpoint: type,
      query: params,
      timestamp: new Date(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });

    // යාළුවගේ API එකට Request එක යැවීම
    const targetUrl = `${FRIEND_API_URL}/sinhalasub/${type}`;
    
    const queryParams = new URLSearchParams({
      ...params,
      api_key: FRIEND_API_KEY 
    });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    // එන දත්ත user ට යැවීම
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
