import { MongoClient } from 'mongodb';

let client;
let clientPromise;

if (!process.env.MONGODB_URI) throw new Error('Please add MONGODB_URI to .env');

const options = { maxPoolSize: 10 };

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(process.env.MONGODB_URI, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(process.env.MONGODB_URI, options);
  clientPromise = client.connect();
}

clientPromise.then(async (c) => {
  const db = c.db("shaggy_api");
  await db.collection("logs").createIndex({ "timestamp": 1 }, { expireAfterSeconds: 604800 });
}).catch(console.error);

export default clientPromise;
