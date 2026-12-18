import Link from "next/link";
import { SITE } from "@/data/site";
import { buildDynamicMetadata } from "@/lib/seo";
import { InquiryForm } from "@/components/InquiryForm";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Indian Restaurant Booking Riverstone | Reserve a Table",
    description:
      "Book your Antera table for lunch, dinner, birthdays, anniversaries, group dining and celebrations. Choose your date, time and number of guests online.",
    path: "/reservation",
    ogTitle: "Book a Table at Antera Riverstone",
    ogDescription:
      "Reserve your dining table at Antera Riverstone for family meals, weekend feasts, birthdays and group celebrations.",
  });
}

const TIME_SLOTS = [
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM",
  "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM",
  "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM",
  "8:00 PM", "8:30 PM", "9:00 PM", "9:30 PM", "10:00 PM",
];

const GUEST_COUNTS = Array.from({ length: 50 }, (_, i) => i + 1);

export default function ReservationPage() {
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="res-page">
      <div className="page-banner" style={{ marginTop: 0, background: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/assets/images/hero/hero_feast.jpg')",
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
          <p className="subtitle">Book Your Visit</p>
          <h1>
            Reserve a <span className="shimmer-text">Table</span>
          </h1>
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">›</span>
            <span>Reservation</span>
          </div>
        </div>
      </div>

      <section className="section-pad">
        <div className="container">
          <div style={{ maxWidth: 800, margin: "0 auto" }}>
            <div className="section-heading reveal">
              <p className="subtitle">Dine With Us</p>
              <h2>
                Book Your <span className="shimmer-text">Experience</span>
              </h2>
              <div className="gold-line" />
              <p>Reserve your table at Antera Riverstone. We&apos;ll make sure your visit is unforgettable.</p>
            </div>

            <div className="form-wrap reveal" id="booking-status">
              <InquiryForm endpoint="/api/reservation" submitLabel="Confirm Reservation">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      Full Name <span>*</span>
                    </label>
                    <input type="text" name="name" className="form-control" placeholder="Your full name" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      Phone Number <span>*</span>
                    </label>
                    <input type="tel" name="phone" className="form-control" placeholder="+61 4XX XXX XXX" required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" name="email" className="form-control" placeholder="your@email.com" />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Select Branch <span>*</span>
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: 16,
                        border: "2px solid var(--accent)",
                        borderRadius: 10,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="branch"
                        value="Riverstone"
                        defaultChecked
                        required
                        style={{ accentColor: "var(--accent)" }}
                      />
                      <div>
                        <strong>Riverstone</strong>
                        <br />
                        <small style={{ color: "#888" }}>50 Garfield Rd E, Riverstone</small>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      Preferred Date <span>*</span>
                    </label>
                    <input type="date" name="date" className="form-control" required min={today} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      Preferred Time <span>*</span>
                    </label>
                    <select name="time" className="form-control" required>
                      <option value="">Select time</option>
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      Number of Guests <span>*</span>
                    </label>
                    <select name="guests" className="form-control" required defaultValue="2">
                      {GUEST_COUNTS.map((n) => (
                        <option key={n} value={String(n)}>
                          {n} {n === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Special Occasion</label>
                    <select name="occasion" className="form-control">
                      <option value="">None / Regular Dining</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Anniversary">Anniversary</option>
                      <option value="Corporate">Corporate Event</option>
                      <option value="Other">Other Celebration</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Special Requests</label>
                  <textarea
                    name="requests"
                    className="form-control"
                    rows={4}
                    placeholder="Dietary requirements, seating preferences, allergies, cake arrangements..."
                  />
                </div>
              </InquiryForm>
            </div>

            <div
              style={{ display: "grid", gridTemplateColumns: "1fr", maxWidth: 400, margin: "40px auto 0" }}
              className="reveal"
            >
              <div
                style={{
                  background: "var(--card-bg)",
                  borderRadius: 12,
                  padding: 24,
                  borderLeft: "4px solid var(--gold)",
                  boxShadow: "var(--shadow)",
                }}
              >
                <h4 style={{ fontFamily: "'Cinzel',serif", marginBottom: 12 }}>Riverstone</h4>
                <p style={{ color: "#666", fontSize: "0.85rem" }}>{SITE.address.formatted}</p>
                <p style={{ color: "#888", fontSize: "0.8rem", marginTop: 4 }}>Mon – Fri: 12:00 - 22:00</p>
                <p style={{ color: "#888", fontSize: "0.8rem", marginTop: 4 }}>Sat – Sun: 11:00 - 22:00</p>
                <a href={SITE.phones[0].href} style={{ color: "var(--accent)", fontSize: "0.85rem", display: "block", marginTop: 8 }}>
                  {SITE.phones[0].display}
                </a>
                <a href={SITE.phones[1].href} style={{ color: "var(--accent)", fontSize: "0.85rem", display: "block", marginTop: 4 }}>
                  {SITE.phones[1].display}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <PageFaqSection pageKey="reservation" variant="about" />
    </div>
  );
}
