// ═════════════════════════ 레이저의 원리 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const COL = { e: "#5fd0ff", p: "#ff5a3c", g: "#3f6fb0", up: "#ffb347", pump: "#c77dff", lo: "#4fd1c5", ruby: "#ff4d6d", cu: "#d08a4a" };
function wl2rgb(w) {
  if (w < 380) return [0.74, 0.48, 1];     // 자외선: 보랏빛으로 표시
  if (w > 750) return [0.78, 0.2, 0.16];   // 적외선: 어두운 빨강으로 표시
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else r = 1;
  const f = w < 420 ? 0.45 + (0.55 * (w - 380)) / 40 : w > 700 ? 0.35 + (0.65 * (750 - w)) / 50 : 1;
  return [r * f, g * f, b * f].map((v) => Math.pow(v, 0.8));
}
const wlHex = (nm) => "#" + wl2rgb(nm).map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("");
const wlName = (nm) => nm < 380 ? "자외선" : nm < 430 ? "보라" : nm < 495 ? "파랑" : nm < 570 ? "초록" : nm < 590 ? "노랑" : nm < 620 ? "주황" : nm <= 750 ? "빨강" : "적외선";
const HC = 1239.84;                       // hc (eV·nm)
const eph = (nm) => HC / nm;              // 빛알 하나의 에너지 (eV)
const fOf = (nm) => 299792.458 / nm;      // 진동수 (×10¹² Hz)
const f14 = (nm) => 2997.92458 / nm;      // 진동수 (×10¹⁴ Hz)
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
// 좁은 화면(세로로 긴 3D 창)에서는 카메라를 뒤로 물려 장면이 잘리지 않게
function fitR(r) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return r * Math.pow(Math.max(1, 1.35 / asp), 0.85); }
function camFit(c, ms) { camTo(c[0], fitR(c[1]), c[2], c[3], ms); }
// 보이지 않는 누르기 판: 작은 구조도 쉽게 눌러 설명을 볼 수 있게
function pickZone(w, h, pos, info) { const m = B.MeshBuilder.CreatePlane("pz", { width: w, height: h, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.position.copyFrom(pos); m.visibility = 0; m.metadata = { info }; if (glow) glow.addExcludedMesh(m); return m; }
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function metal(hex, e = 0.1) { const m = keep(new B.StandardMaterial("mt", scene)); m.diffuseColor = C3.FromHexString(hex); m.emissiveColor = C3.FromHexString(hex).scale(e); m.specularColor = new C3(0.85, 0.85, 0.85); m.specularPower = 48; m._base = C3.FromHexString(hex); m._e = e; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
const lite = (nm, k = 0.4) => "#" + wl2rgb(nm).map((v) => Math.round((clamp(v) * (1 - k) + k) * 255).toString(16).padStart(2, "0")).join("");
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
function orient(m, dir) { m.rotationQuaternion = upTo(dir, new B.Quaternion()); return m; }   // 메시의 위(+y)를 dir 쪽으로
// 고칠 수 있는 관(빛의 물결)
function wtube(n, radius, mat) {
  const path = []; for (let i = 0; i < n; i++) path.push(new V(i * 0.01, Math.sin(i) * 0.001, 0));
  const m = B.MeshBuilder.CreateTube("wt", { path, radius, tessellation: 8, updatable: true, cap: B.Mesh.NO_CAP }, scene);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m._path = path; m._r = radius; return m;
}
function setTube(m, fn) { const p = m._path; for (let i = 0; i < p.length; i++) fn(i, p[i], p.length); B.MeshBuilder.CreateTube("wt", { path: p, radius: m._r, instance: m }); }
const perpOf = (d) => { const p = V.Cross(d, new V(0, 0, 1)); if (p.lengthSquared() < 1e-4) V.CrossToRef(d, new V(1, 0, 0), p); return p.normalize(); };
class Pho {   // 빛알(광자) 하나: 파장에 맞는 색과 물결
  constructor(len = 2.2, amp = 0.2, r = 0.05, n = 150) { this.len = len; this.amp = amp; this.mat = emat("#ffffff"); this.m = wtube(n, r, this.mat); this.m.setEnabled(false); this.nm = 0; this.lv = 0.2; }
  color(nm) { if (nm !== this.nm) { this.nm = nm; const c = wl2rgb(nm); this.mat.emissiveColor.set(c[0], c[1], c[2]); this.lv = 0.17 * Math.pow(nm / 400, 0.85); } }
  place(head, dir, nm, s = 1, perp) {
    this.color(nm); perp = perp || perpOf(dir); const L = this.len * s, A = this.amp * s, lv = this.lv * s;
    setTube(this.m, (i, p, n) => { const u = i / (n - 1), q = -L + u * L, env = Math.sin(Math.PI * u) ** 2, w = A * env * Math.sin((2 * Math.PI * q) / lv); p.set(head.x + dir.x * q + perp.x * w, head.y + dir.y * q + perp.y * w, head.z + dir.z * q + perp.z * w); });
    this.m.setEnabled(true);
  }
  hide() { this.m.setEnabled(false); }
}
function beamMesh(from, to, r0, r1) {   // 등에서 나가는 빛줄기(원뿔)
  const d = from.subtract(to), L = d.length(), m = B.MeshBuilder.CreateCylinder("beam", { height: L, diameterTop: 2 * r0, diameterBottom: 2 * r1, tessellation: 40, cap: B.Mesh.NO_CAP }, scene);
  orient(m, d); m.position.copyFrom(V.Center(from, to)); m.isPickable = false;
  const mat = keep(new B.StandardMaterial("bmm", scene)); mat.disableLighting = true; mat.emissiveColor = C3.White(); mat.alpha = 0.1; mat.backFaceCulling = false; mat.disableDepthWrite = true; m.material = mat;
  if (glow) glow.addExcludedMesh(m);
  m.setCol = (nm, a) => { const c = wl2rgb(nm); mat.emissiveColor.set(c[0], c[1], c[2]); mat.alpha = a; m.setEnabled(a > 0.005); };
  return m;
}
function lampMesh(pos, to, info) {   // 빛을 내는 등(몸통 + 색 필터)
  const d = to.subtract(pos).normalize();
  const body = cyl(1.9, 2.4, pos.subtract(d.scale(1.25)), M("#3b4556", { e: 0.2, s: 0.5 }), info); orient(body, d);
  const rim = B.MeshBuilder.CreateTorus("lr", { diameter: 1.95, thickness: 0.18, tessellation: 40 }, scene); orient(rim, d); rim.position.copyFrom(pos.subtract(d.scale(0.05))); rim.material = M("#7b8799", { e: 0.25, s: 0.7 }); rim.isPickable = false;
  const fm = keep(new B.StandardMaterial("flt", scene)); fm.disableLighting = true; fm.emissiveColor = C3.White(); fm.backFaceCulling = false;
  const f = cyl(1.6, 0.06, pos, fm); orient(f, d);
  return { body, f, setCol: (nm, on) => { const c = wl2rgb(nm), k = on ? 1 : 0.18; fm.emissiveColor.set(c[0] * k, c[1] * k, c[2] * k); } };
}
function texPlane(w, h, pw, ph, pos, info) {   // 글씨·눈금을 그리는 판(DynamicTexture)
  const dt = keep(new B.DynamicTexture("dt", { width: pw, height: ph }, scene, true)); dt.hasAlpha = true;
  const mat = keep(new B.StandardMaterial("dtm", scene)); mat.diffuseTexture = dt; mat.useAlphaFromDiffuseTexture = true; mat.emissiveColor = C3.White(); mat.disableLighting = true; mat.backFaceCulling = false;
  const m = B.MeshBuilder.CreatePlane("tp", { width: w, height: h }, scene); m.material = mat; m.position.copyFrom(pos);
  if (info) m.metadata = { info }; else m.isPickable = false; if (glow) glow.addExcludedMesh(m);
  m.g = dt.getContext(); m.dt = dt; m.W = pw; m.H = ph; return m;
}
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}
// 입자 묶음(전자): 빛나는 작은 공
function swarm(n, hex, d = 0.22) { const s = new Dyn(sphereM(10), n, "#ffffff", null, emat(hex)); s.on = new Uint8Array(n); s.p = []; s.v = []; s.a = new Float32Array(n); s.d = d; for (let i = 0; i < n; i++) { s.p.push(new V()); s.v.push(new V()); s.hide(i); } s.flush(); s.free = () => { for (let i = 0; i < n; i++) if (!s.on[i]) return i; return -1; }; s.clear = () => { s.on.fill(0); for (let i = 0; i < n; i++) s.hide(i); s.flush(); }; return s; }
function signSprite(pos, parent) { const m = B.MeshBuilder.CreatePlane("sg", { size: 0.5 }, scene); m.position.copyFrom(pos); if (parent) m.parent = parent; m.billboardMode = B.Mesh.BILLBOARDMODE_ALL; m.isPickable = false; if (glow) glow.addExcludedMesh(m); return m; }
