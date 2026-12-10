/** @type {import('next').NextConfig} */

// Content-Security-Policy
// Ads (popunder / social bar) හැම වෙලාවෙම අලුත් domains වලින් load වෙන නිසා scripts වලට https: දාලා තියෙනවා.
// ඒත් objects, base tag, වෙන sites වලින් iframe කරන එක සම්පූර්ණයෙන්ම block කරනවා.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' https:",
  "connect-src 'self' https:",
  "frame-src https:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      // හැම page එකකටම security headers
      { source: '/:path*', headers: securityHeaders },
      // Website pages වලට CORS එක අපේ domain එකට විතරයි (API එකට * ම තියෙනවා)
      {
        source: '/((?!api/).*)',
        headers: [{ key: 'Access-Control-Allow-Origin', value: 'https://free.shaggytech.online' }],
      },
    ];
  },
};

module.exports = nextConfig;
