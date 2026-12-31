import "./styles.css";
import { startNeuralField } from "./neural.js";
import { playHeroDraft, setupDemos } from "./demos.js";

document.documentElement.classList.add("js");

const EMAIL = "grassoaisolutions@gmail.com";

function setupNav() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    });
  });
}

function setupReveals() {
  const items = document.querySelectorAll(".reveal");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach((item) => observer.observe(item));
}

function setupCounters() {
  const counters = document.querySelectorAll("[data-count]");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const showFinal = (node) => {
    const target = Number(node.dataset.count);
    const prefix = node.dataset.prefix || "";
    node.textContent = `${prefix}${target}`;
  };

  if (reduced || !("IntersectionObserver" in window)) {
    counters.forEach(showFinal);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        observer.unobserve(node);
        const target = Number(node.dataset.count);
        const prefix = node.dataset.prefix || "";
        node.textContent = `${prefix}0`;
        const start = performance.now();
        const duration = 900;
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const value = Math.round(target * (1 - (1 - t) ** 3));
          node.textContent = `${prefix}${value}`;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.5 }
  );
  counters.forEach((node) => observer.observe(node));
}

function setupCopyEmail() {
  const button = document.getElementById("copy-email");
  const status = document.getElementById("copy-status");
  if (!button || !status) return;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      status.textContent = "Email copied.";
    } catch {
      status.textContent = EMAIL;
    }
  });
}

function lazyStartHero() {
  const canvas = document.getElementById("neural-canvas");
  const start = () => startNeuralField(canvas);
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 600 });
  } else {
    window.setTimeout(start, 80);
  }
}

setupNav();
setupReveals();
setupCounters();
setupCopyEmail();
setupDemos();
lazyStartHero();
playHeroDraft();
