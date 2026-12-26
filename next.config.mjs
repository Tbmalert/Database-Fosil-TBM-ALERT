/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["googleapis"],
  allowedDevOrigins: ["*.trycloudflare.com"],
};

export default nextConfig;
