import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV !== 'production';

const csp = [
  "default-src 'self'",
  // Next.js puts the page data in small inline scripts.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  // Blog banners can live on any https site.
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "frame-src 'self' blob:",
  "object-src 'self'",
  "base-uri 'self'",
  // Connecting Claude ends with a trip back to claude.ai.
  "form-action 'self' https://claude.ai https://claude.com",
  "frame-ancestors 'self'",
].join('; ');

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  devIndicators: false,
  // Do not advertise the framework version to scanners.
  poweredByHeader: false,
  serverExternalPackages: ['mysql2'],
  experimental: {
    // A bill photo is shrunk on the phone first; PDFs can be up to 4 MB.
    serverActions: { bodySizeLimit: '4.4mb' },
    // Going back to a page seen a moment ago shows at once.
    staleTimes: { dynamic: 20, static: 180 },
  },
  async redirects() {
    return [
      { source: '/dashboard', destination: '/', permanent: false },
      { source: '/admin', destination: '/', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Force HTTPS for a year once served over TLS.
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
