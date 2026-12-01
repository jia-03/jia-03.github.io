import { defineConfig } from 'astro/config';

const owner = process.env.GITHUB_REPOSITORY_OWNER || 'jia-03';

export default defineConfig({
  site: `https://${owner.toLowerCase()}.github.io`,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { theme: 'github-light-default' },
  },
});
