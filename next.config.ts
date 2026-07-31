import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export', // 关键！开启静态导出，编译时才会生成 out 文件夹
  images: {
    unoptimized: true, // 静态导出模式下必须关闭默认图片优化
  },
};

export default nextConfig;