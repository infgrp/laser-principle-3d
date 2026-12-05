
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
