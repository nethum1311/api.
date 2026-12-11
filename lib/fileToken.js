import crypto from 'crypto';
import { ENCRYPTION_KEY } from '../config';

// යාළුවන්ගේ server එකේ file links අපේ link එකක් ඇතුළේ හංගනවා (encrypt කරලා)
// එතකොට users ලට ඔවුන්ගේ domain එකවත් API key එකවත් පේන්නේ නෑ
const KEY = crypto.createHash('sha256').update(`file:${ENCRYPTION_KEY}`).digest();
const TTL_MS = 6 * 60 * 60 * 1000; // පැය 6කින් link එක expire වෙනවා

export function sealUrl(url) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify({ u: url, e: Date.now() + TTL_MS }), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

export function openUrl(token) {
  try {
    const buf = Buffer.from(token, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    const data = JSON.parse(Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8'));
    if (!data.u || Date.now() > data.e) return { expired: true };
    return { url: data.u };
  } catch (e) {
    return { invalid: true };
  }
}
