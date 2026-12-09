import path from 'node:path';
import type { NextConfig } from 'next';
import { env } from './lib/env';
import { CARD_IMAGE_HOSTS } from './lib/images';

// The API already sends these through helmet; pages are served by Next, so they get their own.
// No Content-Security-Policy yet: Next's inline scripts need a nonce setup first.
const SECURITY_HEADERS = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  // The production image runs the traced server alone; the root is the
  // workspace so pnpm's hoisted packages are traced too.
  output: 'standalone',
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  outputFileTracingRoot: path.join(__dirname, '../..'),
  images: {
    remotePatterns: CARD_IMAGE_HOSTS.map((host) => new URL(`https://${host}/**`)),
    minimumCacheTTL: 2_592_000,
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${env.API_INTERNAL_URL}/api/:path*` }];
  },
};

export default nextConfig;
