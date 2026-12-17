import type { APIRoute } from 'astro';
import { getPublishedPosts } from '../lib/blog';

export const prerender = false;

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = site ?? new URL('https://ismiabbas.dev');
  const posts = await getPublishedPosts();
  const locations = [
    new URL('/blog', baseUrl).href,
    ...posts.map((post) => new URL(`/blog/${encodeURIComponent(post.slug)}`, baseUrl).href),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${locations.map((location) => `  <url><loc>${location}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
