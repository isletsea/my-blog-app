import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true, // 静态导出模式下必须关闭默认图片优化
  },
};

export default nextConfig;
