/** Fully static export → hosted free on Cloudflare (Workers static assets). No Node server. */
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: process.env.NEXT_PUBLIC_FREE_BETA === "1",
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
