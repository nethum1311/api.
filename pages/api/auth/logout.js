import { serialize } from 'cookie';

export default function handler(req, res) {
  const cookie = serialize('shaggy_token', '', {
    path: '/',
    httpOnly: true,
    expires: new Date(0), // අදාළ දිනයක් දීලා මකනවා
  });
  res.setHeader('Set-Cookie', cookie);
  res.status(200).json({ message: "Logged out" });
}
