import * as THREE from "three";
import { profile, sections, themes, defaultTheme } from "./data.js";
import { renderSection } from "./ui.js";
import photoUrl from "./photo.jpg";

const ROSE = 0xff2d95; // neon rose
const BLUE = 0x007ba7; // cerulean blue
const BG = 0x0a0a0a; // jet black
const $ = (s) => document.querySelector(s);

// Colours that change with the theme. Role A = accent, role B = accent2.
const ROLE_HEX = { A: ROSE, B: BLUE };
const TINT = { A: [], B: [] };
const track = (role, color) => (TINT[role].push(color), color);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = reduceMotion ? 0.25 : 1;

/* ------------------------------------------------------------------ */
/*  Static page text                                                    */
/* ------------------------------------------------------------------ */
$("#heroOverline").textContent = profile.overline;
$("#heroEyebrow").textContent = profile.eyebrow;
$("#heroTitle").innerHTML = `${profile.headline[0]}<br><span class="outline">${profile.headline[1]}</span> ${profile.headline[2].replace(/\.$/, "")}<span class="accentDot">.</span>`;
$("#heroLead").textContent = profile.lead;
$("#heroMeta").innerHTML = profile.meta.map((m) => `<span>${m}</span>`).join('<i class="sep"></i>');
$("#hint").textContent = profile.hint;
$("#year").textContent = new Date().getFullYear();

const nav = $("#nav");
nav.innerHTML = sections.map((s) => `<button data-go="${s.key}">${s.nav}</button>`).join("");

const panel = $("#panel");
const panelBody = $("#panelBody");

/* ------------------------------------------------------------------ */
/*  Colour themes                                                       */
/* ------------------------------------------------------------------ */
const hexRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};
let themeHook = null;
let currentTheme = defaultTheme;
try {
  const saved = localStorage.getItem("theme");
  if (saved && themes[saved]) currentTheme = saved;
} catch (e) {}

const swatchBox = $("#swatches");
swatchBox.innerHTML = Object.entries(themes)
  .map(([k, t]) => `<button class="swatch" type="button" data-theme="${k}" style="--c1:${t.accent};--c2:${t.accent2}" title="${t.label}" aria-label="${t.label} theme"></button>`)
  .join("");
swatchBox.addEventListener("click", (e) => {
  const b = e.target.closest("[data-theme]");
  if (b) setTheme(b.dataset.theme);
});

function setTheme(name) {
  const t = themes[name];
  if (!t) return;
  currentTheme = name;
  const root = document.documentElement.style;
  root.setProperty("--accent", t.accent);
  root.setProperty("--accent2", t.accent2);
  root.setProperty("--accent-rgb", hexRgb(t.accent));
  root.setProperty("--accent2-rgb", hexRgb(t.accent2));
  root.setProperty("--on2", t.on2);
  root.setProperty("--glow", t.glow);
  root.setProperty("--bg", t.bg);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t.bg);
  swatchBox.querySelectorAll(".swatch").forEach((b) => {
    const on = b.dataset.theme === name;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
  const bot = document.querySelector("script[data-endpoint]");
  if (bot) bot.dataset.accent = t.accent2; // chat button colour (read when the page loads)
  if (themeHook) themeHook(t);
  try {
    localStorage.setItem("theme", name);
  } catch (e) {}
}
setTheme(currentTheme);

/* ------------------------------------------------------------------ */
/*  WebGL                                                               */
/* ------------------------------------------------------------------ */
function webglOK() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) {
    return false;
  }
}

if (!webglOK()) {
  showStatic();
} else {
  try {
    start();
  } catch (err) {
    console.error(err);
    showStatic();
  }
}

function showStatic() {
  document.body.classList.add("static");
  const box = $("#nowebgl");
  box.hidden = false;
  box.insertAdjacentHTML("beforeend", sections.map((s) => renderSection(s, photoUrl)).join(""));
}

function start() {
  const canvas = $("#scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.02);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  /* ---------- lights ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(5, 8, 7);
  scene.add(key);
  const roseLight = new THREE.PointLight(ROSE, 16, 40, 2);
  track("A", roseLight.color);
  scene.add(roseLight);
  const coolLight = new THREE.PointLight(BLUE, 70, 40, 2);
  track("B", coolLight.color);
  scene.add(coolLight);

  /* ---------- helpers ---------- */
  const glowTexture = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.55)");
    grd.addColorStop(0.45, "rgba(255,255,255,0.12)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();

  function glowSprite(scale, opacity, role = "B") {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture, color: ROLE_HEX[role], transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    track(role, s.material.color);
    s.scale.set(scale, scale, 1);
    return s;
  }

  /* ---------- starfield ---------- */
  {
    const n = 1400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 30 + Math.random() * 70;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      pos[i * 3 + 2] = r * Math.cos(ph);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe8da, size: 0.18, sizeAttenuation: true, transparent: true, opacity: 0.7, fog: false }));
    stars.name = "stars";
    scene.add(stars);
  }

  /* ---------- hub: photo + rings ---------- */
  const HUB_Y = 1.5;
  const hub = new THREE.Group();
  hub.position.set(0, HUB_Y, 0);
  scene.add(hub);

  const photoGroup = new THREE.Group();
  hub.add(photoGroup);
  const tex = new THREE.TextureLoader().load(photoUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const photoMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: 0 });
  const photo = new THREE.Mesh(new THREE.CircleGeometry(2.05, 96), photoMat);
  photoGroup.add(photo);
  const photoRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.045, 16, 160), new THREE.MeshBasicMaterial({ color: ROSE, transparent: true, opacity: 0, toneMapped: false }));
  track("A", photoRing.material.color);
  photoGroup.add(photoRing);
  const halo = glowSprite(9.5, 0, "B");
  halo.position.z = -0.4;
  photoGroup.add(halo);

  const ringsGroup = new THREE.Group();
  hub.add(ringsGroup);
  const ringA = new THREE.Group();
  const ringB = new THREE.Group();
  ringsGroup.add(ringA, ringB);
  const ringAMesh = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.012, 8, 220), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.9, toneMapped: false }));
  track("B", ringAMesh.material.color);
  ringA.add(ringAMesh);
  const satA = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), new THREE.MeshBasicMaterial({ color: ROSE, toneMapped: false }));
  track("A", satA.material.color);
  satA.position.set(3.2, 0, 0);
  ringA.add(satA);
  ringA.rotation.x = Math.PI / 2.4;
  const ringBMesh = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.008, 8, 220), new THREE.MeshBasicMaterial({ color: ROSE, transparent: true, opacity: 0.35, toneMapped: false }));
  track("A", ringBMesh.material.color);
  ringB.add(ringBMesh);
  const satB = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: BLUE, toneMapped: false }));
  track("B", satB.material.color);
  satB.position.set(-3.9, 0, 0);
  ringB.add(satB);
  ringB.rotation.set(Math.PI / 2.9, 0, Math.PI / 5);

  /* ---------- section nodes ---------- */
  const shapes = {
    about: () => new THREE.IcosahedronGeometry(1.15, 0),
    approach: () => new THREE.OctahedronGeometry(1.35, 0),
    work: () => new THREE.TorusKnotGeometry(0.85, 0.3, 160, 20),
    achievements: () => new THREE.TetrahedronGeometry(1.45, 0),
    contact: () => new THREE.DodecahedronGeometry(1.15, 0)
  };
  const homes = {
    about: new THREE.Vector3(-7.4, 1.6, 1.5),
    approach: new THREE.Vector3(7.2, 3.0, -1.5),
    work: new THREE.Vector3(-5.0, -0.5, -3.5),
    achievements: new THREE.Vector3(-4.4, 4.4, -4.5),
    contact: new THREE.Vector3(6.0, 0.3, 4.0)
  };

  const nodeRole = { about: "B", approach: "A", work: "B", achievements: "A", contact: "B" };
  const ring = new THREE.Group();
  scene.add(ring);
    const nodes = {};
  const hitTargets = [];
  const labelsEl = $("#labels");

  sections.forEach((s, i) => {
    const geo = shapes[s.key]();
    const g = new THREE.Group();
    g.position.copy(homes[s.key]);
    ring.add(g);

    const mat = new THREE.MeshStandardMaterial({ color: 0x1c2a33, metalness: 0.3, roughness: 0.42, flatShading: true, emissive: ROLE_HEX[nodeRole[s.key]], emissiveIntensity: 0 });
    track(nodeRole[s.key], mat.emissive);
    const mesh = new THREE.Mesh(geo, mat);
    const edgesMat = new THREE.LineBasicMaterial({ color: ROLE_HEX[nodeRole[s.key]], transparent: true, opacity: 0.9 });
    track(nodeRole[s.key], edgesMat.color);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edgesMat);
    mesh.add(edges);
    g.add(mesh);

    const halo = glowSprite(5, 0.28, nodeRole[s.key]);
    g.add(halo);

    const hit = new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData.key = s.key;
    g.add(hit);
    hitTargets.push(hit);

    const label = document.createElement("div");
    label.className = "node-label";
    label.innerHTML = `<i>${String(i + 1).padStart(2, "0")}</i>${s.nav}`;
    labelsEl.appendChild(label);

    nodes[s.key] = { key: s.key, group: g, mesh, mat, edgesMat, halo, label, hover: 0, active: 0, phase: i * 1.7, scale: 1 };
  });

  /* ---------- floaters ---------- */
  const floaterGeos = [
    new THREE.IcosahedronGeometry(0.5, 0),
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.TetrahedronGeometry(0.58, 0),
    new THREE.BoxGeometry(0.62, 0.62, 0.62),
    new THREE.TorusGeometry(0.4, 0.13, 8, 24),
    new THREE.ConeGeometry(0.4, 0.8, 5)
  ];
  const floaters = [];
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x151b1f, metalness: 0.6, roughness: 0.35, flatShading: true });
  const blueEdge = new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.85 });
  const roseEdge = new THREE.LineBasicMaterial({ color: ROSE, transparent: true, opacity: 0.6 });
  track("B", blueEdge.color);
  track("A", roseEdge.color);
  for (let i = 0; i < 38; i++) {
    const geo = floaterGeos[i % floaterGeos.length];
    const g = new THREE.Group();
    let p;
    do {
      const r = 10 + Math.random() * 15;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      p = new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, r * Math.cos(ph));
    } while (p.z > 6 && Math.abs(p.x) < 7); // keep the camera lane clear
    g.position.copy(p);
    const solid = Math.random() < 0.55;
    if (solid) g.add(new THREE.Mesh(geo, darkMat));
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), Math.random() < 0.6 ? blueEdge : roseEdge));
    const sc = 0.5 + Math.random() * 1.1;
    g.scale.setScalar(sc);
    g.userData = { base: p.clone(), rx: (Math.random() - 0.5) * 0.6, ry: (Math.random() - 0.5) * 0.6, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.6, amp: 0.3 + Math.random() * 0.5 };
    scene.add(g);
    floaters.push(g);
  }

  /* ---------- state ---------- */
  let current = null;
  let hovered = null;
  const pointer = new THREE.Vector2(-2, -2);
  const pointerSmooth = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const camPos = new THREE.Vector3(0, 9, 44);
  const camTarget = new THREE.Vector3(0, HUB_Y, 0);
  const desiredPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  let ringSpeed = 1;
  let photoFade = 1;
  let w = 0, h = 0, aspect = 1;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---------- UI wiring ---------- */
  function setActiveNav(key) {
    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.go === key));
  }

  function select(key, push = true) {
    if (!nodes[key]) return;
    current = key;
    const s = sections.find((x) => x.key === key);
    panelBody.innerHTML = renderSection(s, photoUrl);
    panelBody.scrollTop = 0;
    panel.hidden = false;
    panel.style.animation = "none";
    void panel.offsetWidth;
    panel.style.animation = "";
    $("#hero").classList.add("away");
    setActiveNav(key);
    if (push) history.replaceState(null, "", "#" + key);
  }

  function home(push = true) {
    current = null;
    panel.hidden = true;
    $("#hero").classList.remove("away");
    setActiveNav(null);
    if (push) history.replaceState(null, "", location.pathname + location.search);
  }

  function step(dir) {
    const i = current ? sections.findIndex((s) => s.key === current) : dir > 0 ? -1 : 0;
    select(sections[(i + dir + sections.length) % sections.length].key);
  }

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) select(go.dataset.go);
  });
  $("#home").addEventListener("click", () => home());
  $("#close").addEventListener("click", () => home());
  $("#prev").addEventListener("click", () => step(-1));
  $("#next").addEventListener("click", () => step(1));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") home();
    else if (current && e.key === "ArrowRight") step(1);
    else if (current && e.key === "ArrowLeft") step(-1);
  });

  /* ---------- pointer ---------- */
  function setPointer(e) {
    pointer.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
  }
  window.addEventListener("pointermove", (e) => {
    if (e.target === canvas) setPointer(e);
    else pointer.set(-2, -2);
  });
  document.addEventListener("pointerleave", () => pointer.set(-2, -2));

  function pick() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    return hit ? hit.object.userData.key : null;
  }

  let down = null;
  canvas.addEventListener("pointerdown", (e) => {
    down = { x: e.clientX, y: e.clientY };
    setPointer(e);
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 8) return;
    setPointer(e);
    camera.updateMatrixWorld();
    const key = pick();
    if (key) select(key);
    else if (current) home();
  });

  /* ---------- deep link ---------- */
  const startKey = location.hash.replace("#", "");
  if (nodes[startKey]) select(startKey, false);

  /* ---------- animate ---------- */
  const clock = new THREE.Clock();
  let intro = 0;
  const wp = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const smooth = (a, b, k) => a + (b - a) * k;

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    intro = Math.min(intro + dt, 4);

    // the constellation gently sways; it settles when a section is open
    ringSpeed = smooth(ringSpeed, current ? 0 : hovered ? 0.4 : 1, 1 - Math.exp(-dt * 3));
    ring.rotation.y = Math.sin(t * 0.22 * motion) * 0.2 * ringSpeed;
    ring.scale.setScalar(aspect < 1.1 ? 0.64 : 1);

    // camera
    const portrait = aspect < 1.1;
    const mobilePanel = w <= 760;
    if (current) {
      const n = nodes[current];
      n.group.getWorldPosition(wp);
      const dist = portrait ? 9.6 : 8.2;
      tmp.set(wp.x, 0, wp.z).normalize();
      desiredPos.copy(wp).addScaledVector(tmp, dist);
      desiredPos.y += 0.5;
      tmp2.copy(wp).sub(desiredPos).normalize();
      right.crossVectors(tmp2, up).normalize();
      desiredTarget.copy(wp);
      if (mobilePanel) desiredTarget.y -= 0.34 * dist * tanHalf * 2 * 0.62;
      else desiredTarget.addScaledVector(right, 0.36 * dist * tanHalf * aspect);
    } else {
      const z = aspect >= 1.4 ? 15 : Math.min(15 + (1.4 / aspect - 1) * 4.2, 24);
      desiredPos.set(0, 1.4, z);
      desiredTarget.set(0, HUB_Y - (mobilePanel ? 1.4 : 1.3), 0);
    }
    const rate = intro < 3 && !reduceMotion ? 1.25 : 2.6;
    const k = 1 - Math.exp(-dt * rate);
    camPos.lerp(desiredPos, k);
    camTarget.lerp(desiredTarget, k);
    pointerSmooth.x = smooth(pointerSmooth.x, pointer.x > -1.5 ? pointer.x : 0, 1 - Math.exp(-dt * 3));
    pointerSmooth.y = smooth(pointerSmooth.y, pointer.y > -1.5 ? pointer.y : 0, 1 - Math.exp(-dt * 3));
    const par = (current ? 0.25 : 0.9) * motion;
    camera.position.set(camPos.x + pointerSmooth.x * par, camPos.y + pointerSmooth.y * par * 0.6, camPos.z);
    camera.lookAt(camTarget);
    camera.updateMatrixWorld();

    // hover pick (after the camera is placed)
    hovered = pick();
    canvas.style.cursor = hovered ? "pointer" : "default";

    // photo billboard + rings
    photoFade = smooth(photoFade, current ? 0.28 : 1, 1 - Math.exp(-dt * 4));
    const fade = Math.min(intro / 1.6, 1) * photoFade;
    photoMat.opacity = fade;
    photoRing.material.opacity = fade;
    halo.material.opacity = 0.5 * fade;
    photoGroup.lookAt(camera.position);
    photoGroup.rotateY(pointerSmooth.x * 0.18);
    photoGroup.rotateX(-pointerSmooth.y * 0.12);
    photoGroup.position.y = Math.sin(t * 0.8 * motion) * 0.12;
    ringA.rotation.z += dt * 0.35 * motion;
    ringB.rotation.z -= dt * 0.22 * motion;
    ringsGroup.rotation.y += dt * 0.1 * motion;

    // nodes
    const v = new THREE.Vector3();
    for (const key in nodes) {
      const n = nodes[key];
      const isActive = current === key;
      n.hover = smooth(n.hover, hovered === key ? 1 : 0, 1 - Math.exp(-dt * 8));
      n.active = smooth(n.active, isActive ? 1 : 0, 1 - Math.exp(-dt * 5));
      const s = 1 + n.hover * 0.14 + n.active * 0.12;
      n.group.scale.setScalar(s);
      n.group.position.y = homes[key].y + Math.sin(t * 0.9 * motion + n.phase) * 0.28;
      n.mesh.rotation.y += dt * (0.35 + n.hover * 0.9 + n.active * 0.5) * motion;
      n.mesh.rotation.x += dt * 0.18 * motion;
      n.mat.emissiveIntensity = n.hover * 0.2 + n.active * 0.05;
      n.edgesMat.opacity = 0.75 + n.hover * 0.25;
      n.halo.material.opacity = 0.22 + n.hover * 0.3 + n.active * 0.2;

      // label
      n.group.getWorldPosition(v);
      v.y -= 1.75 * s;
      v.project(camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15 && !isActive;
      const lw = n.label.offsetWidth || 90;
      const lx = Math.min(Math.max(((v.x + 1) / 2) * w, lw / 2 + 8), w - lw / 2 - 8);
      n.label.style.transform = `translate(${lx}px, ${((1 - v.y) / 2) * h}px) translate(-50%, 0)`;
      n.label.classList.toggle("hidden", !visible);
      n.label.classList.toggle("hover", hovered === key);
    }

    // floaters
    for (const f of floaters) {
      const d = f.userData;
      f.rotation.x += d.rx * dt * motion;
      f.rotation.y += d.ry * dt * motion;
      f.position.y = d.base.y + Math.sin(t * d.sp * motion + d.ph) * d.amp;
    }

    // lights drift
    roseLight.position.set(Math.sin(t * 0.4 * motion) * 14, 5 + Math.sin(t * 0.3) * 2, 11 + Math.cos(t * 0.4 * motion) * 3);
    coolLight.position.set(Math.cos(t * 0.3 * motion) * -9, -2, -4 + Math.sin(t * 0.3 * motion) * 4);
    scene.getObjectByName("stars").rotation.y += dt * 0.004 * motion;

    renderer.render(scene, camera);
  }
  themeHook = (t) => {
    TINT.A.forEach((c) => c.set(t.accent));
    TINT.B.forEach((c) => c.set(t.accent2));
    scene.fog.color.set(t.bg);
  };
  themeHook(themes[currentTheme]);
  frame();
  window.__portfolio = { select, home, setTheme, ready: true };
}
