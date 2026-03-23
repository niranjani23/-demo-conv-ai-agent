import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    'vectordb',
    '@xenova/transformers',
  ],
};

export default nextConfig;
