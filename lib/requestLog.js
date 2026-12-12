import { getClientInfo } from './track';

// හැම API request එකක්ම admin ට trace කරන්න save කරනවා (දවස් 14කින් auto delete)
export async function logRequest(db, req, { user, endpoint, params, status, ok, ms, cache }) {
  try {
    const info = getClientInfo(req);
    const query = Object.entries(params || {})
      .filter(([k]) => !/key|token|pass/i.test(k))
      .map(([k, v]) => `${k}=${String(v).slice(0, 150)}`)
      .join('&')
      .slice(0, 400);
    await db.collection('request_logs').insertOne({
      at: new Date(),
      userId: user?._id || null,
      username: user?.username || null,
      endpoint,
      query,
      status,
      ok,
      ms: Math.round(ms),
      cache: !!cache,
      ip: info.ip,
      country: info.country,
      device: info.device,
    });
  } catch (e) {}
}
