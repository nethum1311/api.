import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'shaggy_super_secret_key_32_bytes_!'; 
const IV_LENGTH = 16;

export function encryptKey(text) {
  let iv = crypto.randomBytes(IV_LENGTH);
  let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decryptKey(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

export function generateFingerprint(ip, userAgent) {
  return crypto.createHash('sha256').update(ip + userAgent).digest('hex');
}

// 🚨 හැංගුවු API Paths (මේක කාටවත් තේරෙන්නේ නෑ)
export const SECRET_ROUTES = {
  'v1/media/search': { target: 'primary', path: 'sinhalasub/search' },
  'v1/media/info': { target: 'primary', path: 'sinhalasub/movie' },
  'v1/cartoons/search': { target: 'primary', path: 'sinhalacartoons/search' },
  'v1/cine/search': { target: 'primary', path: 'cinesubz/search' },
  'v1/vibes/search': { target: 'primary', path: 'cinevibes/search' },
  'v1/social/dl': { target: 'secondary', path: 'api/download/facebook/dl' },
  'v1/social/tiktok': { target: 'primary', path: 'api/tiktok/dl' },
  'v1/ai/chat': { target: 'secondary', path: 'api/ai/ai/openai' },
  'v1/papers/search': { target: 'secondary', path: 'api/pastpapers/pastpapers/search' },
  'v1/yt/mp3': { target: 'primary', path: 'api/ytmp3' },
  'v1/yt/mp4': { target: 'secondary', path: 'api/download/ytmp4/dl' },
};
