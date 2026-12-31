const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:52020';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/:path*`,
      },
      {
        source: '/hubs/:path*',
        destination: `${apiUrl}/hubs/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
