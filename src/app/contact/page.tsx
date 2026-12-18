import Link from "next/link";
import { SITE } from "@/data/site";
import { buildDynamicMetadata } from "@/lib/seo";
import { InquiryForm } from "@/components/InquiryForm";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Antera Riverstone Contact, Address & Opening Hours",
    description:
      "Find Antera at 50 Garfield Rd E, Riverstone NSW 2765. View contact details, opening hours and directions, or send the team your enquiry online.",
    path: "/contact",
    ogTitle: "Visit Antera Riverstone",
    ogDescription:
      "Get the Riverstone address, phone number, opening hours and enquiry details for your next visit to Antera.",
  });
}

export default function ContactPage() {
  return (
    <div className="contact-page">
      <div className="page-banner" style={{ marginTop: 0, background: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/assets/images/bg/ingredients.jpg')",
            backgroundSize: "cover",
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
          <p className="subtitle">Get In Touch</p>
          <h1>
            <span className="shimmer-text">Contact</span> Us
          </h1>
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">›</span>
            <span>Contact</span>
          </div>
        </div>
      </div>

      <section className="section-pad">
        <div className="container">
          <div className="form-grid">
            <div className="reveal-left">
              <div className="form-wrap" id="form-wrap">
                <h2 className="form-title">Send Us a Message</h2>
                <InquiryForm endpoint="/api/contact" submitLabel="Send Message">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Your Name <span>*</span>
                      </label>
                      <input type="text" name="name" className="form-control" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="tel" name="phone" className="form-control" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" name="email" className="form-control" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Which Branch?</label>
                    <select name="branch" className="form-control" defaultValue="Riverstone">
                      <option value="Riverstone">Riverstone</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      Message <span>*</span>
                    </label>
                    <textarea
                      name="message"
                      className="form-control"
                      rows={5}
                      required
                      placeholder="How can we help you?"
                    />
                  </div>
                </InquiryForm>
              </div>
            </div>

            <div className="reveal-right">
              <h2 style={{ fontFamily: "'Cinzel',serif", fontSize: "1.5rem", marginBottom: 28 }}>
                Find <span className="shimmer-text">Our Location</span>
              </h2>
              <div className="location-card">
                <iframe src={SITE.mapEmbedUrl} loading="lazy" title="Riverstone" />
                <div className="location-body">
                  <h3 className="location-name">{SITE.name}</h3>
                  <div className="location-detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{SITE.address.formatted}</span>
                  </div>
                  {SITE.phones.map((phone) => (
                    <div className="location-detail" key={phone.href}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 14.92z" />
                      </svg>
                      <a href={phone.href}>{phone.display}</a>
                    </div>
                  ))}
                  <div className="location-detail">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <PageFaqSection pageKey="contact" variant="about" />
    </div>
  );
}
