export function setupAudio() {
  const button = document.getElementById("sound-toggle");
  if (!button) return;

  let ctx = null;
  let nodes = [];
  let on = false;

  function stop() {
    nodes.forEach((node) => {
      try { node.stop?.(); } catch { /* already stopped */ }
      try { node.disconnect?.(); } catch { /* already disconnected */ }
    });
    nodes = [];
    on = false;
    button.setAttribute("aria-pressed", "false");
    button.textContent = "Sound off";
  }

  function start() {
    ctx = ctx || new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0.03;
    master.connect(ctx.destination);

    [110, 164.8, 220].forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.18 - index * 0.04;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      nodes.push(osc, gain);
    });
    nodes.push(master);
    on = true;
    button.setAttribute("aria-pressed", "true");
    button.textContent = "Sound on";
  }

  button.addEventListener("click", async () => {
    if (on) {
      stop();
      return;
    }
    start();
    if (ctx?.state === "suspended") await ctx.resume();
  });
}
