import { readFileSync, existsSync } from "node:fs";
import { SERVICES } from "../src/data.js";

const files = [
  "index.html",
  "src/main.js",
  "src/data.js",
  "src/demo.js",
  "src/assistant.js",
  "src/world.js",
  "src/styles.css",
  "COPY.md",
];

const banned = [
  /\bquantum\b/i,
  /\bopenai\b/i,
  /\bchatgpt\b/i,
  /\bgrok\b/i,
  /\bxai\b/i,
  /\belon\b/i,
  /human:\s*\d/i,
  /monthly plan/i,
];

let failed = false;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const pattern of banned) {
    if (pattern.test(text)) {
      console.error(`Banned phrase ${pattern} in ${file}`);
      failed = true;
    }
  }
}

const html = readFileSync("index.html", "utf8");
for (const needle of [
  "Weeks of work. Done before lunch.",
  "Give it a job. Watch it finish.",
  "Choose your agents.",
  "Built by AI. Checked by a human.",
  "The person behind the agents.",
  "The future isn't coming. It's hiring.",
  "Ask our AI assistant",
  "147 Fordway Ext",
  "rel=\"canonical\"",
  "application/ld+json",
]) {
  if (!html.includes(needle)) {
    console.error(`Missing required copy or SEO: ${needle}`);
    failed = true;
  }
}

const prices = [79, 129, 99, 179, 149, 229, 199, 249, 299, 349];
for (const price of prices) {
  if (!SERVICES.some((service) => service.price === price)) {
    console.error(`Missing service price ${price}`);
    failed = true;
  }
}

if (process.env.CHECK_DIST === "1") {
  for (const file of [
    "dist/robots.txt",
    "dist/sitemap.xml",
    "dist/google11fe7e00367b55f7.html",
    "dist/b95229aad303186ecdb7783fd65e09b1.txt",
    "dist/evan-owner-photo.jpg",
    "dist/index.html",
  ]) {
    if (!existsSync(file)) {
      console.error(`Missing build file ${file}`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log("check passed");
