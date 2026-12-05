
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
