
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Fix: use type casting to access cwd() on process to satisfy TypeScript
  const rootDir = (process as any).cwd();
  // Load environment variables from .env files
  const env = loadEnv(mode, rootDir, '');
  
  // Prioritize VITE_API_KEY as per Vite standards, fallback to API_KEY
  const apiKey = env.VITE_API_KEY || env.API_KEY || "";
  
  return {
    plugins: [react()],
    define: {
      // This allows the code to use process.env.API_KEY in the browser
      'process.env.API_KEY': JSON.stringify(apiKey)
    },
    server: {
      port: 3000,
      open: true
    },
    build: {
      target: 'esnext'
    }
  };
});
