import clientPromise from '../../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  // POST request එකක් පමණක් බාරගන්නවා
  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { username, password } = req.body;

  // Username සහ Password එවලා තියෙනවද බලනවා
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  try {
    // 1. Database එකට Connect වීම
    const client = await clientPromise;
    const db = client.db("shaggy_api"); // ඔයාගේ Database එකේ නම
    
    // 2. User ව හොයාගැනීම
    const user = await db.collection("users").findOne({ username });
    
    if (!user) {
      return res.status(400).json({ error: "User not found. Please register first." });
    }

    // 3. Password එක චෙක් කිරීම (Hash එක සමඟ)
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(400).json({ error: "Invalid password. Please try again." });
    }

    // 4. සාර්ථක වුණොත් දත්ත එවීම
    res.status(200).json({ 
      message: "Login successful",
      username: user.username, 
      apiKey: user.apiKey,
      requestsRemaining: user.requestsRemaining
    });

  } catch (error) {
    // 5. Error එකක් ආවොත් Vercel Logs වලට ඇත්ත හේතුව පෙන්නන්න
    console.error("LOGIN_ERROR:", error);
    
    res.status(500).json({ 
      error: "Server error. Please try again later.",
      details: error.message // මේකෙන් ඇත්ත error එක (උදා: DB timeout) Frontend එකට පේන්න ලැබෙයි
    });
  }
}
