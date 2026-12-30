import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // File tĩnh thuần, không qua ISR cache của Vercel: bot quét cả nghìn trang cũng không tốn ISR Reads.
  // Redirect nằm ở vercel.json vì export không hỗ trợ `redirects`.
  output: "export",
  images: { unoptimized: true },
  reactCompiler: true,
};

export default nextConfig;
