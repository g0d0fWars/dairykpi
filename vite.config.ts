import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const proxyTarget = "http://10.90.25.125:5000";

export default defineConfig({
  base: "/static/dairy_kpi/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "10.90.25.125",
    port: 5173,
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
      },
      "/auth": {
        target: proxyTarget,
        changeOrigin: true,
      },
      "/current_user": {
        target: proxyTarget,
        changeOrigin: true,
      },
      "/hub": {
        target: proxyTarget,
        changeOrigin: true,
      },
      "/log_out": {
        target: proxyTarget,
        changeOrigin: true,
      },
      "/static": {
        target: proxyTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    // Flask serves the complete Vite output from this one static directory.
    // `base` keeps references between split chunks valid after deployment.
    outDir: path.resolve(__dirname, "..", "..", "DBAnalit-clean", "static", "dairy_kpi"),
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react-dom",
              test: /[\\/]node_modules[\\/]react-dom[\\/]/,
              priority: 80,
            },
            {
              name: "vendor-react",
              test: /[\\/]node_modules[\\/]react[\\/]/,
              priority: 75,
            },
            {
              name: "vendor-query",
              test: /[\\/]node_modules[\\/]@tanstack[\\/]react-query[\\/]/,
              priority: 70,
            },
            {
              name: "vendor-date",
              test: /[\\/]node_modules[\\/]date-fns[\\/]/,
              priority: 70,
            },
            {
              name: "vendor-ui",
              test: /[\\/]node_modules[\\/](lucide-react|class-variance-authority|clsx|tailwind-merge)[\\/]/,
              priority: 70,
            },
            {
              name: "echarts-zrender",
              test: /[\\/]node_modules[\\/]zrender[\\/]/,
              priority: 60,
            },
            {
              name: "echarts-chart-bar",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]chart[\\/]bar[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-chart-custom",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]chart[\\/]custom[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-chart-heatmap",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]chart[\\/]heatmap[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-chart-treemap",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]chart[\\/]treemap[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-component-data-zoom",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]component[\\/]dataZoom[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-component-tooltip",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]component[\\/]tooltip[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-component-visual-map",
              test: /[\\/]node_modules[\\/]echarts[\\/]lib[\\/]component[\\/]visualMap[\\/]/,
              priority: 55,
            },
            {
              name: "echarts-charts",
              test: /[\\/]node_modules[\\/]echarts[\\/](charts\.js|lib[\\/]chart[\\/])/,
              priority: 50,
            },
            {
              name: "echarts-components",
              test: /[\\/]node_modules[\\/]echarts[\\/](components\.js|lib[\\/]component[\\/])/,
              priority: 50,
            },
            {
              name: "echarts-renderers",
              test: /[\\/]node_modules[\\/]echarts[\\/](renderers\.js|lib[\\/]renderer[\\/])/,
              priority: 50,
            },
            {
              name: "echarts-core",
              test: /[\\/]node_modules[\\/]echarts[\\/]/,
              priority: 30,
            },
          ],
        },
      },
    },
  },
});
