// Project a twisting bundle of orbital filaments in perspective.
export function createOrbit(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const {sin, cos, PI} = Math;
  const gradient = ctx.createLinearGradient(115, 100, 625, 235);
  gradient.addColorStop(0, "#63f8ff");
  gradient.addColorStop(.5, "#6391ff");
  gradient.addColorStop(1, "#d98aff");
  const strands = Array.from({length:48}, (_,i) => i * PI / 24);
  let frame;
  function project(t) {
    ctx.clearRect(0,0,760,380);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = gradient;
    for (const phase of strands) {
      ctx.beginPath();
      for (let j=0; j<=200; j++) {
        const a = PI*j/100;
        const twist = 3*a + phase + t;
        const radius = 212 + 54*cos(twist);
        const x = radius*cos(a);
        const y = 58*sin(twist) + 36*cos(2*a+t);
        const z = radius*sin(a);
        const depth = 850/(850 + z*.96 - y*.28);
        const v = (y*.96 + z*.28)*depth;
        const u = x*depth;
        ctx.lineTo(380+u*.98+v*.2,190+v*.98-u*.2);
      }
      ctx.closePath();
      ctx.globalAlpha = .22 + .16*cos(phase+t);
      ctx.lineWidth = 1.45;
      ctx.stroke();
    }
  }
  project(0);
  return index => {
    cancelAnimationFrame(frame);
    const end = index*.8;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.querySelector("#motion").ariaLabel === "Play animation") {
      project(end);
      return;
    }
    const start = performance.now();
    function turn(now) {
      const progress = Math.min(1, Math.max(0,(now-start)/1600));
      project(end - 2*PI*(1-progress)**3);
      if(progress < 1) frame = requestAnimationFrame(turn);
    }
    frame = requestAnimationFrame(turn);
  };
}
