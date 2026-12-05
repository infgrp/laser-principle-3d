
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
