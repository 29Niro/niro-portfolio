import { getAllSlugs } from '@/lib/content';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://niro-dev.com';

// lastModified comes from real CMS timestamps. Pages with no reliable
// per-page date omit it rather than reporting the build time.
const newest = (items) => {
  const dates = items.map((i) => i.lastModified).filter(Boolean).map((d) => new Date(d));
  return dates.length ? new Date(Math.max(...dates)) : undefined;
};

export default async function sitemap() {
  const { posts, projects } = await getAllSlugs();
  const entry = (path, lastModified) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
  });

  return [
    entry(''),
    entry('/services'),
    entry('/resume'),
    entry('/work', newest(projects)),
    entry('/blog', newest(posts)),
    entry('/contact'),
    ...projects.map((p) => entry(`/work/${p.slug}`, p.lastModified)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, p.lastModified)),
  ];
}
