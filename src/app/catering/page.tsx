import Link from "next/link";
import { SITE } from "@/data/site";
import { buildDynamicMetadata } from "@/lib/seo";
import { CateringMenuAccordions } from "@/components/CateringMenuAccordions";
import { InquiryForm } from "@/components/InquiryForm";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Indian Catering in Riverstone | Caterers in Riverstone | Antera",
    description:
      "Looking for catering in Riverstone? Antera provides authentic Indian catering in Riverstone for weddings, private celebrations, house parties and corporate events.",
    path: "/catering",
    ogTitle: "Indian Catering in Riverstone | Antera Caterers",
    ogDescription:
      "Authentic Indian catering in Riverstone with flexible starters, biryanis, curries and custom banquet menus for your celebrations.",
  });
}

export default function CateringPage() {
  const today = new Date().toISOString().split("T")[0];

  return (
    <>
      <div className="catering-page">
        <div className="page-banner" style={{ marginTop: 0, background: "none" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "url('/assets/images/dishes/seafood.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(135deg,rgba(26,10,18,0.85),rgba(109,46,138,0.65))",
            }}
          />
          <div className="page-banner-content">
            <p className="subtitle">Indian Catering in Riverstone</p>
            <h1>
              Antera <span className="shimmer-text">Catering</span>
            </h1>
            <div className="breadcrumb">
              <Link href="/">Home</Link>
              <span className="sep">›</span>
              <span>Catering</span>
            </div>
          </div>
        </div>

        <section className="section-pad">
          <div className="container">
            <div className="catering-grid">
              <div className="reveal-left">
                <img
                  src="/assets/images/bg/ingredients.jpg"
                  alt="Caterers in Riverstone"
                  style={{ width: "100%", height: 480, objectFit: "cover", borderRadius: 16 }}
                />
              </div>
              <div className="reveal-right">
                <p className="subtitle">Feed Your Celebration</p>
                <h2 style={{ fontSize: "clamp(1.6rem,3vw,2.4rem)", marginBottom: 16 }}>
                  Bringing <span className="shimmer-text">Antera</span> to Your Event
                </h2>
                <div className="gold-line" style={{ maxWidth: 80 }} />
                <p style={{ color: "#555", marginBottom: 14 }}>
                  From intimate family get-togethers to grand wedding feasts and corporate celebrations, Antera brings
                  Sydney&apos;s most vibrant regional Indian flavours straight to your venue.
                </p>
                <p style={{ color: "#555", marginBottom: 24 }}>
                  Every dish is prepared fresh using traditional spices and recipes rooted in Andhra, Telangana,
                  Rayalaseema, Kerala, and beyond. We offer flexible per-kilo pricing, live cooking stations, and
                  customized banquet menus tailored to your guest count.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <a href="#quote-form" className="btn btn-primary">
                    Request a Quote
                  </a>
                  <a href={SITE.phones[0].href} className="btn btn-outline" style={{ color: "var(--accent)" }}>
                    Call Catering Team
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0" }}>
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">Flexible Options</p>
              <h2>
                Catering <span className="shimmer-text">Menu &amp; Pricing</span>
              </h2>
              <div className="gold-line" />
              <p>Choose from our per-kilo tray options below or contact us for bespoke full-event banquet packages.</p>
            </div>
            <CateringMenuAccordions />
          </div>
        </section>

        <section className="section-pad" id="quote-form">
          <div className="container">
            <div style={{ maxWidth: 800, margin: "0 auto" }}>
              <div className="section-heading reveal">
                <p className="subtitle">Get In Touch</p>
                <h2>
                  Request a <span className="shimmer-text">Quote</span>
                </h2>
                <div className="gold-line" />
              </div>
              <div className="form-wrap reveal" id="catering-status">
                <InquiryForm endpoint="/api/catering" submitLabel="Send Catering Inquiry">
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
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Email</label>
                      <input type="email" name="email" className="form-control" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Event Date</label>
                      <input type="date" name="event_date" className="form-control" min={today} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Event Type</label>
                      <select name="event_type" className="form-control">
                        <option value="">Select...</option>
                        <option value="Wedding">Wedding</option>
                        <option value="Birthday">Birthday</option>
                        <option value="Corporate">Corporate</option>
                        <option value="House Party">House Party</option>
                        <option value="Religious Event">Religious Event</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Estimated Guests</label>
                      <input type="number" name="guest_count" className="form-control" placeholder="e.g. 50" min={10} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Branch Preference</label>
                    <select name="branch" className="form-control" defaultValue="Riverstone">
                      <option value="Riverstone">Riverstone</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Additional Details</label>
                    <textarea
                      name="message"
                      className="form-control"
                      rows={4}
                      placeholder="Tell us about your event, dietary requirements, preferred menu items..."
                    />
                  </div>
                </InquiryForm>
              </div>
            </div>
          </div>
        </section>

        <PageFaqSection pageKey="catering" variant="card" defaultOpenFirst />
      </div>
    </>
  );
}
