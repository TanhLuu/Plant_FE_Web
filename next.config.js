/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:52020/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
