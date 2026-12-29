import {
  extractPlainText,
  getEmDashCollection,
  getEmDashEntry,
  type EditProxy,
  type ImageValue,
  type PortableTextBlock,
  type TaxonomyTerm,
} from 'emdash';

interface EmDashPostData {
  id?: string;
  slug?: string | null;
  title?: string;
  excerpt?: string | null;
  content?: PortableTextBlock[];
  featured_image?: ImageValue | string | null;
  publishedAt?: string | Date | null;
  published_at?: string | Date | null;
  updatedAt?: string | Date | null;
  updated_at?: string | Date | null;
  createdAt?: string | Date | null;
  created_at?: string | Date | null;
  terms?: Record<string, TaxonomyTerm[]>;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  description?: string;
  publishedAt: Date;
  updatedAt?: Date;
  categories: string[];
  coverImage?: string;
  coverImageValue?: ImageValue | string;
  coverImageAlt?: string;
  content: PortableTextBlock[];
  plainText: string;
  readingMinutes: number;
  edit: EditProxy;
}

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

function mapEmDashPost(entry: { id: string; data: EmDashPostData; edit: EditProxy }): BlogPost {
  const now = new Date();
  const content = Array.isArray(entry.data.content) ? entry.data.content : [];
  const plainText = extractPlainText(content);
  const wordCount = plainText.match(/\S+/g)?.length ?? 0;
  const publishedAt = toDate(
    entry.data.publishedAt ?? entry.data.published_at ?? entry.data.createdAt ?? entry.data.created_at,
    now,
  );
  const updatedAt = toOptionalDate(entry.data.updatedAt ?? entry.data.updated_at);
  const featuredImage = entry.data.featured_image ?? undefined;
  const categories = (entry.data.terms?.category ?? []).map((term) => term.label);

  return {
    id: entry.data.id || entry.id,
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
    plainText,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    edit: entry.edit,
  };
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  try {
    const { entries, error } = await getEmDashCollection<'posts', EmDashPostData>('posts', {
      status: 'published',
      orderBy: { published_at: 'desc' },
    });

    if (error || !entries.length) {
      return [];
    }

    return entries
      .map((entry) => mapEmDashPost(entry))
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const { entry, error } = await getEmDashEntry<'posts', EmDashPostData>('posts', slug);
    if (error || !entry) return null;
    return mapEmDashPost(entry);
  } catch {
    return null;
  }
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
