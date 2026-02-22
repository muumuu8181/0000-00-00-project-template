import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Redoc uses styled-components which might need specific compiler settings if using SWC
  compiler: {
    styledComponents: true,
  },
  experimental: {
    // any experimental features if needed
  },
  transpilePackages: ['redoc'] // Sometimes needed for pure ESM or specific builds
};

export default nextConfig;
