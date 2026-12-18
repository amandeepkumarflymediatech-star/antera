import Link from "next/link";
import { getBlogPosts } from "@/lib/queries";
import { buildDynamicMetadata } from "@/lib/seo";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Blog | Antera Riverstone",
    description: "Stories, food guides and updates from Antera Riverstone.",
    path: "/blog",
    ogTitle: "Blog | Antera Riverstone",
    ogDescription: "Stories, food guides and updates from Antera Riverstone.",
  });
}

const PER_PAGE = 9;

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function BlogIndexPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const blogPosts = await getBlogPosts();
  const sorted = [...blogPosts].sort((a, b) => {
    const da = a.dateText ? Date.parse(a.dateText) : 0;
    const db = b.dateText ? Date.parse(b.dateText) : 0;
    return db - da;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const currentPage = Math.min(totalPages, Math.max(1, parseInt(params.page || "1", 10) || 1));
  const start = (currentPage - 1) * PER_PAGE;
  const pagePosts = sorted.slice(start, start + PER_PAGE);

  return (
    <main className="blog-page">
      <section className="blog-hero">
        <div className="container">
          <p className="blog-kicker">Stories from Antera</p>
          <h1>Our Blog</h1>
          <p>Discover Indian food, celebrations and the flavours we love to share.</p>
          <div className="blog-filter">
            <Link href="/blog" className="active">
              All
            </Link>
          </div>
        </div>
      </section>

      <section className="blog-section">
        <div className="container">
          <div className="blog-grid">
            {pagePosts.map((post) => (
              <article key={post.slug} className="blog-card">
                {post.localFeaturedImage && (
                  <Link href={`/blog/${post.slug}`} className="blog-card-image-link">
                    <img
                      src={post.localFeaturedImage}
                      alt={post.title}
                      className="blog-card-img"
                      loading="lazy"
                    />
                  </Link>
                )}
                <div className="blog-card-body">
                  {post.category && <span className="blog-card-cat">{post.category}</span>}
                  <h2 className="blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}
                  <div className="blog-card-meta">
                    {post.dateText && <span>{post.dateText}</span>}
                    {post.readTime && <span>· {post.readTime}</span>}
                    {post.viewsText && (
                      <span
                        className="blog-card-views"
                        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                      >
                        ·{" "}
                        <svg
                          width="14"
                          height="14"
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
                  <Link href={`/blog/${post.slug}`} className="blog-card-read-more">
                    Read article →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="blog-pagination" aria-label="Blog pagination">
              {currentPage > 1 && (
                <Link href={currentPage === 2 ? "/blog" : `/blog?page=${currentPage - 1}`}>
                  ← Prev
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) =>
                pageNum === currentPage ? (
                  <span key={pageNum} className="current">
                    {pageNum}
                  </span>
                ) : (
                  <Link key={pageNum} href={pageNum === 1 ? "/blog" : `/blog?page=${pageNum}`}>
                    {pageNum}
                  </Link>
                )
              )}
              {currentPage < totalPages && (
                <Link href={`/blog?page=${currentPage + 1}`}>Next →</Link>
              )}
            </nav>
          )}
        </div>
      </section>
      <PageFaqSection pageKey="blog" variant="about" />
    </main>
  );
}
