import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '../config';

if (!MONGODB_URI) throw new Error('Please add MONGODB_URI to config.js');

// Serverless instances අතර connection එක reuse කරනවා (speed)
const options = { maxPoolSize: 10, minPoolSize: 1, serverSelectionTimeoutMS: 8000 };

if (!global._mongoClientPromise) {
  const client = new MongoClient(MONGODB_URI, options);
  global._mongoClientPromise = client.connect();

  // Indexes - lookups ඉක්මන් කරනවා (එක පාරක් විතරයි run වෙන්නේ)
  global._mongoClientPromise.then(async (c) => {
    const db = c.db('shaggy_api');
    await Promise.all([
      db.collection('users').createIndex({ apiKeyHash: 1 }),
      db.collection('users').createIndex({ username: 1 }),
      db.collection('users').createIndex({ email: 1 }),
      db.collection('users').createIndex({ googleId: 1 }, { sparse: true }),
      db.collection('users').createIndex({ lastSeen: -1 }),
      db.collection('rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection('stats_hourly').createIndex({ hour: 1 }, { expireAfterSeconds: 3 * 24 * 60 * 60 }),
      db.collection('logs').createIndex({ timestamp: 1 }, { expireAfterSeconds: 604800 }),
      db.collection('ai_logs').createIndex({ at: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }),
      db.collection('request_logs').createIndex({ at: 1 }, { expireAfterSeconds: 14 * 24 * 60 * 60 }),
      db.collection('request_logs').createIndex({ userId: 1, at: -1 }),
    ]);
  }).catch((e) => console.error('Index setup error:', e.message));
}

const clientPromise = global._mongoClientPromise;
export default clientPromise;
