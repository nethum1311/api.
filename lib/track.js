// User ගේ IP, රට, නගරය, device එක request එකෙන් ගන්නවා (Vercel headers)
export function getClientInfo(req) {
  const h = req.headers;
  const ip = (h['x-forwarded-for'] || '').split(',')[0].trim() || h['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
  const ua = h['user-agent'] || '';
  const decode = (v) => { try { return v ? decodeURIComponent(v) : null; } catch { return v || null; } };
  return {
    ip,
    country: h['x-vercel-ip-country'] || null,
    region: decode(h['x-vercel-ip-country-region']),
    city: decode(h['x-vercel-ip-city']),
    device: parseDevice(ua),
    userAgent: ua.slice(0, 300),
  };
}

function parseDevice(ua) {
  const os = /android/i.test(ua) ? 'Android' : /iphone|ipad|ios/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : /linux/i.test(ua) ? 'Linux' : 'Unknown';
  const browser = /edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung' : /chrome\//i.test(ua) ? 'Chrome' : /firefox/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Other';
  return `${browser} · ${os}`;
}

let indexReady = false;

// Login එකක් log කරනවා (දවස් 30කින් auto delete)
export async function recordLogin(db, user, req, method) {
  try {
    const info = getClientInfo(req);
    if (!indexReady) {
      await db.collection('login_logs').createIndex({ at: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });
      indexReady = true;
    }
    await db.collection('login_logs').insertOne({ userId: user._id, username: user.username, email: user.email, method, at: new Date(), ...info });
    await db.collection('users').updateOne({ _id: user._id }, { $set: { lastIp: info.ip, lastCountry: info.country, lastCity: info.city, lastLoginAt: new Date(), lastSeen: new Date() } });
  } catch (e) {
    console.error('recordLogin error:', e);
  }
}
