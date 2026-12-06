import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '../config'; // config.js එක root එකේ තියෙන නිසා '../' පාවිච්චි කරනවා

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

export default clientPromise;
