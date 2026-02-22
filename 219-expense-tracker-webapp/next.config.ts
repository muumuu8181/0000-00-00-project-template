import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  // Allow file uploads if we use fs, but we'll stick to base64 or public for simplicity.
  // Actually, for file uploads to public/ we don't need config.
  reactStrictMode: true,
};

export default nextConfig;
