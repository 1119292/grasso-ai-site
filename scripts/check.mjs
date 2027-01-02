// Site checks for the live studio site (adapted from GPT's cinematic-2027 scripts/check.mjs).
// Run: npm test   and, after npm run build:  npm run test:dist
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const pages = {
  "website-audit": ["$129", "audit-home.jpg", "audit-card.jpg"],
  "google-business-profile": ["$179", "Fictional example"],
  "small-business-web-design": ["$900", "$99", "$349"],
};
const sourceFiles = ["src/service.css", ...Object.keys(pages).map(slug => slug + "/index.html"), "index.html", "src/main.js", "src/demos.js", "src/light.js", "src/orbit.js", "src/styles.css"];

// Claims and names that must never appear.
const banned = [
  [/\bquantum\b/i, "quantum claim"],
  [/\bopenai\b/i, "OpenAI mention"],
  [/\bchatgpt\b/i, "ChatGPT mention"],
  [/\bgrok\b/i, "Grok mention"],
  [/\bxai\b/i, "xAI mention"],
  [/\belon\b/i, "vendor founder mention"],
  [/checked by a human/i, "human-review claim"],
  [/human quality check/i, "human-review claim"],
  [/reviewed by a person/i, "human-review claim"],
  [/built by ai\.\s*checked by/i, "old human-review heading"],
  [/reputation autopilot/i, "old product name (use AI Review Autopilot)"],
  [/social media content pack/i, "scrapped service"],
  [/employee procedure guide/i, "scrapped service"],
  [/website faq chatbot/i, "scrapped service"],
  [/\bsingularity\b/i, "scrapped item"],
  [/\bsurge\b/i, "scrapped item"],
  [/most popular/i, "unsubstantiated popularity claim"],
  [/\btestimonials?\b/i, "testimonial"],
  [/watch it work live/i, "implies a live AI demo"],
  [/yesterday:.{0,40}today:/i, "unmeasured before/after timing claim"],
  [/human:\s*\d/i, "unmeasured human vs AI counter"],
  [/147 Fordway/i, "street address (site shows city only)"],
];

let failed = false;
const fail = (msg) => { console.error("FAIL: " + msg); failed = true; };

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(html|js|css|md|txt|xml|webmanifest)$/.test(name)) out.push(p);
  }
  return out;
}

const distMode = process.env.CHECK_DIST === "1";
const files = distMode ? walk("dist") : sourceFiles;
for (const file of files) {
  if (!existsSync(file)) { fail("missing file " + file); continue; }
  const text = readFileSync(file, "utf8");
  for (const [pattern, why] of banned) {
    if (pattern.test(text)) fail(why + " (" + pattern + ") in " + file);
  }
}

const htmlPath = distMode ? "dist/index.html" : "index.html";
const html = existsSync(htmlPath) ? readFileSync(htmlPath, "utf8") : "";

const required = [
  "$900",
  "$99/month",
  "Delivered by AI, quality-checked before delivery.",
  "AI Review Autopilot",
  "Fixed price. No contracts.",
  "14 days of free fixes.",
  "Not tax advice; review with your tax professional.",
  "We help you find and prepare; we don't guarantee awards or arrange loans.",
  'rel="canonical" href="https://grassoaisolutions.com/"',
  'property="og:image" content="https://grassoaisolutions.com/og.jpg"',
  "application/ld+json",
  '"LocalBusiness"',
  'rel="manifest"',
  "apple-mobile-web-app-capable",
  'serviceWorker.register("/sw.js")',
  "grasso-front-desk.onrender.com/widget.js",
  'id="header-brand-size"',
  "Derry, NH",
];
for (const needle of required) {
  if (!html.includes(needle)) fail("missing required copy, SEO or feature: " + needle);
}

// Approved prices that must stay on the page.
for (const price of ["$79", "$129", "$99", "$179", "$349", "Cybersecurity checkup", "Expense &amp; deduction organizer", "Grants &amp; funding finder", "AI &amp; office automation", "$499/month", "$1,499 setup + $1,199/month", "$2,500/month", "30% off their first 3 months"]) {
  if (!html.includes(price)) fail("missing approved offer or price: " + price);
}

// Coming Soon cards must not be buyable: only a waitlist link.
for (const id of ["ai-front-desk", "reputation-autopilot"]) {
  const start = html.indexOf('id="' + id + '"');
  if (start < 0) { fail("missing Coming soon card " + id); continue; }
  const end = html.indexOf("</article>", start);
  const card = html.slice(start, end);
  if (!/Join the waitlist/.test(card)) fail(id + " has no waitlist link");
  if (/btn-primary|Start a project|Buy|Order now|Checkout/i.test(card)) fail(id + " looks buyable");
  const links = [...card.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  if (links.some((h) => !/^mailto:grassoaisolutions@gmail\.com\?subject=Waitlist/.test(h))) fail(id + " has a non-waitlist link: " + links.join(", "));
}

// Office automation is custom quote only: no price on its card.
{
  const start = html.indexOf('id="offer-inbox"');
  const end = html.indexOf("</article>", start);
  if (start < 0) fail("missing AI & office automation card");
  else if (/\$\d/.test(html.slice(start, end))) fail("AI & office automation shows a price; it is custom quote only");
}

const map = readFileSync(distMode ? "dist/sitemap.xml" : "public/sitemap.xml", "utf8");
const territory = "New Hampshire, Maine and Vermont";
if (!html.split("</head>")[0].includes(territory) || !html.split("</head>")[1]?.includes(territory))
  fail("missing homepage service area");
const documents = [html];
for (const [slug, required] of Object.entries(pages)) {
  const path = join(distMode ? "dist" : ".", slug, "index.html");
  if (!existsSync(path)) { fail("missing " + path); continue; }
  const page = readFileSync(path, "utf8");
  documents.push(page);
  const url = "https://grassoaisolutions.com/" + slug + "/";
  if (!map.includes("<loc>" + url + "</loc>") || !html.includes('href="/' + slug + '/"'))
    fail("missing sitemap entry or homepage link for " + slug);
  for (const needle of [...required, territory, "Derry, NH", 'rel="canonical" href="' + url + '"', "mailto:grassoaisolutions@gmail.com?subject="])
    if (!page.includes(needle)) fail(path + " missing " + needle);
  if ((page.match(/<h1\b/g) || []).length !== 1) fail(path + " needs one main heading");
  const schema = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  try { JSON.parse(schema?.[1]); } catch { fail(path + " missing or invalid structured data"); }
}
if (/Southern (NH|New Hampshire)/i.test(documents.join(" "))) fail("obsolete service area");

// No security guarantees: no one can honestly promise protection from hackers.
{
  const text = documents.join(" ").replace(/<[^>]+>/g, " ");
  const bad = /(guarantee[ds]?|100%|fully|completely|totally)\s+(safe|secure|hack-?proof|protected)|(secure|safe|security|hack-?proof)[^.]{0,40}guarantee|unhackable|hack-?proof/i;
  const m = text.match(bad);
  if (m) fail("security guarantee wording is not allowed: " + m[0].trim());
}

// No ranking or AI-mention promises: we can't control Google or AI answers.
// Scans visible text, JSON-LD, meta content, alt/title/aria-label text on every page.
// Only exact approved disclaimer sentences are exempt (no blanket negation pass).
{
  const approvedDisclaimers = [
    "We don't guarantee rankings.",
    "We can't promise AI answers will mention you.",
    "We don't promise rankings or that AI answers will mention you.",
  ];
  const norm = (t) => t.replace(/[\u2018\u2019\u201B\u2032]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/&#39;|&apos;|&rsquo;|&lsquo;/gi, "'").replace(/&amp;/gi, "&").replace(/&[a-z#0-9]+;/gi, " ");
  const attrs = (h) => [...h.matchAll(/\b(?:content|alt|title|aria-label)\s*=\s*("([^"]*)"|'([^']*)')/gi)].map((m) => m[2] ?? m[3]).join(" . ");
  let text = norm(documents.map((h) => h.replace(/<[^>]+>/g, " ") + " . " + attrs(h)).join(" . ")).replace(/\s+/g, " ");
  for (const d of approvedDisclaimers) text = text.split(d).join(" . ");
  const promise = [
    /guarantee[ds]?\b[^.!?]{0,60}\b(rank|ranking|first page|page one|top (of|spot|results)|#\s?1|number one|mention|cite|recommend)/i,
    /(\brank|\branking|\bfirst page|\bpage one|#\s?1|\bnumber one)[^.!?]{0,40}guarantee/i,
    /(#\s?1|number one|no\.\s?1)\s+(on|in)\s+(google|search|maps|bing)/i,
    /(\bnumber one|#\s?1|\btop)\s+(spot|ranking|position|result)s?\b/i,
    /\b(first page|page one|top) of (google|search|bing)/i,
    /\b(we will|we'll|you will|you'll|will)\s+(rank|get you to|put you (at|on)|be)\s+(#\s?1|number one|first|on (the )?(first page|page one)|at the top)/i,
    /\b(ai|chatgpt|gemini|google)[^.!?]{0,30}\b(answers?|overviews?|assistants?|tools?|search)?\s*(will|are going to)\s+(mention|cite|recommend|name|feature|list)\b/i,
  ];
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const hit = promise.find((re) => re.test(sentence));
    if (hit) fail("ranking or AI-mention promise is not allowed: " + sentence.trim().slice(0, 140));
  }
}

if (/grasso-ai-solutions\.onrender\.com/.test(html)) fail("old onrender.com site URL present (domain is grassoaisolutions.com)");

if (distMode) {
  for (const file of [
    "dist/robots.txt",
    "dist/sitemap.xml",
    "dist/google11fe7e00367b55f7.html",
    "dist/b95229aad303186ecdb7783fd65e09b1.txt",
    "dist/manifest.webmanifest",
    "dist/sw.js",
    "dist/icon-192.png",
    "dist/icon-512.png",
    "dist/index.html",
  ]) {
    if (!existsSync(file)) fail("missing build file " + file);
  }
}

if (failed) process.exit(1);
console.log(distMode ? "dist check passed" : "check passed");
