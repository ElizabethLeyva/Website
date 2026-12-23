import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Puts the shared header and footer (in /partials) into every page.
// The link to the page being viewed is marked for screen readers.
function sharedPartials() {
  const read = (name) => readFileSync(resolve(__dirname, 'partials', name), 'utf8');
  return {
    name: 'shared-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const header = read('header.html').replace(`data-page="${path}"`, 'aria-current="page"').replace(/ data-page="[^"]*"/g, '');
        return html.replace('<!-- header -->', header).replace('<!-- footer -->', read('footer.html'));
      },
    },
  };
}

export default defineConfig({
  plugins: [sharedPartials()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        gallery: resolve(__dirname, 'gallery.html'),
        schedule: resolve(__dirname, 'schedule.html'),
        thankYou: resolve(__dirname, 'thank-you.html'),
        accessibility: resolve(__dirname, 'accessibility.html'),
      },
    },
  },
});
