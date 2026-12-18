export const SITE = {
  name: "Antera Riverstone",
  brand: "ANTERA",
  tagline: "Celebrate Every Meal",
  url: "https://antera.com.au",
  gaId: "G-J8919308CE",
  turnstileSiteKey: "0x4AAAAAAGhDFeKEsUoPWhNj",
  logo: "/assets/images/logo.png",
  defaultOgImage: "https://antera.com.au/assets/images/hero/hero-with-food.png",
  onlineOrderUrl: "https://orderonline-antera.twirll.com/order-online/menu",
  flyPosOrderUrl: "https://antera.fly-pos.com/order-online/antera/menu",
  menuPdfUrl: "/assets/images/menu/Latest-menu.pdf",
  whatsappUrl: "https://wa.me/61481552666",
  address: {
    street: "50 Garfield Rd E",
    fullStreet: "50 Garfield Road East",
    suburb: "Riverstone",
    state: "NSW",
    postcode: "2765",
    country: "AU",
    formatted: "50 Garfield Rd E, Riverstone NSW 2765",
  },
  phones: [
    { label: "Riverstone: +61 481 552 666", display: "+61 481 552 666", href: "tel:+61481552666" },
    { label: "02 8605 2666", display: "02 8605 2666", href: "tel:0286052666" },
  ],
  email: "anterariv@gmail.com",
  hours: [
    { days: "Mon – Fri", time: "12:00 - 22:00" },
    { days: "Sat – Sun", time: "11:00 - 22:00" },
  ],
  hoursNote: "Kitchen closes 30 minutes before closing time.",
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d279.3250295859779!2d150.86274480889006!3d-33.67898666385625!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b129f5dd6d4ab9d%3A0x767aafb134376ad8!2sAntera%20Riverstone.!5e1!3m2!1sen!2sin!4v1796029180599!5m2!1sen!2sin",
  socials: {
    instagram: "https://www.instagram.com/anterariverstone/",
    facebook: "https://www.facebook.com/people/Antera-Riverstone/61578949727535/",
    tiktok: "https://www.tiktok.com/@antera.riverstone",
  },
};

export const RESTAURANT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": "https://antera.com.au/#restaurant",
  name: "Antera Riverstone",
  url: "https://antera.com.au/",
  logo: { "@type": "ImageObject", url: "https://antera.com.au/assets/images/logo.png" },
  description:
    "Antera Riverstone is an Indian restaurant in Riverstone, NSW, serving authentic Indian cuisine for lunch, dinner, family dining, celebrations and catered events.",
  telephone: "+61 2 8605 2666",
  email: "anterariv@gmail.com",
  servesCuisine: "Indian",
  menu: "https://antera.com.au/menu",
  acceptsReservations: true,
  address: {
    "@type": "PostalAddress",
    streetAddress: "50 Garfield Road East",
    addressLocality: "Riverstone",
    addressRegion: "NSW",
    postalCode: "2765",
    addressCountry: "AU",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "https://schema.org/Monday",
        "https://schema.org/Tuesday",
        "https://schema.org/Wednesday",
        "https://schema.org/Thursday",
        "https://schema.org/Friday",
      ],
      opens: "12:00",
      closes: "22:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["https://schema.org/Saturday", "https://schema.org/Sunday"],
      opens: "11:00",
      closes: "23:59",
    },
  ],
  potentialAction: {
    "@type": "ReserveAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://antera.com.au/reservation",
      inLanguage: "en-AU",
      actionPlatform: [
        "https://schema.org/DesktopWebPlatform",
        "https://schema.org/MobileWebPlatform",
      ],
    },
    result: {
      "@type": "FoodEstablishmentReservation",
      name: "Reserve a table at Antera Riverstone",
    },
  },
};

export interface MenuCategoryMeta {
  slug: string;
  name: string;
  shortDesc: string;
  previewImg: string;
}

export const MENU_CATEGORIES: MenuCategoryMeta[] = [
  { slug: "veg-starters", name: "Veg Starters", shortDesc: "Vegetarian starters....", previewImg: "/assets/images/dishes/gobi_65_chilli.jpg" },
  { slug: "non-veg-starters", name: "Non Veg Starters", shortDesc: "Chicken, seafood and meat starters....", previewImg: "/assets/images/dishes/chicken_65_chilli.jpg" },
  { slug: "kababs-tikkas", name: "Kababs & Tikkas", shortDesc: "Tandoor-grilled kababs and tikkas....", previewImg: "/assets/images/dishes/tandoori_chicken.jpg" },
  { slug: "soups", name: "Soups", shortDesc: "Warm, comforting soups....", previewImg: "/assets/images/dishes/manchow_soup_new.jpg" },
  { slug: "indo-chinese-mains-veg", name: "Indo Chinese Mains - Veg", shortDesc: "Vegetarian Indo-Chinese mains....", previewImg: "/assets/images/dishes/veg_manchurian.jpg" },
  { slug: "indo-chinese-mains-non-veg", name: "Indo Chinese Mains - Non Veg", shortDesc: "Egg, chicken and seafood Indo-Chinese mains....", previewImg: "/assets/images/dishes/chicken_chilli.jpg" },
  { slug: "dosa-lunch-only", name: "Dosa (Lunch Only)", shortDesc: "Dosa available during lunch....", previewImg: "/assets/images/dishes/dosa_varieties.jpg" },
  { slug: "kids-menu", name: "Kids Menu", shortDesc: "Family-friendly favourites....", previewImg: "/assets/images/dishes/chicken_nuggets.jpg" },
  { slug: "veg-curries", name: "Veg Curries", shortDesc: "Vegetarian curries....", previewImg: "/assets/images/dishes/palak_paneer.jpg" },
  { slug: "non-veg-curries", name: "Non Veg Curries", shortDesc: "Chicken, lamb, goat and seafood curries....", previewImg: "/assets/images/dishes/mutton_curry.jpg" },
  { slug: "weekday-lunch-thali", name: "Weekday Lunch Thali", shortDesc: "Weekday lunch platters....", previewImg: "/assets/images/dishes/feast_thali_mutton.jpg" },
  { slug: "antera-signature-combos", name: "Antera Signature Combos", shortDesc: "Signature chef combos....", previewImg: "/assets/images/dishes/combo_pakodi_korma.jpg" },
  { slug: "biryanis-non-veg", name: "Biryanis - Non Veg", shortDesc: "Aromatic non-veg biryanis....", previewImg: "/assets/images/dishes/chicken_biryani.jpg" },
  { slug: "biryanis-veg", name: "Biryanis - Veg", shortDesc: "Aromatic vegetarian biryanis....", previewImg: "/assets/images/dishes/mix_veg_biryani.jpg" },
  { slug: "breads", name: "Breads", shortDesc: "Freshly baked tandoori breads....", previewImg: "/assets/images/dishes/garlic_naan.jpg" },
  { slug: "rice", name: "Rice", shortDesc: "Fragrant basmati & flavoured rice....", previewImg: "/assets/images/dishes/jeera_rice.jpg" },
  { slug: "antera-grand-feast", name: "Antera Grand Feast", shortDesc: "Bahubali Bhojanam weekend feasts....", previewImg: "/assets/images/dishes/grand_feast.jpg" },
  { slug: "desserts", name: "Desserts", shortDesc: "Traditional Indian sweets....", previewImg: "/assets/images/dishes/gulab_jamun.jpg" },
  { slug: "beverages", name: "Beverages", shortDesc: "Lassi, chai and soft drinks....", previewImg: "/assets/images/dishes/mango_lassi.jpg" },
  { slug: "mocktails", name: "Mocktails", shortDesc: "Refreshing house mocktails....", previewImg: "/assets/images/dishes/lychee_cocktail.jpg" },
  { slug: "cocktails", name: "Cocktails", shortDesc: "Crafted signature cocktails....", previewImg: "/assets/images/dishes/long_island_cocktail.jpg" },
  { slug: "beers", name: "Beers", shortDesc: "Chilled beers & buckets....", previewImg: "/assets/images/dishes/beer_bottles.jpg" },
  { slug: "spirits", name: "Spirits", shortDesc: "Whisky, rum, gin & vodka....", previewImg: "/assets/images/dishes/chivas.jpg" },
  { slug: "wines", name: "Wines", shortDesc: "Curated sparkling, red & white wines....", previewImg: "/assets/images/dishes/brut_cuvee.jpg" },
];

export const TESTIMONIALS = [
  {
    name: "Raj Kapur",
    initial: "R",
    location: "Riverstone",
    text: "I visited an amazing restaurant to celebrate my promotion party with a few colleagues, and I must say, what great hospitality and great Indian food! It's unbelievable to get perfect Indian vibes in Sydney with delicious Indian dishes. Yes, that Bahubali Bhojnama, what an incredible Indian Thali! I loved being there! I will visit again for sure!",
  },
  {
    name: "Priya",
    initial: "P",
    location: "Riverstone",
    text: "Wow! What a food, especially Indian desserts! I am still stuck on the taste of Gulab Jamun! I will never forget an incredible dining experience with my family. The staff were so polite and quick in serving the food. I enjoyed it a lot here. This restaurant deserves tons of appreciation! Loved every bite!",
  },
  {
    name: "Sarah",
    initial: "S",
    location: "Riverstone",
    text: 'What a delicious and satisfying Indian food! I was craving hard for something spicy and searched "the best Indian restaurant near me" on Google, and then I found this restaurant with plenty of positive reviews. Now, after visiting this restaurant, I believe this Indian restaurant deserves more appreciation for serving authentic and spicy Indian food with so much love!',
  },
  {
    name: "Gautam",
    initial: "G",
    location: "Riverstone",
    text: "I came here almost every weekend to enjoy having tasty food with my family, and I must say this restaurant never disappoints me. Delicious food, great hospitality and commendable staff services! Now this restaurant is my happy place!",
  },
  {
    name: "Ankush",
    initial: "A",
    location: "Riverstone",
    text: "Finally, I have found the palace where I can end all my cravings, yes, Antera restaurant! I am in love with Bahubali Bhojnama, incredible taste and wonderful flavours! Highly recommended for foodies like me!",
  },
];

export const HOME_FAQS = [
  {
    question: "If I am new to Indian food, then what can I order?",
    answer:
      "You can start with Samosa, Indian curries or Butter Chicken if you have not been introduced to an Indian flavor yet.",
  },
  {
    question: "What can I have with Malai Kofte to excite my taste buds?",
    answer:
      "You can pick any Indian flatbread with the pickles or any spicy chutney to balance the flavor of your whole meal.",
  },
  {
    question: "I love having spicy food on my table. So what can I order to fulfill my taste?",
    answer:
      "You can order Paneer Tikka Masala, which has a higher spice level, making it a perfect dish for spicy lovers.",
  },
  {
    question: "Which drink can I have with Indian starters?",
    answer:
      "You can have Mango Lassi or sweet Lassi with Indian starters to balance the flavors and make your beginning beautiful.",
  },
];

export const ABOUT_FAQS = [
  {
    question: "Do you have time restrictions for bookings?",
    answer:
      "You can make a reservation from around 12 pm to 10 pm on weekdays and from around 11 am to 12 pm on weekends.",
  },
  {
    question: "What is the reservation process at Antera Riverstone?",
    answer:
      "You can book a reservation on our website and fill in all your details; we will save a table for you.",
  },
  {
    question: "Does Antera Riverstone do deliveries?",
    answer: "Yes, we provide deliveries. You can check out our website.",
  },
  {
    question: "Are you able to prepare a table for around 10 people or more?",
    answer:
      "It is possible for you to make a reservation for more than 10 people; you can send the details on our website.",
  },
  {
    question: "Is the menu mainly for Indian dishes?",
    answer: "Yes, the menu mainly offers Indian food.",
  },
];

export const CATERING_FAQS = [
  {
    question: "What is the right time to hire caterers in Riverstone during this wedding season?",
    answer:
      "During the wedding season, you can book caterers in Riverstone 6 to 9 months before your wedding day so that the booking is done without any chaos.",
  },
  {
    question: "Do you also provide catering services in private celebrations?",
    answer:
      "Yes, we do provide catering for your private celebrations, along with house parties, to make it a memorable experience for your entire life.",
  },
  {
    question: "Do you prefer including dietary preferences in catering services or not?",
    answer:
      "Yes, we make sure to listen to your dietary preferences with the purpose of providing you and your guests with an amazing dining experience.",
  },
  {
    question: "Which food options are generally included in the Indian catering in Riverstone?",
    answer:
      "Generally, in Indian catering in Riverstone, different food options such as tandoori and fried appetisers, along with Indian curries, flatbreads and typical desserts, are included to let your guests experience exceptional dining moments.",
  },
  {
    question: "Is Biryani also included in your catering options or not?",
    answer:
      "Yes, we do include Biryani in our catering food options as well, adding balanced and warm flavors to your parties and celebrations.",
  },
  {
    question: "What are the serving sizes for starters in catering in Riverstone?",
    answer:
      "The serving sizes for starters begin with 1 kg at Antera, providing you with sufficient servings of Indian starters for your guests through catering in Riverstone.",
  },
];

export const FUNCTION_CENTRE_FAQS = [
  {
    question: "Do you have any online reservation system for occasional parties?",
    answer:
      "Yes, we do have an online table reservation system for the occasional parties, providing you with a chaos-free and relaxing party event.",
  },
  {
    question: "Do you provide regular table services or not?",
    answer:
      "Yes, we do provide regular table services as well, including different discount options and proper seating arrangements.",
  },
  {
    question: "What is the right way to reserve a table for a birthday party?",
    answer:
      "You can reserve the table for your birthday party through online mode or phone call, mention the locaked date, time and number of guests through online mode, for a simple reservation process.",
  },
  {
    question: "Are there any rescheduling options for catering services or not?",
    answer:
      "Yes, if the mentioned date does not align with your regular dates, then you can reschedule the catering services by contacting us directly.",
  },
  {
    question: "Do you accept last-minute events for catering or not?",
    answer:
      "Our catering service includes a 24-hour turnaround time to respond regarding your catering services, which you can coordinate with our team for urgent requirements.",
  },
];

export const FRANCHISE_FAQS = [
  {
    question: "Is it possible to change the menu after being a franchisee?",
    answer:
      "No, the menu change option can not be taken independently as a franchisee; in fact, it is crucial to protect the integrity of the franchisor.",
  },
  {
    question: "How does the franchisor provide any help to the franchisee?",
    answer:
      "The franchisor basically helps the franchisee with the selection of a specific site, along with staff training and interior design layout.",
  },
  {
    question: "Does the franchisor help in the staff recruitment process?",
    answer:
      "The franchisor helps in the staff recruitment process in terms of providing job descriptions, along with helping in the staff training process, although the day-to-day hiring can be handled by the franchisee itself.",
  },
  {
    question:
      "What minimum financial investment is required to be a part of Antera’s family as a franchisee?",
    answer:
      "To get the detailed financial investment amount for being our franchisee, you can simply contact us, and we’ll make sure to guide you in the right manner.",
  },
  {
    question: "Can freshers become part of an Indian restaurant as a franchisee?",
    answer:
      "Yes, freshers can be part of an Indian restaurant as a franchisee; however, they need to consider their financial investment first, along with space and legal requirements, before starting.",
  },
  {
    question: "Are there any fees which need to be paid to the franchisor?",
    answer:
      "Yes, there's a one-time fee that needs to be paid to the franchisor, and it is usually mentioned beforehand only.",
  },
];
