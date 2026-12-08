/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Old v0.1 routes.
    return [{ source: '/more', destination: '/about', permanent: true }];
  },
};

export default nextConfig;
