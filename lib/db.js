import { MongoClient } from 'mongodb';
import { MONGODB_URI } from '../config';

let client;
let clientPromise;

if (!MONGODB_URI) throw new Error('Please define MONGODB_URI in config.js');

if (process.env.NODE_ENV === 'development') {
  if (!global._mongoClientPromise) {
    client = new MongoClient(MONGODB_URI);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(MONGODB_URI);
  clientPromise = client.connect();
}

export default clientPromise;
