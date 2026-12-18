import Link from "next/link";
import { buildDynamicMetadata } from "@/lib/seo";
import { InquiryForm } from "@/components/InquiryForm";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Indian Restaurant Franchise Sydney | Opportunities | Antera",
    description:
      "Explore Indian restaurant franchise opportunities in Sydney with Antera. Comprehensive guide to opening an Indian restaurant franchise in Australia.",
    path: "/franchise",
    ogTitle: "Indian Restaurant Franchise Opportunities Sydney | Antera",
    ogDescription:
      "Bring Indian flavors to your city with Antera franchise opportunities in Sydney. Proven procedures, investment guide, site selection, and training support.",
  });
}

const WHY_FRANCHISE = [
  {
    title: "Proven Brand & Concept",
    desc: "Antera has built a loyal following in Western Sydney with our authentic Telugu and South Indian culinary offering, creating a repeatable, high-demand business model.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    title: "Full Kitchen & Recipe Training",
    desc: "We provide comprehensive training for your kitchen and floor staff. All secret spice blends, marinades, and prep guides are documented and taught step-by-step.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
        <line x1="6" y1="17" x2="18" y2="17" />
      </svg>
    ),
  },
  {
    title: "Site Selection & Setup Support",
    desc: "From finding the right location with high footfall to commercial kitchen design, fit-out assistance, and POS integration - our team is with you from day one.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
  {
    title: "Marketing & Launch Campaign",
    desc: "Benefit from established brand recognition, digital marketing playbooks, social media launch campaigns, and ongoing promotional strategies designed to drive guests.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M11 5L6 9H2v6h4l5 4V5z" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      </svg>
    ),
  },
  {
    title: "Supply Chain & Sourcing",
    desc: "Access our vetted suppliers for specialty spices, packaging, and commercial-grade ingredients at negotiated bulk rates, ensuring consistent quality and healthy margins.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  {
    title: "Ongoing Operational Guidance",
    desc: "You are never alone. Regular operational audits, menu updates, seasonal campaign rollouts, and continuous support keep your franchise thriving.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

export default function FranchisePage() {
  return (
    <>
      <div className="franchise-page">
        <div className="franchise-hero">
          <div className="franchise-hero-bg" />
          <div className="franchise-hero-overlay" />
          <div className="franchise-hero-content">
            <div className="franchise-hero-badge">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Indian Restaurant Franchise Sydney
            </div>
            <h1>
              Bring Indian Flavors to Your City –{" "}
              <span className="shimmer-text">An Ultimate Guide to Opening an Antera Franchise!</span>
            </h1>
            <div className="franchise-hero-breadcrumb">
              <Link href="/">Home</Link>
              <span style={{ color: "var(--gold)" }}>›</span>
              <span>Franchise</span>
            </div>
          </div>
        </div>

        <section className="section-pad">
          <div className="container">
            <div className="franchise-intro-box reveal">
              <p className="franchise-intro-text">
                We are excited and thrilled to announce that we, Antera, have been giving entrepreneurs a golden chance
                to open an Indian restaurant franchise in Sydney. Choosing Indian restaurants as a franchise option
                would be a smart and outstanding decision due to the popular demand for Indian flavors in every nook and
                cranny of the world. However, there’s a well-organised procedure that you need to consider to be a part
                of the Antera franchise today, which you&apos;ll get to know in the following points more clearly.
              </p>
            </div>

            <div className="franchise-pillars-grid">
              <div className="franchise-pillar-card reveal">
                <div className="franchise-pillar-header">
                  <div className="franchise-pillar-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                      <circle cx="7" cy="15" r="1" />
                      <circle cx="12" cy="15" r="1" />
                    </svg>
                  </div>
                  <h3>Financial investment and working capital</h3>
                </div>
                <div className="franchise-pillar-body">
                  <p>
                    This is crucial to opening an Antera franchise – a financial investment associated with the one-time
                    payment to the brand owners for using the trademark or logo.
                  </p>
                  <p>
                    By financial investment, it also means investing in the restaurant&apos;s interior design along with
                    the kitchen requirements.
                  </p>
                  <p>
                    Working capital must also be considered, including the liquid cash for everyday operations such as
                    staff training and their salaries.
                  </p>
                </div>
              </div>

              <div className="franchise-pillar-card reveal" style={{ transitionDelay: "0.1s" }}>
                <div className="franchise-pillar-header">
                  <div className="franchise-pillar-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <h3>Precise location with structured infrastructure!</h3>
                </div>
                <div className="franchise-pillar-body">
                  <p>
                    The location matters for entrepreneurs seeking the opportunity to be a part of the Antera family, as
                    choosing high-street areas would be more beneficial.
                  </p>
                  <p>
                    Also, considering the location, including kitchen requirements and proper dine-in availability for
                    the customers, is a must.
                  </p>
                </div>
              </div>

              <div className="franchise-pillar-card reveal" style={{ transitionDelay: "0.2s" }}>
                <div className="franchise-pillar-header">
                  <div className="franchise-pillar-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <h3>Specific legal and licensing requirements</h3>
                </div>
                <div className="franchise-pillar-body">
                  <p>
                    To grab the Indian restaurant franchise opportunities, make sure that you have the specific licensing
                    and legal requirements that are crucial to be our franchisee.
                  </p>
                  <p>
                    GST registration to stay compliant with taxes and a trade license for being a franchisee of our Indian
                    restaurant.
                  </p>
                  <p>
                    FSSAI license is also crucial for ensuring food safety and hygiene while being a part of our
                    franchise.
                  </p>
                </div>
              </div>

              <div className="franchise-pillar-card reveal" style={{ transitionDelay: "0.3s" }}>
                <div className="franchise-pillar-header">
                  <div className="franchise-pillar-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <h3>Trained and skilled staff for different operations</h3>
                </div>
                <div className="franchise-pillar-body">
                  <p>
                    To be a franchisee of Antera, you need to consider staff training as the top priority for handling
                    kitchen operations.
                  </p>
                  <p>
                    Also, managing the food serving quantity without any wastage and handling the customers, everything
                    must be considered under staff training to run the franchise.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="section-pad"
          style={{
            background: "#FAF7F2",
            borderTop: "1px solid rgba(200,166,70,0.18)",
            borderBottom: "1px solid rgba(200,166,70,0.18)",
          }}
        >
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">Join the Family</p>
              <h2>
                Why Franchise with <span className="shimmer-text">Antera?</span>
              </h2>
              <div className="gold-line" />
              <p>A proven concept, passionate customer base, and comprehensive support at every step.</p>
            </div>
            <div
              className="about-info-grid"
              style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", marginTop: 48 }}
            >
              {WHY_FRANCHISE.map((card, idx) => (
                <div
                  key={card.title}
                  className="about-info-card reveal"
                  style={{ transitionDelay: `${(idx % 3) * 0.1}s` }}
                >
                  <div className="about-info-icon">{card.icon}</div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0" }}>
          <div className="container">
            <div className="form-grid">
              <div className="reveal-left">
                <p
                  className="subtitle"
                  style={{
                    color: "var(--accent)",
                    fontSize: "0.85rem",
                    letterSpacing: "3px",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginBottom: 8,
                  }}
                >
                  Partner With Antera
                </p>
                <h2 style={{ fontFamily: "'Cinzel',serif", fontSize: "clamp(1.6rem,3vw,2.4rem)", marginBottom: 16 }}>
                  Start Your <span className="shimmer-text">Journey</span>
                </h2>
                <div className="gold-line" style={{ maxWidth: 80, marginBottom: 24 }} />
                <p style={{ color: "#666", lineHeight: 1.9, marginBottom: 16 }}>
                  Ready to bring the Antera experience to your city? Fill in the application form and our franchise team
                  will get in touch with you within 48 hours.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 28 }}>
                  {[
                    { num: "1", bg: "var(--accent)", fg: "#fff", label: "Fill in the franchise inquiry form" },
                    { num: "2", bg: "var(--gold)", fg: "#1A0A12", label: "Receive an initial call from our franchise team" },
                    { num: "3", bg: "var(--purple)", fg: "#fff", label: "Site visit and feasibility assessment" },
                    { num: "4", bg: "var(--accent)", fg: "#fff", label: "Sign franchise agreement and begin setup" },
                  ].map((step) => (
                    <div key={step.num} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          background: step.bg,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: step.fg,
                          fontWeight: 700,
                          fontSize: "0.9rem",
                          flexShrink: 0,
                        }}
                      >
                        {step.num}
                      </div>
                      <span style={{ color: "#555" }}>{step.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="reveal-right">
                <div className="form-wrap" id="franchise-status">
                  <h3 className="form-title">Franchise Application</h3>
                  <InquiryForm endpoint="/api/franchise" submitLabel="Submit Franchise Application">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">
                          Full Name <span>*</span>
                        </label>
                        <input type="text" name="name" className="form-control" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">
                          Phone <span>*</span>
                        </label>
                        <input type="tel" name="phone" className="form-control" required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" name="email" className="form-control" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">City / Location of Interest</label>
                      <input type="text" name="location" className="form-control" placeholder="e.g. Melbourne, Brisbane..." />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Prior Food Industry Experience?</label>
                      <div style={{ display: "flex", gap: 24, marginTop: 8 }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                          <input type="radio" name="food_experience" value="Yes" style={{ accentColor: "var(--accent)" }} />{" "}
                          Yes
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                          <input type="radio" name="food_experience" value="No" style={{ accentColor: "var(--accent)" }} />{" "}
                          No
                        </label>
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Additional Details</label>
                      <textarea
                        name="message"
                        className="form-control"
                        rows={4}
                        placeholder="Tell us about yourself, your business background, why you want to franchise Antera..."
                      />
                    </div>
                    <div className="form-group">
                      <label
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          cursor: "pointer",
                          fontSize: "0.85rem",
                          color: "#555",
                        }}
                      >
                        <input type="checkbox" name="consent" required style={{ marginTop: 2, accentColor: "var(--accent)" }} />
                        I agree to be contacted by Antera&apos;s franchise team regarding this inquiry. I understand my
                        details will be kept confidential.
                      </label>
                    </div>
                  </InquiryForm>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PageFaqSection pageKey="franchise" variant="card" defaultOpenFirst />
      </div>
    </>
  );
}
