/** @type {import('next').NextConfig} */
// images.ctfassets.net is a Contentful (owned) CDN domain that serves images and data assets (not just JSON)
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.ctfassets.net',
        port: '',
        pathname: '/**'
      }
    ]
  }
};

export default nextConfig;
