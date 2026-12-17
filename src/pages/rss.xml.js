import rss from '@astrojs/rss';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { createMetaDescription, getPublishedPosts } from '../lib/blog';

export const prerender = false;

export async function GET(context) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.title,
      description: createMetaDescription(post),
      pubDate: post.publishedAt,
      link: `/blog/${post.slug}/`,
    })),
  });
}
