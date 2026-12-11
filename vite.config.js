import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    target: 'es2020',
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        contact: resolve(__dirname, 'contact/index.html'),
        resume: resolve(__dirname, 'resume/index.html'),
        blog: resolve(__dirname, 'blog/index.html'),
        blogGuide: resolve(__dirname, 'blog/modern-web-development-guide/index.html'),
        gallery: resolve(__dirname, 'gallery/index.html'),
        directory: resolve(__dirname, 'directory/index.html'),
        notFound: resolve(__dirname, '404.html'),
      },
    },
  },
});
