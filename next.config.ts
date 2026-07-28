import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${
          process.env.BACKEND_API_BASE_URL || "http://127.0.0.1:5000"
        }/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${
          process.env.BACKEND_API_BASE_URL || "http://127.0.0.1:5000"
        }/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
