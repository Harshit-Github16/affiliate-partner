/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['argon2', 'mongoose', 'ioredis', 'bullmq', 'nodemailer'],
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'recharts',
      'framer-motion',
      '@tanstack/react-query',
    ],
  },
};

module.exports = nextConfig;
