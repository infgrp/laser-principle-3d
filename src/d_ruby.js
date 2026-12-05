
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
