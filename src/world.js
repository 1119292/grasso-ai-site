const CYAN = [0.24, 0.94, 1.0];
const MAGENTA = [0.94, 0.36, 1.0];

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function shouldUsePoster() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection?.saveData;
  const lowPower =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);
  const mobile = window.matchMedia("(max-width: 820px)").matches;
  return reduced || saveData || !canUseWebGL() || lowPower || mobile;
}

function sampleLogo(count) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 160;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      const hits = [];
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          const i = (y * size + x) * 4;
          const bright = data[i] + data[i + 1] + data[i + 2];
          if (data[i + 3] > 40 && bright > 80) hits.push([x, y]);
        }
      }
      const points = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        const hit = hits[i % Math.max(hits.length, 1)] || [size / 2, size / 2];
        points[i * 3] = (hit[0] / size - 0.5) * 3.4;
        points[i * 3 + 1] = (0.5 - hit[1] / size) * 3.4;
        points[i * 3 + 2] = (Math.random() - 0.5) * 0.18;
      }
      resolve(points);
    };
    img.onerror = () => resolve(null);
    img.src = "/icon.png";
  });
}

export async function startWorld(canvas, options = {}) {
  if (!canvas || shouldUsePoster()) {
    document.documentElement.classList.add("use-poster");
    return { pause() {}, resume() {}, setScroll() {}, destroy() {} };
  }

  const THREE = await import("three");
  const mobile = window.innerWidth < 900;
  const count = mobile ? 7000 : 22000;
  const logo = await sampleLogo(count);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 80);
  camera.position.set(0, 0, 6.2);

  const positions = new Float32Array(count * 3);
  const logos = logo || new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const t = i / count;
    const phi = Math.acos(1 - 2 * t);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const radius = 1.55 + Math.random() * 0.18;
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
    randoms[i] = Math.random();
    const mix = randoms[i];
    colors[i * 3] = CYAN[0] + (MAGENTA[0] - CYAN[0]) * mix;
    colors[i * 3 + 1] = CYAN[1] + (MAGENTA[1] - CYAN[1]) * mix;
    colors[i * 3 + 2] = CYAN[2] + (MAGENTA[2] - CYAN[2]) * mix;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLogo", new THREE.BufferAttribute(logos, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(randoms, 1));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uMorph;
      uniform vec2 uMouse;
      uniform float uScroll;
      attribute vec3 aLogo;
      attribute float aRand;
      attribute vec3 color;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec3 sphere = position;
        float pulse = 1.0 + 0.045 * sin(uTime * 1.5 + aRand * 6.2831);
        sphere *= pulse;
        sphere.xy += uMouse * (0.18 + aRand * 0.12);
        vec3 ribbon = vec3(position.x * 2.4, sin(position.x * 2.0 + uTime + aRand) * 0.55, position.z * 0.4);
        vec3 shaped = mix(sphere, aLogo, smoothstep(0.15, 0.85, uMorph));
        vec3 p = mix(shaped, ribbon, smoothstep(0.35, 1.0, uScroll) * 0.55);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = ((0.85 + aRand * 1.1) * 22.0) / max(0.6, -mv.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vColor, glow);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.position.set(mobile ? 0 : 1.55, mobile ? 0.2 : 0.15, 0);
  scene.add(points);

  const stars = new THREE.BufferGeometry();
  const starCount = mobile ? 400 : 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    starPos[i * 3] = (Math.random() - 0.5) * 28;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
    starPos[i * 3 + 2] = -Math.random() * 18;
  }
  stars.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  scene.add(
    new THREE.Points(
      stars,
      new THREE.PointsMaterial({ color: 0x9adfff, size: 0.03, transparent: true, opacity: 0.7 })
    )
  );

  let composer = null;
  if (!mobile) {
    try {
      const { EffectComposer } = await import("three/addons/postprocessing/EffectComposer.js");
      const { RenderPass } = await import("three/addons/postprocessing/RenderPass.js");
      const { UnrealBloomPass } = await import("three/addons/postprocessing/UnrealBloomPass.js");
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.7, 0.18));
    } catch {
      composer = null;
    }
  }

  const pointer = { x: 0, y: 0 };
  let scroll = 0;
  let running = true;
  let raf = 0;
  let last = performance.now();
  let frames = 0;
  let fpsClock = last;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    composer?.setSize(w, h);
  }

  function onPointer(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden || document.documentElement.classList.contains("motion-paused")) return;

    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    material.uniforms.uTime.value += dt;
    material.uniforms.uMouse.value.x += (pointer.x - material.uniforms.uMouse.value.x) * 0.06;
    material.uniforms.uMouse.value.y += (pointer.y - material.uniforms.uMouse.value.y) * 0.06;
    material.uniforms.uScroll.value += (scroll - material.uniforms.uScroll.value) * 0.05;
    material.uniforms.uMorph.value = Math.min(1, Math.max(0, (scroll - 0.08) * 1.6));

    points.rotation.y += dt * 0.12;
    points.rotation.x = material.uniforms.uMouse.value.y * 0.18;
    camera.position.z = 6.2 - scroll * 1.4;
    camera.position.y = scroll * 0.35;
    camera.lookAt(0, 0, 0);

    if (composer) composer.render();
    else renderer.render(scene, camera);

    frames += 1;
    if (now - fpsClock > 1600) {
      const fps = (frames * 1000) / (now - fpsClock);
      frames = 0;
      fpsClock = now;
      if (fps < 40 && composer) {
        composer = null;
      }
    }
  }

  function onContextLost(event) {
    event.preventDefault();
    document.documentElement.classList.add("use-poster");
    running = false;
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onContextLost);
  raf = requestAnimationFrame(frame);
  document.documentElement.classList.remove("use-poster");
  document.documentElement.classList.add("webgl-on");

  return {
    pause() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resume() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    setScroll(value) {
      scroll = Math.min(1, Math.max(0, value));
      canvas.style.opacity = String(1 - scroll * 0.28);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      renderer.dispose();
    },
  };
}
