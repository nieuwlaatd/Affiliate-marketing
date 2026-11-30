import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/og';
import { NOINDEX_POSTS } from '@/lib/seo-index';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllSlugs, getPostBySlug, getRelatedPosts } from '@/lib/blog-data';
import { markdownToHtml } from '@/lib/markdown';
import { AUTHOR, SITE } from '@/lib/editorial';

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Post not found' };
  // 2026-11-30: thin or dated posts stay readable but out of Google.
  const noindex = NOINDEX_POSTS.includes(post.slug);
  return {
    title: post.title,
    description: post.description,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);
  const contentHtml = markdownToHtml(post.content);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    author: {
      '@type': 'Organization',
      name: AUTHOR.name,
      url: `${SITE.url}${AUTHOR.url}`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
    },
    mainEntityOfPage: `https://bestbikeforme.com/blog/${post.slug}`,
  };

  const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <article>
        <nav className="mb-6 text-sm text-[var(--muted)]" aria-label="Breadcrumb">
          <Link href="/blog" className="hover:text-[var(--foreground)]">Guides</Link>
          <span className="mx-2">›</span>
          <span className="text-[var(--foreground)]">{post.category}</span>
        </nav>

        <header className="mb-10 flex flex-col gap-4">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
            {post.category} · {post.readingTime} min read
          </span>
          <h1 className="font-display text-[clamp(40px,5.5vw,68px)]">{post.title}</h1>
          <p className="text-lg leading-relaxed text-[var(--muted)]">{post.description}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--muted)]">
            <span>By <Link href={AUTHOR.url} className="link-signal font-medium">{AUTHOR.name}</Link></span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt}>{fmt(post.publishedAt)}</time>
            {post.updatedAt && <span>Updated <time dateTime={post.updatedAt}>{fmt(post.updatedAt)}</time></span>}
          </div>
        </header>

        <div className="prose-bbfm" dangerouslySetInnerHTML={{ __html: contentHtml }} />

        <aside className="mt-12 flex flex-col items-start gap-4 rounded-[20px] bg-[var(--asphalt)] p-8 text-[var(--on-asphalt)]">
          <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--on-asphalt-muted)]">Done reading?</span>
          <h2 className="font-display text-[clamp(32px,4vw,44px)]">Get 3 bikes that fit you</h2>
          <p className="text-[var(--on-asphalt-muted)]">Budget, how you ride, your size. 60 seconds, no account. Every pick is checked for payload, battery safety, warranty and your state&apos;s rules.</p>
          <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">
            Start the Fit Check
          </Link>
        </aside>
      </article>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-title">
          <h2 id="related-title" className="font-display mb-5 text-[36px]">Keep reading</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {related.map((r) => (
              <Link key={r.slug} href={'/blog/' + r.slug} className="flex flex-col gap-2 rounded-[16px] border-2 border-[var(--asphalt)] bg-[var(--card-bg)] p-5 hover:bg-[var(--surface)]">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{r.category} · {r.readingTime} min</span>
                <h3 className="text-lg font-bold leading-snug">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
