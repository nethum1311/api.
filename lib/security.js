import crypto from 'crypto';
import { ENCRYPTION_KEY } from '../config';

const IV_LENGTH = 16;
const key = Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32));

export function encryptKey(text) {
  let iv = crypto.randomBytes(IV_LENGTH);
  let cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export function decryptKey(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

export function generateFingerprint(ip, userAgent) {
  return crypto.createHash('sha256').update(ip + userAgent).digest('hex');
}

// 🚨 ඔයා ඉල්ලපු හැම Endpoint එකක්ම මෙතන හංගලා තියෙනවා
export const SECRET_ROUTES = {
  // SinhalaSub
  'v1/media/search': { target: 'primary', path: 'sinhalasub/search' },
  'v1/media/movie': { target: 'primary', path: 'sinhalasub/movie' },
  'v1/media/tvshow': { target: 'primary', path: 'sinhalasub/tvshow' },
  'v1/media/episode': { target: 'primary', path: 'sinhalasub/episode' },
  'v1/media/dl': { target: 'primary', path: 'sinhalasub/dl' },
  
  // CineSubz
  'v1/cine/search': { target: 'primary', path: 'cinesubz/search' },
  'v1/cine/movie': { target: 'primary', path: 'cinesubz/movie' },
  'v1/cine/tvshow': { target: 'primary', path: 'cinesubz/tvshow' },
  'v1/cine/episode': { target: 'primary', path: 'cinesubz/episode' },
  'v1/cine/dl': { target: 'primary', path: 'cinesubz/dl' },

  // CineVibes
  'v1/vibes/search': { target: 'primary', path: 'cinevibes/search' },
  'v1/vibes/info': { target: 'primary', path: 'cinevibes/info' },
  'v1/vibes/tvshow': { target: 'primary', path: 'cinevibes/tvshow' },
  'v1/vibes/episode': { target: 'primary', path: 'cinevibes/episode' },
  'v1/vibes/dl': { target: 'primary', path: 'cinevibes/dl' },

  // Cartoons
  'v1/cartoons/search': { target: 'primary', path: 'sinhalacartoons/search' },
  'v1/cartoons/info': { target: 'primary', path: 'sinhalacartoons/info' },
  'v1/cartoons/tvshow': { target: 'primary', path: 'sinhalacartoons/tvshow' },
  'v1/cartoons/dl': { target: 'primary', path: 'sinhalacartoons/dl' },

  // TikTok
  'v1/social/tiktok': { target: 'primary', path: 'api/tiktok/dl' },
  'v1/social/tiktok-search': { target: 'primary', path: 'api/tiktok/search' },

  // Facebook, AI, Papers (Supun API)
  'v1/social/fb': { target: 'secondary', path: 'api/download/facebook/dl' },
  'v1/ai/chat': { target: 'secondary', path: 'api/ai/ai/openai' },
  'v1/papers/search': { target: 'secondary', path: 'api/pastpapers/pastpapers/search' },
  
  // YouTube
  'v1/yt/search': { target: 'primary', path: 'api/yt/search' },
  'v1/yt/mp3': { target: 'primary', path: 'api/ytmp3' },
  'v1/yt/mp4': { target: 'secondary', path: 'api/download/ytmp4/dl' }
};
