/** Fully static export → hosted free on Cloudflare (Workers static assets). No Node server. */
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
