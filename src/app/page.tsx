import Link from "next/link";
import { MENU_CATEGORIES, SITE } from "@/data/site";
import { getBlogPosts } from "@/lib/queries";
import { buildDynamicMetadata } from "@/lib/seo";
import { CategoryIcon } from "@/components/CategoryIcon";
import { GalleryPreviewGrid } from "@/components/GalleryPreviewGrid";
import { PageFaqSection } from "@/components/PageFaqSection";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildDynamicMetadata({
    title: "Best Indian Restaurant Riverstone, Sydney | Grand Feasts",
    description:
      "Enjoy regional Indian flavours at Antera Riverstone, including signature curries, biryanis, flame grills, grand feasts and warm family dining.",
    path: "/",
    ogTitle: "Celebrate Every Meal at Antera Riverstone",
    ogDescription:
      "Discover bold regional Indian flavours, grand feasts, signature combos and warm hospitality at Antera in Riverstone, Sydney.",
  });
}

const MARQUEE_LABELS = [
  "TASTE THE CELEBRATION",
  "CELEBRATE EVERY MEAL",
  "ANTERA SYDNEY",
  "RIVERSTONE",
  "GRAND FEAST",
  "BAHUBALI BHOJANAM",
  "AUTHENTIC INDIAN DINING",
];

const SIGNATURE_COMBOS = [
  {
    name: "Chicken 65 + Mutton Dalcha + Sambar + Bilal Rice + Roti + Spiced Raita",
    price: "$24.90",
    image: "/assets/uploads/products/img_6a6340f659f115.58314570.jpg",
    delay: "0s",
  },
  {
    name: "Guntur Chicken Curry + Golconda Mutton Curry + Mom's Dal + Bilal Rice + Roti + Spiced Raita",
    price: "$24.90",
    image: "/assets/uploads/products/img_6a643e5a93e619.00081956.jpg",
    delay: "0.1s",
  },
  {
    name: "Chef's Special Paneer + Veg Curry of the Day + Mom's Dal + Bilal Rice + Roti + Spiced Raita",
    price: "$24.90",
    image: "/assets/uploads/products/img_6a6346da0c17f0.30696757.jpg",
    delay: "0.2s",
  },
];

const HOME_GALLERY_PREVIEW = [
  { src: "/assets/images/dishes/dahi_puri.jpg", alt: "Dahi Puri" },
  { src: "/assets/images/dishes/dahi_bhalla.jpg", alt: "Dahi Bhalla" },
  { src: "/assets/images/dishes/samosa_chat.jpg", alt: "Samosa Chaat" },
  { src: "/assets/images/dishes/pav_bhaji.jpg", alt: "Pav Bhaji" },
  { src: "/assets/images/dishes/veg_manchurian.jpg", alt: "Veg Manchurian" },
  { src: "/assets/images/dishes/gobi_65.jpg", alt: "Gobi 65" },
];

export default async function HomePage() {
  const homeCategories = MENU_CATEGORIES.slice(0, 10);
  const allPosts = await getBlogPosts();
  const latestPosts = allPosts.slice(0, 3);

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero">
        <div
          className="hero-bg"
          style={{ backgroundImage: "url('/assets/images/hero/hero-with-food.png')" }}
        />
        <div className="hero-overlay" />
        <div className="hero-mandala">
          <img src="/assets/svg/mandala.png" alt="" />
        </div>

        <div className="hero-floats">
          <img className="float-item floating-img" src="/assets/svg/saffron.png" alt="" style={{ top: "12%", left: "4%" }} />
          <img className="float-item floating-img" src="/assets/svg/chilli.png" alt="" style={{ bottom: "18%", right: "5%" }} />
          <img className="float-item floating-img" src="/assets/svg/coriander.png" alt="" style={{ top: "18%", right: "7%" }} />
          <img className="float-item floating-img" src="/assets/svg/ginger.png" alt="" style={{ bottom: "28%", left: "7%" }} />
        </div>

        <div className="hero-content">
          <div className="hero-ornament hero-animate-1">
            <svg width="200" height="20" viewBox="0 0 200 20" fill="none">
              <path d="M0 10 Q50 2 100 10 Q150 18 200 10" stroke="#C8A646" strokeWidth="1.5" fill="none" />
              <circle cx="100" cy="10" r="3" fill="#C8A646" />
              <circle cx="60" cy="9" r="2" fill="#C8A646" opacity="0.6" />
              <circle cx="140" cy="11" r="2" fill="#C8A646" opacity="0.6" />
            </svg>
          </div>
          <div className="hero-brand shimmer-text hero-animate-2">ANTERA</div>
          <h1 className="hero-tagline hero-animate-3">Craving India? Savour Our Chef&apos;s Specials</h1>
          <p className="hero-desc hero-animate-4">
            Each Indian dish is crafted with passion to serve with soul at your dining table. The best Indian
            restaurant in Riverstone heartily welcomes foodies here to savour traditional spices for an exciting dining
            experience. Our signature combos at your grand feasts can take the spotlight, delighting your cravings!
            Our mouth-watering and delicious dishes can make your every visit outstanding.
          </p>
          <div className="gold-divider hero-animate-4">
            <span className="noto" style={{ color: "var(--gold)", fontSize: "0.8rem", letterSpacing: "3px" }}>
              RIVERSTONE
            </span>
          </div>
          <div className="hero-btns hero-animate-5">
            <Link href="/reservation" className="btn btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Reserve a Table
            </Link>
            <Link href="/menu" className="btn btn-outline-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              Explore Menu
            </Link>
          </div>
        </div>

        <div className="scroll-indicator">
          <div className="scroll-arrow" />
        </div>
      </section>

      {/* MARQUEE TICKER */}
      <div className="marquee-section">
        <div className="marquee-track">
          {[...MARQUEE_LABELS, ...MARQUEE_LABELS, ...MARQUEE_LABELS].map((label, idx) => (
            <div className="marquee-item" key={`${label}-${idx}`}>
              <svg className="marquee-star" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* PROMO BANNER */}
      <section className="promo-banner-section">
        <div className="promo-banner-wrap">
          <div className="promo-banner-img-wrap">
            <img
              src="/assets/images/hero2.png"
              alt="We are now open on Tuesdays too! 20% off Takeaway & 10% off Dine-In"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* CATEGORY SHOWCASE */}
      <section className="section-pad categories-section">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">What We Serve</p>
            <h2>
              Our Mouth-Watering <span className="shimmer-text">Menu</span>
            </h2>
            <div className="gold-line" />
            <p>
              Our traditional Indian dishes, holding the irresistible flavours, turn into the centre of attraction for
              your dining parties. Relish having our luscious dishes, adding Indian spices and a pinch of passion to
              conquer your heart. Scroll down to get introduced to have a look towards our appetizing Indian menu!
            </p>
          </div>
          <div className="cat-grid">
            {homeCategories.map((cat, idx) => (
              <Link
                key={cat.slug}
                href={`/menu?category=${cat.slug}`}
                className="cat-card card-3d reveal spotlight"
                style={{ transitionDelay: `${(idx % 4) * 0.08}s` }}
              >
                <div className="cat-icon">
                  <CategoryIcon slug={cat.slug} />
                </div>
                <div>
                  <div className="cat-name">{cat.name}</div>
                  <div className="cat-desc">{cat.shortDesc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* GRAND FEAST */}
      <section className="section-pad grand-feast">
        <div className="grand-feast-overlay" />
        <div className="container grand-feast-content">
          <p className="subtitle reveal">Weekend Special</p>
          <h2 className="reveal delay-1">Bahubali Bhojanam — The Grand Feast</h2>
          <p className="timing reveal delay-2">Available Saturday &amp; Sunday — Till 4:00 PM</p>
          <div className="feast-cards">
            <div className="feast-card reveal delay-1">
              <div className="feast-price">$26</div>
              <div className="feast-name">Vegetarian Feast</div>
              <ul className="feast-includes">
                <li>Veg Fry of the Day</li>
                <li>Veg Curry of the Day</li>
                <li>Zaffrani Bhagara Rice</li>
                <li>Unlimited Dal &amp; Sambhar</li>
                <li>Rasam, Chutney, Podi</li>
                <li>Pickle, Raita, Fryums</li>
                <li>Malabar Roti &amp; Sweet</li>
              </ul>
              <br />
              <Link href="/reservation" className="btn btn-gold btn-sm">
                Book Now
              </Link>
            </div>
            <div className="feast-card reveal delay-2">
              <div className="feast-price">$29</div>
              <div className="feast-name">Non-Veg Feast</div>
              <ul className="feast-includes">
                <li>Chicken Fry</li>
                <li>Mutton Curry</li>
                <li>Unlimited Rice &amp; Breads</li>
                <li>Dal, Sambhar, Rasam</li>
                <li>Chutney, Podi, Pickle</li>
                <li>Raita, Fryums &amp; Sweet</li>
                <li>Everything in Unlimited!</li>
              </ul>
              <br />
              <Link href="/reservation" className="btn btn-gold btn-sm">
                Book Now
              </Link>
            </div>
            <div className="feast-card reveal delay-3">
              <div className="feast-price">$34</div>
              <div className="feast-name">Land &amp; Sea Feast</div>
              <ul className="feast-includes">
                <li>Chicken + Mutton</li>
                <li>Fish + Prawns</li>
                <li>Unlimited Common Items</li>
                <li>Zaffrani Bhagara Rice</li>
                <li>Dal, Sambhar, Rasam</li>
                <li>Malabar Roti &amp; More</li>
                <li>The Ultimate Feast!</li>
              </ul>
              <br />
              <Link href="/reservation" className="btn btn-gold btn-sm">
                Book Now
              </Link>
            </div>
          </div>
          <p
            className="reveal"
            style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.85rem", marginTop: 24, fontStyle: "italic" }}
          >
            * All feasts include unlimited: Rice, Dal, Sambhar, Rasam, Chutney, Podi, Pickle, Raita, Fryums, Malabar
            Roti &amp; Sweet (except Prawns)
          </p>
        </div>
      </section>

      {/* SIGNATURE COMBOS */}
      <section className="section-pad combos-section">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">Dine-in from 5 PM</p>
            <h2>
              Signature Combos – <span className="shimmer-text">Our Chef&apos;s Masterpieces</span>
            </h2>
            <div className="gold-line" />
            <p>
              Our chefs make sure to let you feel the joy of mouth-watering food, demonstrating our signature combos so
              that you can dine well. Antera – the best Indian restaurant in Sydney holds some signature dishes to relish
              with Malabar Roti, Zaffrani Bhagara rice and Onion Salad for experiencing exquisite flavours. Our crown
              jewels can also be enjoyed with Chutney and Dalcha, making you crave more!
            </p>
          </div>
          <div className="combos-track">
            {SIGNATURE_COMBOS.map((combo) => (
              <div
                key={combo.name}
                className="combo-card tilt-effect reveal"
                style={{ transitionDelay: combo.delay }}
              >
                <div className="combo-card-img" style={{ backgroundImage: `url('${combo.image}')` }} />
                <div className="combo-card-overlay" />
                <div className="combo-card-body">
                  <div className="combo-card-name">{combo.name}</div>
                  <div className="combo-card-price">{combo.price}</div>
                  <span className="combo-card-badge">From 5 PM</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Link href="/menu?category=antera-signature-combos" className="btn btn-outline">
              View All Combos
            </Link>
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="section-pad story-section">
        <img className="story-bg-spice" src="/assets/svg/mandala.png" alt="" />
        <div className="container">
          <div className="story-grid">
            <div className="story-text reveal-left">
              <p className="subtitle">Who We Are</p>
              <h2>
                Indian Soul, Indian Vibes – <span className="shimmer-text">Crafted For Your Table</span>
              </h2>
              <div className="gold-line" style={{ maxWidth: 80 }} />
              <p>
                Chefs of Antera ensure to make perfect use of Indian spices and ingredients, serving the delicious Indian
                food in Riverstone. Our talented chefs use their creative side to prepare the mouth-watering Indian dish
                with customized options to fulfil your cravings. Being connected to our roots is what encourages us to
                prepare the perfectly balanced Indian food by thoroughly following specific Indian cooking techniques.
                Savouring your taste buds with a variety of Indian dishes, from spicy or smoky and tandoori flavors,
                makes your culinary journey extra special.
              </p>
              <p>
                What makes your mornings, evenings and nights memorable is our Indian dishes, which hold great
                uniqueness. You would surely feel the presence of Indian vibes through our variety of dishes, meeting
                your cravings. We ensure to thoroughly focus on adding the Indian spices perfectly with the specific
                Indian cooking techniques to bring a smile to your faces. We understand your cravings for authentic
                Indian food while being physically away from India, thus bringing delicious flavours to your dining
                table.
              </p>
              <Link href="/about" className="btn btn-primary" style={{ marginTop: 20 }}>
                Our Full Story
              </Link>
            </div>
            <div className="story-image reveal-right">
              <img src="/assets/images/bg/spices_hero.jpg" alt="Antera Spices and Ingredients" />
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-item reveal">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <span className="counter-num shimmer-text" data-target="1" data-suffix="">
                1
              </span>
              <div className="stat-label">Locations in Sydney</div>
            </div>
            <div className="stat-item reveal delay-1">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M3 2h18M3 8h18M3 14h18M3 20h18" />
                  <path d="M8 2v20M16 2v20" />
                </svg>
              </div>
              <span className="counter-num shimmer-text" data-target="80" data-suffix="+">
                80+
              </span>
              <div className="stat-label">Menu Items</div>
            </div>
            <div className="stat-item reveal delay-2">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                </svg>
              </div>
              <span className="counter-num shimmer-text" data-target="5000" data-suffix="+">
                5000+
              </span>
              <div className="stat-label">Happy Guests</div>
            </div>
            <div className="stat-item reveal delay-3">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <span className="counter-num shimmer-text" data-target="3" data-suffix="">
                3
              </span>
              <div className="stat-label">Years of Excellence</div>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section-pad bestsellers-section">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#C8A646" style={{ display: "inline", verticalAlign: "middle" }}>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>{" "}
              Most Loved
            </p>
            <h2>
              Our <span className="shimmer-text">Crowd-Pleasers</span>
            </h2>
            <div className="gold-line" />
            <p>
              Most loved and highly ordered Indian dishes, making our guests feel on cloud nine! Visit us to relish the
              scrumptious flavors of our best Indian dishes for turning your mood exciting and joyous. Due to our
              chef&apos;s mastery in preparing Indian dishes with exciting ingredients and spices, an irresistible flavor
              would be added to your dining table.
            </p>
          </div>
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Link href="/menu" className="btn btn-outline">
              View Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* ONLINE ORDER BANNER */}
      <section className="order-banner">
        <div className="order-banner-overlay" />
        <div className="order-banner-content">
          <h2 className="reveal">
            Craving? Bring Indian Dishes <span className="shimmer-text">Straight To Your Door</span>
          </h2>
          <p className="reveal delay-1">
            You are just one click away from Indian curries, tandoori flavour and sweet Indian dishes! Skip the wait and
            relish the taste!
          </p>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="section-pad gallery-preview">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">Visual Journey</p>
            <h2>
              Our Refined <span className="shimmer-text">Flavors For Impeccable Moments</span>
            </h2>
            <div className="gold-line" />
            <p>
              Delve into the aromatic and traditional flavors of our chef&apos;s masterpieces for an unforgettable dining
              experience. Relish the exceptional and incredible flavors of our Indian dishes for an exciting culinary
              journey.
            </p>
          </div>
          <GalleryPreviewGrid items={HOME_GALLERY_PREVIEW} />
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Link href="/gallery" className="btn btn-primary">
              View Full Gallery →
            </Link>
          </div>
        </div>
      </section>

      {/* CATERING & EVENTS PREVIEW */}
      <section className="section-pad catering-section">
        <div className="container">
          <div className="catering-grid">
            <div className="reveal-left">
              <img
                src="/assets/images/bg/ingredients.jpg"
                alt="Catering at Antera"
                style={{ width: "100%", height: 480, objectFit: "cover", borderRadius: 16 }}
              />
            </div>
            <div className="reveal-right">
              <p className="subtitle">Events &amp; Catering</p>
              <h2 style={{ fontSize: "clamp(1.6rem,3vw,2.4rem)", marginBottom: 12 }}>
                Crafted Menu <span className="shimmer-text">For Every Crowd</span>
              </h2>
              <div className="gold-line" style={{ maxWidth: 80 }} />
              <p style={{ color: "#666", lineHeight: 1.8, marginBottom: 28 }}>
                Antera – the best Indian restaurant in Sydney, not only focuses on adding mouth-watering flavors to your
                dining table, but also elevating your events or weddings is also on our to-do list. Tell us your taste
                preferences for making your event outstanding and memorable, and the rest is our responsibility for
                making it your dream event with delectable catering menu options.
              </p>
              <div className="party-cards">
                <div className="party-card reveal delay-1">
                  <div className="party-info">
                    <h4>For 20 People</h4>
                    <p>
                      2 Starters + 2 Curries + Choice of Veg or Non Veg Biryani + White Rice + Bread 40pcs + Salad +
                      Raita + 1 Dessert
                    </p>
                  </div>
                  <div className="party-price">$599</div>
                </div>
                <div className="party-card reveal delay-2">
                  <div className="party-info">
                    <h4>For 50 People</h4>
                    <p>
                      4 Starters + 4 Curries + Choice of Veg or Non Veg Biryani + White Rice + Bread 100pcs + Salad +
                      Raita + 1 Dessert
                    </p>
                  </div>
                  <div className="party-price">$1,499</div>
                </div>
                <div className="party-card reveal delay-3">
                  <div className="party-info">
                    <h4>For 100 People</h4>
                    <p>
                      6 Starters + 6 Curries + Choice of Veg or Non Veg Biryani + White Rice + Bread 200pcs + Salad +
                      Raita + 2 Desserts
                    </p>
                  </div>
                  <div className="party-price">$2,950</div>
                </div>
              </div>
              <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Link href="/catering" className="btn btn-primary">
                  Get a Quote
                </Link>
                <Link href="/catering" className="btn btn-outline">
                  View Catering Menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-pad testimonials">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">What Our Guests Say</p>
            <h2>
              Love Notes <span className="shimmer-text">From Our Customers</span>
            </h2>
            <div className="gold-line" />
          </div>
          <TestimonialCarousel />
        </div>
      </section>

      {/* LOCATION */}
      <section className="section-pad locations-section">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">Find Us</p>
            <h2>
              Our <span className="shimmer-text">Location</span>
            </h2>
            <div className="gold-line" />
            <p>Visit us in Riverstone, Sydney for an authentic Antera experience.</p>
          </div>
          <div className="locations-grid">
            <div className="location-card reveal delay-1">
              <iframe
                src={SITE.mapEmbedUrl}
                loading="lazy"
                allowFullScreen
                title="Riverstone Location"
              />
              <div className="location-body">
                <h3 className="location-name">{SITE.name}</h3>
                <div className="location-detail">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{SITE.address.formatted}</span>
                </div>
                <div className="location-detail">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 14.92z" />
                  </svg>
                  <div>
                    <a href={SITE.phones[0].href}>{SITE.phones[0].display}</a>
                    <br />
                    <a href={SITE.phones[1].href}>{SITE.phones[1].display}</a>
                  </div>
                </div>
                <div className="location-detail">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>Mon – Fri: 12:00 - 22:00</span>
                </div>
                <div className="location-socials">
                  <a href={SITE.socials.instagram} target="_blank" rel="noopener noreferrer">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                  <a href={SITE.socials.facebook} target="_blank" rel="noopener noreferrer">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
                    </svg>
                  </a>
                  <a href={SITE.socials.tiktok} target="_blank" rel="noopener noreferrer">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.04a8.17 8.17 0 004.78 1.54V7.14a4.85 4.85 0 01-1.01-.45z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST BLOGS */}
      <section className="section-pad home-blog-section">
        <div className="container">
          <div className="section-heading reveal">
            <p className="subtitle">From Our Kitchen</p>
            <h2>
              Latest <span className="shimmer-text">Stories</span>
            </h2>
            <div className="gold-line" />
          </div>
          <div className="blog-grid">
            {latestPosts.map((post) => (
              <article key={post.slug} className="blog-card reveal">
                {post.localFeaturedImage && (
                  <Link href={`/blog/${post.slug}`}>
                    <img
                      className="blog-card-img"
                      src={post.localFeaturedImage}
                      alt={post.title}
                      loading="lazy"
                    />
                  </Link>
                )}
                <div className="blog-card-body">
                  {post.category && <span className="blog-card-cat">{post.category}</span>}
                  <h3 className="blog-card-title">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="blog-card-excerpt">{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`} className="blog-card-read-more">
                    Read More →
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 28 }}>
            <Link href="/blog" className="btn btn-outline">
              View All Blogs
            </Link>
          </div>
        </div>
      </section>

      {/* FRANCHISE CTA */}
      <section className="section-pad franchise-cta">
        <div className="container franchise-cta-content">
          <div className="reveal">
            <p
              className="subtitle"
              style={{
                color: "var(--accent)",
                fontSize: "0.8rem",
                letterSpacing: "3px",
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Join the Family
            </p>
            <h2>
              Join Us To Add Incredible Taste <br />
              To <span className="shimmer-text">Your Community</span>
            </h2>
            <div className="gold-line" style={{ maxWidth: 100, margin: "16px auto" }} />
            <p>
              Now you can join to start your franchise journey and add the delectable flavours to your community as
              well!
            </p>
            <Link href="/franchise" className="btn btn-primary" style={{ marginTop: 24 }}>
              Start Your Franchise Journey
            </Link>
          </div>
        </div>
      </section>

      {/* FAQS */}
      <PageFaqSection pageKey="home" variant="home" maxWidth={820} />
    </>
  );
}
