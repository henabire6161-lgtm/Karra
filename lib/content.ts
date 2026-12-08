/**
 * Karra website content model.
 *
 * Everything the admin panel can edit lives in `SiteContent`. The values in
 * `defaultContent` are what the site shows until something is saved from
 * /admin, and they also act as the template used to validate saved content
 * (see lib/normalize.ts), so every array below must keep at least one item.
 *
 * Titles support two light formatting rules:
 *   - a new line becomes a line break
 *   - text wrapped in *asterisks* is shown in the italic accent style
 */

export type Link = { label: string; href: string };

export type Solution = {
  id: string;
  name: string;
  shortName: string;
  kicker: string;
  description: string;
  image: string;
  imageAlt: string;
  services: string[];
  footprint: string;
};

export type TeamMember = {
  name: string;
  role: string;
  experience: string;
  detail: string;
  phone: string;
  email: string;
  showInContact: boolean;
};

export type TextItem = { title: string; text: string };

export const featureIcons = [
  "clipboard-check",
  "smartphone",
  "shield-check",
  "file-check",
  "bar-chart",
  "map-pin",
  "users",
  "sparkles",
] as const;
export type FeatureIcon = (typeof featureIcons)[number];

export type SiteContent = {
  settings: {
    logoText: string;
    logoImage: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    ogDescription: string;
  };
  theme: {
    deep: string;
    deepest: string;
    gold: string;
    green: string;
    bright: string;
    mint: string;
    charcoal: string;
    grey: string;
    paper: string;
  };
  nav: {
    links: Link[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    copy: string;
    image: string;
    primaryCta: Link;
    secondaryCta: Link;
    keywords: string[];
    scrollLabel: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    paragraphs: string[];
    linkLabel: string;
    image: string;
    imageAlt: string;
    photoNote: string;
    ribbonLabel: string;
    ribbonTitle: string;
    ribbonText: string;
  };
  who: {
    eyebrow: string;
    title: string;
    intro: string;
    stats: { value: string; label: string }[];
  };
  team: TeamMember[];
  solutionsSection: {
    eyebrow: string;
    title: string;
    intro: string;
  };
  solutions: Solution[];
  why: {
    eyebrow: string;
    title: string;
    subtitle: string;
    linkLabel: string;
    items: TextItem[];
  };
  digital: {
    eyebrow: string;
    title: string;
    lead: string;
    features: { icon: FeatureIcon; title: string; text: string }[];
    ctaLabel: string;
    caption: string;
  };
  approach: {
    eyebrow: string;
    title: string;
    intro: string;
    steps: TextItem[];
    note: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    intro: string;
    formIntro: string;
    interestOptions: string[];
    successMessage: string;
  };
  footer: {
    description: string;
    tagline: string;
    copyrightName: string;
    bottomLine: string;
  };
};

export const defaultContent: SiteContent = {
  settings: {
    logoText: "KARRA",
    logoImage: "",
    metaTitle: "Karra Solutions | Practical Solutions. Sustainable Growth.",
    metaDescription:
      "Karra Solutions connects businesses, properties and agricultural value chains through practical solutions designed for Ethiopia.",
    keywords: [
      "Karra Solutions",
      "market solutions Ethiopia",
      "property management Ethiopia",
      "Agri Linkages Ethiopia",
    ],
    ogDescription:
      "Market execution, owner side property management and agricultural linkages in Ethiopia.",
  },
  theme: {
    deep: "#0b3b30",
    deepest: "#082d25",
    gold: "#f4b223",
    green: "#147a5c",
    bright: "#22a86b",
    mint: "#edf5f0",
    charcoal: "#17241f",
    grey: "#56655f",
    paper: "#fbfaf7",
  },
  nav: {
    links: [
      { href: "#home", label: "Home" },
      { href: "#about", label: "About us" },
      { href: "#who-we-are", label: "Who we are" },
      { href: "#solutions", label: "Our solutions" },
      { href: "#approach", label: "Our approach" },
      { href: "#contact", label: "Contact" },
    ],
    ctaLabel: "Let’s talk",
    ctaHref: "#contact",
  },
  hero: {
    eyebrow: "A multi sector solutions partner · Ethiopia",
    title: "Practical solutions.\n*Sustainable growth.*",
    copy: "We connect businesses, markets, properties and agricultural value chains through practical solutions designed to create lasting value.",
    image: "/images/market-solutions.png",
    primaryCta: { label: "Explore our solutions", href: "#solutions" },
    secondaryCta: { label: "Let’s talk", href: "#contact" },
    keywords: ["MARKETS", "ASSETS", "VALUE CHAINS"],
    scrollLabel: "Scroll to discover",
  },
  about: {
    eyebrow: "About Karra",
    title: "Connecting opportunity.\n*Delivering solutions.*",
    lead: "One partner, working across the details that make growth possible.",
    paragraphs: [
      "Karra brings together market execution, owner side property management and agricultural linkages. We help clients solve operational challenges, care for valuable assets and build stronger connections between producers and buyers.",
      "Every engagement starts with a clear scope and is supported by practical oversight, evidence from the work and transparent reporting.",
    ],
    linkLabel: "How we work",
    image: "/images/property-solutions.png",
    imageAlt: "Modern building and well cared for property grounds in Addis Ababa",
    photoNote: "Ethiopia · Local insight, practical delivery",
    ribbonLabel: "Our shared standard",
    ribbonTitle: "Different sectors.\nA shared standard.",
    ribbonText:
      "Clear responsibilities, measured work and a single point of accountability carry through every division.",
  },
  who: {
    eyebrow: "Who we are",
    title: "Experience close\n*to the work.*",
    intro:
      "Karra’s leaders bring practical experience from consumer goods, property operations, finance, agribusiness and digital delivery.",
    stats: [
      { value: "10+ years", label: "FMCG sales and trade marketing" },
      { value: "15+ years", label: "Agribusiness and food systems" },
    ],
  },
  team: [
    {
      name: "Robel Biniyam",
      role: "Managing Partner · Market Solutions",
      experience: "10+ years in FMCG sales and trade marketing",
      detail:
        "Worked as Field Manager at Smollan for the Unilever Ethiopia account and as Regional Sales Manager at Wilmar International. He also worked at National Cement. His property experience includes construction project administration, including the AU Peace and Security Building.",
      phone: "+251 963 040 048",
      email: "robel@karra.com",
      showInContact: true,
    },
    {
      name: "Sinshaw Alemu",
      role: "Managing Partner · Agri Linkages",
      experience: "15+ years in agribusiness and food systems",
      detail:
        "Led barley sourcing for Meta Abo Brewery and supported the commercialization cluster strategy at ATA, including local wheat sourcing.",
      phone: "+251 904 063 395",
      email: "sinshaw@karra.com",
      showInContact: true,
    },
    {
      name: "Zerihun Takele",
      role: "Director · Finance and Administration",
      experience: "Finance and tax auditing since 2012",
      detail:
        "Works across IFRS compliance, internal controls and tax advisory, and leads audit teams for corporate clients.",
      phone: "",
      email: "zerihun@karra.com",
      showInContact: false,
    },
    {
      name: "Henok Berhanu Kebede",
      role: "Business Development and Digital Director",
      experience: "Business development, client relationships and digital delivery",
      detail:
        "Leads business development, client relationships and the Karaa digital platform, and coordinates work across Karra Group companies.",
      phone: "0954346161",
      email: "henok@karra.com",
      showInContact: true,
    },
  ],
  solutionsSection: {
    eyebrow: "Our solutions",
    title: "Three ways to\n*move work forward.*",
    intro:
      "Focused expertise for the moments that matter, where a brand meets its customer, an owner protects an asset, or a producer connects with a market.",
  },
  solutions: [
    {
      id: "market",
      name: "Market Solutions",
      shortName: "Market",
      kicker: "At the point of purchase",
      description:
        "Make products available, visible and chosen, from the first launch to the everyday shelf.",
      image: "/images/market-solutions.png",
      imageAlt: "Field merchandiser checking product visibility in a contemporary supermarket",
      services: [
        "Merchandising and retail visibility",
        "Field sales and distribution support",
        "Product launch and market entry",
        "Brand activation and experiential marketing",
        "Trade fairs, audits and market intelligence",
        "Trade promotions and retailer engagement",
      ],
      footprint: "Market hubs: Addis Ababa · Bahir Dar · Mekelle · Adama",
    },
    {
      id: "property",
      name: "Property Solutions",
      shortName: "Property",
      kicker: "On the owner’s side",
      description:
        "Protect property value with hands on management, careful maintenance and clear owner reporting.",
      image: "/images/property-solutions.png",
      imageAlt: "Contemporary residential building in Addis Ababa with a property manager on site",
      services: [
        "Leasing and tenant management",
        "Rent collection and financial administration",
        "Facilities, maintenance and repairs",
        "Building and common area management",
        "Handover and owner representation",
        "Full management or tailored packages",
      ],
      footprint: "Based in Addis Ababa · Serving owners at home and abroad",
    },
    {
      id: "agri",
      name: "Agri Linkages",
      shortName: "Agri Linkages",
      kicker: "From farm gate to market",
      description:
        "Connect organised producers with processors through workable contracts and stronger first mile links.",
      image: "/images/agri-linkages.png",
      imageAlt: "Ethiopian smallholder farmers and a field officer inspecting grain at collection",
      services: [
        "Market linkage facilitation",
        "Contract farming facilitation",
        "Agricultural supply chain development",
        "Rural logistics hub investment",
        "Sourcing diagnostics and feasibility studies",
        "Quality and traceability systems",
      ],
      footprint: "For processors · Farmer organisations · Investors and development partners",
    },
  ],
  why: {
    eyebrow: "Why Karra",
    title: "One group.\n*Three areas of expertise.*\nPractical results.",
    subtitle: "Set up to understand the brief, take responsibility for the work and make progress visible.",
    linkLabel: "Talk to our team",
    items: [
      {
        title: "Integrated expertise",
        text: "Three complementary teams cover market execution, property operations and agricultural value chains.",
      },
      {
        title: "Local market understanding",
        text: "Plans are shaped around Ethiopian operating conditions, channels and regional realities.",
      },
      {
        title: "Digital transparency",
        text: "A shared platform brings approvals, field evidence, progress and reporting into view.",
      },
      {
        title: "Tailored engagement",
        text: "Scope, service model and fees are structured around each client’s objectives.",
      },
      {
        title: "Accountable execution",
        text: "Written deliverables, clear responsibilities and measured work guide every engagement.",
      },
    ],
  },
  digital: {
    eyebrow: "Our digital advantage",
    title: "Visibility. Accountability.\n*Everything in one place.*",
    lead: "A shared Karaa platform gives clients a clearer view of approved services, work in progress and the evidence behind each update.",
    features: [
      { icon: "clipboard-check", title: "Approve with clarity", text: "Review scopes, activities and changes in one place." },
      { icon: "smartphone", title: "Follow progress", text: "See service status as field and operations teams deliver." },
      { icon: "shield-check", title: "Verify the work", text: "Photo and GPS verified evidence supports field activity updates." },
      { icon: "file-check", title: "Keep records together", text: "Access reports, statements and invoices where applicable." },
    ],
    ctaLabel: "Ask us for a dashboard demo",
    caption: "A single, private view of the services you approve.",
  },
  approach: {
    eyebrow: "Our approach",
    title: "From understanding\n*to execution.*",
    intro: "Every engagement is shaped around a clear scope, practical delivery and a useful feedback loop.",
    steps: [
      { title: "Understand", text: "We learn your objectives, constraints and operating context." },
      { title: "Design", text: "We shape a practical solution, define its scope and set measures." },
      { title: "Approve", text: "We agree on deliverables, timelines, budgets and responsibilities." },
      { title: "Execute", text: "The team delivers with appropriate supervision and field verification." },
      { title: "Report and improve", text: "We share progress, review what is working and identify next steps." },
    ],
    note: "Every engagement starts with a written scope: deliverables, locations, timeline, measures and fees.",
  },
  contact: {
    eyebrow: "Start a conversation",
    title: "Let’s build something\n*that creates value.*",
    intro:
      "Whether you are growing a brand, managing property or strengthening an agricultural supply chain, let’s explore how Karra can support your objectives.",
    formIntro: "Tell us a little about what you need.",
    interestOptions: ["Market Solutions", "Property Solutions", "Agri Linkages", "More than one division"],
    successMessage: "Thank you. Your enquiry has been sent and our team will get back to you shortly.",
  },
  footer: {
    description:
      "Connecting markets, managing assets and strengthening value chains through practical solutions.",
    tagline: "Practical solutions. Sustainable growth.",
    copyrightName: "Karra Solutions",
    bottomLine: "Practical solutions for lasting value.",
  },
};
