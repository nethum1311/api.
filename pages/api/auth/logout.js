import { serialize } from 'cookie';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  // Login එකේ දාපු attributes එකම දාලා cookie එක මකනවා
  res.setHeader('Set-Cookie', serialize('shaggy_token', '', {
    path: '/', httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax',
    maxAge: 0, expires: new Date(0),
  }));
  res.status(200).json({ message: 'Logged out' });
}
