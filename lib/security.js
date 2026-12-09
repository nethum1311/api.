import crypto from 'crypto';

// ඔයාගේ රහස් යතුර (මේක 32 අකුරු වෙන්න ඕනේ, මේක කවදාවත් කාටවත් දෙන්න එපා)
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'shaggy_super_secret_key_32_bytes_!'; 
const IV_LENGTH = 16;

// API Key එක Encrypt කරන්න
export function encryptKey(text) {
  let iv = crypto.randomBytes(IV_LENGTH);
  let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

// API Key එක Decrypt කරන්න
export function decryptKey(text) {
  let textParts = text.split(':');
  let iv = Buffer.from(textParts.shift(), 'hex');
  let encryptedText = Buffer.from(textParts.join(':'), 'hex');
  let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

// IP Address එක සහ Browser එක Hash කරන්න (Fingerprint එකට)
export function generateFingerprint(ip, userAgent) {
  return crypto.createHash('sha256').update(ip + userAgent).digest('hex');
}
