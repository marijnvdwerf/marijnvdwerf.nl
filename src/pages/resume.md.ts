import type { APIRoute } from 'astro';
import rawContent from '../content/cv.md?raw';

export const GET: APIRoute = async () => {
  // Add intro header to the markdown
  const intro = `# Marijn van der Werf

I'm a ~~designer~~ ~~developer~~ **unicorn**

---

`;

  return new Response(intro + rawContent, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
