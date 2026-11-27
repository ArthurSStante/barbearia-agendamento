import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Por enquanto a página inicial só leva para o agendamento.
  // permanent: false -> o navegador não "decora" o redirecionamento,
  // então dá para criar uma página inicial de verdade depois.
  async redirects() {
    return [{ source: "/", destination: "/agendar", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
