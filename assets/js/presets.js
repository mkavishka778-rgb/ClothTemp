/*
 * CATEGORY PRESETS
 * Default wording and colours per business category.
 * (All categories currently share the black / white / red / gray palette.)
 * Anything set in config.js overrides these. Add your own category by copying an entry.
 * Nothing here is business data - it is only labels and styling.
 */
window.CATEGORY_PRESETS = {
  retail: {
    label: "Retail Shop",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Quality products, chosen with care.",
    servicesLabel: "What we offer", galleryLabel: "In the store",
    primaryCta: "Explore Products", inquiry: "Ask about this"
  },
  clothing: {
    label: "Clothing Store",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Wear something that feels like you.",
    servicesLabel: "Collections", galleryLabel: "Lookbook",
    primaryCta: "View Collections", inquiry: "Ask about this"
  },
  printing: {
    label: "Printing Shop",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "From file to finished print.",
    servicesLabel: "Printing services", galleryLabel: "Print samples",
    primaryCta: "Explore Services", inquiry: "Request a quote"
  },
  restaurant: {
    label: "Restaurant & Cafe",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Good food, made to be shared.",
    servicesLabel: "Menu highlights", galleryLabel: "From our kitchen",
    primaryCta: "See the Menu", inquiry: "Ask or reserve"
  },
  salon: {
    label: "Beauty Salon",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Time set aside for you.",
    servicesLabel: "Treatments", galleryLabel: "Our work",
    primaryCta: "View Treatments", inquiry: "Book this"
  },
  photography: {
    label: "Photography Studio",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Moments, kept properly.",
    servicesLabel: "Sessions", galleryLabel: "Portfolio",
    primaryCta: "View Sessions", inquiry: "Check availability"
  },
  repair: {
    label: "Repair Service",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Fixed properly. Back in your hands.",
    servicesLabel: "Repairs we handle", galleryLabel: "Recent repairs",
    primaryCta: "Explore Services", inquiry: "Get a repair quote"
  },
  construction: {
    label: "Construction",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Built to specification. Built to last.",
    servicesLabel: "Our work", galleryLabel: "Projects",
    primaryCta: "Explore Services", inquiry: "Request a quote"
  },
  education: {
    label: "Education & Training",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Learn with guidance that fits you.",
    servicesLabel: "Courses", galleryLabel: "Campus & classes",
    primaryCta: "View Courses", inquiry: "Enquire about this course"
  },
  professional: {
    label: "Professional Services",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Clear advice. Careful work.",
    servicesLabel: "Services", galleryLabel: "Gallery",
    primaryCta: "Explore Services", inquiry: "Make an enquiry"
  },
  other: {
    label: "Business",
    accent: "#e5202e", accent2: "#8f0f18",
    headline: "Welcome.",
    servicesLabel: "Services", galleryLabel: "Gallery",
    primaryCta: "Explore Services", inquiry: "Enquire"
  }
};
