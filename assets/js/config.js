/*
 * ============================================================
 *  BUSINESS CONFIGURATION  -  the only file you normally edit
 * ============================================================
 *  Rules built into the template:
 *   - Leave a field empty ("" or null) and whatever depends on it is hidden.
 *   - Only put VERIFIED facts in "stats" and genuine customer reviews in "reviews".
 *   - Items marked  sample: true  show a "Sample" badge. Remove them when you add real photos.
 *
 *  Everything below is PLACEHOLDER data so you can see how the template works.
 */
window.SITE_CONFIG = {

  /* ---------- Basic information ---------- */
  business: {
    name: "Your Business Name",
    // one of: retail, clothing, printing, restaurant, salon, photography,
    //         repair, construction, education, professional, other
    category: "professional",
    tagline: "Your tagline goes here",
    description: "Write two or three honest sentences about what your business does and who it serves.",
    logo: "assets/img/logo.svg",          // square or wide logo; "" shows the name only
    favicon: "assets/img/favicon.svg",
    ogImage: "assets/img/hero.svg",         // image shown when the link is shared
    siteUrl: "",                            // final public URL, e.g. "https://example.com" (used in SEO data)
    established: "",                        // e.g. "2016" - optional
    registration: ""                        // e.g. "Reg. No. 12345" - optional
  },

  /* ---------- Look & feel ---------- */
  theme: "dark",                            // "dark" or "light"
  brand: {
    accent: "",                             // leave "" to use the category preset colour
    accent2: ""
  },

  /* ---------- Hero ---------- */
  hero: {
    headline: "",                           // "" = category preset headline
    image: "assets/img/hero.svg",
    imageAlt: "Placeholder hero image - replace with a photo of your business",
    imageIsSample: true,                    // set false once you use a real photo
    primaryCta:   { label: "", target: "#services" },   // "" label = preset label
    secondaryCta: { label: "Contact Us", target: "#contact" },
    // Small floating glass cards. Delete the array to hide them.
    cards: [
      { icon: "pin",   title: "Visit us",     text: "{city}" },
      { icon: "clock", title: "Opening hours", text: "{todayHours}" }
    ]
  },

  /* ---------- Contact ---------- */
  contact: {
    phone: "+1 555 010 0100",
    phone2: "",
    whatsapp: "15550100100",                // digits only, with country code, no +
    whatsappMessage: "Hello, I found you on your website and would like to ask something.",
    email: "hello@example.com",
    address: "123 Example Street",
    city: "Your City",
    district: "",
    country: "",
    mapsUrl: "",                            // link that opens the place in Google Maps
    mapsEmbedUrl: "",                       // src of the Google Maps "Embed a map" iframe
    lat: null,                              // optional coordinates, e.g. 6.9271
    lng: null
  },
  // Optional contact form. Without "endpoint" the form opens the visitor's email app
  // (it never pretends a message was sent). See README for Formspree setup.
  form: { enabled: true, endpoint: "" },

  /* ---------- Online presence ---------- */
  social: {
    facebook: "", instagram: "", tiktok: "", youtube: "", linkedin: "",
    website: ""                              // an existing website, optional
  },

  /* ---------- Opening hours ---------- */
  hours: {
    // 24h "HH:MM". Use closed: true for closed days.
    days: [
      { day: "Monday",    open: "09:00", close: "17:00" },
      { day: "Tuesday",   open: "09:00", close: "17:00" },
      { day: "Wednesday", open: "09:00", close: "17:00" },
      { day: "Thursday",  open: "09:00", close: "17:00" },
      { day: "Friday",    open: "09:00", close: "17:00" },
      { day: "Saturday",  open: "09:00", close: "13:00" },
      { day: "Sunday",    closed: true }
    ],
    special: [],                            // e.g. [{ label: "Public holidays", text: "Closed" }]
    temporaryClosure: ""                    // e.g. "Closed for renovation until 5 March." shows a banner
  },

  /* ---------- Verified statistics (leave null to hide) ---------- */
  stats: {
    googleRating: null,                     // e.g. 4.8
    googleReviews: null,                    // e.g. 126
    customers: null,
    completedProjects: null,
    yearsExperience: null
  },

  /* ---------- About (each part is optional) ---------- */
  about: {
    image: "",
    intro: "",
    story: "",
    mission: "",
    vision: "",
    experience: "",
    values: [],                             // [{ title: "Honesty", text: "..." }]
    whyChooseUs: []                         // [{ title: "...", text: "..." }]
  },

  /* ---------- Services (unlimited) ---------- */
  services: [
    {
      name: "Service one",
      category: "Category A",
      short: "A one-line description of this service.",
      details: "A longer description shown when a visitor opens this service.",
      image: "assets/img/service-1.svg",
      price: "",                            // e.g. "From $25"
      duration: "",                         // e.g. "45 min"
      availability: "Available",            // "" hides it
      sample: true
    },
    {
      name: "Service two",
      category: "Category A",
      short: "A one-line description of this service.",
      details: "A longer description shown when a visitor opens this service.",
      image: "assets/img/service-2.svg",
      price: "", duration: "", availability: "Available", sample: true
    },
    {
      name: "Service three",
      category: "Category B",
      short: "A one-line description of this service.",
      details: "A longer description shown when a visitor opens this service.",
      image: "assets/img/service-3.svg",
      price: "", duration: "", availability: "By appointment", sample: true
    }
  ],

  /* ---------- Gallery / portfolio ---------- */
  gallery: {
    items: [
      { src: "assets/img/gallery-1.svg", alt: "Sample image 1", category: "Sample", sample: true },
      { src: "assets/img/gallery-2.svg", alt: "Sample image 2", category: "Sample", sample: true },
      { src: "assets/img/gallery-3.svg", alt: "Sample image 3", category: "Other",  sample: true },
      { src: "assets/img/gallery-4.svg", alt: "Sample image 4", category: "Other",  sample: true },
      { src: "assets/img/gallery-5.svg", alt: "Sample image 5", category: "Sample", sample: true },
      { src: "assets/img/gallery-6.svg", alt: "Sample image 6", category: "Other",  sample: true }
    ]
  },

  /* ---------- Genuine customer reviews only ---------- */
  reviews: {
    profileUrl: "",                         // your Google Business Profile / review link
    items: []
    // Example (copy real reviews only):
    // { name: "Customer Name", rating: 5, text: "Exact review text", date: "2025-03-14", photo: "" }
  }
};
