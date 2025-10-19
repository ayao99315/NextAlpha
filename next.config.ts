import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin'

// Ensure Turbopack resolves `next-intl/config` to our request config
// Important: provide the full file path with extension
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const nextConfig: NextConfig = {
  /* config options here */

  // ESLint configuration - can be controlled by environment variables during build
  eslint: {
    ignoreDuringBuilds: process.env.SKIP_ESLINT === 'true'
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.binance.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.bnbstatic.com',
        pathname: '/**',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
