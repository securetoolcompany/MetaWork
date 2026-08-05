/** @type {import('next').NextConfig} **/
const nextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'securemetawork.com', pathname: '/**' },
      { protocol: 'https', hostname: 'metawork.tools', pathname: '/**' },
      { protocol: 'https', hostname: 'files.cdn.printful.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.printful.com', pathname: '/**' },
      { protocol: 'https', hostname: '*.cloudinary.com', pathname: '/**' },
      { protocol: 'https', hostname: 'placehold.co', pathname: '/**' },
      { protocol: 'https', hostname: '*.unsplash.com', pathname: '/**' },
    ],
  },
  serverExternalPackages: ['mongodb'],
  turbopack: {
    root: '.',
  },
  async redirects() {
    return [
      {
        source: '/user_aisle/boxing-fit-university-aisle/:path*',
        destination: 'https://metawork.tools/aisle/boxing-fit-university',
        permanent: true,
      },      
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'securemetawork.com' }],
        destination: 'https://metawork.tools/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.securemetawork.com' }],
        destination: 'https://metawork.tools/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.metawork.tools' }],
        destination: 'https://metawork.tools/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *;' },
          { key: 'Access-Control-Allow-Origin', value: process.env.CORS_ORIGINS || '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: '*' },
        ],
      },
    ];
  },
};

export default nextConfig;