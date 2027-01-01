import { EMAIL, FAQS, FORM_ENDPOINT, SERVICES, mailto } from "./data.js";

const GREETING =
  "Hi, I'm the Grasso AI Solutions assistant. Ask me about our services, prices, or how we work. Please don't share passwords or private records here.";
const FALLBACK = "I can't confirm that. Email grassoaisolutions@gmail.com and Evan will help.";

function addBubble(log, text, me = false) {
  const node = document.createElement("p");
  node.className = `bubble${me ? " me" : ""}`;
  node.textContent = text;
  log.append(node);
  log.scrollTop = log.scrollHeight;
}

function answerFor(raw) {
  const q = raw.toLowerCase();
  if (/password|ssn|social security|bank account|private record/.test(q)) {
    return "Please don't share passwords or private records here. Email a public link or a short description of the task instead.";
  }
  if (/bundle|local visibility/.test(q)) {
    const bundle = SERVICES.find((item) => item.id === "local-visibility-bundle");
    return `${bundle.name}, $${bundle.price}. ${bundle.superpower} ${bundle.includes}`;
  }
  if (/who approves|approve|human|review the work/.test(q)) {
    return "Every order runs through an AI agent team and then a human quality check. Nothing goes live until you approve it.";
  }
  if (/price|cost|how much/.test(q)) {
    return SERVICES.map((item) => `${item.name}: $${item.price}`).join(" · ");
  }
  if (/turnaround|how long|how fast|timing/.test(q)) {
    return "Timing depends on the task and is agreed before work begins. The demo timer on this page measures only the fictional in-browser sample.";
  }
  if (/which service|fit my business|recommend|what should i/.test(q)) {
    if (/review/.test(q)) return "A practical start is Google review replies (up to 10) + 1 business post for $79.";
    if (/seo|speed|website/.test(q)) return "A practical start is the Website speed & SEO audit for $129.";
    if (/sheet|csv|spreadsheet/.test(q)) return "A practical start is Spreadsheet cleanup for $99.";
    return "If you want to get found locally, the Local Visibility Bundle is $349. For one smaller task, review replies start at $79.";
  }
  if (/start|get started|contact|email/.test(q)) {
    return "Send a public link or describe one task. Email grassoaisolutions@gmail.com. We agree on the deliverable, timing, and price first.";
  }

  for (const service of SERVICES) {
    const key = service.name.toLowerCase().split(" ")[0];
    if (q.includes(key) || q.includes(service.id.replace(/-/g, " "))) {
      return `${service.name} is $${service.price}. ${service.includes}${service.disclaimer ? ` ${service.disclaimer}` : ""}`;
    }
  }
  for (const faq of FAQS) {
    if (q.includes(faq.q.toLowerCase().slice(0, 12))) return faq.a;
  }
  return FALLBACK;
}

export function setupAssistant() {
  const openBtn = document.getElementById("assistant-open");
  const closeBtn = document.getElementById("assistant-close");
  const panel = document.getElementById("assistant-panel");
  const log = document.getElementById("assistant-log");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  if (!openBtn || !panel || !log || !form || !input) return;

  let greeted = false;
  let leadReady = false;

  const setOpen = (open) => {
    panel.hidden = !open;
    panel.classList.toggle("is-open", open);
    openBtn.setAttribute("aria-expanded", String(open));
    if (open && !greeted) {
      greeted = true;
      addBubble(log, GREETING);
      const chips = document.createElement("div");
      chips.className = "chips";
      ["Which service fits my business?", "What's in the Local Visibility Bundle?", "Who approves the work?"].forEach((label) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", () => {
          addBubble(log, label, true);
          addBubble(log, answerFor(label));
          offerLead();
        });
        chips.append(button);
      });
      log.append(chips);
    }
    if (open) input.focus();
  };

  function offerLead() {
    if (leadReady) return;
    leadReady = true;
    addBubble(log, "If you want Evan to follow up, share your name, email, business, and the task. Please don't send passwords.");
    const lead = document.createElement("form");
    lead.className = "assistant-form";
    lead.innerHTML = `
      <label>Name <input name="name" required maxlength="80" /></label>
      <label>Email <input name="email" type="email" required maxlength="120" /></label>
      <label>Business <input name="business" required maxlength="120" /></label>
      <label>Need <textarea name="need" required maxlength="500" rows="3"></textarea></label>
      <button class="btn btn-primary" type="submit">Send to Evan</button>
      <p class="fineprint" id="lead-status" role="status"></p>
    `;
    log.append(lead);
    lead.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(lead).entries());
      const status = lead.querySelector("#lead-status");
      status.textContent = "Sending…";
      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            business: data.business,
            need: data.need,
            _subject: "Grasso AI assistant inquiry",
          }),
        });
        if (!response.ok) throw new Error("send failed");
        status.textContent = "Sent. Evan will follow up by email.";
      } catch {
        const subject = encodeURIComponent("Grasso AI assistant inquiry");
        const body = encodeURIComponent(
          `Name: ${data.name}\nEmail: ${data.email}\nBusiness: ${data.business}\nNeed: ${data.need}`
        );
        status.innerHTML = `The form could not be sent from this browser. <a href="mailto:${EMAIL}?subject=${subject}&body=${body}">Email Evan instead</a>.`;
      }
    });
  }

  openBtn.addEventListener("click", () => setOpen(panel.hidden));
  closeBtn?.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    addBubble(log, question, true);
    addBubble(log, answerFor(question));
    input.value = "";
    offerLead();
  });
}

export { mailto };
