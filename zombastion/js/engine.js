// Vykresľovacie jadro: renderer, kamera, spoločný materiál, skladačka modelov, častice, lúče, škvrny.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

/* ---------- MATERIÁL: farby vo vrcholoch, žiara v atribúte glow, jemné obrysové svetlo ---------- */
export const rim = { value: new THREE.Color(0x8fb8d8) };
export function makeMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .08, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.rimC = rim;
    s.vertexShader = "attribute float glow; varying float vGlow;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vGlow = glow;");
    s.fragmentShader = "varying float vGlow; uniform vec3 rimC;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * vGlow;\n { float rf = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); totalEmissiveRadiance += rimC * rf * .22 * (1. - min(1., vGlow)); }");
  };
  m.customProgramCacheKey = () => "zb" + (o.transparent ? 1 : 0);
  return m;
}
export const MAT = makeMat();

/* ---------- SKLADAČKA: spája tvary do jednej geometrie = jedno vykreslenie na objekt ---------- */
const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpC = new THREE.Color();
export class Build {
  constructor(ao = .8) { this.p = []; this.n = []; this.c = []; this.g = []; this.ao = ao; this.stack = [new THREE.Matrix4()]; }
  /** Posun/otočenie pre blok príkazov. */
  at(x, y, z, ry, f, s = 1) { const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s)); this.stack.push(this.stack.at(-1).clone().multiply(m)); f(this); this.stack.pop(); return this; }
  add(geo, col, o = {}) {
    const g = geo.index ? memo(geo.uuid, () => geo.toNonIndexed()) : geo, P = g.attributes.position, N = g.attributes.normal;
    tmpE.set(o.rx || 0, o.ry || 0, o.rz || 0); tmpQ.setFromEuler(tmpE);
    tmpM.compose(V(o.x || 0, o.y || 0, o.z || 0), tmpQ, V(o.sx || 1, o.sy || 1, o.sz || 1)).premultiply(this.stack.at(-1));
    const nm = new THREE.Matrix3().getNormalMatrix(tmpM), v = V(); tmpC.set(col); const { r, g: gg, b } = tmpC, gl = o.glow || 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(tmpM); this.p.push(v.x, v.y, v.z);
      const k = gl ? 1 : this.ao ? .58 + .42 * Math.min(1, Math.max(0, v.y / this.ao)) : 1;
      this.c.push(r * k, gg * k, b * k); this.g.push(gl);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
    }
    return this;
  }
  box(w, h, d, col, o = {}) { // y je spodok kvádra
    const b = o.b ?? Math.min(w, h, d) * .18;
    const g = b ? memo(`r${w},${h},${d},${b}`, () => new RoundedBoxGeometry(w, h, d, 1, b)) : memo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
    return this.add(g, col, { ...o, y: (o.y || 0) + (o.c ? 0 : h / 2) });
  }
  cyl(r1, r2, h, col, o = {}) { // r1 hore, r2 dole
    const g = memo(`c${r1},${r2},${h},${o.n || 12}`, () => new THREE.CylinderGeometry(r1, r2, h, o.n || 12)); return this.add(g, col, { ...o, y: (o.y || 0) + (o.c ? 0 : h / 2) });
  }
  sph(r, col, o = {}) { return this.add(memo(`s${r},${o.n || 10}`, () => new THREE.SphereGeometry(r, o.n || 10, Math.ceil((o.n || 10) * .7))), col, o); }
  rock(r, col, o = {}) { return this.add(memo(`i${r}`, () => { const g = new THREE.IcosahedronGeometry(r, 0); g.computeVertexNormals(); return g; }), col, o); }
  cone(r, h, col, o = {}) { return this.cyl(0, r, h, col, o); }
  tor(r, t, col, o = {}) { return this.add(memo(`t${r},${t},${o.n || 18}`, () => new THREE.TorusGeometry(r, t, 6, o.n || 18)), col, o); }
  prism(w, h, d, col, o = {}) { // sedlová strecha, hrebeň pozdĺž z
    return this.add(memo(`p${w},${h},${d}`, () => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }), col, o);
  }
  geo() {
    const g = new THREE.BufferGeometry(); const f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute("position", f(this.p, 3)); g.setAttribute("normal", f(this.n, 3)); g.setAttribute("color", f(this.c, 3)); g.setAttribute("glow", f(this.g, 1)); return g;
  }
  mesh(mat = MAT) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = m.receiveShadow = true; return m; }
}

/* ---------- RENDERER ---------- */
export const E = { fx: [], time: 0, quality: 2, scene: null };
const isPhone = () => matchMedia("(pointer:coarse)").matches;
export function initEngine(canvas, quality) {
  const r = E.r = new THREE.WebGLRenderer({ canvas, antialias: quality < 2, powerPreference: "high-performance" });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.42;
  E.cam = new THREE.PerspectiveCamera(32, 1, .5, 120); E.canvas = canvas;
  E.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: isPhone() ? 2 : 4 }));
  E.pass = new RenderPass(new THREE.Scene(), E.cam); E.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .55, .55, .82);
  E.composer.addPass(E.pass); E.composer.addPass(E.bloom); E.composer.addPass(new OutputPass());
  setQuality(quality); addEventListener("resize", resize);
}
export function setQuality(q) { E.quality = q; resize(); if (E.scene) applyShadow(E.scene); }
function applyShadow(scene) { scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow) { const s = E.quality === 2 && !isPhone() ? 2048 : E.quality ? 1024 : 512; if (o.shadow.mapSize.x !== s) { o.shadow.mapSize.set(s, s); o.shadow.map?.dispose(); o.shadow.map = null; } } }); }
export function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, [1, 1.35, 2][E.quality]);
  E.w = w; E.h = h; E.r.setPixelRatio(d); E.r.setSize(w, h, false); E.composer.setPixelRatio(d); E.composer.setSize(w, h);
  E.bloom.resolution.set(w / 2, h / 2); E.cam.aspect = w / h; E.cam.updateProjectionMatrix(); E.onResize?.();
}
export function setScene(scene) { E.scene = scene; E.pass.scene = scene; applyShadow(scene); }
export function render() { if (!E.scene) return; if (E.quality > 0) E.composer.render(); else E.r.render(E.scene, E.cam); }

/** Základ scény: obloha, hmla, slnko s tieňmi, protisvetlo. */
export function makeScene({ sky, sun, sunI = 3, hemi, ground, hemiI = 1.1, rimC, dir = [-6, 11, -5], area = 11, center = [7, 4], fog = [24, 58] }) {
  const s = new THREE.Scene(); s.background = new THREE.Color(sky); s.fog = new THREE.Fog(sky, ...fog); s.userData.rim = new THREE.Color(rimC ?? sun);
  s.add(new THREE.HemisphereLight(hemi, ground, hemiI));
  const d = new THREE.DirectionalLight(sun, sunI); d.position.set(center[0] + dir[0], dir[1], center[1] + dir[2]); d.target.position.set(center[0], 0, center[1]);
  d.castShadow = true; const c = d.shadow.camera; c.left = c.bottom = -area; c.right = c.top = area; c.near = .5; c.far = 40; d.shadow.bias = -.0006; d.shadow.normalBias = .025; d.shadow.radius = 3;
  s.add(d, d.target); return s;
}

/* ---------- KAMERA: sama sa zmestí na obrazovku, ťahanie a priblíženie prstami ---------- */
export class Rig {
  constructor(o) { Object.assign(this, { yaw: 0, pitch: .95, zoom: 1, minZoom: .8, maxZoom: 2.4, px: 0, pz: 0, shake: 0, inset: { t: 0, b: 0, l: 0, r: 0 } }, o); this.cz = 1; this.cx = 0; this.cy = 0; }
  fit() {
    const c = E.cam, free = { w: E.w - this.inset.l - this.inset.r, h: E.h - this.inset.t - this.inset.b }; c.clearViewOffset();
    const dirv = V(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)), t = V(...this.center);
    let lo = 3, hi = 90, box; for (let i = 0; i < 18; i++) {
      const d = (lo + hi) / 2; c.position.copy(t).addScaledVector(dirv, d); c.lookAt(t); c.updateMatrixWorld();
      box = [1e9, -1e9, 1e9, -1e9]; for (const p of this.points) { const v = V(...p).project(c); const x = v.x * E.w / 2, y = v.y * E.h / 2; box = [Math.min(box[0], x), Math.max(box[1], x), Math.min(box[2], y), Math.max(box[3], y)]; if (v.z > 1) box = [-1e9, 1e9, -1e9, 1e9]; }
      box[1] - box[0] < free.w && box[3] - box[2] < free.h ? (hi = d) : (lo = d);
    }
    this.dist = hi; this.dirv = dirv;
    this.ox = (box[0] + box[1]) / 2 - (this.inset.l - this.inset.r) / 2; this.oy = -(box[2] + box[3]) / 2 - (this.inset.t - this.inset.b) / 2;
  }
  update(dt) {
    const k = 1 - Math.exp(-dt * 10); this.cz += (this.zoom - this.cz) * k; const lim = this.pan ?? 6 * Math.max(0, this.zoom - .75);
    this.px = Math.max(-lim, Math.min(lim, this.px)); this.pz = Math.max(-lim, Math.min(lim, this.pz)); this.cx += (this.px - this.cx) * k; this.cy += (this.pz - this.cy) * k;
    const sh = this.shake; this.shake = Math.max(0, sh - dt * 1.6); const j = () => (Math.random() - .5) * sh * sh * .5;
    const t = V(this.center[0] + this.cx + j(), this.center[1], this.center[2] + this.cy + j()), c = E.cam;
    c.position.copy(t).addScaledVector(this.dirv, this.dist / this.cz); c.lookAt(t); c.setViewOffset(E.w, E.h, this.ox, this.oy, E.w, E.h); c.updateMatrixWorld();
    if (E.scene.fog) { E.scene.fog.near = this.dist * .95; E.scene.fog.far = this.dist * 2.1; }
  }
  /** Bod na rovine y pod pixelom. */
  pick(sx, sy, y = 0) { const c = E.cam, v = V(sx / E.w * 2 - 1, 1 - sy / E.h * 2, .5).unproject(c).sub(c.position); const t = (y - c.position.y) / v.y; return V().copy(c.position).addScaledVector(v, t); }
  drag(dx, dy) { const s = this.dist / this.cz * .00062 * 900 / E.h * 1.1, a = this.yaw; this.px -= (dx * Math.cos(a) + dy * Math.sin(a)) * s; this.pz -= (-dx * Math.sin(a) + dy * Math.cos(a)) * s; }
}
export function project(x, y, z) { const v = V(x, y, z).project(E.cam); return { x: (v.x + 1) / 2 * E.w, y: (1 - v.y) / 2 * E.h, ok: v.z < 1 }; }

/** Vstup: ťuk, ťahanie, štipnutie, koliesko. */
export function input(el, h) {
  const ps = new Map(); let moved = 0, pinch = 0;
  el.addEventListener("pointerdown", (e) => { el.setPointerCapture?.(e.pointerId); ps.set(e.pointerId, [e.clientX, e.clientY]); if (ps.size === 1) { moved = 0; h().down?.(e.clientX, e.clientY); } else moved = 99; });
  el.addEventListener("pointermove", (e) => {
    const p = ps.get(e.pointerId); if (!p) { h().hover?.(e.clientX, e.clientY); return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if (ps.size === 2) { const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) { const r = h().rig; r.zoom = Math.max(r.minZoom, Math.min(r.maxZoom, r.zoom * d / pinch)); } pinch = d; return; }
    moved += Math.abs(dx) + Math.abs(dy); if (moved > 9) h().rig?.drag(dx, dy);
  });
  const up = (e) => { if (!ps.delete(e.pointerId)) return; pinch = 0; if (!ps.size && moved <= 9 && e.type === "pointerup") h().tap?.(e.clientX, e.clientY); };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", (e) => { e.preventDefault(); const r = h().rig; if (r) r.zoom = Math.max(r.minZoom, Math.min(r.maxZoom, r.zoom * Math.exp(-e.deltaY * .0012))); }, { passive: false });
}

/* ---------- ČASTICE ---------- */
const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const dyn = (g, n, k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(k * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
export class Particles {
  constructor(max = 1400) {
    this.max = max; this.list = []; const g = quad(); this.a = dyn(g, "iA", max, 4); this.b = dyn(g, "iB", max, 4); this.c = dyn(g, "iC", max, 2); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({ ...PREMUL,
      vertexShader: `attribute vec4 iA,iB; attribute vec2 iC; varying vec2 u; varying vec4 col; varying float ad;
        void main(){ u=position.xy; col=iB; ad=iC.x; float c=cos(iC.y),s=sin(iC.y); vec4 p=viewMatrix*vec4(iA.xyz,1.); p.xy+=mat2(c,s,-s,c)*position.xy*iA.w; gl_Position=projectionMatrix*p; }`,
      fragmentShader: `varying vec2 u; varying vec4 col; varying float ad; void main(){ float r=length(u); if(r>1.) discard; float a=col.a*(ad>.5?pow(1.-r,1.6):smoothstep(1.,.35,r)); gl_FragColor=vec4(col.rgb*a,a*(1.-ad));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  /** o: x,y,z,vx,vy,vz,s(veľkosť),g(rast),life,c(hex),i(jas),a(alfa),add,grav,drag */
  emit(o) { if (this.list.length >= this.max) return; tmpC.set(o.c ?? 0xffffff); const i = o.i || 1; this.list.push({ vx: 0, vy: 0, vz: 0, g: 0, grav: 0, drag: 0, a: 1, add: 0, rot: rand(6.28), ...o, t: 0, r: tmpC.r * i, gg: tmpC.g * i, b: tmpC.b * i }); }
  burst(n, f) { n = Math.ceil(n * [.4, .7, 1][E.quality]); for (let i = 0; i < n; i++) this.emit(f(i)); }
  update(dt) {
    let n = 0; const A = this.a.array, B = this.b.array, C = this.c.array, L = this.list;
    for (const p of L) {
      p.t += dt; if (p.t >= p.life) continue; if (p.t >= 0) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .02 && p.grav) { p.y = .02; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } p.s += p.g * dt; }
      const f = 1 - p.t / p.life, i4 = n * 4; A[i4] = p.x; A[i4 + 1] = p.y; A[i4 + 2] = p.z; A[i4 + 3] = p.t < 0 ? 0 : p.s * (p.add ? .4 + .6 * f : 1); B[i4] = p.r; B[i4 + 1] = p.gg; B[i4 + 2] = p.b; B[i4 + 3] = p.a * Math.min(1, f * 1.6); C[n * 2] = p.add; C[n * 2 + 1] = p.rot; L[n++] = p;
    }
    L.length = n; this.mesh.geometry.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true;
  }
}
/* ---------- LÚČE A SVETELNÉ STOPY ---------- */
const UP = V(0, 1, 0);
export class Beams {
  constructor(max = 320) { this.max = max; this.list = []; const g = new THREE.BoxGeometry(1, 1, 1); this.mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), max); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.renderOrder = 6; this.mesh.setColorAt(0, tmpC); }
  add(ax, ay, az, bx, by, bz, w, c, i = 3, life = .06) { if (this.list.length < this.max) this.list.push({ ax, ay, az, bx, by, bz, w, c, i, life, t: 0 }); }
  zap(ax, ay, az, bx, by, bz, w, c, life = .14) { const n = 5; let px = ax, py = ay, pz = az; for (let i = 1; i <= n; i++) { const k = i / n, j = i === n ? 0 : .16, x = ax + (bx - ax) * k + rand(-j, j), y = ay + (by - ay) * k + rand(-j, j), z = az + (bz - az) * k + rand(-j, j); this.add(px, py, pz, x, y, z, w, c, 4, life); px = x; py = y; pz = z; } }
  update(dt) {
    let n = 0; const d = V(), m = tmpM, q = tmpQ;
    for (const b of this.list) {
      const f = 1 - b.t / b.life; b.t += dt; if (f <= 0) continue; d.set(b.bx - b.ax, b.by - b.ay, b.bz - b.az); const l = d.length() || .001; q.setFromUnitVectors(UP, d.multiplyScalar(1 / l));
      m.compose(V((b.ax + b.bx) / 2, (b.ay + b.by) / 2, (b.az + b.bz) / 2), q, V(b.w, l, b.w)); this.mesh.setMatrixAt(n, m); this.mesh.setColorAt(n, tmpC.set(b.c).multiplyScalar(b.i * Math.min(1, .3 + f))); this.list[n++] = b;
    }
    this.list.length = n; this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true;
  }
}
/* ---------- ŠKVRNY NA ZEMI (krv, spáleniny, kaluže svetla) ---------- */
export class Decals {
  constructor(max = 220) {
    this.max = max; this.i = 0; const g = quad(); this.a = dyn(g, "iA", max, 4); this.b = dyn(g, "iB", max, 4); this.c = dyn(g, "iC", max, 2); g.instanceCount = max;
    const m = new THREE.ShaderMaterial({ ...PREMUL, vertexShader: `attribute vec4 iA,iB; attribute vec2 iC; varying vec2 u; varying vec4 col; varying vec2 k; void main(){ u=position.xy; col=iB; k=iC; gl_Position=projectionMatrix*viewMatrix*vec4(iA.x+position.x*iA.w,iA.y,iA.z+position.y*iA.w,1.); gl_Position.z-=.0006*gl_Position.w; }`,
      fragmentShader: `varying vec2 u,k; varying vec4 col; void main(){ float r=length(u), a; if(k.x>.5){ a=col.a*pow(max(0.,1.-r),2.); } else { float t=atan(u.y,u.x)+k.y; float e=.62+.16*sin(t*5.+k.y*3.)+.1*sin(t*11.)+.08*sin(t*17.+k.y); a=col.a*smoothstep(e,e-.12,r); } gl_FragColor=vec4(col.rgb*a,a*(1.-k.x));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
  }
  add(x, z, s, c, a = .7, light = 0, i = 1) { const n = this.i++ % this.max; tmpC.set(c).multiplyScalar(i); this.a.setXYZW(n, x, .015 + (n % 20) * .0004, z, s); this.b.setXYZW(n, tmpC.r, tmpC.g, tmpC.b, a); this.c.setXY(n, light, rand(6)); this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true; }
}
/* ---------- UKAZOVATELE ŽIVOTA ---------- */
export class Bars {
  constructor(max = 240) {
    this.max = max; const g = quad(); this.a = dyn(g, "iA", max, 4); this.b = dyn(g, "iB", max, 2); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, vertexShader: `attribute vec4 iA; attribute vec2 iB; varying vec2 u; varying vec2 k; void main(){ u=position.xy*.5+.5; k=iB; vec4 p=viewMatrix*vec4(iA.xyz,1.); p.xy+=position.xy*vec2(iA.w,.036); gl_Position=projectionMatrix*p; }`,
      fragmentShader: `varying vec2 u,k; void main(){ vec3 c=mix(vec3(.85,.08,.04),vec3(.45,.85,.12),k.x); if(k.y>.5) c=vec3(.95,.25,.05); float in1=step(u.x,k.x); bool edge=u.y<.18||u.y>.82; gl_FragColor=edge?vec4(0.,0.,0.,.7):vec4(mix(vec3(.02),c,in1),.92);
        #include <colorspace_fragment>
      }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.n = 0;
  }
  begin() { this.n = 0; }
  put(x, y, z, w, f, boss = 0) { if (this.n < this.max) { this.a.setXYZW(this.n, x, y, z, w); this.b.setXY(this.n++, f, boss); } }
  end() { this.mesh.geometry.instanceCount = this.n; this.a.needsUpdate = this.b.needsUpdate = true; }
}
export function disposeScene(s) { s.traverse((o) => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.material && o.material !== MAT && !o.userData.keep) { o.material.map?.dispose(); o.material.dispose?.(); } if (o.isInstancedMesh) o.dispose(); }); }
export { V };
