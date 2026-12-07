import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import clientPromise from "../../../lib/db"
import crypto from 'crypto'
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from "../../../config"

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      try {
        const client = await clientPromise;
        const db = client.db("shaggy_api");
        const existingUser = await db.collection("users").findOne({ email: user.email });
        
        if (!existingUser) {
          const apiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;
          await db.collection("users").insertOne({
            username: user.name,
            email: user.email,
            image: user.image,
            apiKey: apiKey,
            requestsRemaining: 150,
            createdAt: new Date()
          });
        }
        return true;
      } catch (error) {
        return false;
      }
    },
    async session({ session }) {
      const client = await clientPromise;
      const db = client.db("shaggy_api");
      const dbUser = await db.collection("users").findOne({ email: session.user.email });
      session.user.apiKey = dbUser?.apiKey;
      session.user.requests = dbUser?.requestsRemaining;
      return session;
    }
  },
  secret: "shaggy_super_secret_key_123", // ඕන එකක් දාන්න
}

export default NextAuth(authOptions)
