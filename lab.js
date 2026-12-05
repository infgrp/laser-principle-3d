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

// ═════════════════════════ ① 빛과 원자의 세 가지 만남 ═════════════════════════
const NA = {};
const LNM = 694;   // 루비 레이저의 빛 (694 nm)
const R1 = 1.5, R2 = 3.2, LD = { x: 9.5, y1: -2.2, y2: 2.2 };
const CH = v3(0, -15, 0), CHX = (k) => -10 + 4 * k, CHT = (k) => 28.5 + k;
const ST_A = [
  { n: "흡수", t0: 0, d: H`원자 속 전자는 정해진 에너지 준위에만 있을 수 있다. 에너지가 꼭 $hf = E_2 - E_1$ 인 빛알이 오면 전자가 빛알을 <b>흡수</b>하고 위 준위(들뜬 상태)로 올라간다.` },
  { n: "자발 방출", t0: 8, d: H`들뜬 상태는 오래가지 못한다. 전자는 약 $10^{-8}$ s 안에 <b>저절로</b> 내려오며 빛알을 낸다. 언제, 어느 방향으로, 어떤 위상으로 나올지는 <b>제멋대로</b>이다 — 전구, 형광등, 별빛이 모두 이렇게 나온다.` },
  { n: "유도 방출", t0: 16.5, d: H`들뜬 전자 곁을 에너지가 꼭 맞는 빛알이 지나가면, 전자가 그 빛알에 <b>이끌려</b> 내려오며 빛알을 하나 더 낸다. 새 빛알은 들어온 빛알과 <b>진동수·방향·위상이 똑같은 쌍둥이</b>이다. 1917년 아인슈타인이 이론으로 예언했다.` },
  { n: "빛의 증폭", t0: 26, d: H`들뜬 원자들이 줄지어 있으면 빛알 하나가 2개, 4개, 8개 … 로 불어난다. 이것이 <b>LASER</b> — Light Amplification by Stimulated Emission of Radiation(유도 방출에 의한 빛의 증폭)이다.` },
  { n: "정리: 세 가지 만남", t0: 36, d: H`<b>흡수</b>는 빛을 줄이고, <b>자발 방출</b>은 제멋대로 빛을 내며, <b>유도 방출</b>만이 똑같은 빛을 불린다. 레이저를 만들려면 유도 방출이 흡수보다 많아야 한다 — 다음 탭의 <b>밀도 반전</b>.` }];
const CAM_A = [[v3(3, 0, 0), 27, -Math.PI / 2, 1.38], [v3(2, 0, 0), 31, -Math.PI / 2 - 0.15, 1.3], [v3(2, 0, 0), 30, -Math.PI / 2, 1.38], [CH.add(v3(0, 0, 0)), 30, -Math.PI / 2 - 0.2, 1.3], [v3(2, -7, 0), 46, -Math.PI / 2, 1.35]];
const LEV1 = [[0, 0], [3.2, 0], [3.6, 1], [11.0, 1], [11.35, 0], [12.6, 0], [13.0, 1], [14.3, 1], [14.65, 0], [18.0, 0], [18.4, 1], [21.0, 1], [21.35, 0]];
function lev1(t) { const L = LEV1; if (t >= L[L.length - 1][0]) return 0; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const [a, va] = L[i - 1], [b, vb] = L[i]; return lerp(va, vb, smooth(a, b, t)); } return 0; }
const D1 = v3(0.75, 0.55, -0.35).normalize(), D2 = v3(-0.55, -0.6, 0.55).normalize();
const DS = v3(1, -0.42, 0).normalize(), PS = v3(0.42, 1, 0).normalize();   // 유도 방출: 준위 그림 아래로 비스듬히 지나간다
const PH1 = [   // 빛알: [시작, 끝, 출발점, 도착점, 위아래 어긋남]
  [1.6, 3.2, v3(-16, 0, 0), v3(-0.2, 0, 0)], [11.0, 13.8, D1.scale(R2), D1.scale(R2 + 16)], [11.6, 12.6, v3(-10, 0, 0), v3(-0.2, 0, 0)], [14.3, 17.0, D2.scale(R2), D2.scale(R2 + 16)],
  [16.8, 18.0, v3(0, -12, 0), v3(0, -0.2, 0)], [19.0, 21.0, DS.scale(-20), v3(0, 0, 0)], [21.0, 24.2, PS.scale(0.4), PS.scale(0.4).add(DS.scale(22))], [21.0, 24.2, PS.scale(-0.4), PS.scale(-0.4).add(DS.scale(22))]];
function atomMesh(c, s = 1, info) {
  const n = ball(0.62 * s, c, emat(COL.p), INFO.nucleus);
  const rings = [R1, R2].map((r, j) => { const m = B.MeshBuilder.CreateTorus("ar", { diameter: 2 * r * s, thickness: 0.05 * s, tessellation: 72 }, scene); m.rotation.x = Math.PI / 2; m.position.copyFrom(c); m.material = emat(j ? "#5a4a2a" : "#2b4570"); m.isPickable = false; return m; });
  const e = ball(0.38 * s, c, emat(COL.e), info || INFO.electron);
  const z = pickZone(2 * (R2 + 0.3) * s, 2 * (R2 + 0.3) * s, c.add(v3(0, 0, 0.3)), INFO.orbit);   // 궤도 둘레를 누르면 설명
  return { c, s, e, rings, all: [n, e, z, ...rings], a: hsh(c.x, c.y) * 6 };
}
function placeE(A, lev, w) { const r = lerp(R1, R2, lev) * A.s, a = A.a + w / (0.6 + lev); A.e.position.set(A.c.x + r * Math.cos(a), A.c.y + r * Math.sin(a), A.c.z); A.rings[1].material.emissiveColor.copyFrom(C3.FromHexString("#5a4a2a").scale(1 + 1.6 * lev)); }
function buildThree() {
  sweep(); setGlow(); for (const k in NA) delete NA[k];
  NA.A = atomMesh(v3(0, 0, 0));
  // 에너지 준위 그림
  [LD.y1, LD.y2].forEach((y, j) => box(4.2, 0.09, 0.09, v3(LD.x, y, 0), emat(j ? "#ffb347" : "#7fa8d8")));
  pickZone(5.2, 6, v3(LD.x, 0, 0.3), INFO.level);
  NA.mk = ball(0.45, v3(LD.x, LD.y1 + 0.3, 0), emat(COL.e));
  NA.up = wire([v3(LD.x - 1.3, LD.y1 + 0.1, 0), v3(LD.x - 1.3, LD.y2 - 0.1, 0)], 0.07, emat("#66e09a")); NA.dn = wire([v3(LD.x + 1.3, LD.y1 + 0.1, 0), v3(LD.x + 1.3, LD.y2 - 0.1, 0)], 0.07, emat("#ff9a5a"));
  tag(H`$E_2$ 들뜬 상태`, v3(LD.x + 3.6, LD.y2, 0), "val"); tag(H`$E_1$ 바닥 상태`, v3(LD.x + 3.6, LD.y1, 0), "val"); tag(H`$hf = E_2 - E_1$`, v3(LD.x, 0, 0), "dim");
  NA.ph = PH1.map(() => new Pho(2.0, 0.24, 0.06));
  // 줄지은 원자들
  NA.ch = []; for (let k = 0; k < 6; k++) NA.ch.push(atomMesh(CH.add(v3(CHX(k), 0, 0)), 0.62));
  NA.cp = []; for (let j = 0; j < 16; j++) NA.cp.push(new Pho(1.7, 0.18, 0.045));
  NA.cTag = tag("", () => (TL.t > 27 && TL.t < 36.5 ? CH.add(v3(Math.min(13, -16 + 4 * (TL.t - 27)), 2.6, 0)) : null), "hot");
  tag("빛알을 흡수 → 위로", win(3.2, 8, () => v3(0, 4.4, 0)), "hot");
  tag("제멋대로 방향으로 나간다", win(11.4, 16.4, () => v3(0, 4.4, 0)), "hot");
  tag("쌍둥이 빛알: 진동수·방향·위상이 같다", win(21.2, 26, () => DS.scale(9).add(v3(0, -1.6, 0))), "hot");
  tag("들뜬 원자", win(26, 36, () => CH.add(v3(-10, -3, 0))), "dim");
  NA.lab = tag("", () => (TL.t > 25.5 ? null : v3(0, -4.4, 0)), "dim");
}
function updThree(t, dt) {
  WT += dt;
  const lv = lev1(t); placeE(NA.A, lv, WT * 1.6);
  NA.mk.position.y = lerp(LD.y1, LD.y2, lv) + 0.3;
  const d = (lev1(t + 0.25) - lev1(t - 0.25)); NA.up.setEnabled(d > 0.05); NA.dn.setEnabled(d < -0.05);
  NA.lab.el.textContent = t > 25.5 ? "" : lv > 0.5 ? "들뜬 상태 (E₂)" : "바닥 상태 (E₁)";
  const chOn = t > 24.5; NA.ch.forEach((A) => A.all.forEach((m) => m.setEnabled(chOn)));
  PH1.forEach(([a, b, p, q], j) => { const o = NA.ph[j]; if (t < a || t > b) { o.hide(); return; } const u = (t - a) / (b - a), dir = q.subtract(p).normalize(); o.place(V.Lerp(p, q, u).add(dir.scale(1.0)), dir, LNM, 1, j >= 5 ? PS : null); });
  // 줄지은 원자: 빛알이 지나갈 때마다 두 배
  let n = 1; for (let k = 0; k < 6; k++) { const tk = CHT(k), l = t < tk ? 1 : 1 - smooth(tk, tk + 0.35, t); placeE(NA.ch[k], l, WT * 1.6 + k); if (t >= tk + 0.1) n *= 2; }
  const on = t > 27 && t < 36.5, hx = -16 + 4 * (t - 27), m = Math.min(16, n);
  NA.cp.forEach((o, j) => { if (!on || j >= m) { o.hide(); return; } const row = j % 4, col = Math.floor(j / 4); o.place(CH.add(v3(hx, (row - 1.5) * 0.62, (col - 1.5) * 0.62)), v3(1, 0, 0), LNM, 0.9, v3(0, 1, 0)); });
  if (on) NA.cTag.el.textContent = n > 16 ? `빛알 ${n}개 (그림은 16개만)` : `빛알 ${n}개`;
}
function graphThree(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const F = "'Noto Sans KR', sans-serif", red = lite(LNM, 0.25);
  if (i <= 2) {
    const names = ["흡수", "자발 방출", "유도 방출"], cw = W / 3, y1 = Hh - 90, y2 = 120;
    const sq = (x0, y0, x1, y1b, col) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); const dx = x1 - x0, dy = y1b - y0, L = Math.hypot(dx, dy), px = -dy / L, py = dx / L; for (let k = 0; k <= 60; k++) { const u = k / 60, s = Math.sin(u * 2 * Math.PI * 4) * 6; const x = x0 + dx * u + px * s, y = y0 + dy * u + py * s; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
    const arr = (x, ya, yb, col) => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(x, ya); g.lineTo(x, yb); g.stroke(); const s = Math.sign(yb - ya); g.beginPath(); g.moveTo(x, yb + 4 * s); g.lineTo(x - 9, yb - 12 * s); g.lineTo(x + 9, yb - 12 * s); g.fill(); };
    for (let k = 0; k < 3; k++) {
      const x0 = k * cw, on = k === i, a = on ? 1 : 0.35; g.globalAlpha = a;
      if (on) { g.strokeStyle = "#7fe7ff"; g.lineWidth = 2; g.strokeRect(x0 + 4, 44, cw - 8, Hh - 56); }
      g.strokeStyle = "#ffb347"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 30, y2); g.lineTo(x0 + cw - 30, y2); g.stroke();
      g.strokeStyle = "#7fa8d8"; g.beginPath(); g.moveTo(x0 + 30, y1); g.lineTo(x0 + cw - 30, y1); g.stroke();
      const cx = x0 + cw / 2;
      if (k === 0) { sq(x0 + 14, y1 - 140, cx - 14, y1 - 30, red); arr(cx, y1 - 8, y2 + 10, "#66e09a"); }
      if (k === 1) { arr(cx, y2 + 8, y1 - 10, "#ff9a5a"); sq(cx + 10, y1 - 40, x0 + cw - 10, y1 - 150, red); }
      if (k === 2) { sq(x0 + 10, (y1 + y2) / 2 + 20, cx - 16, (y1 + y2) / 2 + 20, red); arr(cx, y2 + 8, y1 - 10, "#ff9a5a"); sq(cx + 14, (y1 + y2) / 2 + 8, x0 + cw - 8, (y1 + y2) / 2 + 8, red); sq(cx + 14, (y1 + y2) / 2 + 32, x0 + cw - 8, (y1 + y2) / 2 + 32, red); }
      g.fillStyle = "#dfe8f5"; g.font = `bold 23px ${F}`; g.textAlign = "center"; g.fillText(names[k], cx, 30 + 44);
      g.font = `19px ${F}`; g.fillStyle = "#c3d0de"; g.fillText(["빛알 1 → 0", "빛알 0 → 1", "빛알 1 → 2"][k], cx, Hh - 50); g.fillText(["", "(제멋대로)", "(쌍둥이)"][k], cx, Hh - 26);
      g.font = `20px ${F}`; g.textAlign = "left"; g.fillStyle = "#ffb347"; g.fillText("E₂", x0 + 12, y2 - 10); g.fillStyle = "#7fa8d8"; g.fillText("E₁", x0 + 12, y1 - 10); g.textAlign = "center";
    }
    g.globalAlpha = 1; g.textAlign = "left"; g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("빛과 원자가 만나는 세 가지 방법", 14, 28);
    return;
  }
  const L = 64, R = W - 16, T = 74, Bm = Hh - 60;
  const A = axes(g, W, Hh, L, R, T, Bm, -0.6, 6.6, 0, 70, [[0, "처음"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]], [[0, "0"], [16, "16"], [32, "32"], [64, "64"]], "지나간 들뜬 원자 수", null);
  for (let k = 0; k <= 6; k++) { const n = 2 ** k, on = k === 0 ? t > 27 : t >= CHT(k - 1) + 0.1; g.fillStyle = on ? red : "rgba(255,120,120,.15)"; g.fillRect(A.X(k) - 16, A.Y(n), 32, A.Y(0) - A.Y(n)); g.fillStyle = on ? "#fff" : "#7c8ea4"; g.font = `20px ${F}`; g.textAlign = "center"; g.fillText(String(n), A.X(k), A.Y(n) - 8); }
  g.textAlign = "left"; g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("빛알의 수: 원자를 지날 때마다 두 배", 14, 28);
  g.font = `19px ${F}`; g.fillStyle = "#c3d0de"; g.fillText("유도 방출이 이어지면 빛이 기하급수로 불어난다", 14, 56);
}

// ═════════════════════════ ② 밀도 반전과 펌핑 ═════════════════════════
const NI = {};
const GX = 12, GY = 5, GN = GX * GY, GXp = (i) => -11 + 2 * i, GYp = (j) => -3.2 + 1.6 * j;
const LVC = ["#3f6fb0", "#4fd1c5", "#ffb347", "#c77dff"];   // 바닥, 아래 레이저 준위, 위 레이저 준위(준안정), 펌핑 준위
const ST_I = [
  { n: "보통 때: 거의 모두 바닥 상태", t0: 0, cfg: { L: 2, pump: 0, sp: 0.8, seeds: [1.5, 3.8, 6] }, d: H`보통 온도에서는 원자 대부분이 <b>바닥 상태</b>에 있다. 이런 물질에 빛을 보내면 유도 방출보다 <b>흡수</b>가 훨씬 많이 일어나 빛이 약해진다.` },
  { n: "두 준위로는 반을 넘지 못한다", t0: 8, cfg: { L: 2, pump: 1.4, sp: 0.1, seeds: [14.2] }, d: H`같은 에너지의 빛으로 세게 비춰(펌핑) 올려 보자. 빛은 올리기(흡수)도 하지만 똑같은 비율로 내리기(유도 방출)도 한다. 그래서 들뜬 원자는 아무리 해도 <b>절반</b>까지만 늘어난다 — 증폭이 안 된다.` },
  { n: "세 준위: 루비의 비밀", t0: 17, cfg: { L: 3, pump: 0.32, sp: 0.01, seeds: [] }, d: H`루비 속 크로뮴 이온은 초록·파랑 빛을 흡수해 높은 <b>펌핑 준위</b>(보라)로 올라갔다가 곧바로 <b>준안정 상태</b>(주황)로 떨어진다. 준안정 상태는 수명이 약 3 ms로 보통 들뜬 상태(약 $10^{-8}$ s)보다 30만 배쯤 길어 원자가 <b>쌓인다</b>. 위 준위가 아래 준위보다 많아지는 것이 <b>밀도 반전</b>이다.` },
  { n: "밀도 반전이면 빛이 불어난다", t0: 28, cfg: { L: 3, pump: 0.32, sp: 0.01, inv: 0.85, seeds: [28.8, 32.2, 35.0] }, d: H`밀도 반전이 된 매질에 빛알이 들어오면 흡수보다 <b>유도 방출</b>이 많아 빛알이 사태처럼 불어난다. 원자들은 빛을 내주고 바닥 상태로 돌아가고, 펌핑이 다시 올려 보낸다.` },
  { n: "네 준위: 더 쉬운 반전", t0: 37, cfg: { L: 4, pump: 0.1, sp: 0.01, seeds: [40.5, 42.5] }, d: H`아래 레이저 준위(청록)가 바닥 상태보다 조금 위에 있고 금방 비워지면, 위 준위에 원자 몇 개만 올라가도 곧바로 반전이 된다. 세 준위처럼 절반 넘게 올릴 필요가 없어 펌핑이 약해도 된다. 헬륨–네온 레이저, Nd:YAG 레이저가 이런 구조이다.` }];
const CAM_I = [[v3(6, 0, 0), 38, -Math.PI / 2, 1.42], [v3(6, 0, 0), 38, -Math.PI / 2 - 0.1, 1.38], [v3(6, 0, 0), 39, -Math.PI / 2 - 0.15, 1.35], [v3(5, 0, 0), 37, -Math.PI / 2 + 0.12, 1.36], [v3(6, 0, 0), 39, -Math.PI / 2, 1.38]];
const LVY = { 2: [-3.2, null, 2.0, null], 3: [-3.2, null, 1.6, 3.6], 4: [-3.6, -1.6, 1.6, 3.6] };
function buildInv() {
  sweep(); setGlow(); for (const k in NI) delete NI[k];
  box(25, 9.6, 0.6, v3(0, 0, 1.2), M("#3a2030", { a: 0.35, e: 0.25 }), INFO.medium);
  NI.at = new Dyn(sphereM(12), GN, "#ffffff", INFO.medium, vcMat(0.12));
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) NI.at.set(j * GX + i, v3(GXp(i), GYp(j), 0), null, 0.62);
  NI.at.flush(); NI.at.m.thinInstanceRefreshBoundingInfo(false);   // 누르기(피킹)가 모든 원자에서 되도록
  NI.pump = B.MeshBuilder.CreatePlane("pp", { width: 25, height: 9.6 }, scene); NI.pump.position.set(0, 0, 1.6); NI.pump.material = emat("#66ff88", 0.0); NI.pump.isPickable = false; noGlow(NI.pump);
  NI.ph = []; for (let k = 0; k < 64; k++) NI.ph.push(new Pho(1.4, 0.16, 0.045));
  NI.sp = []; for (let k = 0; k < 10; k++) NI.sp.push(new Pho(1.4, 0.16, 0.04));
  // 준위 그림과 원자 수 막대
  NI.lv = [0, 1, 2, 3].map((k) => ({ line: box(3.2, 0.08, 0.08, v3(16.2, 0, 0), emat(LVC[k])), bar: box(1, 0.5, 0.3, v3(18, 0, 0), emat(LVC[k], 0.85)), tg: tag("", () => (NI.lv[k].on ? v3(16.2, NI.lv[k].y + 0.55, 0) : null), "val"), on: false, y: 0 }));
  NI.arP = wire([v3(14.9, 0, 0), v3(14.9, 1, 0)], 0.08, emat("#66ff88")); NI.arF = wire([v3(15.5, 0, 0), v3(15.5, 1, 0)], 0.05, emat("#9aa7b8")); NI.arL = wire([v3(17.0, 0, 0), v3(17.0, 1, 0)], 0.08, emat(lite(LNM, 0.15))); NI.arF2 = wire([v3(15.5, 0, 0), v3(15.5, 1, 0)], 0.05, emat("#9aa7b8"));
  NI.inv = tag("", () => (NI.invOn ? v3(16.8, 5.4, 0) : null), "hot");
  NI.cnt = tag("", () => v3(-6, 5.6, 0), "dim");
  NI.si = -1; NI.ts = 0;
}
function initInv(si) {
  const c = ST_I[si].cfg; seed = 101 + si * 17; NI.si = si; NI.k = 0; NI.ts = ST_I[si].t0; NI.cfg = c; NI.seedI = 0; NI.nPh = 0;
  NI.st = new Uint8Array(GN); if (c.inv) for (let k = 0; k < GN; k++) NI.st[k] = rnd() < c.inv ? 2 : 0;
  NI.p = []; NI.s = [];
  const L = c.L, Y = LVY[L];
  NI.lv.forEach((o, k) => { const y = Y[k]; o.on = y !== null && y !== undefined; o.y = y ?? 0; o.line.setEnabled(o.on); o.bar.setEnabled(o.on); if (o.on) { o.line.position.y = y; o.bar.position.y = y; } });
  // 화살표: 다시 만든다
  [NI.arP, NI.arF, NI.arL, NI.arF2].forEach((m) => m.dispose(false, true));   // 재질까지 버려 쌓이지 않게
  const mk = (x, y0, y1, col, r) => wire([v3(x, y0, 0), v3(x, y1, 0)], r, emat(col));
  if (L === 2) { NI.arP = mk(14.9, Y[0] + 0.1, Y[2] - 0.1, "#66ff88", 0.08); NI.arF = mk(15.5, 0, 0.01, "#000000", 0.001); NI.arL = mk(17.4, Y[2] - 0.1, Y[0] + 0.1, lite(LNM, 0.15), 0.08); NI.arF2 = mk(15.5, 0, 0.01, "#000000", 0.001); }
  else { NI.arP = mk(14.9, Y[0] + 0.1, Y[3] - 0.1, "#66ff88", 0.08); NI.arF = mk(15.6, Y[3] - 0.1, Y[2] + 0.1, "#9aa7b8", 0.05); NI.arL = mk(17.4, Y[2] - 0.1, (L === 4 ? Y[1] : Y[0]) + 0.1, lite(LNM, 0.15), 0.08); NI.arF2 = L === 4 ? mk(15.6, Y[1] - 0.1, Y[0] + 0.1, "#9aa7b8", 0.05) : mk(15.5, 0, 0.01, "#000000", 0.001); }
}
const lowerOf = (L) => (L === 4 ? 1 : 0);
const ISTEP = 1 / 30;
function stepInv(dt, t) {
  const c = NI.cfg, L = c.L, lo = lowerOf(L), st = NI.st;
  // 씨앗 빛알
  while (NI.seedI < c.seeds.length && t >= c.seeds[NI.seedI]) { NI.p.push({ x: -13.5, j: [1, 3, 2, 0, 4][NI.seedI % 5], ph: 0 }); NI.seedI++; }
  let nUp = 0; if (L === 2) for (let k = 0; k < GN; k++) if (st[k] === 2) nUp++;
  const HALF = GN / 2;   // 두 준위: 원자 수가 무한히 많으면 들뜬 원자는 절반에 다가갈 뿐 넘지 못한다(60개라 생기는 들쭉날쭉을 막는다)
  for (let k = 0; k < GN; k++) {
    const s = st[k];
    if (L === 2) { if (s === 0 && nUp < HALF && rnd() < c.pump * dt) { st[k] = 2; nUp++; } else if (s === 2) { if (rnd() < c.pump * dt) { st[k] = 0; nUp--; } else if (rnd() < c.sp * dt) { st[k] = 0; nUp--; spont(k); } } }
    else {
      if (s === 0 && rnd() < c.pump * dt) st[k] = 3;
      else if (s === 3 && rnd() < 5 * dt) st[k] = 2;
      else if (s === 1 && rnd() < 4 * dt) st[k] = 0;
      else if (s === 2 && rnd() < c.sp * dt) { st[k] = lo; spont(k); }
    }
  }
  // 레이저 빛알: +x 로 날아가며 원자와 만난다
  const keep2 = [];
  for (const p of NI.p) {
    const x0 = p.x; p.x += dt * 7;
    let alive = true;
    for (let i = 0; i < GX; i++) { const ax = GXp(i); if (x0 < ax && p.x >= ax) { const k = p.j * GX + i; if (L === 2 && nUp >= HALF && st[k] !== 2) continue;   // 절반이면 흡수와 유도 방출이 같아 투명하다
      if (st[k] === 2) { st[k] = lo; if (L === 2) nUp--; if (NI.p.length + keep2.length < 60) keep2.push({ x: p.x, j: (p.j + 1 + Math.floor(rnd() * 3)) % GY, ph: 0, born: 1 }); NI.nPh++; } else if (st[k] === lo) { st[k] = 2; if (L === 2) nUp++; alive = false; break; } } }
    if (alive && p.x < 14) keep2.push(p);
  }
  NI.p = keep2.slice(0, 64);
  for (const s of NI.s) s.a += dt;
  NI.s = NI.s.filter((s) => s.a < 1.6);
}
function spont(k) { if (NI.s.length >= 10) return; const i = k % GX, j = Math.floor(k / GX); NI.s.push({ c: v3(GXp(i), GYp(j), 0), d: v3(rr(-1, 1), rr(-1, 1), rr(-1, 0.3)).normalize(), a: 0 }); }
function updInv(t, dt) {
  WT += dt;
  const si = stageIdx(t);
  if (si !== NI.si || t < NI.ts - 1e-6) initInv(si);
  // 늘 같은 간격(1/30 s)으로 계산한다 — 재생하든 시간 막대를 옮기든 같은 결과
  const t0 = ST_I[si].t0; let guard = 0;
  while (t0 + (NI.k + 1) * ISTEP <= t + 1e-9 && guard++ < 1500) { NI.k++; NI.ts = t0 + NI.k * ISTEP; stepInv(ISTEP, NI.ts); }
  // 그리기
  const c = NI.cfg, cnt = [0, 0, 0, 0];
  for (let k = 0; k < GN; k++) { const s = NI.st[k]; cnt[s]++; NI.at.setCol(k, rgbOf(LVC[s])); }
  NI.at.flush(true);
  NI.pump.material.alpha = c.pump > 0 ? 0.06 + 0.03 * Math.sin(WT * 9) : 0; NI.pump.setEnabled(c.pump > 0);
  NI.ph.forEach((o, k) => { const p = NI.p[k]; if (!p) { o.hide(); return; } o.place(v3(p.x, GYp(p.j) + 0.0, -0.5), v3(1, 0, 0), LNM, 1, v3(0, 1, 0)); });
  NI.sp.forEach((o, k) => { const s = NI.s[k]; if (!s) { o.hide(); return; } o.place(s.c.add(s.d.scale(0.8 + s.a * 7)), s.d, LNM, 0.9); });
  NI.lv.forEach((o, k) => { if (!o.on) return; const n = cnt[k], w = Math.max(0.05, (n / GN) * 7); o.bar.scaling.x = w; o.bar.position.x = 18 + w / 2; o.tg.el.textContent = `${n}개`; });
  const up = cnt[2], low = cnt[lowerOf(c.L)];
  NI.invOn = up > low; NI.inv.el.textContent = up > low ? "밀도 반전! 위 > 아래" : "";
  NI.cnt.el.textContent = `레이저 빛알 ${NI.p.length}개`;
  NI.cntNow = cnt;
}
function graphInv(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const F = "'Noto Sans KR', sans-serif", c = NI.cfg; if (!c || !NI.cntNow) return;
  const cnt = NI.cntNow, L = c.L, names = { 0: "바닥 상태", 1: "아래 준위", 2: "위 준위(준안정)", 3: "펌핑 준위" }, rows = (L === 2 ? [2, 0] : L === 3 ? [3, 2, 0] : [3, 2, 1, 0]);
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("준위마다 원자 수 (전체 60개)", 14, 30);
  const x0 = 178, x1 = W - 52, rowH = (Hh - 110) / rows.length;
  rows.forEach((k, r) => { const y = 60 + r * rowH + rowH / 2, w = ((x1 - x0) * cnt[k]) / GN;
    g.fillStyle = "#c3d0de"; g.font = `20px ${F}`; g.textAlign = "right"; g.fillText(k === 2 && L === 2 ? "들뜬 상태" : names[k], x0 - 10, y + 6);
    g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(x0, y - 16, x1 - x0, 32); g.fillStyle = LVC[k]; g.fillRect(x0, y - 16, w, 32);
    g.textAlign = "left"; g.fillStyle = "#fff"; g.fillText(String(cnt[k]), x0 + w + 8, y + 6); });
  const half = x0 + (x1 - x0) / 2; g.strokeStyle = "rgba(255,255,255,.4)"; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(half, 50); g.lineTo(half, Hh - 50); g.stroke(); g.setLineDash([]); g.fillStyle = "#a9b9cc"; g.font = `19px ${F}`; g.textAlign = "center"; g.fillText("절반 (30개)", half, Hh - 34); g.textAlign = "left";
  const up = cnt[2], low = cnt[lowerOf(L)];
  g.font = `bold 22px ${F}`; g.fillStyle = up > low ? "#66e09a" : "#ff8a7a"; g.fillText(up > low ? "밀도 반전: 빛이 증폭된다" : "반전 아님: 흡수가 더 많다", 14, Hh - 12);
}

// ═════════════════════════ 공진기(③ · ⑤ 탭이 함께 쓴다) ═════════════════════════
const CV = { L: 8, r: 1.0, mx: 9.2, out: 38, N: 300 };
const NR = {};
function buildCavity(o = {}) {
  sweep(); setGlow(); for (const k in NR) delete NR[k];
  box(24, 0.5, 6, v3(0, -3.4, 0), M("#2a3140", { e: 0.12, s: 0.4 }), INFO.bench);
  [-6, 6].forEach((x) => box(0.6, 2.2, 1.2, v3(x, -2.1, 0), M("#5b6577", { e: 0.12 })));
  NR.rod = noGlow(cyl(2 * CV.r, 2 * CV.L, v3(0, 0, 0), M(o.rodCol || COL.ruby, { a: 0.42, e: 0.28, s: 0.9 }), o.rodInfo || INFO.rod, { rz: Math.PI / 2, tess: 48 }));
  // 섬광등(나선)
  const hp = []; for (let i = 0; i <= 900; i++) { const u = i / 900, a = u * 2 * Math.PI * 9; hp.push(v3(-7 + 14 * u, 2.05 * Math.cos(a), 2.05 * Math.sin(a))); }
  NR.lm = keep(new B.StandardMaterial("lamp", scene)); NR.lm.diffuseColor = C3.FromHexString("#cfd8e6"); NR.lm.emissiveColor = new C3(0.12, 0.14, 0.18); NR.lm.alpha = 0.75; NR.lm.specularColor = new C3(0.8, 0.8, 0.8);
  NR.lamp = B.MeshBuilder.CreateTube("hel", { path: hp, radius: 0.14, tessellation: 10 }, scene); NR.lamp.material = NR.lm; NR.lamp.metadata = { info: o.lampInfo || INFO.flash };
  NR.lampOn = o.lampOn ?? true; NR.lamp.setEnabled(NR.lampOn);
  // 거울
  NR.m1 = cyl(3.2, 0.18, v3(-CV.mx, 0, 0), metal("#dfe6ef", 0.2), INFO.mirror1, { rz: Math.PI / 2, tess: 48 });
  NR.m2 = cyl(3.2, 0.18, v3(CV.mx, 0, 0), M("#bfe6ff", { a: 0.55, e: 0.25, s: 0.9 }), INFO.mirror2, { rz: Math.PI / 2, tess: 48 });
  [-CV.mx, CV.mx].forEach((x) => { const r = B.MeshBuilder.CreateTorus("mr", { diameter: 3.3, thickness: 0.22, tessellation: 48 }, scene); r.rotation.z = Math.PI / 2; r.position.x = x; r.material = M("#5b6577", { e: 0.15 }); r.isPickable = false; });
  // 이온
  NR.ion = new Dyn(sphereM(8), CV.N, "#ffffff", INFO.cr, vcMat(0.15)); NR.ord = [];
  for (let k = 0; k < CV.N; k++) { const a = hsh(k, 1) * 2 * Math.PI, r = 0.85 * Math.sqrt(hsh(k, 2)); NR.ion.set(k, v3(-7.7 + 15.4 * hsh(k, 3), r * Math.cos(a), r * Math.sin(a)), null, 0.17); NR.ord.push(hsh(k, 4)); }
  NR.ion.flush(); NR.ion.m.thinInstanceRefreshBoundingInfo(false);
  // 공진기 속 빛과 나가는 빛
  NR.inner = noGlow(cyl(1.0, 2 * CV.mx - 0.2, v3(0, 0, 0), emat(lite(LNM, 0.1), 0), null, { rz: Math.PI / 2, tess: 32 }));
  NR.beam = cyl(0.6, CV.out - CV.mx, v3((CV.out + CV.mx) / 2, 0, 0), emat(lite(LNM, 0.05), 0), INFO.beam, { rz: Math.PI / 2, tess: 32 });
  NR.scr = box(0.3, 7, 7, v3(CV.out + 0.2, 0, 0), M("#e9edf2", { e: 0.15 }), INFO.screen);
  NR.spot = cyl(1.0, 0.05, v3(CV.out, 0, 0), emat(lite(LNM, 0.25), 0), null, { rz: Math.PI / 2, tess: 32 });
  NR.pk = []; for (let k = 0; k < 14; k++) NR.pk.push(new Pho(2.2, 0.22, 0.05));
  NR.side = []; for (let k = 0; k < 12; k++) NR.side.push(new Pho(1.4, 0.16, 0.04));
  tag("전반사 거울 (100%)", v3(-CV.mx, 2.4, 0), "dim"); NR.m2Tag = tag("부분 반사 거울 (약 99%)", v3(CV.mx, 2.4, 0), "dim");
  tag(o.rodName || "루비 막대 (Cr³⁺가 든 산화 알루미늄)", v3(0, -1.6, -2.6), "dim"); if (NR.lampOn) tag("섬광등", v3(-4.5, 2.9, -1.2), "dim");
}
function drawCavity(x, inten, pumpK, t, sideK, axial = 0) {   // axial: 문턱 아래에서도 축을 따라 오가는 빛알 수   // x: 위 준위 비율, inten: 레이저 세기(0~1), pumpK: 펌핑 세기
  for (let k = 0; k < CV.N; k++) { const up = NR.ord[k] < x, pumpL = pumpK > 0 && hsh(k, Math.floor(WT * 8)) < 0.05 * pumpK; NR.ion.setCol(k, pumpL ? rgbOf(COL.pump) : up ? rgbOf(COL.up) : [0.45, 0.12, 0.2]); }
  NR.ion.flush(true);
  if (NR.lampOn) { const f = pumpK > 0 ? pumpK * (0.75 + 0.25 * Math.sin(WT * 37) * Math.sin(WT * 13)) : 0; NR.lm.emissiveColor.set(0.12 + 0.85 * f, 0.14 + 0.9 * f, 0.18 + 0.75 * f); }
  const I = clamp(inten);
  NR.inner.material.alpha = 0.45 * Math.sqrt(I); NR.inner.setEnabled(I > 0.002);
  NR.beam.material.alpha = 0.9 * Math.sqrt(I); NR.beam.setEnabled(I > 0.002);
  NR.spot.material.alpha = Math.sqrt(I); NR.spot.setEnabled(I > 0.002); NR.spot.scaling.set(1, 1, 1);
  const K = I > 0.002 ? Math.min(NR.pk.length, 2 + Math.round(12 * Math.sqrt(I))) : axial, span = 2 * CV.mx - 2.4;
  NR.pk.forEach((o, j) => { if (j >= K) { o.hide(); return; } const ph = (WT * 0.55 + j / K + hsh(j, 7) * 0.1) % 1, fw = ph < 0.5, u = fw ? ph * 2 : 2 - ph * 2, xx = -CV.mx + 1.2 + span * u; o.place(v3(xx, 0.35 * Math.cos(j * 2.4), 0.35 * Math.sin(j * 2.4)), v3(fw ? 1 : -1, 0, 0), LNM, 0.9, v3(0, 1, 0)); });
  // 옆으로 새는 자발 방출
  NR.side.forEach((o, j) => { if (!sideK) { o.hide(); return; } const per = 1.5, ph = (WT + j * 0.37) % per, cyc = Math.floor((WT + j * 0.37) / per); if (hsh(j, cyc) > sideK) { o.hide(); return; } const k = Math.floor(hsh(j, cyc, 3) * CV.N), a = hsh(j, cyc, 5) * 2 * Math.PI, d = v3(rr(-0.25, 0.25) * 0 + (hsh(j, cyc, 9) - 0.5) * 0.6, Math.cos(a), Math.sin(a)).normalize(); const c0 = v3(-7.7 + 15.4 * hsh(k, 3), 0, 0); o.place(c0.add(d.scale(0.6 + ph * 6)), d, LNM, 0.8); });
}

// ═════════════════════════ ③ 루비 레이저 ═════════════════════════
const ST_R = [
  { n: "레이저의 세 부분", t0: 0, d: H`1960년 메이먼이 만든 첫 레이저. ① 빛을 증폭하는 <b>매질</b>(루비 막대) ② 에너지를 넣는 <b>펌핑</b> 장치(나선형 섬광등) ③ 빛을 오가게 하는 <b>공진기</b>(양 끝의 두 거울).` },
  { n: "펌핑: 섬광등이 번쩍", t0: 8, d: H`섬광등의 센 흰빛 가운데 초록·파랑 빛을 크로뮴 이온이 흡수해 들뜨고, 곧 준안정 상태(주황)에 쌓인다. 위 준위의 이온이 점점 늘어 <b>밀도 반전</b>에 다가간다.` },
  { n: "자발 방출은 사방으로 샌다", t0: 15, d: H`들뜬 이온 몇몇이 저절로 빛알을 낸다. 대부분은 옆으로 빠져나가 버린다. 그중 <b>막대 축과 나란히</b> 나간 빛알만 거울에 부딪혀 되돌아온다.` },
  { n: "문턱을 넘으면: 발진", t0: 21, d: H`축을 따라 오가는 빛알은 지날 때마다 유도 방출로 불어난다. 한 번 왕복할 때 얻는 빛이 거울에서 잃는 빛보다 많아지는 순간(<b>문턱</b>) 빛이 폭발적으로 커진다. 이것을 <b>발진</b>이라 한다.` },
  { n: "레이저 빛이 나온다", t0: 28, d: H`부분 반사 거울은 빛의 약 1%를 내보낸다. 나온 빛은 694.3 nm의 진한 빨간빛 하나뿐이고, 가늘고 곧게 나아간다. 루비 레이저의 빛은 작은 펄스 여러 개(스파이크)로 나온다 — 그래프의 빨간 봉우리.` },
  { n: "펌핑을 멈추면", t0: 36, d: H`섬광등이 꺼지면 위 준위 이온이 레이저 빛으로 빠져나가 반전이 문턱 아래로 떨어지고 발진이 멈춘다. 레이저가 계속 빛나려면 <b>펌핑을 계속</b>해야 한다(연속 발진 레이저).` }];
const CAM_R = [[v3(4, 0, 0), 34, -Math.PI / 2 - 0.35, 1.25], [v3(0, 0, 0), 24, -Math.PI / 2 - 0.3, 1.22], [v3(0, 0, 0), 26, -Math.PI / 2 - 0.15, 1.12], [v3(0, 0, 0), 22, -Math.PI / 2 + 0.25, 1.3], [v3(14, 0, 0), 54, -Math.PI / 2 - 0.25, 1.3], [v3(3, 0, 0), 30, -Math.PI / 2 - 0.25, 1.28]];
const RATE = (() => {   // 비율 방정식: x = 위 준위 비율, q = 공진기 속 빛
  const Wp = 0.075, tau = 200, g = 40, tc = 0.15, eps = 1e-5, dt = 0.0005, X = [], Q = [];
  let x = 0, q = 0, nx = 0;
  for (let i = 0; i <= 44 / dt; i++) { const t = i * dt, P = t >= 8 && t < 34 ? Wp : 0; const dx = P * (1 - x) - x / tau - g * q * (2 * x - 1), dq = g * q * (2 * x - 1) - q / tc + eps * x; x += dx * dt; q = Math.max(0, q + dq * dt); if (t >= nx - 1e-9) { X.push(x); Q.push(q); nx += 0.05; } }
  const qm = Math.max(...Q); return { X, Q: Q.map((v) => v / qm), th: 0.5 + 1 / (2 * g * tc) };
})();
const rateAt = (t) => { const j = clamp(t / 0.05, 0, RATE.X.length - 1.001), i = Math.floor(j), f = j - i; return [lerp(RATE.X[i], RATE.X[i + 1], f), lerp(RATE.Q[i], RATE.Q[i + 1], f)]; };
function buildRuby() { buildCavity(); NR.oTag = tag("레이저 빛 694.3 nm", () => (rateAt(TL.t)[1] > 0.02 ? v3(24, 1.4, 0) : null), "hot"); }
function updRuby(t, dt) {
  WT += dt;
  const [x, q] = rateAt(t), pump = t >= 8 && t < 34 ? 1 : 0, I = Math.min(1, q * 2.2);
  drawCavity(x, I, pump, t, t >= 14.5 && t < 34 ? 0.55 : 0, t >= 15 && t < 34 ? 2 : 0);
}
function graphRuby(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 78, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif";
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 44, 0, 1.05, [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40 s"]], [[0, "0"], [0.5, "50%"], [1, "100%"]], "시간 (실제로는 약 1 ms)", RATE.th);
  g.fillStyle = "rgba(102,255,136,.08)"; g.fillRect(A.X(8), T, A.X(34) - A.X(8), Bm - T);
  const tt = Math.min(t, 44);
  g.fillStyle = "rgba(255,90,90,.55)"; g.beginPath(); g.moveTo(A.X(0), A.Y(0)); for (let k = 0; k <= tt / 0.05; k++) g.lineTo(A.X(k * 0.05), A.Y(RATE.Q[k])); g.lineTo(A.X(tt), A.Y(0)); g.fill();
  g.strokeStyle = COL.up; g.lineWidth = 3.5; g.beginPath(); for (let k = 0; k <= tt / 0.05; k++) { const X = A.X(k * 0.05), Y = A.Y(RATE.X[k]); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
  g.setLineDash([8, 6]); g.strokeStyle = "#7fe7ff"; g.lineWidth = 2; g.beginPath(); g.moveTo(A.X(0), A.Y(RATE.th)); g.lineTo(A.X(44), A.Y(RATE.th)); g.stroke(); g.setLineDash([]);
  nowLine(g, A, t, T, Bm);
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("루비 레이저 속에서 일어나는 일", 14, 28);
  g.font = `19px ${F}`; g.fillStyle = COL.up; g.fillText("━ 위 준위 이온의 비율", 14, 58); g.fillStyle = "#ff7a7a"; g.fillText("■ 레이저 빛의 세기", 214, 58); g.fillStyle = "#7fe7ff"; g.fillText("┅ 문턱", 396, 58);
  g.fillStyle = "rgba(102,255,136,.85)"; g.textAlign = "center"; g.fillText("펌핑", A.X(21), T + 20); g.textAlign = "left";
}

// ═════════════════════════ ④ 레이저 빛의 특징 ═════════════════════════
const NF = {};
const FNM = 633, BU = v3(-8, 4.5, 0), LZ = v3(-8, -4.5, 0), SCX = 26, LX = 12, FX = 15;
const ST_F = [
  { n: "전구의 빛과 레이저의 빛", t0: 0, d: H`위는 <b>전구</b>, 아래는 <b>헬륨–네온 레이저</b>(632.8 nm)이다. 전구의 빛은 자발 방출로, 레이저의 빛은 유도 방출로 나온다. 그 차이가 네 가지 특징을 만든다.` },
  { n: "① 단색성: 한 가지 색", t0: 8, d: H`전구는 여러 파장(색)이 섞인 빛을 낸다. 레이저는 두 준위의 에너지 차이 하나에서 나온 빛만 공진기에서 불어나므로 파장이 거의 <b>하나</b>이다. 헬륨–네온 레이저의 선폭은 0.001 nm 남짓이다.` },
  { n: "② 결맞음: 위상이 가지런하다", t0: 16, d: H`전구의 빛알들은 제멋대로 나와 마루와 골이 어긋나 있다. 유도 방출로 나온 레이저 빛은 <b>위상이 같아</b> 마루와 마루가 줄지어 나아간다(옅은 원판이 마루). 그래서 간섭 무늬를 또렷하게 만들고, 홀로그램을 찍을 수 있다.` },
  { n: "③ 지향성: 퍼지지 않는다", t0: 24, d: H`전구 빛은 사방으로 퍼져 멀리 갈수록 넓고 어두워진다. 레이저는 거울 사이를 수백 번 오간 <b>축 방향의 빛</b>만 나오므로 거의 퍼지지 않고 곧게 나아간다. 달에 쏜 레이저도 지름 수 km 안에 모인다.` },
  { n: "④ 높은 세기: 한 점에 모인다", t0: 32, d: H`평행하고 한 가지 색인 레이저 빛은 렌즈로 아주 작은 점(지름 약 10 μm)에 모을 수 있어 <b>세기</b>가 엄청나게 커진다. 1 mW 레이저 포인터도 모으면 햇빛보다 1만 배 세다 — 그래서 레이저로 금속을 자르고, 눈에는 절대 비추면 안 된다.` }];
const CAM_F = [[v3(8, 0, 0), 44, -Math.PI / 2, 1.38], [v3(-4, 0, 0), 30, -Math.PI / 2 - 0.15, 1.35], [v3(1, 0, 0), 31, -Math.PI / 2 - 0.2, 1.32], [v3(9, 0, 0), 46, -Math.PI / 2 - 0.45, 1.25], [v3(11, -1, 0), 26, -Math.PI / 2 - 0.35, 1.25]];
function buildFeat() {
  sweep(); setGlow(); for (const k in NF) delete NF[k];
  // 전구
  noGlow(ball(2.6, BU, glassMat(), INFO.bulb, 32));
  const fil = B.MeshBuilder.CreateTorus("fil", { diameter: 0.7, thickness: 0.1, tessellation: 24 }, scene); fil.position.copyFrom(BU); fil.rotation.x = 1.2; fil.material = emat("#ffd27a"); fil.isPickable = false;
  ball(1.4, BU, emat("#ffcf70", 0.25), null);
  cyl(1.1, 1.2, BU.add(v3(-1.6, 0, 0)), metal("#b9c3cf"), INFO.bulb, { rz: Math.PI / 2, tess: 24 });
  // 레이저
  box(6, 1.6, 1.6, LZ.add(v3(0, 0, 0)), M("#2b3444", { e: 0.14, s: 0.6 }), INFO.hene);
  cyl(0.5, 0.3, LZ.add(v3(3.1, 0, 0)), metal("#c4ccd8"), null, { rz: Math.PI / 2 });
  box(5.6, 0.2, 1.7, LZ.add(v3(0, 0.85, 0)), emat("#ff7a4a", 0.5));
  NF.bp = []; for (let k = 0; k < 32; k++) NF.bp.push(new Pho(1.1, 0.16, 0.04, 44));   // 짧은 빛알이라 점 44개면 충분(프레임 유지)
  NF.tr = [-0.28, 0, 0.28].map(() => wtube(240, 0.05, emat(lite(FNM, 0.1))));
  NF.beam = cyl(0.55, 1, LZ, emat(lite(FNM, 0.1), 0.18), INFO.beam, { rz: Math.PI / 2, tess: 24 }); noGlow(NF.beam);
  NF.wf = []; for (let k = 0; k < 24; k++) { const d = B.MeshBuilder.CreateDisc("wf", { radius: 0.55, tessellation: 24, sideOrientation: B.Mesh.DOUBLESIDE }, scene); d.rotation.y = Math.PI / 2; d.material = emat("#ffb0a0", 0.35); d.isPickable = false; noGlow(d); NF.wf.push(d); }
  // 화면, 렌즈, 종이
  NF.scr = box(0.3, 22, 12, v3(SCX + 0.15, 0, 0), M("#dfe5ec", { e: 0.12 }), INFO.fscreen);
  NF.bSpot = cyl(14, 0.05, v3(SCX, BU.y, 0), emat("#ffe2a0", 0.16), null, { rz: Math.PI / 2, tess: 48 }); noGlow(NF.bSpot);
  NF.lSpot = cyl(0.8, 0.05, v3(SCX, LZ.y, 0), emat(lite(FNM, 0.2)), null, { rz: Math.PI / 2, tess: 24 });
  NF.lens = [BU, LZ].map((p) => { const m = noGlow(ball(1, v3(LX, p.y, 0), glassMat(), INFO.lens, 32)); m.scaling.set(0.45, 3.2, 3.2); return m; });
  NF.paper = [BU, LZ].map((p) => box(0.08, 3.4, 3.4, v3(FX, p.y, 0), M("#f2ead8", { e: 0.15 }), INFO.paper));
  NF.cone = cyl(1, 1, v3((LX + FX) / 2, LZ.y, 0), emat(lite(FNM, 0.1), 0.45), null, { rz: Math.PI / 2, tess: 24, dt: 0.55, db: 0.02 }); NF.cone.scaling.y = FX - LX; noGlow(NF.cone);
  NF.bBlur = cyl(2.6, 0.05, v3(FX - 0.06, BU.y, 0), emat("#ffe2a0", 0.35), null, { rz: Math.PI / 2, tess: 32 }); noGlow(NF.bBlur);
  NF.spark = ball(0.5, v3(FX - 0.1, LZ.y, 0), emat("#fff2c0"));
  tag("전구", BU.add(v3(0, 2.2, 0)), "dim"); tag("헬륨–네온 레이저", LZ.add(v3(0, 1.7, 0)), "dim");
  tag("여러 색 · 제멋대로 위상 · 사방으로", win(8, 24, () => BU.add(v3(6, 2.2, 0))), "hot");
  tag("한 색 · 같은 위상 · 한 방향", win(8, 24, () => LZ.add(v3(12, -1.8, 0))), "hot");
  tag("넓고 어둡게 퍼진다", win(24.5, 32, () => v3(SCX, BU.y + 7.6, 0)), "hot"); tag("작고 밝은 점", win(24.5, 32, () => v3(SCX, LZ.y - 1.6, 0)), "hot");
  tag("넓고 흐릿한 빛", win(32.5, 40, () => v3(FX, BU.y - 2.4, 0)), "dim"); tag("아주 작은 점: 종이가 탄다", win(32.5, 40, () => v3(FX, LZ.y - 2.4, 0)), "hot");
}
function updFeat(t, dt) {
  WT += dt;
  const st = stageIdx(t), s3 = st >= 3, s4 = st >= 4, xEnd = s4 ? LX : s3 ? SCX : 25;
  // 전구의 빛알: 여러 색, 제멋대로 방향·시각
  NF.bp.forEach((o, j) => { const per = 1.6, sh = hsh(j, 2) * per, ph = (WT + sh) % per, cyc = Math.floor((WT + sh) / per), z = hsh(j, cyc) * 2 - 1, a = hsh(j, cyc, 3) * 2 * Math.PI, q = Math.sqrt(1 - z * z), d = v3(q * Math.cos(a), z * 0.8, q * Math.sin(a)).normalize(), nm = 420 + 260 * hsh(j, cyc, 5); o.place(BU.add(d.scale(1.4 + ph * 7)), d, nm, 1); });
  // 레이저: 위상이 같은 파동
  const lam = 1.0, x0 = LZ.x + 3.2;
  NF.tr.forEach((m, k) => { const yo = [-0.28, 0, 0.28][k]; setTube(m, (i, p, n) => { const x = x0 + ((xEnd - x0) * i) / (n - 1); p.set(x, LZ.y + yo + 0.2 * Math.sin((2 * Math.PI * (x - WT * 4)) / lam), 0.2 * yo); }); });
  NF.beam.scaling.y = xEnd - x0; NF.beam.position.x = (x0 + xEnd) / 2;
  const wfOn = st === 2, c0 = (((WT * 4 + 0.25 * lam - x0) % lam) + lam) % lam;   // 마루: sin 이 1 인 자리
  NF.wf.forEach((d, k) => { const x = x0 + c0 + k * lam; d.setEnabled(wfOn && x < xEnd); d.position.set(x, LZ.y, 0); });
  NF.scr.setEnabled(s3 && !s4); NF.bSpot.setEnabled(s3 && !s4); NF.lSpot.setEnabled(s3 && !s4);
  NF.lens.forEach((m) => m.setEnabled(s4)); NF.paper.forEach((m) => m.setEnabled(s4)); NF.cone.setEnabled(s4); NF.bBlur.setEnabled(s4);
  NF.spark.setEnabled(s4); if (s4) { const k = 0.8 + 0.3 * Math.sin(WT * 23) * Math.sin(WT * 7); NF.spark.scaling.setAll(k); }
}
function graphFeat(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 78, Bm = Hh - 60, F = "'Noto Sans KR', sans-serif", red = lite(FNM, 0.2);
  if (i <= 1) {
    const A = axes(g, W, Hh, L, R, T, Bm, 380, 760, 0, 1.08, [[400, "400"], [500, "500"], [600, "600"], [700, "700 nm"]], [[0, "0"], [1, "1"]], "파장", null);
    for (let w = 380; w < 760; w += 3) { g.fillStyle = wlHex(w); g.globalAlpha = 0.5; g.fillRect(A.X(w), Bm - 8, A.X(w + 3) - A.X(w) + 1, 8); } g.globalAlpha = 1;
    const bb = (w) => { const l = w * 1e-9, T0 = 2700, c2 = 0.014388; return 1 / (l ** 5 * (Math.exp(c2 / (l * T0)) - 1)); }, m = bb(760);
    curve(g, (w) => (0.85 * bb(w)) / m, 380, 760, A.X, A.Y, "#ffd27a", 3.5);
    curve(g, (w) => Math.exp(-(((w - 632.8) / 0.6) ** 2)), 625, 640, A.X, A.Y, red, 3.5, 300);
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("빛의 스펙트럼 (세기, 상대값)", 14, 28);
    g.font = `19px ${F}`; g.fillStyle = "#ffd27a"; g.fillText("━ 전구: 여러 파장이 넓게", 14, 58); g.fillStyle = red; g.fillText("━ 레이저: 632.8 nm 한 줄", 252, 58);
    g.font = `16px ${F}`; g.fillStyle = "#a9b9cc"; g.textAlign = "right"; g.fillText("레이저 선의 폭은 크게 늘려 그림", R, T + 18); g.textAlign = "left";
    return;
  }
  if (i === 2) {
    const rows = [["전구: 위상이 제멋대로 바뀜 → 합이 작고 들쭉날쭉", (k) => hsh(k, 3) * 6.28 + 2.6 * Math.sin(WT * (0.7 + 0.45 * k) + 2 * k), "#ffd27a"], ["레이저: 위상이 같음 → 합이 크다(보강 간섭)", () => 0, red]];
    rows.forEach(([name, phf, col], r) => { const y0 = 110 + r * 170; g.font = `19px ${F}`; g.fillStyle = col; g.fillText(name, 14, y0 - 40);
      for (let k = 0; k < 4; k++) { g.strokeStyle = col; g.globalAlpha = 0.35; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W - 40; x += 3) { const y = y0 + 22 * Math.sin(x / 18 + phf(k) - WT * 3); x ? g.lineTo(20 + x, y) : g.moveTo(20, y); } g.stroke(); }
      g.globalAlpha = 1; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W - 40; x += 3) { let s = 0; for (let k = 0; k < 4; k++) s += Math.sin(x / 18 + phf(k) - WT * 3); const y = y0 + 70 + 10 * s; x ? g.lineTo(20 + x, y) : g.moveTo(20, y); } g.stroke(); });
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("빛 네 줄기(옅은 선)와 그 합(진한 선)", 14, 28);
    return;
  }
  const bars = i === 3 ? [["손전등", 30, "#ffd27a"], ["레이저 포인터", 0.1, red]] : [["햇빛", 1e3, "#ffd27a"], ["레이저 포인터 1 mW", 1.3e3, red], ["렌즈로 모은 포인터", 1.3e7, red], ["금속 절단 레이저", 1e11, "#ff5a5a"]];
  const lo = i === 3 ? -2 : 2, hi = i === 3 ? 2 : 12, x0 = i === 3 ? 150 : 190, x1 = W - 70;
  bars.forEach(([n, v, col], r) => { const y = 112 + r * (i === 3 ? 120 : 72), w = ((x1 - x0) * (Math.log10(v) - lo)) / (hi - lo);
    g.fillStyle = "#c3d0de"; g.font = `19px ${F}`; g.textAlign = "right"; g.fillText(n, x0 - 10, y + 6); g.textAlign = "left"; g.fillStyle = col; g.fillRect(x0, y - 14, Math.max(4, w), 28);
    g.fillStyle = "#fff"; g.fillText(i === 3 ? (v >= 1 ? `${v} m` : `${v * 100} cm`) : `10^${Math.round(Math.log10(v))}`.replace(/\^(\d+)/, (m, d) => [...d].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")), x0 + Math.max(4, w) + 8, y + 6); });
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(i === 3 ? "100 m 앞에서 빛줄기의 지름" : "빛의 세기 (W/m²)", 14, 28); g.font = `19px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("막대 길이: 한 칸 갈 때마다 10배 (로그 눈금)", 14, 56);
}

// ═════════════════════════ ⑤ 직접 켜 보기 ═════════════════════════
const PL = { P: 0.1, R: 0.98 };
const LINT = 0.05;   // 매질과 거울의 다른 손실
const nTh = (R) => 2 * ((1 - R) + LINT);                   // 발진에 필요한 반전(문턱)
const slopeOf = (R) => (1 - R) / ((1 - R) + LINT);           // 나가는 빛의 몫
const steady = (P, R) => { const th = nTh(R), n0 = P; if (n0 <= th) return { n: n0, out: 0, th }; return { n: th, out: slopeOf(R) * (n0 - th), th }; };
const ST_L = [
  { n: "과제 1: 문턱 찾기", t0: 0, p: [0.1, 0.98], d: H`<b>펌핑</b> 밀대를 천천히 올리자. 처음에는 막대가 희미하게 사방으로 빛날 뿐이다. 어느 순간(<b>문턱</b>) 갑자기 레이저 빛이 나온다.` },
  { n: "과제 2: 반전이 멈춘다?", t0: 20, p: [0.7, 0.98], d: H`문턱을 넘은 뒤 펌핑을 더 올려도 위 준위 이온의 수(밀도 반전)는 <b>문턱 값에 묶여</b> 더 늘지 않는다. 더 넣은 에너지는 모두 레이저 빛이 된다.` },
  { n: "과제 3: 거울을 바꾸면", t0: 40, p: [0.7, 0.9], d: H`출력 거울의 반사율을 낮추면 빛이 더 많이 빠져나가 <b>문턱이 높아지지만</b>, 문턱을 넘은 뒤에는 나오는 빛이 더 가파르게 는다. 레이저마다 알맞은 반사율이 있다.` },
  { n: "과제 4: 거울이 없으면", t0: 60, p: [1, 0.3], d: H`반사율을 아주 낮추면 빛이 오가며 불어날 수 없어 펌핑을 최대로 해도 발진하지 않는다 — 공진기는 레이저의 필수 부품이다.` }];
const CAM_L = [[v3(3.5, 0, 0), 36, -Math.PI / 2 - 0.3, 1.25]];
function buildFree() { buildCavity({ rodCol: "#ff6680", rodName: "레이저 매질" }); NR.cur = { n: 0, out: 0 }; NR.gkey = ""; }
function updFree(t, dt) {
  WT += dt; const s = steady(PL.P, PL.R), k = Math.min(1, dt * 4);
  NR.cur.n += (s.n - NR.cur.n) * k; NR.cur.out += (s.out - NR.cur.out) * k;
  drawCavity(clamp(NR.cur.n), Math.min(1, NR.cur.out * 1.6), PL.P > 0.005 ? 0.25 + 0.75 * PL.P : 0, t, NR.cur.out < 0.01 ? 0.25 + 0.6 * PL.P : 0.15);
  $("meterV").textContent = `${(NR.cur.out * 10).toFixed(1)} mW`;
  const key = PL.P.toFixed(3) + "|" + PL.R.toFixed(3); if (key !== NR.gkey) { NR.gkey = key; graphFree(); syncFree(); }
}
function applyL(i) { const p = ST_L[i].p; PL.P = p[0]; PL.R = p[1]; syncFree(true); }
function syncFree(sl) {
  if (!$("pSl")) return;
  if (sl) { $("pSl").value = Math.round(PL.P * 100); $("rSl").value = (PL.R * 100).toFixed(1); }
  const s = steady(PL.P, PL.R);
  if (NR.m2Tag) NR.m2Tag.el.textContent = `출력 거울 (반사율 ${(PL.R * 100).toFixed(1)}%)`;
  $("pOut").textContent = Math.round(PL.P * 100) + "%"; $("rOut").textContent = (PL.R * 100).toFixed(1) + "%";
  $("lOut").innerHTML = s.out > 0 ? `<b style="color:#66e09a">발진 중</b> · 나오는 빛 <b>${(s.out * 10).toFixed(1)} mW</b> · 문턱 펌핑 ${Math.round(s.th * 100)}%` : s.th > 1 ? `<b style="color:#ff8a7a">발진할 수 없다</b> — 문턱(${Math.round(s.th * 100)}%)이 최대 펌핑보다 높다` : `<b style="color:#ffd24a">문턱 아래</b> · 문턱 펌핑 ${Math.round(s.th * 100)}% · 자발 방출만 희미하게`;
}
function graphFree() {
  const F = "'Noto Sans KR', sans-serif", s = steady(PL.P, PL.R);
  const cv = $("graph"); if (cv) {
    const g = cv.getContext("2d"), W = cv.width, Hh = cv.height; g.clearRect(0, 0, W, Hh);
    const L = 64, R = W - 16, T = 82, Bm = Hh - 60;
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 1, 0, 5, [[0, "0"], [0.5, "50"], [1, "100"]], [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], "펌핑 세기 (%)", null);
    [[0.98, "#7c8ea4", 1], [0.9, "#7c8ea4", 1], [PL.R, lite(LNM, 0.2), 0]].forEach(([Rr, col, dash]) => { g.setLineDash(dash ? [7, 6] : []); curve(g, (P) => Math.min(5.2, 10 * steady(P, Rr).out), 0, 1, A.X, A.Y, col, dash ? 2 : 4, 200); });
    g.setLineDash([]);
    if (s.th <= 1) { g.strokeStyle = "rgba(255,210,74,.55)"; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(A.X(s.th), A.Y(0)); g.lineTo(A.X(s.th), A.Y(4.3)); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#ffd24a"; g.beginPath(); g.arc(A.X(s.th), A.Y(0), 6, 0, 2 * Math.PI); g.fill(); g.font = `19px ${F}`; g.textAlign = "center"; g.fillText(`문턱 ${Math.round(s.th * 100)}%`, clamp(A.X(s.th), L + 40, R - 40), A.Y(4.3) - 8); g.textAlign = "left"; }
    g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(PL.P), A.Y(10 * s.out), 7, 0, 2 * Math.PI); g.fill();
    g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("나오는 레이저 빛 (mW)", 14, 28); g.font = `19px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("┅ 반사율 98%, 90%", 14, 58); g.fillStyle = lite(LNM, 0.2); g.fillText(`━ 지금 반사율 ${(PL.R * 100).toFixed(1)}%`, 196, 58);
  }
  const c2 = $("graph2"); if (!c2) return; const g = c2.getContext("2d"), W = c2.width, Hh = c2.height; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 82, Bm = Hh - 60;
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 1, 0, 1.05, [[0, "0"], [0.5, "50"], [1, "100"]], [[0, "0"], [0.5, "0.5"], [1, "1"]], "펌핑 세기 (%)", null);
  curve(g, (P) => steady(P, PL.R).n, 0, 1, A.X, A.Y, COL.up, 4, 200);
  g.setLineDash([7, 6]); curve(g, (P) => P, 0, 1, A.X, A.Y, "#7c8ea4", 2, 50); g.setLineDash([]);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(PL.P), A.Y(s.n), 7, 0, 2 * Math.PI); g.fill();
  g.font = `bold 23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("밀도 반전 (상대값)", 14, 28); g.font = `19px ${F}`; g.fillStyle = COL.up; g.fillText("━ 문턱을 넘으면 더 늘지 않는다", 14, 58); g.fillStyle = "#a9b9cc"; g.fillText("┅ 발진하지 않는다면", 300, 58);
}
function bindFree() {
  $("pSl").oninput = (e) => { PL.P = +e.target.value / 100; setPlay(false); syncFree(); };
  $("rSl").oninput = (e) => { PL.R = +e.target.value / 100; setPlay(false); syncFree(); };
  syncFree(true); NR.gkey = ""; setPlay(false);
}

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  nucleus: H`<b>원자핵</b> — 원자의 한가운데. 전자는 원자핵 둘레의 정해진 에너지 준위에만 있을 수 있다.`,
  electron: H`<b>전자</b> — 아래 궤도(바닥 상태)에서 위 궤도(들뜬 상태)로 오르려면 두 준위의 에너지 차이만큼의 빛알을 흡수해야 한다. 내려올 때는 그만큼의 빛알을 낸다.`,
  orbit: H`<b>원자와 궤도</b> — 안쪽 궤도가 바닥 상태($E_1$), 바깥 궤도가 들뜬 상태($E_2$)이다. 실제 원자에서 전자는 이런 길을 도는 알갱이가 아니지만, 정해진 에너지만 가질 수 있다는 것을 궤도 두 개로 나타냈다.`,
  level: H`<b>에너지 준위 그림</b> — 가로선의 높이가 에너지이다. 전자는 두 선 위에만 있을 수 있고, 두 선의 차이 $E_2 - E_1$ 만큼의 에너지를 가진 빛알만 흡수하거나 낸다.`,
  medium: H`<b>매질의 원자</b> — 색은 원자가 있는 준위이다. 파랑: 바닥 상태, 청록: 아래 레이저 준위, 주황: 위 레이저 준위(준안정 상태), 보라: 펌핑 준위.`,
  ion: H`<b>크로뮴 이온(Cr³⁺)</b> — 루비는 산화 알루미늄 결정에 크로뮴이 0.05% 정도 섞인 것이다. 빛을 내는 것은 이 크로뮴 이온이다.`,
  rod: H`<b>루비 막대(매질)</b> — 메이먼의 루비는 지름 약 1 cm, 길이 약 2 cm였다. 두 끝면은 아주 평평하고 나란하게 갈았다.`,
  flash: H`<b>나선형 섬광등</b> — 사진기 플래시처럼 크세논 기체 속에서 번쩍이는 센 빛으로 크로뮴 이온을 들뜨게 한다(광학 펌핑).`,
  mirror1: H`<b>전반사 거울</b> — 빛을 거의 100% 되돌려 보낸다. 메이먼은 막대 끝면에 은을 입혀 거울로 썼다.`,
  mirror2: H`<b>부분 반사 거울(출력 거울)</b> — 빛의 대부분을 되돌리고 일부만 내보낸다. 이렇게 새어 나온 빛이 레이저 빛이다.`,
  cr: H`<b>들뜬 크로뮴 이온</b> — 주황 이온은 준안정 상태(수명 약 3 ms)에 있다. 빛알이 지나가면 유도 방출로 똑같은 빛알을 낸다.`,
  beam: H`<b>레이저 빛</b> — 한 가지 파장, 가지런한 위상, 한 방향으로만 나아가는 빛.`,
  screen: H`<b>스크린</b> — 레이저 빛이 닿은 자리. 멀리 떨어져도 점이 작게 유지된다.`,
  bench: H`<b>광학대</b> — 거울과 막대의 축을 정확히 맞춰 고정하는 받침. 거울이 조금만 기울어도 빛이 오가지 못해 발진하지 않는다.`,
  bulb: H`<b>백열전구</b> — 뜨거운 필라멘트(약 2700 K)가 온갖 파장의 빛을 사방으로 낸다. 낸 에너지의 90% 넘게가 적외선(열)이다.`,
  hene: H`<b>헬륨–네온 레이저</b> — 유리관 속 헬륨과 네온 기체에 전류를 흘려 펌핑한다. 632.8 nm 빨간빛을 내며, 학교 실험용으로 많이 쓴다.`,
  fscreen: H`<b>스크린</b> — 두 빛이 퍼지는 정도를 비교한다. 전구 빛은 넓고 흐리게, 레이저는 작고 또렷하게 닿는다.`,
  lens: H`<b>볼록 렌즈</b> — 나란한 빛을 초점 한 점에 모은다. 레이저 빛은 나란하고 단색이라 아주 작은 점으로 모인다.`,
  paper: H`<b>종이</b> — 모인 빛의 세기가 크면 한 점이 타오른다. 돋보기로 햇빛을 모으는 것과 같지만 훨씬 작은 점에 모인다.`,
};

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const TABS = {
  three: { name: "① 빛과 원자의 세 가지 만남", unit: "s", build: buildThree, update: updThree, dur: 44, stages: ST_A, cam: CAM_A[0], onStage: (i) => camFit(CAM_A[i]), graph: graphThree,
    ui: (t, i) => hlRows("atab", i, (s) => s),
    panel: () => `<section class="card"><h2>빛과 원자의 세 가지 만남</h2>
      <p>원자 속 전자는 정해진 <b>에너지 준위</b>에만 있다. 빛알이 원자를 만나면 세 가지 일 중 하나가 일어난다. 레이저는 이 가운데 <b>유도 방출</b>을 이용한다.</p>${lg([[COL.e, "전자"], [lite(LNM, 0.15), "빛알 (694 nm)"], ["#7c8ea4", "아래 궤도 E₁"], [COL.up, "위 궤도 E₂"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>세 가지 만남</h3><table class="cmp" id="atab"><tr><th></th><th>들어온 빛알</th><th>나간 빛알</th><th>전자</th></tr>
        <tr data-s="0"><td>흡수</td><td>1개</td><td>0개</td><td>E₁ → E₂</td></tr>
        <tr data-s="1"><td>자발 방출</td><td>0개</td><td>1개 (제멋대로)</td><td>E₂ → E₁</td></tr>
        <tr data-s="2"><td>유도 방출</td><td>1개</td><td>2개 (똑같은 쌍둥이)</td><td>E₂ → E₁</td></tr></table></section>
      ${eqCard("식", [[H`hf = E_2 - E_1`, "흡수하거나 내는 빛알의 에너지는 두 준위의 차이와 같다"], [H`E = hf = \frac{hc}{\lambda},\quad h = 6.63\times10^{-34}\ \text{J}\cdot\text{s}`, "빛알 하나의 에너지"], [H`E\,[\text{eV}] = \frac{1240}{\lambda\,[\text{nm}]}`, "루비 레이저 694 nm의 빛알은 약 1.79 eV"], [H`N = 2^n`, "유도 방출이 n번 거듭되면 빛알이 2ⁿ개가 된다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("아인슈타인의 예언 (1917)", "아인슈타인은 뜨거운 물체가 내는 빛(플랑크의 식)을 원자의 흡수와 방출로 설명하려면 흡수, 자발 방출 말고도 ‘유도 방출’이 꼭 있어야 한다는 것을 보였다. 실제로 레이저가 만들어진 것은 43년 뒤였다.")}
        ${fact("메이저가 먼저 (1954)", "타운스는 빛 대신 마이크로파를 유도 방출로 증폭하는 메이저(MASER)를 먼저 만들었다. 타운스, 바소프, 프로호로프는 1964년 노벨 물리학상을 받았다.")}
        ${fact("쌍둥이 빛알", "유도 방출로 나온 빛알은 들어온 빛알과 진동수, 나아가는 방향, 위상, 편광이 모두 같다. 그래서 불어난 빛이 하나의 큰 파동처럼 움직인다.")}
        ${fact("형광등과 LED는?", "형광등, LED, 네온사인은 모두 자발 방출로 빛을 낸다. 원자마다 제각기 빛을 내므로 위상이 제멋대로이고 사방으로 퍼진다.")}
      </section>
      ${selCard}` },
  inv: { name: "② 밀도 반전과 펌핑", unit: "s", build: buildInv, update: updInv, dur: 46, stages: ST_I, cam: CAM_I[0], onStage: (i) => camFit(CAM_I[i]), graph: graphInv,
    ui: (t, i) => hlRows("itab", i, (s) => s),
    meter: () => { const c = NI.cntNow || [0, 0, 0, 0]; return ["위 준위 원자", `${c[2]} / ${GN}`]; },
    panel: () => `<section class="card"><h2>밀도 반전과 펌핑</h2>
      <p>빛알이 물질을 지날 때 흡수와 유도 방출 중 어느 쪽이 많을지는 <b>아래 준위와 위 준위의 원자 수</b>로 정해진다. 위 준위가 더 많은 상태(<b>밀도 반전</b>)를 만드는 일이 <b>펌핑</b>이다. 원자 60개의 색이 지금 있는 준위이다.</p>${lg([[LVC[0], "바닥 상태"], [LVC[1], "아래 레이저 준위"], [LVC[2], "위 레이저 준위(준안정)"], [LVC[3], "펌핑 준위"], [lite(LNM, 0.15), "빛알"]])}</section>
      <section class="card"><h3>준위별 원자 수</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>준위의 수와 밀도 반전</h3><table class="cmp" id="itab"><tr><th>구조</th><th>밀도 반전</th><th>예</th></tr>
        <tr data-s="1"><td>두 준위</td><td>불가능 (최대 절반)</td><td>—</td></tr>
        <tr data-s="2"><td>세 준위</td><td>원자의 절반 넘게 올려야 한다</td><td>루비 레이저</td></tr>
        <tr data-s="4"><td>네 준위</td><td>조금만 올려도 된다</td><td>헬륨–네온, Nd:YAG 레이저</td></tr></table></section>
      ${eqCard("식", [[H`N_2 > N_1`, "밀도 반전: 위 준위의 원자 수가 아래 준위보다 많다"], [H`\text{증폭} \propto N_2 - N_1`, "빛알이 지날 때 늘어나는 정도는 두 수의 차이에 비례한다"], [H`hf_{\text{펌핑}} > hf_{\text{레이저}}`, "펌핑에 쓰는 빛알은 레이저 빛알보다 에너지가 크다 (루비: 초록·파랑 → 빨강)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("‘반전’이라는 이름", "보통은 아래 준위에 원자가 훨씬 많다(볼츠만 분포). 위 준위가 더 많은 것은 이 순서가 뒤집힌 것이라 ‘밀도(분포) 반전’이라 부른다.")}
        ${fact("준안정 상태", "보통 들뜬 상태는 약 10⁻⁸ s 만에 빛을 내지만, 준안정 상태는 전이가 잘 일어나지 않아 수명이 훨씬 길다(루비 약 3 ms). 원자를 모아 둘 수 있는 ‘저수지’ 구실을 한다.")}
        ${fact("펌핑 방법들", "센 빛을 비추는 광학 펌핑(루비, Nd:YAG), 기체에 전류를 흘려 전자가 부딪히게 하는 방전 펌핑(헬륨–네온, CO₂), 반도체 접합에 전류를 흘리는 전류 주입(반도체 레이저)이 있다.")}
        ${fact("헬륨–네온 레이저의 비밀", "방전으로 들뜬 헬륨 원자가 네온 원자와 부딪히며 에너지를 넘겨준다. 두 원자의 들뜬 준위 에너지가 거의 같아서 네온의 위 준위만 골라 채울 수 있다.")}
      </section>
      ${selCard}` },
  ruby: { name: "③ 루비 레이저", unit: "s", build: buildRuby, update: updRuby, dur: 44, stages: ST_R, cam: CAM_R[0], onStage: (i) => camFit(CAM_R[i], 1300), graph: graphRuby,
    ui: (t, i) => hlRows("rtab", i, (s) => s),
    meter: (t) => ["레이저 빛의 세기", `${Math.round(Math.min(1, rateAt(t)[1] * 2.2) * 100)}%`],
    panel: () => `<section class="card"><h2>루비 레이저 — 첫 레이저 (1960)</h2>
      <p>1960년 5월 16일, 미국 휴스 연구소의 메이먼이 처음으로 레이저를 켰다. 레이저는 <b>매질</b>, <b>펌핑</b>, <b>공진기</b> 세 부분으로 되어 있다.</p>${lg([[COL.ruby, "루비 막대"], [COL.up, "들뜬 크로뮴 이온"], [lite(LNM, 0.15), "빛알 · 레이저 빛"], ["#cfd8e6", "섬광등"]])}</section>
      <section class="card"><h3>밀도 반전과 레이저 빛</h3><canvas id="graph" class="gr" width="500" height="400"></canvas><p style="font-size:12.5px">주황: 위 준위 이온의 비율, 빨강: 공진기 속 빛의 세기. 반전이 문턱(점선)을 넘어야 빛이 불어난다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>레이저의 세 부분</h3><table class="cmp" id="rtab"><tr><th>부분</th><th>하는 일</th><th>루비 레이저에서</th></tr>
        <tr data-s="0"><td>매질</td><td>유도 방출로 빛을 증폭한다</td><td>루비 막대 (Cr³⁺)</td></tr>
        <tr data-s="1"><td>펌핑</td><td>에너지를 넣어 밀도 반전을 만든다</td><td>나선형 섬광등</td></tr>
        <tr data-s="3"><td>공진기</td><td>빛을 오가게 해 계속 증폭하고, 방향을 골라 낸다</td><td>두 거울 (하나는 부분 반사)</td></tr></table></section>
      ${eqCard("식", [[H`\text{이득} \times \text{왕복} \ge \text{손실}`, "발진 조건(문턱): 한 번 오갈 때 늘어나는 빛이 거울과 매질에서 잃는 빛보다 많아야 한다"], [H`2L = m\lambda`, "공진기 길이 L: 왕복 거리에 파장이 정수 배로 들어가는 빛만 남는다(정상파)"], [H`\lambda = 694.3\ \text{nm},\quad E = \frac{1240}{694.3} \approx 1.79\ \text{eV}`, "루비 레이저의 빛"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("‘루비로는 안 된다’던 예상", "루비는 세 준위 구조라 원자의 절반 넘게 올려야 해서 많은 학자들이 레이저가 될 수 없다고 보았다. 메이먼은 아주 밝은 사진용 섬광등으로 이를 해냈다.")}
        ${fact("‘문제를 찾는 해결책’", "레이저가 처음 나왔을 때는 쓸 곳이 별로 없어 ‘문제를 찾고 있는 해결책’이라는 농담을 들었다. 지금은 바코드에서 인터넷까지 어디에나 쓰인다.")}
        ${fact("스파이크", "루비 레이저 빛은 매끄럽게 나오지 않고 1 μs 남짓한 펄스 여러 개로 나온다. 빛이 반전을 한꺼번에 써 버리면 잠시 꺼지고, 펌핑이 다시 채우면 또 터지기 때문이다.")}
        ${fact("왜 거울 하나는 부분 반사일까", "두 거울이 모두 100%이면 빛이 안에 갇혀 나오지 못한다. 너무 많이 내보내면 빛이 충분히 불어나지 못해 발진하지 않는다. ⑤ 탭에서 직접 바꿔 볼 수 있다.")}
      </section>
      ${selCard}` },
  feat: { name: "④ 레이저 빛의 특징", unit: "s", build: buildFeat, update: updFeat, dur: 40, stages: ST_F, cam: CAM_F[0], onStage: (i) => camFit(CAM_F[i], 1300), graph: graphFeat,
    ui: (t, i) => hlRows("ftab", i, (s) => s),
    panel: () => `<section class="card"><h2>레이저 빛의 특징</h2>
      <p>전구와 헬륨–네온 레이저의 빛을 견주어 본다. 레이저 빛의 네 가지 특징은 모두 <b>유도 방출</b>과 <b>공진기</b>에서 나온다.</p>${lg([["#ffd27a", "전구의 빛"], [lite(FNM, 0.15), "레이저 빛 (632.8 nm)"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>전구와 레이저</h3><table class="cmp" id="ftab"><tr><th>특징</th><th>전구</th><th>레이저</th></tr>
        <tr data-s="1"><td>단색성</td><td>여러 파장이 섞인다</td><td>파장이 거의 하나</td></tr>
        <tr data-s="2"><td>결맞음</td><td>위상이 제멋대로</td><td>위상이 가지런하다</td></tr>
        <tr data-s="3"><td>지향성</td><td>사방으로 퍼진다</td><td>거의 퍼지지 않는다</td></tr>
        <tr data-s="4"><td>세기</td><td>모아도 큰 점</td><td>아주 작은 점에 모인다</td></tr></table></section>
      ${eqCard("식", [[H`I = \frac{P}{A}`, "세기 = 빛의 일률 ÷ 넓이. 같은 일률이라도 넓이가 작으면 세기가 크다"], [H`\theta \approx \frac{\lambda}{D}`, "레이저 빛이 퍼지는 각도(라디안) — 빛줄기 지름 D가 클수록 덜 퍼진다"], [H`d = \theta \times L`, "거리 L에서 늘어난 빛줄기 지름"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("달까지 레이저를 쏘다", "아폴로 우주인들이 달에 놓고 온 반사경에 레이저를 쏘아 되돌아오는 시간을 잰다. 지구–달 거리를 cm 단위로 재어, 달이 해마다 약 3.8 cm씩 멀어진다는 것을 알아냈다.")}
        ${fact("홀로그램", "물체에서 반사된 빛과 기준 빛의 간섭 무늬를 기록하면 입체 영상이 된다. 결맞음이 좋은 레이저가 있어야 또렷한 간섭 무늬를 만들 수 있다(가보르, 1971 노벨상).")}
        ${fact("레이저 포인터의 안전", "눈의 수정체는 볼록 렌즈라 레이저 빛을 망막의 한 점에 모은다. 1 mW 포인터도 망막을 다치게 할 수 있으니 절대 사람이나 동물의 눈, 비행기에 비추면 안 된다.")}
        ${fact("초록 레이저 포인터", "초록 포인터는 808 nm 적외선 반도체 레이저로 Nd:YVO₄ 결정을 펌핑해 1064 nm 빛을 만들고, 이를 비선형 결정으로 파장을 반으로(532 nm) 바꾼 것이다.")}
      </section>
      ${selCard}` },
  free: { name: "⑤ 직접 켜 보기", unit: "s", build: buildFree, update: updFree, dur: 80, stages: ST_L, cam: CAM_L[0], onStage: (i) => { applyL(i); if (!NR.camFit) { NR.camFit = true; camFit(CAM_L[0], 600); } }, bind: bindFree,
    meter: () => ["나오는 레이저 빛", `${((NR.cur ? NR.cur.out : 0) * 10).toFixed(1)} mW`],
    panel: () => `<section class="card"><h2>직접 켜 보기</h2>
      <p>펌핑 세기와 출력 거울의 반사율을 바꾸며 레이저가 켜지는 조건을 찾아보자. 아래 <b>과제</b>를 누르면 그 과제의 처음 상태가 된다.</p>
      <div class="man"><span style="min-width:70px">펌핑 세기</span><input type="range" id="pSl" min="0" max="100" step="1"><span id="pOut" style="min-width:48px"></span></div>
      <div class="man"><span style="min-width:70px">출력 거울</span><input type="range" id="rSl" min="30" max="99.9" step="0.1"><span id="rOut" style="min-width:56px"></span></div>
      <div id="lOut" class="eq" style="font-size:13.5px;line-height:1.8"></div></section>
      <section class="card"><h3>펌핑–출력 그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas><p style="font-size:12.5px">문턱까지는 빛이 거의 나오지 않다가, 문턱을 넘으면 펌핑에 비례해 늘어난다.</p></section>
      <section class="card"><h3>펌핑–밀도 반전 그래프</h3><canvas id="graph2" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      ${eqCard("이렇게 생각한다", [[H`\text{문턱 반전} \propto \text{(거울 손실)} + \text{(다른 손실)}`, "빛이 많이 새어 나갈수록 더 큰 반전이 필요하다"], [H`P_{\text{출력}} \propto P_{\text{펌핑}} - P_{\text{문턱}}`, "문턱을 넘은 만큼만 레이저 빛이 된다"]])}
      <section class="card"><h3>레이저가 쓰이는 곳</h3><table class="cmp"><tr><th>쓰임</th><th>레이저의 어떤 특징?</th></tr>
        <tr><td>바코드 읽기, 레이저 프린터</td><td>지향성 — 가는 빛줄기로 훑는다</td></tr>
        <tr><td>광통신(인터넷)</td><td>단색성 — 광섬유 속에서 신호가 흐트러지지 않는다</td></tr>
        <tr><td>시력 교정 수술, 피부 치료</td><td>세기 — 아주 작은 곳만 정확히 태운다</td></tr>
        <tr><td>금속 절단·용접</td><td>세기 — 한 점에 모아 녹인다</td></tr>
        <tr><td>거리 측정(라이다), 자율 주행</td><td>지향성 — 멀리까지 가서 되돌아온다</td></tr>
        <tr><td>중력파 검출(LIGO)</td><td>결맞음 — 원자핵보다 작은 길이 변화를 간섭으로 잰다</td></tr>
        <tr><td>레이저 포인터, 광디스크</td><td>작은 반도체 레이저</td></tr></table>
        <p style="font-size:12.5px;color:#ff9a8a">⚠ 레이저 빛을 눈으로 직접 보거나 남의 눈에 비추면 안 된다. 반사된 빛도 위험할 수 있다.</p></section>
      ${selCard}` },
};
