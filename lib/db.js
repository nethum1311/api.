import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '../config';

let client;
let clientPromise;

if (!MONGODB_URI) throw new Error('Please add MONGODB_URI to config.js');

const options = { maxPoolSize: 10 };

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(MONGODB_URI, options);
  clientPromise = client.connect();
}

// Logs දවස් 7කින් ඔටෝම ඩිලීට් වෙන්න TTL Index එක හැදීම
clientPromise.then(async (c) => {
  const db = c.db("shaggy_api");
  await db.collection("logs").createIndex({ "timestamp": 1 }, { expireAfterSeconds: 604800 });
}).catch(console.error);

export default clientPromise;
