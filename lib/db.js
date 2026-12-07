import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '../config';

let client;
let clientPromise;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI inside config.js');
}

if (process.env.NODE_ENV === 'development') {
  // Development එකේදී හැම වෙලාවෙම අලුතෙන් connect වෙන එක නවත්තන්න
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // Production (Vercel) එකේදී 
  client = new MongoClient(MONGODB_URI);
  clientPromise = client.connect();
}

// මේ කොටස තමයි අලුතෙන් එකතු කළේ. 
// ඇප් එක රන් වෙද්දීම මේක ඔටෝම MongoDB එකට ගිහින් TTL එක හදනවා.
clientPromise.then(async (connectedClient) => {
  try {
    const db = connectedClient.db("shaggy_api");
    
    // තත්පර 604800 = දවස් 7ක්. 
    // දවස් 7කට පස්සේ පරණ Logs ඔටෝම ඩිලීට් වෙනවා.
    await db.collection("logs").createIndex({ "timestamp": 1 }, { expireAfterSeconds: 604800 });
    
    console.log("✅ Logs Auto-Delete (TTL) activated successfully!");
  } catch (error) {
    console.log("❌ TTL setup error:", error.message);
  }
}).catch(console.error);

export default clientPromise;
