const INQUIRIES = [
  {
    from: "Sample: Maya Chen",
    text: "Can you quote a tune-up for two commuter bikes this week?",
  },
  {
    from: "Sample: Luis Ortega",
    text: "Please move Thursday's pickup to Friday morning.",
  },
  {
    from: "Sample: Priya Shah",
    text: "The invoice total does not match the estimate I approved.",
  },
  {
    from: "Sample: Owen Blake",
    text: "Do you sell replacement helmet lights?",
  },
  {
    from: "Sample: Hannah Cole",
    text: "Need a price for a full drivetrain service on a gravel bike.",
  },
  {
    from: "Sample: Chris Adeyemi",
    text: "Can I drop the bike off before 8 a.m. tomorrow?",
  },
];

function classifyInquiry(text) {
  const value = text.toLowerCase();
  if (/(quote|price|estimate)/.test(value) && !value.includes("invoice")) return "Quotes";
  if (/(move|pickup|drop|tomorrow|friday|thursday|schedule)/.test(value)) return "Scheduling";
  if (/(invoice|bill|payment)/.test(value)) return "Billing";
  return "General";
}

const BUCKETS = ["Quotes", "Scheduling", "Billing", "General"];

const RAW_ROWS = [
  ["jane doe", "Jane@Example.com", "(603) 555-0142", "12/3/26", "review replies"],
  ["JANE DOE", "jane@example.com", "6035550142", "2026-12-03", "Review Replies"],
  ["luis  ortega", "luis@example.com", "603.555.0199", "12/4/2026", "spreadsheet"],
  ["Priya Shah", "priya@example.com", "603-555-0177", "Dec 4, 2026", "Staff Guide"],
  ["owen blake", "OWEN@example.com", "6035550110", "2026/12/05", "website"],
];

const CLEAN_HEADERS = ["Name", "Email", "Phone", "Date", "Service", "Flag"];

const REVIEWS = {
  praise: {
    business: "Harbor & Pine Cafe",
    text: "Lunch was excellent. The wait was a little long, but the staff stayed friendly.",
    draft:
      "Thank you for visiting Harbor & Pine Cafe. We are glad lunch hit the spot, and we appreciate you mentioning the wait. We will share that note with the team. We hope to see you again soon.",
  },
  mixed: {
    business: "Harbor & Pine Cafe",
    text: "The pastry case looked great, but my order came out later than the time I was given.",
    draft:
      "Thank you for the honest note. We are glad the pastry case stood out, and we are sorry the order took longer than the time you were given. We will review the handoff with the team. If you would like to talk it through, please reply here or call the shop.",
  },
  complaint: {
    business: "Harbor & Pine Cafe",
    text: "I called twice about a catering pickup and nobody got back to me.",
    draft:
      "We are sorry we missed your calls about the catering pickup. That is not the follow-up we want anyone to get. Please email the shop or call again and ask for the manager so we can make this right.",
  },
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderInquiryBoard(sorted) {
  const board = document.getElementById("inquiry-board");
  if (!board) return;
  board.replaceChildren();

  if (!sorted) {
    const col = el("div", "inquiry-col");
    col.append(el("h3", "", "Unsorted sample inbox"));
    for (const item of INQUIRIES) {
      const card = el("article", "inquiry-card");
      card.append(el("strong", "", item.from), el("span", "", item.text));
      col.append(card);
    }
    board.append(col);
    board.style.gridTemplateColumns = "1fr";
    return;
  }

  board.style.gridTemplateColumns = "";
  for (const bucket of BUCKETS) {
    const col = el("div", "inquiry-col");
    col.append(el("h3", "", bucket));
    for (const item of INQUIRIES.filter((entry) => classifyInquiry(entry.text) === bucket)) {
      const card = el("article", "inquiry-card");
      card.append(el("strong", "", item.from), el("span", "", item.text));
      col.append(card);
    }
    board.append(col);
  }
}

function titleCase(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function cleanPhone(value) {
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 10) return value;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function cleanDate(value) {
  const raw = value.trim();
  const iso = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  const us = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (us) {
    const year = us[3].length === 2 ? `20${us[3]}` : us[3];
    return `${year}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}`;
  }
  const named = raw.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),\s+(\d{4})$/);
  if (named) {
    const months = {
      jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
      jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
    };
    const month = months[named[1].slice(0, 3).toLowerCase()];
    if (month) return `${named[3]}-${month}-${named[2].padStart(2, "0")}`;
  }
  return raw;
}

function renderSheet(cleaned) {
  const table = document.getElementById("sheet-table");
  const note = document.getElementById("sheet-note");
  if (!table || !note) return;

  const thead = table.querySelector("thead");
  const tbody = table.querySelector("tbody");
  thead.replaceChildren();
  tbody.replaceChildren();

  const headers = cleaned ? CLEAN_HEADERS : ["name", "email", "phone", "date", "service"];
  const headRow = document.createElement("tr");
  for (const header of headers) {
    headRow.append(el("th", "", header));
  }
  thead.append(headRow);

  if (!cleaned) {
    for (const row of RAW_ROWS) {
      const tr = document.createElement("tr");
      for (const cell of row) tr.append(el("td", "", cell));
      tbody.append(tr);
    }
    note.textContent = "Showing the raw sample. Possible duplicates are not flagged yet.";
    return;
  }

  const seen = new Map();
  const cleanedRows = RAW_ROWS.map((row) => {
    const next = [
      titleCase(row[0]),
      row[1].trim().toLowerCase(),
      cleanPhone(row[2]),
      cleanDate(row[3]),
      titleCase(row[4]),
    ];
    const key = `${next[0]}|${next[1]}`;
    const duplicate = seen.has(key);
    seen.set(key, true);
    return { cells: next, duplicate };
  });

  for (const row of cleanedRows) {
    const tr = document.createElement("tr");
    if (row.duplicate) tr.className = "flag";
    for (const cell of row.cells) tr.append(el("td", "", cell));
    tr.append(el("td", "", row.duplicate ? "Possible duplicate" : ""));
    tbody.append(tr);
  }
  note.textContent =
    "Sample cleaned in the browser: names and services standardized, emails lowercased, phones and dates normalized, and a possible duplicate flagged.";
}

function selectedReview() {
  const checked = document.querySelector('input[name="sample-review"]:checked');
  return REVIEWS[checked?.value || "praise"];
}

function showReviewSource() {
  const source = document.getElementById("reply-source");
  const review = selectedReview();
  if (!source || !review) return;
  source.textContent = `Fictional review for ${review.business}: “${review.text}”`;
}

function typeText(node, text, reduced) {
  return new Promise((resolve) => {
    node.classList.remove("caret");
    if (reduced) {
      node.textContent = text;
      resolve();
      return;
    }
    node.textContent = "";
    node.classList.add("caret");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      node.textContent = text.slice(0, index);
      if (index >= text.length) {
        window.clearInterval(timer);
        node.classList.remove("caret");
        resolve();
      }
    }, 16);
  });
}

export function setupDemos() {
  renderInquiryBoard(false);
  renderSheet(false);
  showReviewSource();

  document.getElementById("run-inquiries")?.addEventListener("click", () => {
    renderInquiryBoard(true);
  });

  document.getElementById("run-sheet")?.addEventListener("click", () => {
    renderSheet(true);
  });

  document.querySelectorAll('input[name="sample-review"]').forEach((input) => {
    input.addEventListener("change", () => {
      showReviewSource();
      const output = document.getElementById("reply-output");
      if (output) {
        output.textContent = "The draft will appear here. A real client would review it before publishing.";
      }
    });
  });

  document.getElementById("run-reply")?.addEventListener("click", async () => {
    const output = document.getElementById("reply-output");
    const review = selectedReview();
    if (!output || !review) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    await typeText(output, review.draft, reduced);
  });

  const tabs = [...document.querySelectorAll(".demo-tab")];
  const panels = [...document.querySelectorAll(".demo-panel")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute("aria-controls");
      });
    });
  });
}

export async function playHeroDraft() {
  const draft = document.getElementById("hero-draft");
  const status = document.getElementById("hero-status");
  if (!draft || !status) return;
  const text = REVIEWS.praise.draft;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  status.textContent = reduced ? "Sample draft ready for review" : "Drafting a sample reply…";
  await typeText(draft, text, reduced);
  status.textContent = "Sample draft ready. A client would review this before publishing.";
}
