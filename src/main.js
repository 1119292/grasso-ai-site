import "./styles.css";
import { CUSTOM_OFFERS, FAQS, SERVICES, formatPrice, mailto } from "./data.js";
import { setupDemo } from "./demo.js";
import { setupAssistant } from "./assistant.js";
import { setupAudio } from "./audio.js";
import { shouldUsePoster, startWorld } from "./world.js";

document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (shouldUsePoster() || reducedMotion) {
  document.documentElement.classList.add("use-poster");
}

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

function renderServices() {
  const grid = document.getElementById("service-grid");
  const custom = document.getElementById("custom-grid");
  if (grid) {
    grid.replaceChildren(
      ...SERVICES.map((service) => {
        const card = document.createElement("article");
        card.className = `holo-card${service.featured ? " featured" : ""}`;
        if (service.featured) card.id = "local-visibility-bundle";
        card.innerHTML = `
          <div class="card-top">
            <p class="eyebrow">${service.category}</p>
            <p class="price-tag">${formatPrice(service.price)}</p>
          </div>
          <h3>${service.name}</h3>
          <p>${service.superpower}</p>
          <p>${service.includes}</p>
          ${service.disclaimer ? `<p class="disclaimer">${service.disclaimer}</p>` : ""}
          <a class="btn btn-primary magnetic" href="${mailto(service.subject)}">Deploy</a>
        `;
        return card;
      })
    );
  }
  if (custom) {
    custom.replaceChildren(
      ...CUSTOM_OFFERS.map((offer) => {
        const card = document.createElement("article");
        card.className = "holo-card";
        card.innerHTML = `
          <h3>${offer.name}</h3>
          <p>${offer.blurb}</p>
          <a class="btn btn-ghost magnetic" href="${mailto(offer.subject)}">Request a quote</a>
        `;
        return card;
      })
    );
  }
}

function renderFaq() {
  const list = document.getElementById("faq-list");
  if (!list) return;
  list.replaceChildren(
    ...FAQS.map((item, index) => {
      const details = document.createElement("details");
      if (index === 0) details.open = true;
      details.innerHTML = `<summary>${item.q}</summary><p>${item.a}</p>`;
      return details;
    })
  );
}

function setupInquiry() {
  const list = document.getElementById("pick-list");
  const summary = document.getElementById("pick-summary");
  const total = document.getElementById("pick-total");
  const mail = document.getElementById("pick-mail");
  if (!list || !summary || !total || !mail) return;

  list.replaceChildren(
    ...SERVICES.map((service) => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="checkbox" value="${service.id}" /> <span>${service.name} · ${formatPrice(service.price)}</span>`;
      return label;
    })
  );

  const update = () => {
    const selected = SERVICES.filter((service) =>
      list.querySelector(`input[value="${service.id}"]`)?.checked
    );
    if (!selected.length) {
      summary.innerHTML = "<li>None selected yet.</li>";
      total.textContent = "$0";
      mail.href = mailto("Start my first AI job");
      return;
    }
    summary.replaceChildren(
      ...selected.map((service) => {
        const li = document.createElement("li");
        li.textContent = `${service.name} · ${formatPrice(service.price)}`;
        return li;
      })
    );
    const sum = selected.reduce((acc, service) => acc + service.price, 0);
    total.textContent = formatPrice(sum);
    mail.href = mailto(`Start my first AI job: ${selected.map((service) => service.name).join(", ")}`);
  };

  list.addEventListener("change", update);
}

function setupReveals() {
  const items = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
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

function setupStory() {
  const lines = [...document.querySelectorAll(".story-line")];
  if (!lines.length) return;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    lines.forEach((line) => line.classList.add("is-lit"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add("is-lit");
      }
    },
    { threshold: 0.6 }
  );
  lines.forEach((line) => observer.observe(line));
}

function setupHeadline() {
  const title = document.getElementById("hero-title");
  if (!title || reducedMotion) return;
  const words = title.textContent.trim().split(/\s+/);
  title.setAttribute("aria-label", title.textContent.trim());
  title.replaceChildren(
    ...words.flatMap((word, index) => {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      span.setAttribute("aria-hidden", "true");
      return index < words.length - 1 ? [span, document.createTextNode(" ")] : [span];
    })
  );
}

function setupTilt() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  document.addEventListener("pointermove", (event) => {
    const card = event.target.closest?.(".holo-card, .owner-frame");
    document.querySelectorAll(".holo-card, .owner-frame").forEach((node) => {
      if (node !== card) node.style.transform = "";
    });
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
    card.style.transform = `rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
  });
}

function setupMagnetic() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".magnetic").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });
}

function setupCursor() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (!dot || !ring) return;
  let x = 0;
  let y = 0;
  let rx = 0;
  let ry = 0;
  window.addEventListener("pointermove", (event) => {
    x = event.clientX;
    y = event.clientY;
    dot.style.transform = `translate(${x}px, ${y}px)`;
  });
  const follow = () => {
    rx += (x - rx) * 0.18;
    ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(follow);
  };
  follow();
}

function setupOwnerPhoto() {
  const frame = document.getElementById("owner-frame");
  const img = frame?.querySelector("img");
  if (!frame || !img) return;
  const fail = () => frame.classList.add("is-missing");
  img.addEventListener("error", fail);
  if (img.complete && img.naturalWidth === 0) fail();
}

function setupMotionToggle(worldRef) {
  const button = document.getElementById("motion-toggle");
  if (!button) return;
  if (reducedMotion) {
    document.documentElement.classList.add("motion-paused");
    button.setAttribute("aria-pressed", "true");
    button.textContent = "Motion paused";
  }
  button.addEventListener("click", () => {
    const paused = document.documentElement.classList.toggle("motion-paused");
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Motion paused" : "Pause motion";
    if (paused) worldRef.current?.pause();
    else worldRef.current?.resume();
  });
}

async function setupSmoothScroll(worldRef) {
  if (reducedMotion) return;
  const [{ default: Lenis }, gsapModule, triggerModule] = await Promise.all([
    import("lenis"),
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  const gsap = gsapModule.default;
  const { ScrollTrigger } = triggerModule;
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -84 });
    });
  });

  ScrollTrigger.create({
    trigger: "#story",
    start: "top top",
    end: "+=120%",
    pin: window.innerWidth > 900,
    scrub: true,
  });

  const title = document.getElementById("hero-title");
  if (title) {
    gsap.from(title.querySelectorAll(".word"), {
      y: 18,
      opacity: 0.2,
      duration: 0.45,
      stagger: 0.08,
      ease: "power2.out",
    });
  }

  const updateWorld = () => {
    const max = Math.max(1, document.body.scrollHeight - window.innerHeight);
    worldRef.current?.setScroll(window.scrollY / max);
  };
  lenis.on("scroll", updateWorld);
  window.addEventListener("scroll", updateWorld, { passive: true });
}

function lazyStartWorld(worldRef) {
  const canvas = document.getElementById("world-canvas");
  const start = async () => {
    worldRef.current = await startWorld(canvas);
  };
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 900 });
  } else {
    window.setTimeout(start, 120);
  }
}

const worldRef = { current: null };

renderServices();
renderFaq();
setupInquiry();
setupNav();
setupReveals();
setupStory();
setupHeadline();
setupTilt();
setupCursor();
setupOwnerPhoto();
setupDemo();
setupAssistant();
setupAudio();
setupMotionToggle(worldRef);
setupMagnetic();
lazyStartWorld(worldRef);
setupSmoothScroll(worldRef);
