import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found-page">
      <div className="container">
        <div className="not-found-card">
          <div className="not-found-code shimmer-text">404</div>
          <h1>
            Page <span className="shimmer-text">Not Found</span>
          </h1>
          <div className="gold-line" style={{ margin: "0 auto 20px" }} />
          <p>
            The page or dish you are looking for might have been moved, renamed, or is temporarily unavailable.
            Let&apos;s get you back to the feast!
          </p>
          <div className="not-found-actions">
            <Link href="/" className="btn btn-primary">
              Back to Home
            </Link>
            <Link href="/menu" className="btn btn-outline" style={{ color: "var(--accent)" }}>
              Explore Menu
            </Link>
            <Link href="/reservation" className="btn btn-outline" style={{ color: "var(--accent)" }}>
              Book a Table
            </Link>
            <Link href="/contact" className="btn btn-outline" style={{ color: "var(--accent)" }}>
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
