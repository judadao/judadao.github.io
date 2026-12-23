// All export workers must stamp the HTML and the version endpoint with the same build.
process.env.SITE_BUILD ??= String(Date.now());

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  devIndicators: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
