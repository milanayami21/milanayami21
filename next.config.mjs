/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Разрешить домен S3/CDN, где лежат фото анкет.
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
