import axios from 'axios';
import { openUrl } from '../../../lib/fileToken';
import { BRAND_HOSTS } from '../../../lib/brand';

// Download / stream proxy - Range support එක්ක (video seek, resume වැඩ කරනවා)
export const config = { api: { responseLimit: false }, maxDuration: 300 };

const PASS = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'last-modified', 'etag'];

export default async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const [token, name] = req.query.t || [];
  const opened = openUrl(token || '');
  if (opened.invalid) return res.status(404).json({ status: false, error: 'Invalid link.' });
  if (opened.expired) return res.status(410).json({ status: false, error: 'This link has expired. Call the API again to get a fresh link.' });

  let target;
  try { target = new URL(opened.url); } catch { return res.status(400).json({ status: false, error: 'Bad link.' }); }
  if (!BRAND_HOSTS.includes(target.hostname.toLowerCase())) return res.status(403).json({ status: false, error: 'Not allowed.' });

  try {
    const upstream = await axios({
      method: req.method,
      url: opened.url,
      responseType: 'stream',
      timeout: 30000,
      maxRedirects: 5,
      validateStatus: () => true,
      headers: { ...(req.headers.range ? { Range: req.headers.range } : {}), 'User-Agent': 'Mozilla/5.0' },
    });

    res.status(upstream.status);
    for (const h of PASS) if (upstream.headers[h]) res.setHeader(h, upstream.headers[h]);
    const fileName = name ? decodeURIComponent(name) : 'file';
    res.setHeader('Content-Disposition', `${req.query.dl === '1' ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (req.method === 'HEAD') { upstream.data.destroy(); return res.end(); }
    upstream.data.pipe(res);
    req.on('close', () => upstream.data.destroy());
  } catch (e) {
    console.error('file proxy error:', e.message);
    if (!res.headersSent) res.status(502).json({ status: false, error: 'File source is not reachable right now.' });
  }
}
