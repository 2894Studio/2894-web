import type { NextConfig } from "next";

// STATIC_EXPORT=1 genera una web estática en out/ (para Netlify Drop u otro hosting de archivos).
// REL_ASSETS=1 además usa rutas relativas, para servirla desde una subcarpeta.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true }, ...(process.env.REL_ASSETS === "1" ? { assetPrefix: "." } : {}) }
    : {
        // Felicitación de Navidad: página estática en public/navidad, servida en /navidad.
        async rewrites() {
          return [{ source: "/navidad", destination: "/navidad/index.html" }];
        },
        cacheComponents: true,
        partialPrefetching: true,
        // Las fotos de Drive se piden ya redimensionadas (ver src/lib/image-loader.ts).
        images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
      }),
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
