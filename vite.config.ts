import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // This allows the use of process.env.API_KEY in the code to match the existing implementation
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  }
});
