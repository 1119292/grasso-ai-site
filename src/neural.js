const CYAN = [0, 229, 255];
const MAGENTA = [224, 64, 251];

function mix(a, b, t) {
  return a.map((value, index) => Math.round(value + (b[index] - value) * t));
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function startNeuralField(canvas) {
  if (!canvas) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const pointer = { x: -9999, y: -9999, active: false };
  let nodes = [];
  let width = 0;
  let height = 0;
  let raf = 0;
  let running = false;
  let visible = true;

  function nodeCount() {
    if (window.innerWidth < 720) return 28;
    if (window.innerWidth < 1100) return 46;
    return 68;
  }

  function linkDistance() {
    return window.innerWidth < 720 ? 108 : 138;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    draw();
  }

  function seed() {
    const count = nodeCount();
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.4 + Math.random() * 1.8,
    }));
  }

  function step() {
    const pullRadius = window.innerWidth < 720 ? 90 : 150;
    for (const node of nodes) {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;
      node.x = Math.min(width, Math.max(0, node.x));
      node.y = Math.min(height, Math.max(0, node.y));

      if (pointer.active) {
        const dx = pointer.x - node.x;
        const dy = pointer.y - node.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < pullRadius) {
          const force = (1 - dist / pullRadius) * 0.045;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }
      }

      node.vx *= 0.992;
      node.vy *= 0.992;
      const speed = Math.hypot(node.vx, node.vy);
      if (speed < 0.12) {
        node.vx += (Math.random() - 0.5) * 0.04;
        node.vy += (Math.random() - 0.5) * 0.04;
      }
      if (speed > 0.7) {
        node.vx *= 0.9;
        node.vy *= 0.9;
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const maxDist = linkDistance();

    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist) continue;

        const midX = (a.x + b.x) / 2;
        const nearPointer =
          pointer.active && Math.hypot(pointer.x - midX, pointer.y - (a.y + b.y) / 2) < 160;
        const alpha = (1 - dist / maxDist) * (nearPointer ? 0.7 : 0.4);
        const color = mix(CYAN, MAGENTA, midX / Math.max(width, 1));
        ctx.strokeStyle = rgba(color, alpha);
        ctx.lineWidth = nearPointer ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    for (const node of nodes) {
      const color = mix(CYAN, MAGENTA, node.x / Math.max(width, 1));
      const glow = pointer.active && Math.hypot(pointer.x - node.x, pointer.y - node.y) < 140;
      ctx.fillStyle = rgba(color, glow ? 1 : 0.9);
      ctx.beginPath();
      ctx.arc(node.x, node.y, glow ? node.r + 0.8 : node.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame() {
    if (!running) return;
    if (visible && !document.hidden) {
      step();
      draw();
    }
    raf = window.requestAnimationFrame(frame);
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  }

  function onLeave() {
    pointer.active = false;
  }

  const hero = canvas.closest(".hero") || canvas;
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.05 }
  );
  observer.observe(hero);

  window.addEventListener("resize", resize);
  hero.addEventListener("pointermove", onPointer);
  hero.addEventListener("pointerleave", onLeave);

  resize();

  if (!reduced) {
    running = true;
    raf = window.requestAnimationFrame(frame);
  }

  return () => {
    running = false;
    window.cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener("resize", resize);
    hero.removeEventListener("pointermove", onPointer);
    hero.removeEventListener("pointerleave", onLeave);
  };
}
