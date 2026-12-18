import Link from "next/link";
import { buildDynamicMetadata } from "@/lib/seo";
import { PageFaqSection } from "@/components/PageFaqSection";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "About Antera Riverstone | Rich Indian Dishes in Sydney | Our Story",
    description:
      "Antera Riverstone is the home of rich Indian dishes in Sydney. Discover our story, heritage, handcrafted regional Indian cuisine, and warm hospitality.",
    path: "/about",
    ogTitle: "Antera Riverstone: The Home Of Rich Indian Dishes in Sydney",
    ogDescription:
      "Take time to understand why we do what we do every day. Authentic regional Indian flavours, spices, and cultural dining in Sydney.",
  });
}

const EXPECTATIONS = [
  "An opportunity to taste a range of dishes from our menu",
  "A time to experience something different about Indian food",
  "The atmosphere that slows you down to savor the moment",
  "An experience that allows you to learn about Indian food.",
];

const DIFFERENCES = [
  {
    title: "100% Halal",
    desc: "All our meats are certified Halal, prepared with care and respect for our guests' dietary needs.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L3.5 6.5v5.5c0 5 3.6 9.7 8.5 10.9 4.9-1.2 8.5-5.9 8.5-10.9V6.5L12 2z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Expert Chefs",
    desc: "Our chefs bring decades of regional Indian culinary expertise from across the subcontinent.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 19h8v2H8z" />
        <path d="M8 14.5h8V19H8z" />
        <path d="M9.5 14.5V10a2.5 2.5 0 015 0v4.5" />
        <path d="M12 7.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z" />
        <line x1="8" y1="14.5" x2="16" y2="14.5" />
      </svg>
    ),
  },
  {
    title: "Bold Spices",
    desc: "We grind our own spice blends fresh daily - no shortcuts, only authentic flavours.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="19" rx="5" ry="2.5" />
        <path d="M7 19V13.5l5-2 5 2V19" />
        <path d="M12 11.5c0-5-5-6.5-5-6.5s1 4 3 5.5" />
        <path d="M12 11.5c0-5 5-6.5 5-6.5s-1 4-3 5.5" />
        <circle cx="12" cy="11" r="1" />
      </svg>
    ),
  },
  {
    title: "Award-Worthy",
    desc: "Consistently rated as one of Sydney's best Indian restaurants by our loyal guests.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z" />
        <circle cx="12" cy="12" r="3" strokeWidth="1" />
      </svg>
    ),
  },
  {
    title: "Event Catering",
    desc: "From intimate gatherings to weddings for 500 - we make every event delicious.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 17h18" />
        <path d="M5 17v-1.5C5 10.9 8.1 7 12 7s7 3.9 7 8.5V17" />
        <path d="M12 7V4" />
        <path d="M9 4h6" />
        <path d="M8 17v2" />
        <path d="M16 17v2" />
      </svg>
    ),
  },
  {
    title: "Riverstone, Sydney",
    desc: "Bringing Antera's magic to the heart of Riverstone.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 21c-4-4-7-7.5-7-11a7 7 0 0114 0c0 3.5-3 7-7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="about-page">
        <div className="page-banner" style={{ marginTop: 0, background: "none", height: "auto", padding: "50px 0" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "url('/assets/images/bg/spices_hero.jpg')",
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
          <div className="page-banner-content" style={{ maxWidth: 960, margin: "0 auto" }}>
            <p className="subtitle">Our Heritage &amp; Passion</p>
            <h1>
              Antera Riverstone: <span className="shimmer-text">The Home Of Rich Indian Dishes in Sydney</span>
            </h1>
            <div className="breadcrumb">
              <Link href="/">Home</Link>
              <span className="sep">›</span>
              <span>About Us</span>
            </div>
          </div>
        </div>

        <section className="section-pad">
          <div className="container">
            <div className="story-grid">
              <div className="story-text reveal-left">
                <p className="subtitle">Take time to understand why we do what we do every day.</p>
                <h2>
                  The Essence of <span className="shimmer-text">True Authenticity</span>
                </h2>
                <div className="gold-line" style={{ maxWidth: 80 }} />
                <p>
                  The beauty of Indian food is to be explored and savored by different races. The fusion of a range of
                  aromatic spices and the art of using a range of different cooking skills that have been practiced for
                  centuries by Indians and passed down to generations is the essence of true authenticity that Antera
                  Riverstone envisions offering to every individual who decides to dine with us. It is established as an
                  Indian restaurant chain in Sydney, Australia, where you can embrace the ambiance, the food and the
                  culture.
                </p>
                <p>
                  Our everyday speciality is offering you the taste of Indian food, presented in a distinct range of
                  both veg and non-veg classic dishes. Our menu is set for you to explore starters, main courses, as well
                  as desserts, with a range of international beverages, intentionally made for all types of people,
                  especially if you love exploring food.
                </p>
                <p>
                  The Antera Riverstone ambiance offers you a timeless environment to relax, sip a glass of your choice,
                  and allow every bite of your selected Indian dish to fill you with satisfaction and excitement.
                </p>
              </div>
              <div className="story-image reveal-right">
                <img src="/assets/images/bg/ingredients.jpg" alt="Fresh spices and ingredients at Antera Riverstone" />
              </div>
            </div>
          </div>
        </section>

        <section
          className="section-pad"
          style={{
            background: "#F9F6F0",
            borderTop: "1px solid rgba(200,166,70,0.15)",
            borderBottom: "1px solid rgba(200,166,70,0.15)",
          }}
        >
          <div className="container">
            <div className="story-grid">
              <div className="story-image reveal-left">
                <img src="/assets/images/dishes/grill_platter.jpg" alt="Antera Grills and Signature Dishes" />
              </div>
              <div className="story-text reveal-right">
                <p className="subtitle">Who We Are</p>
                <h2>
                  Celebrating the <span className="shimmer-text">Richness of India</span>
                </h2>
                <div className="gold-line" style={{ maxWidth: 80 }} />
                <p>
                  Antera is an authentic Indian restaurant chain in Sydney, Australia, celebrating the richness of
                  regional India with grand feasts, signature combos and festive dining experiences.
                </p>
                <p>
                  At Antera, we believe dining is more than a meal; it is an experience. Located in the heart of Sydney
                  at Riverstone, our restaurant brings together the rich culinary traditions of India with stylish dining,
                  vibrant decor and attentive service.
                </p>
                <p>
                  Each dish is prepared with fresh ingredients, bold spices and the care you would expect in a home
                  kitchen. Whether you are here for a relaxed lunch, a family dinner or a special celebration, Antera
                  invites you to savour the moment.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -80, right: -80, width: 400, opacity: 0.06, pointerEvents: "none" }}>
            <img src="/assets/svg/mandala.png" alt="" style={{ width: "100%" }} />
          </div>
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">Our Driving Force</p>
              <h2>
                What keeps us <span className="shimmer-text">inspired every day</span>
              </h2>
              <div className="gold-line" />
            </div>
            <div style={{ maxWidth: 920, margin: "0 auto" }} className="reveal">
              <p style={{ color: "#555", fontSize: "1.05rem", lineHeight: 1.9, marginBottom: 20 }}>
                People can communicate through food; Antera Riverstone tells its story by sharing the rich culture of
                India through every dish. The dishes we offer allow every individual to travel and experience a distinct
                taste that is out of their norm. As such, we open the restaurant every day with the excitement to share a
                story of culture, to share our passion for food and appreciation for authenticity.
              </p>
              <p style={{ color: "#555", fontSize: "1.05rem", lineHeight: 1.9, marginBottom: 36 }}>
                We are able to attain this goal with a team of chefs who have mastered the art of using a range of Indian
                spices and have learnt the Indian culinary art so that every dish is cooked to an Indian standard and
                presented in the Indian way. The menu is curated to give you a range of options, including for children
                and those with dietary choices. Our waiters are there to ensure that the dish you select is cooked based
                on how you would like to enjoy it. You can be ready to have a taste of food that offers excitement in
                your mouth.
              </p>

              <div
                style={{
                  background: "#fff",
                  borderRadius: 18,
                  border: "1px solid rgba(200,166,70,0.3)",
                  padding: "36px 32px",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                }}
              >
                <h3
                  style={{
                    fontFamily: "'Cinzel',serif",
                    fontSize: "1.35rem",
                    fontWeight: 700,
                    color: "#1A0A12",
                    marginBottom: 8,
                    textAlign: "center",
                  }}
                >
                  What you should expect from Antera Riverstone
                </h3>
                <div className="gold-line" style={{ margin: "0 auto 28px" }} />
                <div className="about-expect-grid">
                  {EXPECTATIONS.map((text) => (
                    <div key={text} className="about-expect-card">
                      <div className="about-expect-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                          <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                      </div>
                      <div style={{ fontSize: "0.95rem", color: "#333", fontWeight: 500, lineHeight: 1.6 }}>{text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad">
          <div className="container">
            <div className="stats-grid">
              <div className="stat-item reveal">
                <span className="counter-num shimmer-text" data-target="1" data-suffix="">
                  1
                </span>
                <div className="stat-label">Sydney Location</div>
              </div>
              <div className="stat-item reveal delay-1">
                <span className="counter-num shimmer-text" data-target="80" data-suffix="+">
                  80+
                </span>
                <div className="stat-label">Authentic Dishes</div>
              </div>
              <div className="stat-item reveal delay-2">
                <span className="counter-num shimmer-text" data-target="5000" data-suffix="+">
                  5000+
                </span>
                <div className="stat-label">Happy Guests</div>
              </div>
              <div className="stat-item reveal delay-3">
                <span className="counter-num shimmer-text" data-target="3" data-suffix="">
                  3
                </span>
                <div className="stat-label">Years of Excellence</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-pad" style={{ background: "#F0EAE0" }}>
          <div className="container">
            <div className="section-heading reveal">
              <p className="subtitle">What Sets Us Apart</p>
              <h2>
                The Antera <span className="shimmer-text">Difference</span>
              </h2>
              <div className="gold-line" />
            </div>
            <div className="about-info-grid">
              {DIFFERENCES.map((item, idx) => (
                <div
                  key={item.title}
                  className="about-info-card reveal"
                  style={{ transitionDelay: `${(idx % 3) * 0.1}s` }}
                >
                  <div className="about-info-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PageFaqSection pageKey="about" variant="about" />

        <section
          className="section-pad"
          style={{
            textAlign: "center",
            background: "#F9F6F0",
            borderTop: "1px solid rgba(200,166,70,0.15)",
          }}
        >
          <div className="container">
            <div className="reveal">
              <h2 style={{ fontSize: "clamp(1.8rem,4vw,2.8rem)", marginBottom: 12 }}>
                Come Experience <span className="shimmer-text">Antera</span>
              </h2>
              <p style={{ color: "#666", maxWidth: 500, margin: "0 auto 28px", lineHeight: 1.8 }}>
                We&apos;d love to have you. Reserve your table today and let us take you on a culinary journey through
                regional India.
              </p>
              <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/reservation" className="btn btn-primary">
                  Reserve a Table
                </Link>
                <Link href="/menu" className="btn btn-outline">
                  View Our Menu
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
