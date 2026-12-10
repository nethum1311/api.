import { SITE_DOMAIN, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from '../config';

export { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET };

// Local එකේ http://localhost:3000, Vercel එකේ https://free.shaggytech.online
export function redirectUri(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || SITE_DOMAIN;
  const proto = host.startsWith('localhost') ? 'http' : 'https';
  return `${proto}://${host}/api/auth/google/callback`;
}
