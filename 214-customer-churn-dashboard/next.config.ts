import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // We have a separate lint step in CI
  },
  typescript: {
    ignoreBuildErrors: true, // We have a separate typecheck step in CI
  }
};

export default nextConfig;
