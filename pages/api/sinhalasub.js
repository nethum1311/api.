import axios from 'axios';
import { FRIEND_API_URL, FRIEND_API_KEY } from '../../config';

export default async function handler(req, res) {
  // CORS enable කිරීම (වෙන site වලින් call කරන්න පුළුවන් වෙන්න)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { type, ...params } = req.query; 
  // type = 'search', 'movie', 'episode', 'dl'

  if (!type) {
    return res.status(400).json({ error: "Endpoint type is required (e.g., ?type=search&q=spider)" });
  }

  try {
    // යාළුවගේ API එකට request එක හදනවා
    const targetUrl = `${FRIEND_API_URL}/sinhalasub/${type}`;
    
    // ඔයාගේ user ගේ api_key එක අයින් කරලා, යාළුවගේ api_key එක දානවා
    const queryParams = new URLSearchParams({
      ...params,
      api_key: FRIEND_API_KEY 
    });

    const response = await axios.get(`${targetUrl}?${queryParams.toString()}`);
    
    // එන response එක user ට එවනවා
    res.status(200).json(response.data);
    
  } catch (error) {
    res.status(error.response?.status || 500).json({ 
      status: false, 
      error: "Request failed", 
      details: error.message 
    });
  }
}
