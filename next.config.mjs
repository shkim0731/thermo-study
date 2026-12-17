/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Tailwind CSS v4 (Turbopack 로더)
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
  // 설계서 2절: 정적 export가 가능한 상태를 유지합니다. STATIC_EXPORT=1 npm run build → out/
  ...(process.env.STATIC_EXPORT ? { output: "export" } : {}),
};

export default nextConfig;
