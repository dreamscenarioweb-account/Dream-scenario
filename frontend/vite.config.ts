import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    {
      // Browsers paint nothing until stylesheets in the head, and the Google fonts
      // they pull in, arrive. Placing ours after the loading screen lets it show at once.
      name: "styles-after-loading-screen",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html) {
          const links: string[] = [];
          const withoutLinks = html.replace(/[ \t]*<link rel="stylesheet"[^>]*>\n?/g, (link) => {
            links.push(link.trim());
            return "";
          });
          if (links.length === 0 || !withoutLinks.includes('  <div id="root">')) {
            throw new Error("styles-after-loading-screen: stylesheet link or root div not found in index.html");
          }
          return withoutLinks.replace('  <div id="root">', (root) => `  ${links.join("\n  ")}\n${root}`);
        },
      },
    },
    {
      name: "fix-vite-rolldown-warnings",
      configResolved(config) {
        if (config.optimizeDeps?.rollupOptions) {
          const rollupOpts = config.optimizeDeps.rollupOptions as any;
          if (rollupOpts) {
            config.optimizeDeps.rolldownOptions = {
              ...config.optimizeDeps.rolldownOptions,
              ...rollupOpts,
            };
            delete (config.optimizeDeps.rolldownOptions as any).jsx;
            delete (config.optimizeDeps as any).rollupOptions;
          }
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));
