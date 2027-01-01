export const EMAIL = "grassoaisolutions@gmail.com";
export const FORM_ENDPOINT = "https://formsubmit.co/ajax/grassoaisolutions@gmail.com";

export const SERVICES = [
  {
    id: "local-visibility-bundle",
    name: "Local Visibility Bundle",
    price: 349,
    category: "Best value",
    featured: true,
    superpower: "Get found on Google, fix what's slowing your website, and answer every review. Three agents, one launch.",
    includes:
      "Google Business Profile setup and optimization, a website speed and SEO audit, and up to 10 custom Google review replies. Includes two Google Business Profile posts. You approve and publish.",
    disclaimer: "",
    subject: "Local Visibility Bundle ($349)",
  },
  {
    id: "review-replies",
    name: "Google review replies (up to 10) + 1 business post",
    price: 79,
    category: "Get noticed",
    featured: false,
    superpower: "Turns recent reviews into reply drafts and one business post for you to approve.",
    includes: "Up to 10 custom review replies and one Google Business Profile post. You approve the drafts and publish them.",
    disclaimer: "",
    subject: "Google review replies + 1 business post ($79)",
  },
  {
    id: "seo-audit",
    name: "Website speed & SEO audit",
    price: 129,
    category: "Get noticed",
    featured: false,
    superpower: "Scans speed and on-page SEO, then lists fixes in plain English.",
    includes: "A free-tool scan with PageSpeed, Lighthouse, and on-page SEO, plus a plain-English fix list.",
    disclaimer: "",
    subject: "Website speed & SEO audit ($129)",
  },
  {
    id: "spreadsheet-cleanup",
    name: "Spreadsheet cleanup",
    price: 99,
    category: "Keep work moving",
    featured: false,
    superpower: "Standardizes one CSV, organizes columns, and flags possible duplicates.",
    includes: "Standardize one CSV, organize the columns, and flag possible duplicates.",
    disclaimer: "",
    subject: "Spreadsheet cleanup ($99)",
  },
  {
    id: "gbp-setup",
    name: "Google Business Profile setup",
    price: 179,
    category: "Get noticed",
    featured: false,
    superpower: "Writes profile text, categories, services, a photos checklist, and one post.",
    includes: "Complete profile text, categories, services, a photos checklist, and one post.",
    disclaimer: "",
    subject: "Google Business Profile setup ($179)",
  },
  {
    id: "cybersecurity-checkup",
    name: "Cybersecurity checkup",
    price: 149,
    category: "Check and organize",
    featured: false,
    superpower: "Checks public SSL, headers, email authentication, and a password checklist.",
    includes:
      "An outside-only check of website SSL and headers, email SPF/DKIM/DMARC, a public breach check, and a password/2FA checklist. No logging into client devices.",
    disclaimer: "",
    subject: "Cybersecurity checkup ($149)",
  },
  {
    id: "expense-organizer",
    name: "Expense & deduction organizer",
    price: 149,
    category: "Check and organize",
    featured: false,
    superpower: "Sorts receipts and bank exports into categories for your tax professional.",
    includes:
      "Sort client-supplied receipts and bank exports, up to 3 months, into categories and flag possible deductions for your accountant. No tax filing.",
    disclaimer: "Not tax advice; review with your tax professional.",
    subject: "Expense & deduction organizer ($149)",
  },
  {
    id: "social-pack",
    name: "Social media content pack",
    price: 229,
    category: "Get noticed",
    featured: false,
    superpower: "Drafts 12 posts with captions, simple graphics, and a one-month calendar.",
    includes: "Twelve posts with captions and simple graphics, plus a one-month calendar.",
    disclaimer: "",
    subject: "Social media content pack ($229)",
  },
  {
    id: "grants-finder",
    name: "Grants & funding finder",
    price: 199,
    category: "Check and organize",
    featured: false,
    superpower: "Builds a sourced shortlist of grants and programs, plus an application checklist.",
    includes:
      "A sourced shortlist of grants and SBA and NH programs you may qualify for, plus an application checklist. We do not broker loans.",
    disclaimer: "We help you find and prepare; we don't guarantee awards or arrange loans.",
    subject: "Grants & funding finder ($199)",
  },
  {
    id: "procedure-guide",
    name: "Employee procedure guide",
    price: 249,
    category: "Keep work moving",
    featured: false,
    superpower: "Writes a step-by-step guide and checklist for one recurring task.",
    includes: "A step-by-step guide and checklist for one recurring task.",
    disclaimer: "",
    subject: "Employee procedure guide ($249)",
  },
  {
    id: "faq-chatbot",
    name: "Website FAQ chatbot",
    price: 299,
    category: "Keep work moving",
    featured: false,
    superpower: "Adds a rule-based FAQ and lead-capture widget to your site.",
    includes: "A rule-based FAQ and lead-capture widget on your site. No paid AI API.",
    disclaimer: "",
    subject: "Website FAQ chatbot ($299)",
  },
];

export const CUSTOM_OFFERS = [
  {
    id: "automation",
    name: "AI & office automation",
    blurb: "Repetitive office work, organized into a clearer routine your team can keep using.",
    subject: "AI & office automation quote",
  },
  {
    id: "websites",
    name: "Websites & small apps",
    blurb: "A site or small tool built to bring in inquiries and make everyday work simpler.",
    subject: "Websites & small apps quote",
  },
  {
    id: "leads",
    name: "Lead research & scheduling",
    blurb: "Research and scheduling help for the follow-up work that piles up during the week.",
    subject: "Lead research & scheduling quote",
  },
];

export const FAQS = [
  {
    q: "How do we get started?",
    a: "Send a public link or describe one task. We agree on the deliverable, timing, and price first.",
  },
  {
    q: "How is custom work priced?",
    a: "Custom pricing depends on scope. Fixed-price services are listed above.",
  },
  {
    q: "Do you need passwords for a sample?",
    a: "No. Samples do not need passwords. A public link or a short description of one task is enough to start the conversation.",
  },
  {
    q: "Who approves the work?",
    a: "Every order runs through an AI agent team and then a human quality check. Nothing goes live until you approve it.",
  },
  {
    q: "Who publishes review replies?",
    a: "For the review-reply package, you approve the drafts and publish them. Nothing goes live until you have reviewed it.",
  },
  {
    q: "How fast is turnaround?",
    a: "Timing depends on the task and is agreed before work begins. The live demo on this page times only the fictional in-browser sample.",
  },
];

export function mailto(subject) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export function formatPrice(price) {
  return `$${price}`;
}
