/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  optimizeFonts: false, // fonts load via <link> at runtime; keeps offline builds clean
  // GLB files are served straight from /public — no special config needed.
};

export default nextConfig;
