import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export function createMetaDescription(post: BlogPost): string {
  const authoredDescription = post.data.description?.trim() ?? '';
  const bodyText = (post.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const description =
    authoredDescription.length >= 80
      ? authoredDescription
      : [authoredDescription, bodyText].filter(Boolean).join('. ');
  const normalized = description.replace(/\s+/g, ' ').trim() || `A field note by Abbas Puzi about ${post.data.title}.`;

  if (normalized.length <= 160) return normalized;

  const excerpt = normalized.slice(0, 157);
  const lastSpace = excerpt.lastIndexOf(' ');
  return `${excerpt.slice(0, lastSpace >= 120 ? lastSpace : 157)}…`;
}
