import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/og';
import Link from 'next/link';
import { getAllPosts } from '@/lib/blog-data';

export const metadata: Metadata = {
  title: 'E-Bike Blog | Guides, Tips & Buying Advice',
  description:
    'Plain-English guides to choosing and riding an e-bike: payload for heavy riders, real-world range, e-bike laws by state, and how to choose.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'E-Bike Blog | Guides, Tips & Buying Advice',
    description:
      'Expert guides, buying advice and maintenance tips for electric bikes.',
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
};

const FEATURED: { slug: string; href?: string; tag: string; title: string; body: string }[] = [
  { slug: 'ebike-laws', href: '/blog/ebike-laws', tag: 'Rules', title: 'E-bike laws by state', body: 'The three classes, your state in one click, and when an "e-bike" is legally a motorcycle.' },
  { slug: 'best-ebikes-for-heavy-riders', tag: 'Most read', title: 'Payload for heavy riders', body: 'Every major brand compared on how much weight it is rated to carry.' },
  { slug: 'how-to-choose-an-electric-bike', tag: 'Start here', title: 'How to choose an e-bike', body: 'The numbers that matter, and the ones brands use to distract you.' },
];

export default function BlogIndexPage() {
  const posts = getAllPosts();

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Best Bike For Me Blog',
    description: 'Expert guides, buying advice and maintenance tips for electric bikes.',
    url: 'https://bestbikeforme.com/blog',
    publisher: {
      '@type': 'Organization',
      name: 'Best Bike For Me',
      url: 'https://bestbikeforme.com',
    },
  };

  const featured = FEATURED.filter((f) => f.href || posts.some((p) => p.slug === f.slug));
  const rest = posts.filter((p) => !FEATURED.some((f) => f.slug === p.slug));

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-8 px-4 py-8 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />

      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">Mile 2 · Know more</span>
        <h1 className="font-display text-[clamp(48px,6vw,84px)]">Guides worth the read</h1>
        <p className="max-w-[680px] text-[17px] leading-relaxed">
          Plain-English guides to choosing and riding an e-bike, written around the questions people actually ask. We don&apos;t test-ride every bike, and we say so.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {featured.map((f, i) => (
          <Link
            key={f.slug}
            href={f.href ?? '/blog/' + f.slug}
            className={'flex min-h-[230px] flex-col gap-3 rounded-[18px] p-7 ' + (i === 0 ? 'bg-[var(--asphalt)] text-[var(--on-asphalt)]' : i === 1 ? 'border-2 border-[var(--asphalt)] bg-[var(--card-bg)]' : 'bg-[var(--surface)]')}
          >
            <span className="self-start rounded-full bg-[var(--background)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--foreground)]">{f.tag}</span>
            <h2 className="font-display text-[34px]">{f.title}</h2>
            <p className="text-[15px] leading-relaxed">{f.body}</p>
            <span className="mt-auto font-bold underline decoration-[3px] underline-offset-4">Read the guide</span>
          </Link>
        ))}
      </div>

      <section aria-labelledby="all-guides" className="flex flex-col gap-4">
        <h2 id="all-guides" className="font-display text-[40px]">All guides</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link key={post.slug} href={'/blog/' + post.slug} className="flex flex-col gap-2 rounded-[16px] bg-[var(--card-bg)] p-5 hover:bg-[var(--surface)]">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--muted)]">{post.category} · {post.readingTime} min</span>
              <h3 className="text-lg font-bold leading-snug">{post.title}</h3>
              <p className="line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">{post.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start gap-4 rounded-[20px] bg-[var(--asphalt)] p-8 text-[var(--on-asphalt)] sm:p-10">
        <h2 className="font-display text-[clamp(32px,4vw,48px)]">Rather skip the reading?</h2>
        <p className="text-[var(--on-asphalt-muted)]">Answer 3 questions and get 3 bikes that fit you, checked for payload, battery safety and your state&apos;s rules.</p>
        <Link href="/fit-check" className="cta-primary inline-flex min-h-12 items-center rounded-full bg-[var(--cta)] px-6 font-bold text-[var(--cta-ink)]">Start the Fit Check</Link>
      </section>
    </div>
  );
}
