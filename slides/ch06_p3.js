/* 6장 파트 3 · 영상과 이미지, 그리고 다른 문서 도구 (deck/storyboard/ch06.md 「## 파트 ch06_p3」)
 * 촬영: node deck/tools/shoot.mjs --unit ch06_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch06_p3 --match 'c6-showreel|c6-style-candidates|c6-last-check|c6-ultra' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '6장 이 강의 자료를 팀으로 만들다';
  const CHK = '2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 요소를 y 가운데·x 가운데에 맞춘다(setup 에서)
  const middle = (n, cy) => { n.style.top = Math.round(cy - n.offsetHeight / 2) + 'px'; return n; };
  const center = (n, cx) => { n.style.left = Math.round(cx - n.offsetWidth / 2) + 'px'; return n; };
  // 매 프레임 opacity 를 다시 쓰지 않는 요소를 흐리게(강조 단계)
  const fade = (els, e, to) => els.forEach(n => { if (!n) return; const x = n.el || n; x.style.opacity = lerp(1, to, e).toFixed(3); });
  // 글자 앞 표식(flex 안에서 줄어들지 않게)
  const dotMark = (sz = 22) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent)"></span>`;
  const sqMark = (sz = 22) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:${Math.round(sz * 0.28)}px;background:var(--human)"></span>`;

  // 1. cycle · 오른쪽 위 모서리에 닿는 장면 판(모니터의 프레임 격자), 왼쪽 위 제목.
  //    아래에 타원 고리가 시계 방향으로 그어지고, 고리 위 네 자리에 흰 카드(번호 + 단계)가 고리가 닿는 순간 놓인다.
  //    자리 잡은 뒤에는 에이전트 색 점이 고리를 천천히 돈다. 고리 아래 보조 한 줄
  DECK.slide({
    id: 'c6-showreel', title: '영상은 Showreel 스킬로 만들었습니다', chapter: CH, layout: 'cycle', theme: 'paper',
    notes: '장마다 여는 영상은 Showreel 스킬로 만들었습니다. 이 스킬은 콘셉트 후보를 셋 이상 쓰고 같은 기준으로 비교해 하나를 고릅니다. 장면을 코드로 만들어 영상 파일로 내보낸 뒤에는, 영상의 장면을 한 장에 모은 그림을 직접 보고 구간마다 유지, 고침, 다시 만듦을 정하고, 모든 구간이 유지가 될 때까지 되풀이합니다. 마지막 영상을 내보내기 전에는 만든 과정을 모르는 에이전트에게 그 그림만 주고 판정을 받습니다. 3장에서 본, 만들지 않은 쪽의 검토입니다.\n[출처] showreel SKILL.md(로컬 스킬), ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_showreel.webp', { x: 1140, y: 0, w: 780, h: 520, r: '0 0 0 48px', pos: '50% 50%' });
      this.hd = K.headline(el, '영상은 Showreel 스킬로<br>만들었습니다', { x: 120, y: 92, size: 80, lh: 1.18 });
      const CX = 770, CY = 640, RX = 430, RY = 182;
      Object.assign(this, { CX, CY, RX, RY });
      const sv = K.svg(el);
      this.ring = K.path(sv, `M${CX},${CY - RY} A${RX},${RY} 0 0 1 ${CX + RX},${CY} A${RX},${RY} 0 0 1 ${CX},${CY + RY} A${RX},${RY} 0 0 1 ${CX - RX},${CY} A${RX},${RY} 0 0 1 ${CX},${CY - RY}`, { stroke: 'var(--fg3)', width: 6 });
      this.dot = h('div', 'a', el);
      css(this.dot, { left: '0px', top: '0px', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--agent)', boxShadow: '0 0 0 9px rgba(242,92,42,.18)', opacity: 0 });
      const ST = ['콘셉트 후보를 셋 이상<br>쓰고 비교해 고름', '장면을 코드로 만들어<br>영상 파일로 내보냄', '영상의 장면을 한 장에<br>모아 보고 구간마다 판정', '약한 구간을<br>다시 만듦'];
      const POS = [[CX, CY - RY], [CX + RX, CY], [CX, CY + RY], [CX - RX, CY]];
      this.cards = ST.map((txt, i) => {
        const c = K.card(el, { x: 0, y: 0, pad: 0, r: 28, shadow: 2, bg: '#FFFFFF', style: { width: 'auto' }, html:
          `<div style="display:flex;align-items:center;gap:22px;padding:24px 36px 24px 28px;white-space:nowrap"><span class="num" style="flex:none;width:54px;height:54px;border-radius:50%;background:var(--fg);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:28px;font-weight:800">${i + 1}</span>` +
          `<span style="font-size:34px;font-weight:700;line-height:1.36;letter-spacing:-0.035em;color:var(--fg)">${txt}</span></div>` });
        center(c, POS[i][0]); middle(c, POS[i][1]);
        return c;
      });
      this.sup = K.text(el, `${dotMark(24)}<span>마지막에는 만든 과정을 모르는 에이전트가 판정</span>`,
        { x: 120, y: 942, size: 34, weight: 650, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -40 });
      this.hd.render(t, 0.4);
      const A = 0.75, Q = 0.4;   // 고리가 그어지는 시작과 사분원 하나에 걸리는 시간
      this.ring.render(t, A, Q * 4, ease.linear);
      this.cards.forEach((c, i) => K.rise(c, t, A + i * Q, { from: 0.94, blur: 0, y: 18, dur: 0.45 }));
      K.rise(this.sup, t, 2.45, { x: -20, y: 0 });
      // 진행 점: 고리를 10초에 한 바퀴(주기 함수)
      const D0 = 2.6;
      const a = -Math.PI / 2 + Math.max(0, t - D0) * 0.1 * 2 * Math.PI;
      css(this.dot, { opacity: prog(t, D0, 0.4).toFixed(3), transform: `translate(${(this.CX + this.RX * Math.cos(a) - 14).toFixed(1)}px, ${(this.CY + this.RY * Math.sin(a) - 14).toFixed(1)}px)` });
    },
  });

  // 2. gallery · white. 위에 시험 이미지 네 장(평면 · 과슈 · 3D · 사진)을 화면 가로로 한 줄, 장마다 아래에 이름표.
  //    아래 왼쪽에 고른 다섯째 장을 네 장보다 확실히 크게 + --fg 둥근 테두리, 그 오른쪽에 「선택」 표지와 큰 이름.
  //    맨 아래 회색 한 줄(버린 이유)이 나올 때 그 줄이 가리키는 3D·사진 이름표 앞에 가위표가 함께 붙는다
  DECK.slide({
    id: 'c6-style-candidates', title: '화풍도 후보 다섯을 그려 보고 골랐습니다', chapter: CH, layout: 'gallery', theme: 'white',
    notes: '이미지 화풍도 같은 방식으로 정했습니다. 같은 장면을 다섯 가지 화풍으로 그려 나란히 놓았습니다. 사진풍은 노트의 글씨가 가짜 글자로 나왔고, 3D는 손가락이 마디와 손톱 없이 둥글게만 나왔습니다. 그래서 화면 속 창과 체크 표시가 또렷하게 읽히는 평면 그림에 과슈 붓 자국과 종이 결을 더한 지금의 화풍을 골랐습니다.\n[출처] lecture-storyboard SKILL.md 「이미지」 · deck/concept.md 10절 「화풍을 고른 과정」과 1절 「버린 후보」, 비교 시트 image_style_compare.png, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '화풍도 후보 다섯을 그려 보고 골랐습니다', { x: 120, y: 66, size: 72 });
      // 시험 이미지 네 장: 화면 가로(x 120~1800)를 한 줄로 채우고, 이름표는 이미지 아래에
      const T = [['sf_style_a_flat', '평면', 0], ['sf_style_b_gouache', '과슈', 0], ['sf_style_c_3d', '3D', 1], ['sf_style_d_photo', '사진', 1]];
      const W = 396, H = 196, Y = 176, G = 32;
      this.tiles = T.map(([f, name, bad], i) => {
        const x = 120 + i * (W + G);
        const ph = K.photo(el, `assets/gen/${f}.webp`, { x, y: Y, w: W, h: H, r: 22, pos: '50% 50%' });
        const lab = K.text(el, name, { x: x + 4, y: Y + H + 12, size: 32, weight: 750, ls: -0.03 });
        // 버린 이유가 있는 두 장: 이름표 앞에 가위표(맨 아래 줄과 함께 나온다). 이름표는 그만큼 오른쪽으로
        let x2 = null;
        if (bad) {
          x2 = h('span', 'a', el, K.mark('warn', 30));
          css(x2, { left: x + 2 + 'px', top: Y + H + 12 + 'px', lineHeight: 1.4, fontSize: '32px', display: 'flex', alignItems: 'center', height: lab.offsetHeight + 'px' });
          lab.style.left = x + 46 + 'px';
        }
        return { ph, lab, x2 };
      });
      // 고른 화풍: 네 장보다 확실히 크게
      const SX = 120, SY = 460, SW = 790, SH = 444;
      this.sel = K.photo(el, 'assets/gen/sf_style_e_hybrid.webp', { x: SX, y: SY, w: SW, h: SH, r: 26, shadow: 'var(--shadow-2)', pos: '50% 50%' });
      this.ring = K.focus(el, { x: SX, y: SY, w: SW, h: SH, pad: 12, r: 36, width: 6 });
      const TX = SX + SW + 84;
      this.pick = K.chip(el, `${K.icon('check', { size: 32, color: '#fff', stroke: 3 })}<span style="margin-left:10px">선택</span>`,
        { x: TX, y: 0, size: 34, bg: 'var(--fg)', color: '#fff', style: { display: 'inline-flex', alignItems: 'center', padding: '.36em .95em .36em .8em', fontWeight: 800 } });
      this.name = K.text(el, '평면과 과슈 결', { x: TX - 6, y: 0, size: 116, weight: 800, ls: -0.05, lh: 1.08, style: { whiteSpace: 'nowrap' } });
      const hh = [this.pick.offsetHeight, this.name.offsetHeight], G2 = 30;
      let y = Math.round(SY + SH / 2 - (hh[0] + G2 + hh[1]) / 2);
      this.pick.style.top = y + 'px'; y += hh[0] + G2;
      this.name.style.top = y + 'px';
      // 맨 아래 회색 한 줄: 버린 두 화풍의 이유
      this.why = K.text(el, '사진은 노트에 가짜 글자가 나왔고, 3D는 손가락이 마디와 손톱 없이 둥글게만 나왔습니다',
        { x: 120, y: SY + SH + 44, size: 32, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.tiles.forEach((tl, i) => {
        tl.ph.render(t, 0.4 + i * 0.08, { dir: 'up', dur: 0.7, zoom: 1.06, settle: 1.6 });
        K.rise(tl.lab, t, 0.68 + i * 0.08, { y: 14, dur: 0.45 });
      });
      this.sel.render(t, 1.05, { dir: 'up', dur: 0.8, zoom: 1.08, settle: 2.0 });
      this.ring.render(t, 1.75);
      K.pop(this.pick, t, 1.7);
      K.rise(this.name, t, 1.8, { y: 26 });
      K.rise(this.why, t, 2.2, { y: 14, blur: 0 });
      this.tiles.forEach((tl, i) => { if (tl.x2) K.pop(tl.x2, t, 2.3 + (i - 2) * 0.08); });
    },
  });

  // 3. grid-cards · 왼쪽 3분의 1에 가장자리에 닿는 장면 판(노트북 앞 두 사람), 오른쪽 위 두 줄 제목, 아래 2×2 카드.
  //    첫 카드(도구가 하는 일)는 옅은 에이전트 색 면에 다섯 칸이 동시에 차는 진행 막대, 나머지 세 카드(지침)는 흰 면에 체크·가위표
  DECK.slide({
    id: 'c6-codex-image', title: '이미지는 codex-image로 한 번에 다섯 장까지 만듭니다', chapter: CH, layout: 'grid-cards', theme: 'paper',
    notes: '이미지는 codex-image 스킬로 만들었습니다. 이 스킬은 Codex의 이미지 생성 도구를 불러 한 번에 다섯 장까지 동시에 만듭니다. 지침에는 세 가지를 적었습니다. 실제 장면과 사물만 그리고, 다른 것에 빗댄 그림은 그리지 않고, 이미지 안에 글자를 넣지 않습니다. 생성된 글자는 틀리는 일이 많아서, 글자는 슬라이드가 이미지 위에 올립니다.\n[출처] codex-image SKILL.md(로컬 스킬) · lecture-storyboard SKILL.md 「이미지」 · .claude/agents/image-producer.md, deck-review SKILL.md, ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_codex.webp', { x: 0, y: 0, w: 690, h: 1080, r: '0 48px 48px 0', pos: '66% 50%' });
      const X = 780, W = 1020;
      this.hd = K.headline(el, `이미지는 <span class="mono" style="letter-spacing:-0.02em">codex-image</span>로<br>한 번에 다섯 장까지 만듭니다`, { x: X, y: 96, w: W, size: 68, lh: 1.2 });
      const CW = 496, CHh = 296, GX = 28, Y0 = 330;
      const txt = (s) => `<div style="font-size:40px;font-weight:800;line-height:1.3;letter-spacing:-0.04em;color:var(--fg)">${s}</div>`;
      const pos = (i) => [X + (i % 2) * (CW + GX), Y0 + Math.floor(i / 2) * (CHh + GX)];
      // 첫 카드: 다섯 칸과 진행 막대(동시에 자란다)
      const cells = [0, 1, 2, 3, 4].map(() => `<div style="display:flex;flex-direction:column;gap:12px"><div style="width:68px;height:68px;border-radius:16px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:var(--fg3)">${K.icon('image', { size: 38, stroke: 2.2 })}</div><div style="position:relative;width:68px;height:10px;border-radius:5px;background:rgba(173,61,18,.16);overflow:hidden"><div class="pb" style="position:absolute;inset:0;border-radius:5px;background:var(--agent);transform-origin:0 50%;transform:scaleX(0)"></div></div></div>`).join('');
      const [x0, y0] = pos(0);
      this.c1 = K.card(el, { x: x0, y: y0, w: CW, h: CHh, pad: 40, r: 32, shadow: 0, bg: 'var(--agent-soft)', html:
        txt('한 번에 다섯 장까지<br>동시에') + `<div style="display:flex;gap:16px;margin-top:30px">${cells}</div>` });
      this.bars = [...this.c1.querySelectorAll('.pb')];
      const badge = (inner) => `<div style="height:72px;display:flex;align-items:center;margin-bottom:34px">${inner}</div>`;
      const strike = `<span style="display:inline-flex;flex-direction:column;gap:9px;margin-right:18px;vertical-align:middle"><span style="width:84px;height:12px;border-radius:6px;background:var(--fg3)"></span><span style="width:62px;height:12px;border-radius:6px;background:var(--fg3)"></span><span style="width:74px;height:12px;border-radius:6px;background:var(--fg3)"></span></span>`;
      const C = [
        [badge(K.mark('ok', 64)), '실제 장면과 사물만'],
        [badge(K.mark('warn', 64)), '빗댄 그림은 그리지 않음'],
        [badge(strike + K.mark('warn', 56)), '이미지 안에<br>글자를 넣지 않음'],
      ];
      this.cs = C.map(([b, s], k) => { const [x, y] = pos(k + 1); return K.card(el, { x, y, w: CW, h: CHh, pad: 40, r: 32, shadow: 1, bg: '#FFFFFF', html: b + txt(s) }); });
      this.cs.forEach(c => { const m = c.firstChild.querySelector('span'); if (m) css(m, { marginRight: 0 }); });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.5);
      K.rise(this.c1, t, 0.95, { from: 0.96, blur: 0, y: 30 });
      const fin = [1, 1, 1, 0.55, 0.38];
      this.bars.forEach((b, i) => { b.style.transform = `scaleX(${(fin[i] * prog(t, 1.35, 1.2, ease.outCubic)).toFixed(4)})`; });
      this.cs.forEach((c, i) => K.rise(c, t, 1.1 + i * 0.12, { from: 0.96, blur: 0, y: 30 }));
    },
  });

  // 4. table · 왼쪽 열에 세 줄 큰 제목, 오른쪽에 카드 안 세 열 표(항목 · 첫 버전 → 지금).
  //    「지금」 열은 흰 면 위에 굵게, 「첫 버전」 열은 보조 글자색. 행마다 화살표가 그어지며 위에서부터 하나씩
  DECK.slide({
    id: 'c6-film-rules', title: '영상은 짧고 빠르게 바꿨습니다', chapter: CH, layout: 'table', theme: 'white',
    notes: '영상 지침도 고쳤습니다. 인트로는 45~60초, 장 영상은 20~30초로 줄였고, 나레이션 속도를 0.9에서 1.1로 올렸습니다. 나레이션 한 줄도 공백을 빼고 60자 안팎에서 40자 안팎으로 줄였습니다. 사용자가 나레이션이 늘어지지 않게 해 달라고 한 말을 숫자로 바꾼 것입니다.\n[출처] chapter-film SKILL.md, narration-audio SKILL.md(수정 전 사본 대 현재) · 프로젝트 CLAUDE.md 변경 이력, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '영상은<br>짧고 빠르게<br>바꿨습니다', { x: 120, y: 0, w: 560, size: 100, lh: 1.14 });
      middle(this.hd.el, 540);
      const X = 700, Y = 168, W = 1100, HH = 96, RH = 168, H = HH + RH * 4 + 24;
      const C1 = X + 52, C2 = X + 470, CA = X + 700, C3 = X + 790;
      this.card = K.card(el, { x: X, y: Y, w: W, h: H, pad: 0, r: 36, shadow: 0, bg: 'var(--card)' });
      this.panel = h('div', 'a', el);
      css(this.panel, { left: C3 - 40 + 'px', top: Y + 14 + 'px', width: X + W - 14 - (C3 - 40) + 'px', height: H - 28 + 'px', borderRadius: '26px', background: '#FFFFFF' });
      const head = (s, x) => K.text(el, s, { x, y: Y + 32, size: 28, weight: 750, color: 'var(--fg2)' });
      this.heads = [head('항목', C1), head('첫 버전', C2), head('지금', C3)];
      const D = [['인트로 영상', '50~70초', '45~60초'], ['장 영상', '20~40초', '20~30초'], ['나레이션 속도', '0.9', '1.1'], ['나레이션 한 줄', '60자 안팎', '40자 안팎', '공백 빼고']];
      this.rows = D.map(([lab, a, b, sub], i) => {
        const y = Y + HH + i * RH, cy = y + RH / 2;
        const rule = h('div', 'rule', el);
        css(rule, { left: X + 36 + 'px', top: y - 1 + 'px', width: C3 - 40 - X - 56 + 'px' });
        const L = middle(K.text(el, `<div>${lab}</div>` + (sub ? `<div style="margin-top:6px;font-size:28px;font-weight:600;color:var(--fg2);letter-spacing:-0.02em">${sub}</div>` : ''), { x: C1, y: 0, size: 40, weight: 750, ls: -0.035, lh: 1.25 }), cy);
        const A = middle(K.text(el, a, { x: C2, y: 0, size: 42, weight: 600, ls: -0.03, cls: 'num', color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } }), cy);
        const ar = middle(K.text(el, K.icon('arrow', { size: 44, stroke: 2.6 }), { x: CA, y: 0, color: 'var(--fg3)', lh: 0 }), cy);
        const B = middle(K.text(el, b, { x: C3, y: 0, size: 54, weight: 800, ls: -0.04, cls: 'num', style: { whiteSpace: 'nowrap' } }), cy);
        return { rule, L, A, ar, B };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.98, blur: 0, y: 30 });
      K.wipe(this.panel, t, 0.6, { dir: 'down', dur: 0.6, r: 26 });
      this.heads.forEach((n, i) => K.rise(n, t, 0.7 + i * 0.06, { y: 12, blur: 0, dur: 0.4 }));
      this.rows.forEach((r, i) => {
        const st = 0.95 + i * 0.3;
        r.rule.style.opacity = prog(t, st - 0.05, 0.3).toFixed(3);
        K.rise(r.L, t, st, { y: 20, dur: 0.5 });
        K.rise(r.A, t, st + 0.08, { y: 20, dur: 0.5 });
        K.wipe(r.ar, t, st + 0.18, { dir: 'left', dur: 0.35 });
        K.rise(r.B, t, st + 0.3, { x: -24, y: 0, dur: 0.5 });
      });
    },
  });

  // 5. flow · white. 왼쪽 위 두 줄 제목(「바뀌면 안 되는 것」에 사람 색), 그 아래 화면 가로에 다섯 단계가 왼쪽부터 차례로 켜진다.
  //     넷째 단계만 크게: 옅은 사람 색 판 위에 사람 색 둥근 네모(사람이 정해 적는 것) + 큰 이름 + 그 아래 예 한 줄(보조 글자색, 노드와 함께 켜짐). 나머지는 글자색 원(주체를 가르지 않는 단계)과 작은 이름.
  //     어느 문서의 안내인지는 노트의 [출처]에만 둔다(화면에 근거 표기 줄을 두지 않는다). 흐름 묶음은 제목 아래 남은 높이의 가운데에 둔다
  DECK.slide({
    id: 'c6-doc-order', title: '문서를 맡길 때는 바뀌면 안 되는 것도 적습니다', chapter: CH, layout: 'flow', theme: 'white',
    notes: '클로드 코드가 아닌 도구로 문서를 만들 때도 적을 것은 비슷합니다. OpenAI는 ChatGPT Work로 문서를 만들 때 이 순서로 적으라고 안내합니다. 대부분 5장에서 본 것과 같은데, 하나가 더 있습니다. 바뀌면 안 되는 것입니다. 표의 숫자, 인용한 문장, 학교 서식처럼 손대면 안 되는 곳을 미리 적어 둡니다. 클로드 코드에 맡길 때도 같은 순서로 적으면 됩니다.\n[출처] OpenAI Help Center 「Creating and editing documents, spreadsheets, and presentations with ChatGPT Work」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '문서를 맡길 때는<br><b class="t-human">바뀌면 안 되는 것</b>도 적습니다', { x: 120, y: 92, size: 80, lh: 1.18 });
      const Y = 646, XS = [210, 525, 840, 1250, 1675], RS = 66, RB = 108;
      const ST = [['파일과 목적', 'file'], ['자료 붙이기', 'plus'], ['결과 형식과<br>저장 위치', 'folder'], ['바뀌면 안 되는 것', 'lock'], ['검토하고<br>고쳐 달라고 하기', 'loop']];
      this.panel = h('div', 'a', el);
      const sv = K.svg(el);
      this.nodes = ST.map(([lab, ico], i) => {
        if (i === 3) {
          const n = K.node(el, { x: XS[i], y: Y, size: RB * 2, kind: 'human', icon: K.icon(ico, { size: 100, color: '#fff', stroke: 2.4 }) });
          const tx = center(K.text(el, lab, { x: 0, y: Y + RB + 34, size: 54, weight: 800, ls: -0.045, cls: 't-human', style: { whiteSpace: 'nowrap' } }), XS[i]);
          return { n, tx };
        }
        const n = K.node(el, { x: XS[i], y: Y, size: RS * 2, kind: 'plain', icon: K.icon(ico, { size: 58, stroke: 2.4 }) });
        const tx = center(K.text(el, lab, { x: 0, y: Y + RS + 28, size: 36, weight: 700, ls: -0.035, lh: 1.3, align: 'center', style: { whiteSpace: 'nowrap' } }), XS[i]);
        return { n, tx };
      });
      // 넷째 단계의 예 한 줄: 큰 이름 바로 아래, 보조 글자색(주체를 가르지 않는 설명)
      const big = this.nodes[3].tx;
      this.ex = center(K.text(el, '표의 숫자 · 인용한 문장 · 학교 서식', { x: 0, y: big.offsetTop + big.offsetHeight + 12, size: 31, weight: 650, ls: -0.035, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } }), XS[3]);
      // 넷째 단계의 판: 노드 위 66px부터 예 한 줄 아래 66px까지(위아래 여백을 같게, 예 한 줄만큼 아래로 늘림)
      const PT = Y - RB - 66, PB = this.ex.offsetTop + this.ex.offsetHeight + 66;
      css(this.panel, { left: XS[3] - 250 + 'px', top: PT + 'px', width: '500px', height: PB - PT + 'px', borderRadius: '44px', background: 'var(--human-soft)' });
      const R = [RS, RS, RS, RB, RS];
      this.links = [0, 1, 2, 3].map(i => K.link(sv, [XS[i] + R[i] + 22, Y], [XS[i + 1] - R[i + 1] - 22, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = [0.6, 0.92, 1.24, 1.6, 2.02];
      K.wipe(this.panel, t, 1.45, { dir: 'up', dur: 0.55, r: 44 });
      this.nodes.forEach((s, i) => {
        s.n.render(t, T[i]);
        K.rise(s.tx, t, T[i] + 0.12, { y: 18, dur: 0.45 });
      });
      K.rise(this.ex, t, T[3] + 0.22, { y: 14, dur: 0.45 });
      this.links.forEach((l, i) => l.render(t, T[i] + 0.12, 0.3));
    },
  });

  // 6. split · sky. 왼쪽 6할에 세 줄 제목과 세 항목(사람이 고르거나 요청하는 것은 네모, 에이전트가 하는 일은 원).
  //    둘째 항목 아래 「7월 발표 때 기본 에이전트 4개」 표지: 표지 안의 에이전트 원 넷이 하나씩 켜진다(그림 속 작업 카드 넷과 같은 수).
  //    오른쪽 4할에 오른쪽·아래 가장자리에 닿는 장면 판(노트북 화면의 작업 카드 넷).
  //    강조: 둘째 항목(과 그 항목에 딸린 표지)에 둥근 테두리, 제목과 나머지 항목을 흐리게
  DECK.slide({
    id: 'c6-ultra', title: 'ChatGPT Work의 ultra는 여러 에이전트를 함께 돌립니다', chapter: CH, layout: 'split', theme: 'sky', steps: 1,
    notes: '브리프에 있던 ChatGPT Work의 ultra도 보겠습니다. OpenAI의 학습 문서는 ultra를 입력창에서 고르는 추론 수준 가운데 하나로 설명합니다.\n[강조] 여러 에이전트가 함께 일하면 나을 때 서브에이전트에게 일을 먼저 나눠 맡기고, 2026년 7월 9일 발표 글은 기본으로 에이전트 4개를 함께 돌린다고 적었습니다. 같은 발표 글 기준으로 Work의 ultra는 Pro와 Enterprise 요금제에 열렸습니다. 요금제와 표시는 바뀔 수 있으니, 쓰기 전에 내 계정의 입력창에서 직접 확인하세요.\n[출처] OpenAI 「GPT-5.6」 발표 글(2026-07-09) · ChatGPT Learn 「Subagents」, ' + CHK,
    setup(el) {
      // 장면 판: 화면 오른쪽 4할 남짓, 오른쪽·아래 가장자리에 닿는다. 높이를 이미지 높이 비율에 맞춰 작업 카드 넷이 잘리지 않게 한다
      const PX = 1080, PY = 180;
      this.ph = K.photo(el, 'assets/gen/c6_ultra.webp', { x: PX, y: PY, w: 1920 - PX, h: 1080 - PY, r: '56px 0 0 0', pos: '40% 50%' });
      const X = 120, W = PX - X - 56;
      this.hd = K.headline(el, 'ChatGPT Work의 ultra는<br>여러 에이전트를<br>함께 돌립니다', { x: X, y: 100, w: W, size: 72, lh: 1.17 });
      const item = (mk, s) => `<div style="display:flex;gap:22px;align-items:flex-start"><span style="flex:none;margin-top:15px;display:flex">${mk}</span><span class="tx">${s}</span></div>`;
      const opt = { x: X, y: 0, w: W, size: 38, weight: 650, ls: -0.03, lh: 1.42 };
      this.items = [
        K.text(el, item(sqMark(26), '입력창에서 고르는 추론 수준 가운데 하나'), opt),
        K.text(el, item(dotMark(26), '도움이 될 때 서브에이전트에게<br>일을 먼저 나눠 맡김'), opt),
        K.text(el, item(sqMark(26), 'ultra가 아닐 때는 서브에이전트를 직접 요청'), opt),
      ];
      // 둘째 항목에 딸린 표지: 원 넷(에이전트 4개)이 하나씩 켜진다
      const dots4 = [0, 1, 2, 3].map(() => '<span class="d4" style="flex:none;display:inline-block;width:22px;height:22px;border-radius:50%;background:var(--agent);transform:scale(0)"></span>').join('');
      this.chip = K.chip(el, `<span style="display:inline-flex;gap:8px;margin-right:16px">${dots4}</span>7월 발표 때 기본 에이전트 4개`,
        { x: X + 48, y: 0, size: 32, bg: '#FFFFFF', style: { display: 'inline-flex', alignItems: 'center', fontWeight: 700, padding: '.34em .9em .34em .7em' } });
      this.d4 = [...this.chip.querySelectorAll('.d4')];
      // 위 묶음(항목 셋과 표지)을 제목 아래와 y 1000 사이의 가운데에 둔다. 둘째 항목 둘레에 테두리가 들어갈 틈을 둔다
      const CY = 1000, top0 = 100 + this.hd.el.offsetHeight;
      const G = [56, 18, 56];
      const hs = [this.items[0], this.items[1], this.chip, this.items[2]].map(n => n.offsetHeight);
      const tot = hs.reduce((a, b) => a + b, 0) + G[0] + G[1] + G[2];
      let y = Math.round(top0 + (CY - top0 - tot) / 2);
      this.items[0].style.top = y + 'px'; y += hs[0] + G[0];
      this.items[1].style.top = y + 'px'; y += hs[1] + G[1];
      this.chip.style.top = y + 'px'; y += hs[2] + G[2];
      this.items[2].style.top = y + 'px';
      // 강조 테두리: 둘째 항목의 표식부터 글자 끝, 그 아래 표지 끝까지(항목 칸 전체 폭이 아니라 실제 글자 폭에 맞춘다)
      const a = this.items[1], tx = K.pos(a.querySelector('.tx'), el), cp = K.pos(this.chip, el);
      const x0 = a.offsetLeft, y0 = a.offsetTop;
      const x1 = Math.max(tx.x + tx.w, cp.x + cp.w), y1 = cp.y + cp.h;
      this.fc = K.focus(el, { x: x0, y: y0, w: x1 - x0, h: y1 - y0, pad: 24, r: 30 });
    },
    render(t, S) {
      this.ph.render(t, 0, { dir: 'up', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.45);
      this.items.forEach((n, i) => K.rise(n, t, 1.0 + i * 0.3, { y: 24 }));
      K.pop(this.chip, t, 1.5);
      this.d4.forEach((d, i) => { d.style.transform = `scale(${prog(t, 1.68 + i * 0.08, 0.3).toFixed(3)})`; });
      const e = prog(S(1), 0, 0.45, ease.swift);
      fade([this.hd.el], e, 0.35);
      K.dim([this.items[0], this.items[2]], e, 0.32);
      this.fc.render(S(1), 0.05);
    },
  });

  // 7. table · 위쪽 두 줄 제목(오른쪽 위에 열 이름), 화면 가로를 채우는 두 열 표(세 행). 왼쪽 열은 도구 창 모양 표지 + 굵은 이름 + 회색 설명.
  //    오른쪽 열은 만드는 것을 칩으로(파일 아이콘). 첫 행은 칩 줄 바로 아래에 「파일을 만들고 고침」 한 줄을 칩과 같은 x 에서 시작한다(비평 r1).
  //    둘째 행의 명령은 어두운 터미널 띠를 가로로 크게. 행이 위에서부터 하나씩
  DECK.slide({
    id: 'c6-doc-tools', title: '문서와 발표 파일은 쓰던 도구 안에서 바로 만듭니다', chapter: CH, layout: 'table', theme: 'white',
    notes: '파일을 만드는 방법은 여러 가지입니다. claude.ai에서는 파일 만들기 기능으로 Excel, PowerPoint, Word, PDF를 바로 만듭니다. 클로드 코드에서는 Anthropic이 공개한 문서 스킬을 4장에서 본 플러그인 명령으로 설치해 씁니다. 마켓플레이스를 추가한 뒤 이 명령을 칩니다. 이 스킬은 시연과 교육용으로 공개된 것이라고 저장소에 적혀 있습니다. ChatGPT Work도 시트, 슬라이드, 문서를 만듭니다.\n[출처] Claude Help Center 「Create and edit files with Claude」 · GitHub anthropics/skills README · OpenAI 「ChatGPT for your most ambitious work」(2026-07-09), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '문서와 발표 파일은<br>쓰던 도구 안에서 바로 만듭니다', { x: 120, y: 76, size: 76, lh: 1.18 });
      const X = 120, Y = 340, W = 1680, RH = 222, C1 = X + 48, C2 = X + 560;
      this.card = K.card(el, { x: X, y: Y, w: W, h: RH * 3, pad: 0, r: 40, shadow: 0, bg: 'var(--card)' });
      // 열 이름은 카드 바로 위의 작은 머리글
      this.heads = [K.text(el, '어디서', { x: C1, y: Y - 48, size: 28, weight: 750, color: 'var(--fg2)' }), K.text(el, '무엇을', { x: C2, y: Y - 48, size: 28, weight: 750, color: 'var(--fg2)' })];
      // 도구 표지: 작은 창 모양(제목줄 점 세 개 + 아이콘). 클로드 코드는 어두운 터미널 창
      const win = (ico, dark) => `<span style="flex:none;display:inline-flex;flex-direction:column;width:112px;height:96px;border-radius:20px;overflow:hidden;background:${dark ? 'var(--code-bg)' : '#FFFFFF'};box-shadow:var(--shadow-1)">` +
        `<span style="height:24px;display:flex;align-items:center;gap:6px;padding:0 12px;border-bottom:2px solid ${dark ? 'rgba(255,255,255,.08)' : 'var(--line)'}">${[0, 1, 2].map(() => `<span style="width:8px;height:8px;border-radius:50%;background:${dark ? 'var(--code-dot)' : 'var(--fg3)'}"></span>`).join('')}</span>` +
        `<span style="flex:1;display:flex;align-items:center;justify-content:center;color:${dark ? 'var(--code-fg)' : 'var(--fg)'}">${K.icon(ico, { size: 40, stroke: 2.2 })}</span></span>`;
      const chip = (ico, s) => `<span class="pill" style="display:inline-flex;align-items:center;gap:12px;background:#FFFFFF;font-size:34px;font-weight:750;padding:.36em .9em .36em .7em;box-shadow:var(--shadow-1);white-space:nowrap"><span style="display:flex;color:var(--fg2)">${K.icon(ico, { size: 34, stroke: 2.2 })}</span>${s}</span>`;
      // what: 칩 줄, note: 칩 줄 바로 아래 한 줄(칩과 같은 x 에서 시작해 「Excel … PDF 파일을 만들고 고침」 한 문장으로 읽히게)
      const D = [
        ['chat', false, 'claude.ai', '파일 만들기 기능', `${chip('table', 'Excel')}${chip('app', 'PowerPoint')}${chip('file', 'Word')}${chip('file', 'PDF')}`, '파일을 만들고 고침'],
        ['terminal', true, '클로드 코드', '문서 스킬 플러그인', null],
        ['app', false, 'ChatGPT Work', null, `${chip('table', '시트')}${chip('app', '슬라이드')}${chip('file', '문서')}${chip('globe', '웹 앱')}`],
      ];
      this.rows = D.map(([ico, dark, name, sub, what, note], i) => {
        const y = Y + i * RH, cy = y + RH / 2;
        const rule = i ? h('div', 'rule', el) : null;
        if (rule) css(rule, { left: X + 40 + 'px', top: y - 1 + 'px', width: W - 80 + 'px' });
        const L = middle(K.text(el, `${win(ico, dark)}<div><div style="font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.15">${name}</div>` + (sub ? `<div style="margin-top:8px;font-size:30px;font-weight:600;color:var(--fg2);letter-spacing:-0.02em">${sub}</div>` : '') + '</div>',
          { x: C1, y: 0, style: { display: 'flex', alignItems: 'center', gap: '30px', whiteSpace: 'nowrap' } }), cy);
        let R, parts = null, noteEl = null;
        if (what) {
          R = K.text(el, `<div style="display:flex;align-items:center;gap:14px">${what}</div>` +
            (note ? `<div style="font-size:30px;font-weight:650;color:var(--fg2);letter-spacing:-0.02em;line-height:1.3;white-space:nowrap;padding-left:6px">${note}</div>` : ''),
            { x: C2, y: 0, style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '14px' } });
          middle(R, cy);
          parts = [...R.children[0].children];
          noteEl = note ? R.children[1] : null;
        } else {
          R = middle(K.termChip(el, '/plugin install document-skills@anthropic-agent-skills', { x: C2, y: 0, size: 30, prefix: '❯', style: { padding: '26px 34px', borderRadius: '22px', boxShadow: 'var(--shadow-2)' } }), cy);
        }
        return { rule, L, R, parts, noteEl };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.45, { from: 0.98, blur: 0, y: 30 });
      this.heads.forEach((n, i) => K.rise(n, t, 0.6 + i * 0.06, { y: 12, blur: 0, dur: 0.4 }));
      this.rows.forEach((r, i) => {
        const st = 0.85 + i * 0.36;
        if (r.rule) r.rule.style.opacity = prog(t, st - 0.05, 0.3).toFixed(3);
        K.rise(r.L, t, st, { y: 20, dur: 0.5 });
        if (r.parts) {
          r.R.style.opacity = t >= st ? 1 : 0;
          r.parts.forEach((p, j) => K.pop(p, t, st + 0.14 + j * 0.06));
          // 칩 넷이 놓인 뒤 그 아래 문장이 이어서 나온다
          if (r.noteEl) K.rise(r.noteEl, t, st + 0.14 + r.parts.length * 0.06 + 0.04, { y: 10, blur: 0, dur: 0.4 });
        } else K.wipe(r.R, t, st + 0.14, { dir: 'left', dur: 0.6 });
      });
    },
  });

  // 8. checklist · paper. 왼쪽 열에 세 줄 큰 제목(「사람이」에 사람 색)을 화면 높이 가운데에.
  //     오른쪽에 화면 아래 가장자리로 이어지는 흰 문서 한 장(위 모서리만 둥글게)이 올라오고, 그 위에 확인 네 줄을 적는다.
  //     줄마다 왼쪽에 사람 색 둥근 네모 칸(사람이 확인하는 일): 줄이 하나씩 켜진 뒤 칸이 채워지며 흰 체크가 그어진다.
  //     줄 사이는 간격으로만 나눈다(괘선 없음). 문서 견본 막대와 지시선은 두지 않는다(전체 비평 7절)
  DECK.slide({
    id: 'c6-last-check', title: 'AI가 만든 문서는 사람이 마지막에 네 가지를 봅니다', chapter: CH, layout: 'checklist', theme: 'paper',
    notes: '어느 도구로 만들든 마지막에 사람이 볼 것은 같습니다. 숫자마다 출처가 있는지, 인용한 논문이 실제로 있는지, 번역투와 비유가 없는지, 이미지 속 글자가 맞는지입니다. 이 강의 자료에서는 숫자와 인용을 사실 대조 담당이, 번역투와 비유를 비평 담당이 보고, 이미지 속 글자는 이미지 담당이 만들 때 확인합니다. 마지막 확인은 사람이 합니다.\n[출처] lecture-deck-orchestrator SKILL.md 「팀」과 .claude/agents/ 파일 열 개 · deck-review SKILL.md · .claude/agents/image-producer.md, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, 'AI가 만든 문서는<br><b class="t-human">사람이</b> 마지막에<br>네 가지를 봅니다', { x: 120, y: 0, w: 780, size: 100, lh: 1.16 });
      middle(this.hd.el, 560);
      // 흰 문서 한 장: x 900~1800, 위 120에서 화면 아래로 이어진다
      const X = 900, W = 900, TOP = 120;
      this.sheet = K.card(el, { x: X, y: TOP, w: W, h: 1080 - TOP + 60, pad: 0, r: 0, shadow: 2, bg: '#FFFFFF', style: { borderRadius: '44px 44px 0 0' } });
      const items = ['숫자마다 출처가 있는가', '인용한 논문이 실제로 있는가', '번역투와 비유가 없는가', '이미지 속 글자가 맞는가'];
      const B = 92, BW = 5, RH = 124, GAP = 92;
      const y0 = Math.round(TOP + (1080 - TOP - (items.length * RH + (items.length - 1) * GAP)) / 2);
      this.rows = items.map((s, i) => {
        const r = h('div', 'a', el,
          `<div style="flex:none;position:relative;width:${B}px;height:${B}px;border-radius:26px;border:${BW}px solid var(--fg3);box-sizing:border-box">` +
          `<div class="fl" style="position:absolute;inset:-${BW}px;border-radius:26px;background:var(--human);transform:scale(0)"></div>` +
          `<svg viewBox="0 0 24 24" width="70" height="70" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"><path class="tk" d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray:24;stroke-dashoffset:24"/></svg></div>` +
          `<div style="font-size:54px;font-weight:750;letter-spacing:-0.04em;line-height:1.25;white-space:nowrap;color:var(--fg)">${s}</div>`);
        css(r, { left: X + 72 + 'px', top: y0 + i * (RH + GAP) + 'px', height: RH + 'px', display: 'flex', alignItems: 'center', gap: '42px' });
        return { r, fl: r.querySelector('.fl'), tk: r.querySelector('.tk') };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sheet, t, 0.35, { from: 1, blur: 0, y: 90, dur: 0.6 });
      this.rows.forEach((r, i) => {
        const st = 0.95 + i * 0.32;
        K.rise(r.r, t, st, { y: 22, dur: 0.5, blur: 4 });
        const f = t < st + 0.28 ? 0 : DECK.spring(t, st + 0.28, 2.8, 0.55);
        r.fl.style.transform = `scale(${f.toFixed(4)})`;
        r.tk.style.strokeDashoffset = (24 * (1 - prog(t, st + 0.4, 0.32, ease.outCubic))).toFixed(2);
      });
    },
  });
})();
