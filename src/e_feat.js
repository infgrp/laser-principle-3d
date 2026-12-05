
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
