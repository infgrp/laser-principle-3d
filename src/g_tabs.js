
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
