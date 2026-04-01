import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Ensure we output standalone builds for deployment flexibility if needed
  output: "standalone",
  eslint: {
    // We will run linting in CI separately
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
