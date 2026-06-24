/**
 * WordPress REST API service for TikiWanderlust.com
 *
 * HOW YOUR WORDPRESS SITE SHOULD BE SET UP:
 * ─────────────────────────────────────────
 * Option A (Recommended): Custom Post Type "listing"
 *   - Register a CPT with show_in_rest: true
 *   - Add ACF fields: address, city, state, zip, latitude, longitude,
 *     phone, website, hours, category, instagram, facebook
 *   - Set EXPO_PUBLIC_WP_POST_TYPE=listing in your .env
 *
 * Option B: Regular Posts with Categories
 *   - Create categories: tiki-bars, mid-century-lodging, vintage-diner,
 *     roadside-attraction
 *   - Add the same ACF fields as above
 *   - Leave EXPO_PUBLIC_WP_POST_TYPE unset (defaults to 'posts')
 *
 * The ACF REST API integration is included automatically in ACF Pro,
 * or via the free "ACF to REST API" plugin for ACF free.
 */

import { Listing, CategoryType } from '@/types';
import { SAMPLE_LISTINGS } from '@/constants/sampleData';

const WP_URL = process.env.EXPO_PUBLIC_WP_URL ?? 'https://tikiwanderlust.com';
const POST_TYPE = process.env.EXPO_PUBLIC_WP_POST_TYPE ?? 'posts';
const CATEGORY_SLUG = process.env.EXPO_PUBLIC_WP_CATEGORY ?? 'tiki-bars';

const API_BASE = `${WP_URL}/wp-json/wp/v2`;

// WordPress REST API response shape (simplified)
interface WPPost {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  featured_media: number;
  acf?: Record<string, string | number | undefined>;
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>;
    'wp:term'?: Array<Array<{ name: string; slug: string }>>;
  };
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

function resolveCategory(acfValue?: string, termSlugs?: string[]): CategoryType {
  const candidates = [acfValue, ...(termSlugs ?? [])].map((s) =>
    (s ?? '').toLowerCase(),
  );
  if (candidates.some((s) => s.includes('tiki') || s.includes('bar'))) return 'tiki-bar';
  if (candidates.some((s) => s.includes('lodg') || s.includes('hotel') || s.includes('motel')))
    return 'mid-century-lodging';
  if (candidates.some((s) => s.includes('diner') || s.includes('restaurant')))
    return 'vintage-diner';
  if (candidates.some((s) => s.includes('road') || s.includes('route')))
    return 'roadside-attraction';
  return 'other';
}

function transformPost(post: WPPost): Listing {
  const acf = post.acf ?? {};
  const embedded = post._embedded;

  const featuredImage = embedded?.['wp:featuredmedia']?.[0]?.source_url;
  const termSlugs = embedded?.['wp:term']?.flat().map((t) => t.slug) ?? [];

  const lat = parseFloat(String(acf.latitude ?? acf.lat ?? 0));
  const lng = parseFloat(String(acf.longitude ?? acf.lng ?? acf.long ?? 0));

  return {
    id: String(post.id),
    title: stripHtml(post.title.rendered),
    slug: post.slug,
    excerpt: stripHtml(post.excerpt.rendered),
    description: stripHtml(post.content.rendered),
    address: String(acf.address ?? ''),
    city: String(acf.city ?? ''),
    state: String(acf.state ?? ''),
    zip: acf.zip ? String(acf.zip) : undefined,
    country: String(acf.country ?? 'US'),
    latitude: lat,
    longitude: lng,
    phone: acf.phone ? String(acf.phone) : undefined,
    website: acf.website ? String(acf.website) : undefined,
    email: acf.email ? String(acf.email) : undefined,
    hours: acf.hours ? String(acf.hours) : undefined,
    category: resolveCategory(acf.category ? String(acf.category) : undefined, termSlugs),
    images: featuredImage ? [featuredImage] : [],
    thumbnail: featuredImage,
    tags: termSlugs,
    featured: Boolean(acf.featured),
    dateAdded: post.date.split('T')[0],
    instagram: acf.instagram ? String(acf.instagram) : undefined,
    facebook: acf.facebook ? String(acf.facebook) : undefined,
  };
}

async function fetchCategoryId(slug: string): Promise<number | null> {
  const res = await fetch(`${API_BASE}/categories?slug=${slug}&per_page=1`);
  if (!res.ok) return null;
  const data: Array<{ id: number }> = await res.json();
  return data[0]?.id ?? null;
}

export async function fetchListings(): Promise<Listing[]> {
  try {
    let url: string;

    if (POST_TYPE === 'posts') {
      const catId = await fetchCategoryId(CATEGORY_SLUG);
      const catParam = catId ? `&categories=${catId}` : '';
      url = `${API_BASE}/posts?per_page=100&_embed${catParam}`;
    } else {
      url = `${API_BASE}/${POST_TYPE}?per_page=100&_embed`;
    }

    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });

    if (!res.ok) {
      console.warn(`[WP API] ${res.status} — falling back to sample data`);
      return SAMPLE_LISTINGS;
    }

    const posts: WPPost[] = await res.json();

    if (!Array.isArray(posts) || posts.length === 0) {
      console.info('[WP API] No posts returned — using sample data');
      return SAMPLE_LISTINGS;
    }

    return posts
      .map(transformPost)
      .filter((l) => l.latitude !== 0 && l.longitude !== 0);
  } catch (err) {
    console.warn('[WP API] Fetch failed — falling back to sample data:', err);
    return SAMPLE_LISTINGS;
  }
}

export async function fetchListing(idOrSlug: string): Promise<Listing | null> {
  try {
    const isNumeric = /^\d+$/.test(idOrSlug);
    const url = isNumeric
      ? `${API_BASE}/${POST_TYPE}/${idOrSlug}?_embed`
      : `${API_BASE}/${POST_TYPE}?slug=${idOrSlug}&_embed`;

    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;

    const data = await res.json();
    const post: WPPost = Array.isArray(data) ? data[0] : data;
    if (!post) return null;

    return transformPost(post);
  } catch {
    return null;
  }
}
