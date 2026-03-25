import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    'preview-chat-69338ac1-ce87-4913-af05-e49e804c481d.space.z.ai',
    '.space.z.ai',
    'localhost',
  ],
};

export default nextConfig;
