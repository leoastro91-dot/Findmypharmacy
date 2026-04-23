/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;
