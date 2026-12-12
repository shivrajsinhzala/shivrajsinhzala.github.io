import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';
import { PROJECTS } from './src/data/portfolio.ts';

// Emits /llms.txt and /projects.json from the same project list the site renders,
// so what AI agents read always matches the page.
function agentFiles() {
  const site = 'https://shivrajsinh.in';
  const live = PROJECTS.map((p) => ({
    title: p.title,
    summary: p.summary,
    stack: p.stack,
    featured: Boolean(p.featured),
    links: p.links.filter((l) => l.url.startsWith('http')).map((l) => ({ label: l.label, url: l.url })),
  }));
  const llms = [
    '# Shivrajsinh Zala',
    '',
    '> Frontend Developer at Just Digital Gurus in Rajkot, Gujarat, India. Builds fast business websites, online stores and web apps (WordPress, Shopify, Squarespace, Webflow, Astro), and runs a network of high-traffic information sites.',
    '',
    'Contact: hello@shivrajsinh.in. Free 15-minute calls: https://calendar.app.google/rtr4faxh24UnHQBn9',
    '',
    '## Pages',
    '',
    `- [Home](${site}/): portfolio, process, skills, projects and Google Search proof`,
    `- [Resume](${site}/resume): experience, education and skills`,
    `- [Contact](${site}/contact): project inquiry form and booking link`,
    `- [Blog](${site}/blog): guides on modern web development`,
    `- [Projects data](${site}/projects.json): every project below as JSON`,
    '',
    '## Projects',
    '',
    ...live.map((p) => `- ${p.links[0] ? `[${p.title}](${p.links[0].url})` : p.title}: ${p.summary}`),
    '',
    '## Optional',
    '',
    `- [GitHub](https://github.com/shivrajsinhzala)`,
    `- [LinkedIn](https://www.linkedin.com/in/shivrajsinh-zala/)`,
    '',
  ].join('\n');
  return {
    name: 'agent-files',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      // Homepage: inline its stylesheet so the first paint needs no extra request
      const page = bundle['index.html'];
      if (page && page.type === 'asset') {
        let html = String(page.source);
        html = html.replace(/<link rel="stylesheet" crossorigin href="\/(assets\/[^"]+\.css)">/g, (tag, file) => {
          const css = bundle[file];
          return css && css.type === 'asset' ? `<style>${String(css.source)}</style>` : tag;
        });
        page.source = html;
      }
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms });
      this.emitFile({
        type: 'asset',
        fileName: 'projects.json',
        source: JSON.stringify({ author: 'Shivrajsinh Zala', url: `${site}/`, updated: new Date().toISOString().slice(0, 10), projects: live }, null, 2),
      });
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), agentFiles()],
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
