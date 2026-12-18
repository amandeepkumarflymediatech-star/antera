import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SITE } from "@/data/site";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/queries";
import { buildDynamicMetadata } from "@/lib/seo";
import { RelatedPostsSlider } from "@/components/RelatedPostsSlider";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return buildDynamicMetadata({
      title: "Post Not Found | Antera Riverstone",
      description: "Blog post not found.",
      path: `/blog/${slug}`,
    });
  }

  const og = (post.seo?.openGraph || {}) as Record<string, string>;
  const robotsStr = ((post.seo as Record<string, unknown> | undefined)?.robots as string) || "index, follow";
  return buildDynamicMetadata({
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.lead || post.excerpt || "",
    path: `/blog/${post.slug}`,
    ogTitle: og["og:title"] || post.title,
    ogDescription: og["og:description"] || post.lead || post.excerpt || "",
    ogType: "article",
    ogImage: og["og:image"] || post.localFeaturedImage || SITE.defaultOgImage,
    robots: {
      index: !robotsStr.toLowerCase().includes("noindex"),
      follow: !robotsStr.toLowerCase().includes("nofollow"),
    },
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const allPosts = await getBlogPosts();
  const post = allPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 5);

  return (
    <main className="blog-page">
      <article className="blog-post">
        <header className="post-hero-wrap">
          <div className="container post-hero-inner">
            {post.category && <span className="post-category-badge">{post.category}</span>}
            <h1 className="post-hero-title">{post.title}</h1>
            <div className="post-meta">
              {post.dateText && <span>{post.dateText}</span>}
              {post.readTime && <span>· {post.readTime}</span>}
              {post.viewsText && (
                <span className="post-views-meta" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  ·{" "}
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>{" "}
                  {post.viewsText}
                </span>
              )}
            </div>
            {post.localFeaturedImage && (
              <img src={post.localFeaturedImage} alt={post.title} className="post-hero-img" />
            )}
          </div>
        </header>

        <section className="post-body-wrap">
          <div className="container post-layout">
            <div className="post-main-column">
              {post.lead && <p className="post-lead">{post.lead}</p>}
              <div className="post-content" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />

              {post.faqs && post.faqs.length > 0 && (
                <section className="post-faqs">
                  <h2>Frequently Asked Questions</h2>
                  {post.faqs.map((faq) => (
                    <details key={faq.question}>
                      <summary>{faq.question}</summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </section>
              )}

              <div className="post-back-link">
                <Link href="/blog">← Back to all blogs</Link>
              </div>
            </div>

            <aside className="post-sidebar" aria-label="Related blog posts">
              <div className="post-sidebar-card">
                <p className="blog-kicker">Keep exploring</p>
                <h2>More from Antera</h2>
                <RelatedPostsSlider
                  posts={related.map((r) => ({
                    slug: r.slug,
                    title: r.title,
                    category: r.category,
                    dateText: r.dateText,
                    localFeaturedImage: r.localFeaturedImage,
                  }))}
                />
              </div>
            </aside>
          </div>
        </section>
      </article>
    </main>
  );
}
