import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      // Copies standalone script.js into dist/ so classic <script defer src="./script.js">
      // works identically in Vite production builds, GitHub Pages, and offline file:// opens.
      {
        name: 'copy-standalone-script',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const scriptSrc = path.resolve(__dirname, 'script.js');
          const scriptDest = path.resolve(distDir, 'script.js');
          if (fs.existsSync(distDir) && fs.existsSync(scriptSrc)) {
            fs.copyFileSync(scriptSrc, scriptDest);
          }
        },
      },
    ],
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
