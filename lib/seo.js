import { getSettings } from '@/lib/content';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://niro-dev.com';

const abs = (src) => (!src ? null : src.startsWith('http') ? src : `${SITE_URL}${src}`);

// Sanity asset URLs end in "-<width>x<height>.<ext>", so the real size is known.
// Returns {} for other URLs so we never declare a size we cannot verify.
export function imageSize(src = '') {
  const m = /-(\d+)x(\d+)\.[a-z]+$/i.exec(src);
  return m ? { width: Number(m[1]), height: Number(m[2]) } : {};
}

/**
 * Per-page metadata with a self-referencing canonical and matching
 * Open Graph / Twitter data.
 *
 * @param {object} o
 * @param {string} o.path         canonical path, e.g. "/work/devi-web"
 * @param {string} [o.title]      page title; omit for the site default (home)
 * @param {string} [o.description]
 * @param {string} [o.image]      absolute or site-relative image URL
 * @param {'website'|'article'} [o.type]
 * @param {string} [o.publishedTime] ISO date, for articles
 */
export async function buildMeta({ path, title, description, image, type = 'website', publishedTime }) {
  const s = await getSettings();
  const isHome = !title;
  const desc = description || s.seoDescription;
  const ogTitle = isHome ? s.seoTitle : `${title} | ${s.name}`;
  const img = abs(image || s.ogImage || '/assets/og-image.png');
  const size = imageSize(img);

  return {
    title: isHome ? { absolute: s.seoTitle } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: s.name,
      title: ogTitle,
      description: desc,
      images: [{ url: img, alt: ogTitle, ...size }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title: ogTitle, description: desc, images: [img] },
  };
}
