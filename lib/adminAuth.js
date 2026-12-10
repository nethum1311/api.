import { parse } from 'cookie';
import { ADMIN_EMAIL } from '../config';

// Admin ද කියලා බලනවා - නැත්නම් null
export async function getAdmin(db, req) {
  const apiKeyHash = parse(req.headers.cookie || '').shaggy_token;
  if (!apiKeyHash) return null;
  const user = await db.collection('users').findOne({ apiKeyHash });
  if (!user || (user.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return null;
  return user;
}
