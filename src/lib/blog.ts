import { getCollection, type CollectionEntry } from 'astro:content';
import {
  extractPlainText,
  getEmDashCollection,
  getEmDashEntry,
  getEntryTerms,
  getTermsForEntries,
  type EditProxy,
  type ImageValue,
  type PortableTextBlock,
} from 'emdash';

interface EmDashPostData {
  id?: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  content?: PortableTextBlock[];
  featured_image?: ImageValue | string | null;
  publishedAt?: string | Date | null;
  published_at?: string | Date | null;
  updatedAt?: string | Date | null;
  updated_at?: string | Date | null;
  createdAt?: string | Date | null;
  created_at?: string | Date | null;
}

interface BaseBlogPost {
  slug: string;
  title: string;
  description?: string;
  publishedAt: Date;
  updatedAt?: Date;
  categories: string[];
  coverImage?: string;
  coverImageAlt?: string;
  plainText: string;
}

export interface MarkdownBlogPost extends BaseBlogPost {
  source: 'markdown';
  entry: CollectionEntry<'blog'>;
}

export interface EmDashBlogPost extends BaseBlogPost {
  source: 'emdash';
  id: string;
  content: PortableTextBlock[];
  coverImageValue?: ImageValue | string;
  edit: EditProxy;
}

export type BlogPost = MarkdownBlogPost | EmDashBlogPost;

function toDate(value: unknown, fallback: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return fallback;
}

function toOptionalDate(value: unknown): Date | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return undefined;
}

function resolveCoverImageUrl(value: ImageValue | string | null | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') return value || undefined;
  return value.src || value.previewUrl || undefined;
}

function resolveCoverImageAlt(value: ImageValue | string | null | undefined): string | undefined {
  if (!value || typeof value === 'string') return undefined;
  return value.alt || undefined;
}

function stripMarkdown(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapMarkdownPost(entry: CollectionEntry<'blog'>): MarkdownBlogPost {
  return {
    source: 'markdown',
    slug: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    publishedAt: entry.data.publishedAt,
    updatedAt: entry.data.updatedAt,
    categories: entry.data.categories,
    coverImage: entry.data.coverImage,
    coverImageAlt: entry.data.coverImageAlt,
    plainText: stripMarkdown(entry.body ?? ''),
    entry,
  };
}

function mapEmDashPost(
  entry: { id: string; data: EmDashPostData; edit: EditProxy },
  categories: string[],
): EmDashBlogPost {
  const now = new Date();
  const content = Array.isArray(entry.data.content) ? entry.data.content : [];
  const publishedAt = toDate(
    entry.data.publishedAt ?? entry.data.published_at ?? entry.data.createdAt ?? entry.data.created_at,
    now,
  );
  const updatedAt = toOptionalDate(entry.data.updatedAt ?? entry.data.updated_at);
  const featuredImage = entry.data.featured_image ?? undefined;

  return {
    source: 'emdash',
    id: entry.id,
    slug: entry.data.slug || entry.id,
    title: entry.data.title || 'Untitled',
    description: entry.data.excerpt?.trim() || undefined,
    publishedAt,
    updatedAt,
    categories,
    coverImage: resolveCoverImageUrl(featuredImage),
    coverImageValue: featuredImage,
    coverImageAlt: resolveCoverImageAlt(featuredImage),
    content,
    plainText: extractPlainText(content),
    edit: entry.edit,
  };
}

async function getEmDashPublishedPosts(): Promise<EmDashBlogPost[]> {
  try {
    const { entries, error } = await getEmDashCollection<'posts', EmDashPostData>('posts', {
      status: 'published',
      orderBy: { published_at: 'desc' },
    });

    if (error || !entries.length) {
      return [];
    }

    let categoryMap = new Map<string, Array<{ name: string }>>();
    try {
      categoryMap = await getTermsForEntries(
        'posts',
        entries.map((entry) => entry.id),
        'category',
      );
    } catch {
      // Categories taxonomy may not be populated yet
    }

    return entries.map((entry) => {
      const terms = categoryMap.get(entry.id) ?? [];
      return mapEmDashPost(
        entry,
        terms.map((term) => term.name),
      );
    });
  } catch {
    // EmDash setup wizard has not initialized the posts collection yet
    return [];
  }
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const [emdashPosts, markdownEntries] = await Promise.all([
    getEmDashPublishedPosts(),
    getCollection('blog', ({ data }) => !data.draft),
  ]);

  const bySlug = new Map<string, BlogPost>();

  for (const entry of markdownEntries) {
    bySlug.set(entry.id, mapMarkdownPost(entry));
  }

  // EmDash posts override matching Markdown slugs if migrated
  for (const post of emdashPosts) {
    bySlug.set(post.slug, post);
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime(),
  );
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const { entry, error } = await getEmDashEntry<'posts', EmDashPostData>('posts', slug);
    if (!error && entry) {
      let categories: string[] = [];
      try {
        const terms = await getEntryTerms('posts', entry.id, 'category');
        categories = terms.map((term) => term.name);
      } catch {
        // Categories taxonomy may not be populated yet
      }
      return mapEmDashPost(entry, categories);
    }
  } catch {
    // Fall back to local Markdown posts if EmDash is not initialized yet
  }

  const markdownEntries = await getCollection('blog', ({ data }) => !data.draft);
  const match = markdownEntries.find((entry) => entry.id === slug);
  return match ? mapMarkdownPost(match) : null;
}

export function createMetaDescription(post: BlogPost): string {
  const authoredDescription = post.description?.trim() ?? '';
  const description =
    authoredDescription.length >= 80
      ? authoredDescription
      : [authoredDescription, post.plainText].filter(Boolean).join('. ');
  const normalized =
    description.replace(/\s+/g, ' ').trim() || `A field note by Abbas Puzi about ${post.title}.`;

  if (normalized.length <= 160) return normalized;

  const excerpt = normalized.slice(0, 157);
  const lastSpace = excerpt.lastIndexOf(' ');
  return `${excerpt.slice(0, lastSpace >= 120 ? lastSpace : 157)}…`;
}
