import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  devIndicators: false,
  poweredByHeader: false,
  images: { unoptimized: true },
  generateBuildId: async () => 'kilohare-bench-v1',
};

export default nextConfig;
