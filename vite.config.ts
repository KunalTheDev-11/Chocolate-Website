import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Builds standalone root app.js from src/main.ts and copies root static assets
      // into dist/ so both raw GitHub Pages (path: '.') and Vite dist/ builds work identically.
      {
        name: 'build-static-github-pages-bundle',
        apply: 'build',
        async buildStart(): Promise<void> {
          await esbuild.build({
            entryPoints: [path.resolve(__dirname, 'src/main.ts')],
            bundle: true,
            format: 'iife',
            target: 'es2022',
            minify: true,
            outfile: path.resolve(__dirname, 'app.js'),
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          for (const file of ['app.js', 'styles.css', '.nojekyll']) {
            const srcFile = path.resolve(__dirname, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, file));
            }
          }
          for (const dir of ['fonts', 'vendor']) {
            const srcDir = path.resolve(__dirname, dir);
            if (fs.existsSync(srcDir)) {
              fs.cpSync(srcDir, path.resolve(distDir, dir), {
                recursive: true,
                force: true,
              });
            }
          }
        },
      },
      // Copies src/assets into dist/ if present.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
