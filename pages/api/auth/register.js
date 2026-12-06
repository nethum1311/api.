// register.js එකේ register වෙන කොටස පමණක් මෙහෙම කරන්න
const { username, password, refCode } = req.body;
// ... (කලින් code එක)
const apiKey = `shaggy_${crypto.randomBytes(16).toString('hex')}`;

// යාළුවගේ කෝඩ් එක දීලා තියෙනවා නම් එයාට +50 requests දෙන්න
if (refCode) {
  await db.collection("users").updateOne(
    { username: refCode }, // යාළුවගේ නම 
    { $inc: { requestsRemaining: 50 } }
  );
}

await db.collection("users").insertOne({
  username, 
  password: hashedPassword, 
  apiKey, 
  requestsRemaining: 150, // අලුත් කෙනාට 150
  referredBy: refCode || null,
  createdAt: new Date()
});
