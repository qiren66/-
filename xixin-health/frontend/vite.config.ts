import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

declare const process: {
  cwd: () => string
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": `${process.cwd().replace(/\\/g, "/")}/src`,
      "@shared": `${process.cwd().replace(/\\/g, "/")}/../shared`,
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          charts: ["recharts"],
          ui: [
            "@radix-ui/react-avatar",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-label",
            "@radix-ui/react-separator",
            "@radix-ui/react-slot",
            "@radix-ui/react-tabs",
            "lucide-react",
          ],
        },
      },
    },
  },
})
