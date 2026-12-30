import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function readEnvFile(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const result: Record<string, string> = {};
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    result[key] = value;
  }
  return result;
}

export default defineConfig(({mode}) => {
  const fileEnv = {
    ...readEnvFile(path.resolve(__dirname, '.env')),
    ...readEnvFile(path.resolve(__dirname, '.env.local')),
  };
  const loadedEnv = loadEnv(mode, process.cwd(), 'VITE_');

  const isHttpUrl = (val: string) => val.startsWith('https://') || val.startsWith('http://');
  const isPublishableOrAnon = (val: string) => Boolean(val) && !val.startsWith('sb_secret_');

  const resolvedSupabaseUrl = isHttpUrl(loadedEnv.VITE_SUPABASE_URL || '')
    ? loadedEnv.VITE_SUPABASE_URL
    : isHttpUrl(fileEnv.VITE_SUPABASE_URL || '')
      ? fileEnv.VITE_SUPABASE_URL
      : '';

  const resolvedSupabaseKey = isPublishableOrAnon(loadedEnv.VITE_SUPABASE_ANON_KEY || '')
    ? loadedEnv.VITE_SUPABASE_ANON_KEY
    : isPublishableOrAnon(fileEnv.VITE_SUPABASE_ANON_KEY || '')
      ? fileEnv.VITE_SUPABASE_ANON_KEY
      : '';

  return {
    define: {
      // Never embed a private sb_secret_ key or misplaced non-URL into the browser bundle
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(resolvedSupabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(resolvedSupabaseKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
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
