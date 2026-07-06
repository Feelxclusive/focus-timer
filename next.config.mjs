/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Fully static export: the app is 100% client-side (IndexedDB, no API),
  // so it can be served from any static host and precached by the service
  // worker for complete offline use.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
