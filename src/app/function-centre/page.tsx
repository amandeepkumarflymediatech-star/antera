import Link from "next/link";
import { buildDynamicMetadata } from "@/lib/seo";
import { InquiryForm } from "@/components/InquiryForm";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Function Centre in Riverstone | Types of Event We Cater To | Antera",
    description:
      "Looking for a Function Centre in Riverstone? Your Event, Our Menu. We cater to birthday parties, wedding events, anniversaries, corporate night parties & more with authentic Indian banquet dining.",
    path: "/function-centre",
    ogTitle: "Function Centre in Riverstone | Your Event, Our Menu | Antera",
    ogDescription:
      "We believe in making your event more memorable and never-forgetting one by presenting your favorite or chosen catering food options.",
  });
}

const EVENT_TYPES = [
  {
    title: "Birthday parties",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: "Wedding events",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    ),
  },
  {
    title: "Anniversary party or dinner",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: "Corporate night parties",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    title: "Other occasions events",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
];

export default function FunctionCentrePage() {
  const today = new Date().toISOString().split("T")[0];

  return (
    <>
      <div className="fc-page">
        <div className="fc-banner">
          <img src="/assets/images/function-centre-3.jpg" alt="Function Centre in Riverstone - Antera" />
          <div className="fc-banner-overlay" />
          <div className="fc-banner-content">
            <p className="subtitle">Function Centre in Riverstone</p>
            <h1>
              Your Event, Our Menu – <span className="shimmer-text">Types of Event We Cater To</span>
            </h1>
            <div className="breadcrumb">
              <Link href="/">Home</Link>
              <span className="sep">›</span>
              <span>Function Centre</span>
            </div>
          </div>
        </div>

        <section className="section-pad">
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">Function Centre in Riverstone</p>
              <h2>
                Your Event, Our Menu – <span className="shimmer-text">Types of Event We Cater To</span>
              </h2>
              <div className="gold-line" />
              <p style={{ maxWidth: 820, margin: "18px auto 0", color: "#555", fontSize: "1.05rem", lineHeight: 1.9 }}>
                We believe in making your event more memorable and never-forgetting one by presenting your favorite or
                chosen catering food options. Whether you have been planning to organize a large event or small
                occasional party, we are ready to serve our best in all at our function center in Riverstone.
              </p>
            </div>

            <div className="fc-event-grid reveal">
              {EVENT_TYPES.map((ev) => (
                <div key={ev.title} className="fc-event-card">
                  <div className="fc-event-icon">{ev.icon}</div>
                  <div className="fc-event-title">{ev.title}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F9F6F0", borderTop: "1px solid rgba(200,166,70,0.15)" }}>
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">Your Celebration, Our Stage</p>
              <h2>
                A Space Built for <span className="shimmer-text">Memorable Moments</span>
              </h2>
              <div className="gold-line" />
              <p style={{ maxWidth: 700, margin: "16px auto 0", color: "#666", lineHeight: 1.9 }}>
                Whether it&apos;s a milestone birthday, an anniversary dinner, a corporate night out, or any occasion
                worth celebrating — Antera&apos;s dedicated Function Centre gives your gathering the setting it deserves.
                Rich decor, warm lighting, private seating, and an exclusive banquet menu crafted to impress.
              </p>
            </div>

            <div className="fc-badge-row reveal">
              <div className="fc-badge">
                <div className="fc-badge-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>
                <div className="fc-badge-value">$45</div>
                <div className="fc-badge-label">Per Person</div>
              </div>
              <div className="fc-badge">
                <div className="fc-badge-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 00-3-3.87" />
                    <path d="M16 3.13a4 4 0 010 7.75" />
                  </svg>
                </div>
                <div className="fc-badge-value">40</div>
                <div className="fc-badge-label">Minimum Guests</div>
              </div>
              <div className="fc-badge">
                <div className="fc-badge-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <div className="fc-badge-value">60</div>
                <div className="fc-badge-label">Maximum Capacity</div>
              </div>
              <div className="fc-badge">
                <div className="fc-badge-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M18 8h1a4 4 0 010 8h-1" />
                    <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                    <line x1="6" y1="1" x2="6" y2="4" />
                    <line x1="10" y1="1" x2="10" y2="4" />
                    <line x1="14" y1="1" x2="14" y2="4" />
                  </svg>
                </div>
                <div className="fc-badge-value">3-Course</div>
                <div className="fc-badge-label">Banquet Menu</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0" }}>
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">What&apos;s Included</p>
              <h2>
                The <span className="shimmer-text">Banquet Package</span>
              </h2>
              <div className="gold-line" />
            </div>

            <div className="fc-package reveal" style={{ maxWidth: 900, margin: "40px auto 0" }}>
              <div className="fc-package-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Starters — Choose 3 Entrees
              </div>
              <div className="fc-menu-grid" style={{ marginBottom: 32 }}>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>3 Entrees of Your Choice</strong>
                    <span>Select from our full starters menu</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Veg &amp; Non-Veg Options</strong>
                    <span>Mix and match to suit all guests</span>
                  </div>
                </div>
              </div>

              <div className="fc-package-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8h1a4 4 0 010 8h-1" />
                  <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
                </svg>
                Mains — Choose 3 Curries
              </div>
              <div className="fc-menu-grid" style={{ marginBottom: 32 }}>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>3 Mains of Your Choice</strong>
                    <span>Rich curries &amp; gravies</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Veg &amp; Non-Veg Options</strong>
                    <span>Paneer, chicken, lamb &amp; more</span>
                  </div>
                </div>
              </div>

              <div className="fc-package-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12l2 2 4-4" />
                </svg>
                All-Inclusive Accompaniments
              </div>
              <div className="fc-menu-grid" style={{ marginBottom: 32 }}>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Choice of Biryani</strong>
                    <span>Chicken, Mutton or Veg</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>White Rice</strong>
                    <span>Steamed basmati</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Fresh Salad</strong>
                    <span>House salad &amp; accompaniments</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Salan</strong>
                    <span>Traditional curry gravy</span>
                  </div>
                </div>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Raita</strong>
                    <span>Cooling yoghurt condiment</span>
                  </div>
                </div>
              </div>

              <div className="fc-package-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                  <path d="M12 6v6l4 2" />
                </svg>
                Sweet Finish — Dessert of Your Choice
              </div>
              <div className="fc-menu-grid" style={{ marginBottom: 28 }}>
                <div className="fc-menu-item">
                  <div className="fc-menu-dot" />
                  <div className="fc-menu-item-text">
                    <strong>Dessert of Your Choice</strong>
                    <span>Gulab Jamun, Kheer, Gajar Halwa &amp; more</span>
                  </div>
                </div>
              </div>

              <div className="fc-note">
                <strong>Pricing:</strong> $45 per person &nbsp;|&nbsp;
                <strong>Minimum:</strong> 40 guests &nbsp;|&nbsp;
                <strong>Capacity:</strong> Up to 60 guests
                <br />
                All menu selections are finalised at the time of booking. Dietary requirements (vegetarian, gluten-free)
                are accommodated on request.
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad">
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">The Venue</p>
              <h2>
                Step Inside Our <span className="shimmer-text">Function Centre</span>
              </h2>
              <div className="gold-line" />
            </div>
            <div className="fc-gallery reveal">
              <img
                src="/assets/images/function-centre-1.jpg"
                alt="Antera Function Centre banquet seating with mural wall"
                loading="lazy"
              />
              <img
                src="/assets/images/function-centre-2.jpg"
                alt="Antera Function Centre dining area with decorative ceiling"
                loading="lazy"
              />
              <img
                src="/assets/images/function-centre-3.jpg"
                alt="Antera Function Centre full hall view"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0" }}>
          <div className="container">
            <div style={{ maxWidth: 820, margin: "0 auto" }}>
              <div className="section-heading reveal">
                <p className="subtitle">Make a Booking</p>
                <h2>
                  Enquire About the <span className="shimmer-text">Function Centre</span>
                </h2>
                <div className="gold-line" />
                <p style={{ color: "#666", marginTop: 12, lineHeight: 1.8 }}>
                  Fill in the form below and our team will get back to you within 24 hours to confirm your booking and
                  finalise the menu.
                </p>
              </div>

              <div className="fc-form-wrap reveal" id="fc-status">
                <InquiryForm endpoint="/api/function-centre" submitLabel="Submit Function Centre Enquiry">
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Your Name *</label>
                      <input type="text" id="name" name="name" required placeholder="Full Name" className="form-control" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number *</label>
                      <input type="tel" id="phone" name="phone" required placeholder="04xx xxx xxx" className="form-control" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input type="email" id="email" name="email" placeholder="email@example.com" className="form-control" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="guest_count">Number of Guests * (Min 40, Max 60)</label>
                      <input
                        type="number"
                        id="guest_count"
                        name="guest_count"
                        min={40}
                        max={60}
                        required
                        placeholder="e.g. 45"
                        defaultValue={40}
                        className="form-control"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="event_date">Event Date *</label>
                      <input type="date" id="event_date" name="event_date" required min={today} className="form-control" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="event_type">Type of Event</label>
                      <select id="event_type" name="event_type" className="form-control">
                        <option value="Birthday">Birthday Party</option>
                        <option value="Wedding">Wedding Event</option>
                        <option value="Anniversary">Anniversary Party / Dinner</option>
                        <option value="Corporate">Corporate Night Party</option>
                        <option value="Other">Other Occasions Event</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="message">Special Requests / Dietary Requirements</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      placeholder="Tell us about your event, preferred menu items, timing, or any special dietary requirements..."
                      className="form-control"
                    />
                  </div>
                </InquiryForm>
              </div>
            </div>
          </div>
        </section>

        <PageFaqSection pageKey="function-centre" variant="about" />
      </div>
    </>
  );
}
