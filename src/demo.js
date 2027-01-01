function businessName() {
  const value = document.getElementById("demo-name")?.value.trim();
  return value || "Harbor & Pine Cafe";
}

function outputsFor(name) {
  return {
    review: `Thank you for visiting ${name}. We are glad you took the time to write, and we will share your note with the team. We hope to see you again soon.`,
    social: `${name} is ready for the week ahead. Stop in, say hello, and see what is new. We saved you a seat.`,
    checklist: [
      `Put ${name} and the city in the homepage title.`,
      "Make the phone number and hours easy to find on a phone.",
      "Add a short description of the main service on the first screen.",
      "Check that the contact button opens email or a call.",
    ],
  };
}

function setStep(index) {
  document.querySelectorAll(".agent-node").forEach((node) => {
    node.classList.toggle("is-active", Number(node.dataset.step) <= index);
  });
}

function renderOutputs(data) {
  const review = document.getElementById("out-review");
  const social = document.getElementById("out-social");
  const check = document.getElementById("out-check");
  if (review) review.textContent = data.review;
  if (social) social.textContent = data.social;
  if (check) {
    check.replaceChildren(
      ...data.checklist.map((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        return li;
      })
    );
  }
}

export function setupDemo() {
  const runBtn = document.getElementById("run-demo");
  const skipBtn = document.getElementById("skip-demo");
  const timer = document.getElementById("demo-timer");
  if (!runBtn || !timer) return;

  let running = false;
  let skip = false;
  let raf = 0;
  let started = 0;

  const writeTimer = (ms) => {
    timer.textContent = `Elapsed time: ${(ms / 1000).toFixed(2)}s`;
  };

  const tick = () => {
    if (!running) return;
    writeTimer(performance.now() - started);
    raf = requestAnimationFrame(tick);
  };

  const finish = (data) => {
    running = false;
    cancelAnimationFrame(raf);
    writeTimer(performance.now() - started);
    setStep(3);
    renderOutputs(data);
    runBtn.disabled = false;
  };

  const wait = (ms) =>
    new Promise((resolve) => {
      const start = performance.now();
      const step = () => {
        if (skip || performance.now() - start >= ms) resolve();
        else requestAnimationFrame(step);
      };
      step();
    });

  runBtn.addEventListener("click", async () => {
    if (running) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.classList.contains("motion-paused");
    const data = outputsFor(businessName());
    skip = false;
    running = true;
    started = performance.now();
    runBtn.disabled = true;
    writeTimer(0);
    raf = requestAnimationFrame(tick);

    if (reduced) {
      finish(data);
      return;
    }

    setStep(0);
    await wait(280);
    if (!skip) setStep(1);
    await wait(320);
    if (!skip) setStep(2);
    await wait(260);
    finish(data);
  });

  skipBtn?.addEventListener("click", () => {
    skip = true;
  });
}
