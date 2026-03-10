import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    // serverActions: true, // No longer needed in v15
  },
  eslint: {
    ignoreDuringBuilds: true, // We'll handle linting in CI explicitly
  },
};

export default nextConfig;
