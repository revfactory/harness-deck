/* 3장 파트 3 · 이것을 하네스라고 부릅니다 (deck/storyboard/ch03.md 「## 파트 ch03_p3」)
 * 이미지: assets/gen/c3_he.webp, c3_openai.png, c3_revisit.png
 * 촬영: node deck/tools/shoot.mjs --unit ch03_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch03_p3 --match 'c3-gather|c3-timeline|c3-vercel|c3-small-diff' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h, count } = DECK;
  const CH = '3장 결과를 확인할 방법을 붙이다';

  // ───── 지역 부품 ─────
  const mono = (s) => `<span class="mono" style="font-size:.92em">${s}</span>`;
  // 강조 단계에서 보조 글자를 본문 색으로 밝힌다
  const brighten = (el, e) => { el.style.color = e > 0 ? `color-mix(in srgb, var(--fg) ${(e * 100).toFixed(0)}%, var(--fg2))` : ''; };
  // K.dim 은 매 프레임 지금 opacity 에 곱한다. K.bar·K.path 처럼 등장 부품이 opacity 를 되돌리지 않는 요소는 먼저 1로 되돌린다(누적되어 사라지지 않게)
  const resetOp = (els) => els.forEach(n => { (n.el || n).style.opacity = 1; });

  // 1. diagram · 가운데 작은 회색 원 「모델」을 빈 띠가 둘러싸고, 그 바깥의 넓은 회색 고리 위에 테마 카드 다섯 장(white 바탕의 --card #F4F2EE, 그림자, 색 테두리 없음)이
  //    모델 쪽에서 밀려나며 하나씩 붙는다. 고리를 넓은 띠로 그어 「모델이 아닌 부분」이 한 덩어리로 보이게 한다.
  //    카드는 위 줄에 아이콘 원(흰색, 회색 카드와 구분) + 이름, 아래 줄에 설명 한 줄(카드 폭 전체를 써서 「자동 메모리, 어제 대화 이어 열기」도 한 줄에 든다).
  //    다섯 장의 폭과 높이는 같다. 장 번호 칩과 제목 색은 두지 않는다(어느 장에서 만들었는지는 말로 한다)
  DECK.slide({
    id: 'c3-gather', title: '지금까지 바꾼 것은 모두 모델이 아닌 부분입니다', chapter: CH, layout: 'diagram', theme: 'white',
    notes: '1장부터 지금까지 만든 것을 모아 보겠습니다. 클로드가 읽는 지침, 쓰는 도구, 대화가 끝나도 남는 기록, 결과를 확인하는 방법, 할 수 있는 일의 범위를 정하는 권한입니다. 가운데에 있는 모델은 우리가 바꾸지 않았습니다. 바꾼 것은 모두 모델이 아닌 부분입니다.',
    setup(el) {
      this.hd = K.headline(el, '지금까지 바꾼 것은 모두 모델이 아닌 부분입니다', { x: 120, y: 76, w: 1700, size: 72 });
      const CX = 960, CY = 616, RX = 640, RY = 300;
      const sv = K.svg(el);
      this.ring = K.path(sv, `M${CX},${CY - RY} A${RX},${RY} 0 1,1 ${CX},${CY + RY} A${RX},${RY} 0 1,1 ${CX},${CY - RY}`, { stroke: '#E4E1DA', width: 124 });
      this.ring.el.setAttribute('stroke-linecap', 'butt');   // 넓은 띠의 둥근 끝이 그어지는 동안 혹처럼 보이지 않게
      const D = 196;
      this.model = K.text(el, '모델', { x: CX - D / 2, y: CY - D / 2, size: 46, weight: 800, ls: -0.04,
        style: { width: D + 'px', height: D + 'px', borderRadius: '50%', background: '#E4E6EA', color: 'var(--fg2)', display: 'flex', alignItems: 'center', justifyContent: 'center' } });
      const items = [
        ['지침', 'file', mono('CLAUDE.md') + ', 스킬'],
        ['도구', 'terminal', '내장 도구, MCP'],
        ['기록', 'clock', '자동 메모리, 어제 대화 이어 열기'],
        ['확인', 'check', '확인 스크립트, 훅'],
        ['권한', 'lock', '권한 모드, 거부 규칙'],
      ];
      const W = 500, H = 180;
      this.cards = items.map(([name, ico, sub], i) => {
        const a = (-90 + i * 72) * Math.PI / 180;
        const px = CX + RX * Math.cos(a), py = CY + RY * Math.sin(a);
        const card = K.card(el, { x: Math.round(px - W / 2), y: Math.round(py - H / 2), w: W, h: H, pad: 0, r: 34, shadow: 2,
          style: { display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px', padding: '0 34px' },
          html: `<span style="display:flex;align-items:center;gap:20px"><span class="ib" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:#FFFFFF;color:var(--fg)">${K.icon(ico, { size: 38 })}</span>` +
            `<span style="font-size:52px;font-weight:800;letter-spacing:-0.045em;line-height:1.1">${name}</span></span>` +
            `<span class="sb" style="font-size:32px;font-weight:600;color:var(--fg2);letter-spacing:-0.025em;line-height:1.25;white-space:nowrap">${sub}</span>` });
        return { card, ib: card.querySelector('.ib'), dx: (CX - px) * 0.2, dy: (CY - py) * 0.2 };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.ring.render(t, 0.4, 1.1);
      K.pop(this.model, t, 0.5);
      this.cards.forEach((c, i) => {
        const st = 0.9 + i * 0.16;
        K.rise(c.card, t, st, { x: c.dx, y: c.dy, from: 0.9, blur: 0, dur: 0.55 });
        K.pop(c.ib, t, st + 0.18);
      });
    },
  });

  // 2. statement · 앞 두 줄은 회색으로 먼저, 결론 줄은 0.6초 뒤에. 아래에 공식 한 줄(터미널 글꼴)
  DECK.slide({
    id: 'c3-harness', title: '모델이 아닌 나머지 전부를 하네스라고 부릅니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '이렇게 모델이 아닌 나머지 전부를 하네스라고 부릅니다. LangChain은 2026년 3월 글에서 에이전트는 모델과 하네스를 더한 것이라고 쓰고, 하네스를 모델이 아닌 모든 코드, 설정, 실행 로직으로 정의했습니다. 강의 제목의 하네스가 바로 이것입니다.\n[출처] LangChain 「The Anatomy of an Agent Harness」(2026-03-10), 2026-11-29 원문 확인',
    setup(el) {
      this.h1 = K.headline(el, '모델이 아닌<br>나머지 전부를', { x: 120, y: 120, w: 1700, size: 164, lh: 1.14, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-agent">하네스</b>라고 부릅니다', { x: 120, y: 500, w: 1700, size: 164, lh: 1.14 });
      this.fx = K.text(el, 'Agent = <span style="color:var(--fg2)">Model</span> + <b class="t-agent" style="font-weight:700">Harness</b>', { x: 126, y: 820, cls: 'mono', size: 60, weight: 500, style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.75);
      K.wipe(this.fx, t, 1.55, { dir: 'left', dur: 0.6 });
    },
  });

  // 3. timeline · 화면 가운데를 가장자리까지 가로지르는 굵은 축 위에 점 네 개가 왼쪽부터 켜지고, 폭 540의 큰 카드가 위·아래로 번갈아 붙는다.
  //    카드(테마 --card #F4F2EE): 날짜(굵게, 가장 큰 글자) · 회사 · 글이 쓴 말(흰 터미널 글꼴 띠) · 한 줄 요약. 「Harness」·「하네스」는 굵게만(색 없음)
  DECK.slide({
    id: 'c3-timeline', title: '2026년에 여러 회사가 이 말을 썼습니다', chapter: CH, layout: 'timeline', theme: 'white',
    notes: '2026년에 여러 회사가 이 말을 썼습니다. 2월에 OpenAI는 「하네스 엔지니어링」이라는 제목으로, 사람이 코드를 직접 쓰지 않고 다섯 달 동안 제품을 만든 과정을 공개했습니다. 3월에 LangChain이 방금 본 정의를 썼습니다. Anthropic은 3월에 「하네스 설계」라는 제목으로 계획, 생성, 평가를 나눈 세 에이전트 구조를, 6월에는 클로드가 일에 맞는 하네스를 직접 쓰는 방법을 소개했습니다. 누가 처음 썼는지보다, 같은 시기에 여러 곳에서 같은 것을 보고 있었다는 점이 중요합니다.\n[출처] OpenAI 「Harness engineering: leveraging Codex in an agent-first world」(2026-02-11), LangChain 「The Anatomy of an Agent Harness」(2026-03-10), Anthropic 「Harness design for long-running apps」(2026-03-24), Anthropic 「A harness for every task: dynamic workflows in Claude Code」(2026-06-02), 2026-11-29 원문 확인',
    setup(el) {
      this.hd = K.headline(el, '2026년에 여러 회사가 이 말을 썼습니다', { x: 120, y: 76, w: 1700, size: 72 });
      const AY = 604, W = 540, GAP = 58;
      this.axis = K.bar(el, { x: 0, y: AY - 10, w: 1920, h: 20, r: 0, color: '#ECEAE5' });
      const sv = K.svg(el);
      const B = (s, w = 700) => `<b style="font-weight:${w};color:var(--fg)">${s}</b>`;
      const ev = [
        ['2월 11일', 'OpenAI', `${B('Harness')} engineering`, '사람이 쓴 코드 없이<br>다섯 달 동안 만든 제품'],
        ['3월 10일', 'LangChain', `Agent = Model + ${B('Harness')}`, ''],
        ['3월 24일', 'Anthropic', `${B('Harness')} design`, '계획·생성·평가 세 에이전트'],
        ['6월 2일', 'Anthropic', '', `클로드가 일에 맞는 ${B('하네스', 800)}를<br>직접 씁니다`],
      ];
      const xs = [350, 760, 1170, 1580];
      this.evs = ev.map(([d, who, code, what], i) => {
        const px = xs[i], up = i % 2 === 0;
        const card = K.card(el, { x: clamp(px - W / 2, 80, 1840 - W), y: 0, w: W, pad: 0, r: 34, shadow: 2, style: { padding: '32px 38px 34px' }, html:
          `<div class="num" style="font-size:60px;font-weight:800;letter-spacing:-0.04em;line-height:1.05">${d}</div>` +
          `<div style="font-size:38px;font-weight:750;letter-spacing:-0.03em;line-height:1.2;margin-top:10px">${who}</div>` +
          (code ? `<div class="mono" style="display:inline-block;font-size:31px;font-weight:400;color:var(--fg2);line-height:1.3;margin-top:14px;padding:.16em .5em;border-radius:12px;background:#FFFFFF;white-space:nowrap">${code}</div>` : '') +
          (what ? `<div style="font-size:32px;font-weight:500;color:var(--fg2);line-height:1.42;margin-top:12px;letter-spacing:-0.02em">${what}</div>` : '') });
        const hh = card.offsetHeight;
        card.style.top = (up ? AY - GAP - hh : AY + GAP) + 'px';
        const stem = K.path(sv, up ? `M${px},${AY - 30} L${px},${AY - GAP}` : `M${px},${AY + 30} L${px},${AY + GAP}`, { stroke: 'var(--fg3)', width: 6 });
        const dot = h('div', 'a', el);
        css(dot, { left: px - 22 + 'px', top: AY - 22 + 'px', width: '44px', height: '44px', borderRadius: '50%', background: 'var(--fg)', boxShadow: '0 0 0 8px #FFFFFF', transform: 'scale(0)' });
        return { card, stem, dot, up };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.axis.render(t, 0.3, 1.1);
      this.evs.forEach((e, i) => {
        const st = 0.5 + i * 0.26;
        K.pop(e.dot, t, st);
        e.stem.render(t, st + 0.1, 0.25);
        K.rise(e.card, t, st + 0.18, { y: e.up ? 30 : -30, from: 0.97, blur: 0, dur: 0.55 });
      });
    },
  });

  // 4. split · 왼쪽에 라벨·제목·예, 오른쪽은 가장자리에 닿는 장면 판
  DECK.slide({
    id: 'c3-he', title: '실패를 보고 하네스를 고치는 일을 하네스 엔지니어링이라고 부릅니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '이 강의에서는 실패를 보고 하네스를 고치는 일을 하네스 엔지니어링이라고 부르겠습니다. 3장에서 합계가 틀린 표를 보고 확인 스크립트를 붙이고, 지켜지지 않는 규칙을 훅으로 옮긴 것이 모두 여기에 해당합니다. LangChain은 에이전트의 실행 기록을 모아 실패 원인을 찾게 하고, 그 결과로 하네스를 고치는 절차를 공개했습니다.\n[출처] LangChain 「Improving Deep Agents with harness engineering」(2026-02-17), 2026-11-29 원문 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c3_he.webp', { x: 930, y: 0, w: 990, h: 1080, r: '56px 0 0 56px', pos: '90% 50%' });
      this.lab = K.text(el, '이 강의의 정의', { x: 120, y: 230, size: 30, weight: 750, cls: 'pill', style: { background: 'rgba(26,29,36,.07)', color: 'var(--fg2)' } });
      this.hd = K.headline(el, '실패를 보고<br>하네스를 고치는 일을<br><b class="t-agent">하네스 엔지니어링</b>이라고<br>부릅니다', { x: 120, y: 318, w: 800, size: 66, lh: 1.2 });
      this.ex = K.card(el, { x: 120, y: 712, w: 750, pad: 0, r: 28, shadow: 1, style: { padding: '30px 36px', display: 'flex', gap: '22px', alignItems: 'flex-start' }, html:
        `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:50%;background:var(--bubble);font-size:30px;font-weight:800;color:var(--fg2)">예</span>` +
        `<span style="font-size:34px;font-weight:600;line-height:1.45;letter-spacing:-0.025em">LangChain은 실행 기록을 모아<br>실패 원인을 찾고 하네스를 고쳤습니다</span>` });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      K.pop(this.lab, t, 0.4);
      this.hd.render(t, 0.55);
      K.rise(this.ex, t, 1.35, { from: 0.97, blur: 0, y: 30 });
    },
  });

  // 5. bars(가로) · 화면 폭을 채우는 큰 막대 두 개. 그 아래 화면 폭의 카드에 난이도별 작은 막대 세 쌍(강조 클릭 없음)
  DECK.slide({
    id: 'c3-ab', title: '같은 모델인데 49.5점과 79.3점이 나왔습니다', chapter: CH, layout: 'bars', theme: 'white',
    notes: '효과를 수치로 본 실험이 있습니다. 같은 모델로 소프트웨어 과제 15개를 하네스 없이 한 번, 하네스를 적용해 한 번 돌렸더니 평균 점수가 49.5점에서 79.3점이 되었습니다. 어려운 과제일수록 차이가 컸습니다.\n[출처] revfactory/claude-code-harness 「report-15cases」·harness-paper.md 7절(2026-03-05), revfactory/harness README, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '같은 모델인데 49.5점과 79.3점이 나왔습니다', { x: 120, y: 90, w: 1700, size: 72 });
      const W = 1330;
      this.big = [['하네스 없이', 49.5, 'var(--fg3)'], ['하네스 적용', 79.3, 'var(--agent)']].map(([lab, v, col], i) => {
        const y = 210 + i * 196;
        const l = K.text(el, lab, { x: 122, y, size: 40, weight: 750, ls: -0.03 });
        const tr = K.bar(el, { x: 120, y: y + 62, w: W, h: 104, r: 24, color: 'var(--line)' });
        const b = K.bar(el, { x: 120, y: y + 62, w: W * v / 100, h: 104, r: 24, color: col });
        const n = K.text(el, '<span class="v">0</span>', { x: 120 + W + 44, y: y + 54, size: 104, weight: 800, cls: 'num', lh: 1.1, ls: -0.04 });
        return { l, tr, b, n, v: n.querySelector('.v'), to: v };
      });
      // 작은 막대 카드: 맨 위 머리줄 「과제 난이도별」로 세 쌍이 무엇을 나눈 것인지 밝힌다(비평 r1)
      const CX = 120, CY = 616, CW = 1680;
      this.mini = K.card(el, { x: CX, y: CY, w: CW, h: 380, r: 32, shadow: 0 });
      this.miniHd = K.text(el, '과제 난이도별', { x: CX + 44, y: CY + 28, size: 28, weight: 700, color: 'var(--fg2)', ls: -0.02 });
      const IW = CW - 88;
      this.rowsUI = [['기본', 52.0, 75.8], ['고급', 51.8, 81.4], ['전문가', 44.6, 80.8]].map(([lab, a, b], i) => {
        const y = CY + 82 + i * 92;
        const l = K.text(el, lab, { x: CX + 44, y, size: 34, weight: 750, ls: -0.03 });
        const v = K.text(el, `<span style="color:var(--fg2)">${a.toFixed(1)}</span><span style="color:var(--fg2);margin:0 .3em">→</span>${b.toFixed(1)}`, { x: CX + 44, y, w: IW, size: 34, weight: 750, cls: 'num', align: 'right' });
        const b0 = K.bar(el, { x: CX + 44, y: y + 52, w: IW * a / 100, h: 14, r: 7, color: 'var(--fg3)' });
        const b1 = K.bar(el, { x: CX + 44, y: y + 70, w: IW * b / 100, h: 14, r: 7, color: 'var(--agent)' });
        return { l, v, b0, b1 };
      });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.big.forEach((r, i) => {
        const st = 0.5 + i * 0.25;
        K.rise(r.l, t, st, { y: 20 });
        r.tr.render(t, st, 0.6);
        r.b.render(t, st + 0.1, 1.0);
        K.rise(r.n, t, st + 0.3, { y: 20, blur: 0 });
        K.counter(r.v, t, st + 0.3, 0.9, r.to, { decimals: 1 });
      });
      K.rise(this.mini, t, 1.15, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.miniHd, t, 1.25, { y: 16 });
      this.rowsUI.forEach((r, i) => {
        const st = 1.3 + i * 0.12;
        K.rise(r.l, t, st, { y: 16 }); K.rise(r.v, t, st, { y: 16 });
        r.b0.render(t, st + 0.1, 0.8); r.b1.render(t, st + 0.18, 0.8);
      });
    },
  });

  // 6. big-number · 가운데 「52.8% → 66.5%」. 뒤 숫자는 앞 숫자에서부터 자란다
  DECK.slide({
    id: 'c3-langchain', title: '다른 회사도 모델은 두고 하네스만 바꿨습니다', chapter: CH, layout: 'big-number', theme: 'peach',
    notes: 'LangChain도 모델은 그대로 두고 하네스만 바꿔, 과제 89개로 이루어진 시험에서 자기 코딩 에이전트가 통과한 과제 비율을 52.8%에서 66.5%로 올렸다고 보고했습니다. 바꾼 것은 계획하고 만들고 확인하는 순서 안내, 끝내기 전에 과제 설명과 대조하는 단계, 같은 파일을 여러 번 고치면 방법을 바꾸게 하는 장치 같은 것입니다. 회사가 스스로 낸 수치입니다.\n[출처] LangChain 「Improving Deep Agents with harness engineering」(2026-02-17), 2026-11-29 원문 확인 · Terminal-Bench 2.0 순위표와 「What Makes a Good Terminal Bench Task」(tbench.ai), 2026-11-30 열람',
    setup(el) {
      const S0 = 190, S1 = 320, GAP = 210, Y1 = 270;
      this.n0 = K.bignum(el, { x: 0, y: 0, size: S0, to: 52.8, decimals: 1, unit: '%', color: 'var(--fg2)' });
      this.n1 = K.bignum(el, { x: 0, y: Y1, size: S1, to: 66.5, from: 52.8, decimals: 1, unit: '%', color: 'var(--agent-text)' });
      const w0 = this.n0.el.offsetWidth, w1 = this.n1.el.offsetWidth;
      const x0 = Math.round((1920 - (w0 + GAP + w1)) / 2), x1 = x0 + w0 + GAP;
      const y0 = Y1 + Math.round((S1 - S0) * 0.8);
      css(this.n0.el, { left: x0 + 'px', top: y0 + 'px' });
      css(this.n1.el, { left: x1 + 'px' });
      const sv = K.svg(el);
      const ay = y0 + Math.round(S0 * 0.52);
      this.ar = K.path(sv, `M${x0 + w0 + 46},${ay} L${x1 - 46},${ay}`, { stroke: 'var(--fg3)', width: 8, arrow: 34 });
      this.mean = K.text(el, '다른 회사도 모델은 두고 <b class="t-agent">하네스만</b> 바꿨습니다', { x: 0, y: 690, w: 1920, align: 'center', size: 62, weight: 800, ls: -0.04 });
      this.sub = K.text(el, 'LangChain 코딩 에이전트 · 과제 89개 가운데 통과한 비율', { x: 0, y: 800, w: 1920, align: 'center', size: 34, weight: 600, color: 'var(--fg2)', ls: -0.02 });
    },
    render(t) {
      this.n0.render(t, 0.2, 0.8);
      this.ar.render(t, 0.8, 0.45);
      this.n1.render(t, 1.0, 1.2);
      K.rise(this.mean, t, 1.45);
      K.rise(this.sub, t, 1.7, { y: 20 });
    },
  });

  // 7. bars(세로) · 화면 아래 가장자리에서 막대 네 개가 왼쪽부터 솟는다(마지막 막대만 에이전트 색). 글자 열은 오른쪽:
  //    제목 → 「56%」 문장 → 보조 한 줄(AGENTS.md 설명)은 막대가 다 자란 뒤 올라온다
  //    (강조: 「56%」 두 줄에 형광펜, 「스킬 53%」 막대만 남기고 나머지 막대 셋과 보조 한 줄을 흐리게)
  DECK.slide({
    id: 'c3-vercel', title: '늘 읽히는 파일에 두자 통과율이 올랐습니다', chapter: CH, layout: 'bars', theme: 'white', steps: 1,
    notes: '하네스를 어떻게 짜느냐에 따라서도 결과가 달라집니다. Vercel은 Next.js 16의 API를 쓰는 과제로 평가했습니다. 문서를 스킬로만 두었을 때는 문서가 없을 때와 같은 53%였고, 쓰라고 지시를 더하자 79%, 늘 읽히는 AGENTS.md에 문서 목록을 두자 100%가 되었습니다.\n[강조] 이유는 이 줄에 있습니다. 평가의 56%에서 스킬이 한 번도 불리지 않았습니다. 2장에서 본 것처럼 스킬은 설명을 보고 불리기 때문에, 불리지 않을 수도 있습니다. AGENTS.md는 클로드 코드의 CLAUDE.md와 같은 역할을 하는 파일입니다. Vercel 글도 그렇게 적었습니다.\n[출처] Vercel 「AGENTS.md outperforms skills in our agent evals」(2026-01-27), Claude Code 공식 문서 「How Claude remembers your project」, 2026-11-29 확인',
    setup(el) {
      const MAXH = 700, BW = 214, X0 = 120, STEP = 252;
      const data = [['문서 없음', 53], ['스킬', 53], ['스킬 +<br>쓰라는 지시', 79], [mono('AGENTS.md') + '에<br>문서 목록', 100]];
      this.cols = data.map(([lab, v], i) => {
        const H = Math.round(MAXH * v / 100), x = X0 + i * STEP, last = i === data.length - 1;
        const b = K.bar(el, { x, y: 1080 - H, w: BW, h: H, vertical: true, color: last ? 'var(--agent)' : 'var(--fg3)' });
        b.el.style.borderRadius = '32px 32px 0 0';
        const g = K.text(el, `<div style="font-size:32px;font-weight:700;color:var(--fg2);line-height:1.28;letter-spacing:-0.025em">${lab}</div>` +
          `<div class="num" style="font-size:88px;font-weight:800;letter-spacing:-0.045em;line-height:1.05;margin-top:4px"><span class="v">0</span><span style="font-size:.5em;margin-left:.04em">%</span></div>`,
          { x: x - 20, y: 0, w: BW + 40, align: 'center' });
        css(g, { top: 'auto', bottom: (H + 22) + 'px' });
        return { b, g, v: g.querySelector('.v'), to: v, H };
      });
      const TX = 1150, TW = 690;
      this.hd = K.headline(el, '늘 읽히는<br>파일에 두자<br>통과율이 올랐습니다', { x: TX, y: 110, w: TW, size: 76, lh: 1.16 });
      // 형광펜은 줄마다 따로 긋는다(K.marker 는 요소 아래쪽에 띠 하나를 깔아서, 두 줄 블록에 쓰면 마지막 줄에만 칠해진다)
      this.why = K.text(el, '<span class="mk-ln" style="display:inline-block">평가의 <b>56%</b>에서 스킬이</span><br>' +
        '<span class="mk-ln" style="display:inline-block">한 번도 불리지 않았습니다</span>', { x: TX + 2, y: 440, w: TW, size: 46, weight: 750, ls: -0.035, lh: 1.38 });
      this.mks = [...this.why.querySelectorAll('.mk-ln')].map(n => K.marker(n));
      this.role = K.text(el, mono('AGENTS.md') + '는 클로드 코드의<br>' + mono('CLAUDE.md') + '와 같은 역할을 하는 파일입니다', { x: TX + 4, y: 626, w: TW, size: 32, weight: 600, color: 'var(--fg2)', lh: 1.5, ls: -0.02 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.cols.forEach((c, i) => {
        const st = 0.4 + i * 0.2;
        const p = c.b.render(t, st, 0.85);
        css(c.g, { opacity: prog(t, st, 0.3).toFixed(3), transform: `translateY(${((1 - p) * c.H).toFixed(1)}px)` });
        c.v.textContent = count(p, c.to, { decimals: 0 });
      });
      K.rise(this.why, t, 1.3);
      K.rise(this.role, t, 1.75, { y: 20 });
      // 강조: 근거 문장과 그 문장이 설명하는 「스킬 53%」 막대만 남긴다
      this.mks.forEach((m, i) => m.render(S(1), 0.1 + i * 0.3));
      const e = prog(S(1), 0, 0.45, ease.swift);
      const rest = this.cols.filter((_, i) => i !== 1);
      resetOp(rest.map(c => c.b));
      K.dim([...rest.flatMap(c => [c.b.el, c.g]), this.role], e, 0.3);
    },
  });

  // 8. scene · 왼쪽 6할을 왼쪽 가장자리에 닿는 장면 판이 채우고(안쪽 오른쪽 모서리만 둥글게, 왼쪽 가장자리에서 드러남),
  //    오른쪽 4할에 제목과 세로 줄 하나로 이은 네 줄(원인 → 바꾼 것 둘 → 결과). 앞 장면 c3-he·뒤 장면 c3-revisit은 판이 오른쪽이라 이 장만 왼쪽.
  //    원인은 빈 고리, 안내 파일은 흰 원 안 파일 아이콘, 에이전트에게 맡긴 정리는 에이전트 색 원(에이전트가 하는 일), 결과는 채운 점과 가장 큰 글자
  DECK.slide({
    id: 'c3-openai', title: 'OpenAI 팀도 처음에는 느렸습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '처음부터 잘 된 것은 아닙니다. OpenAI 팀은 처음에 생각보다 진행이 느렸는데, 그 이유를 모델의 능력이 아니라 환경을 충분히 정해 두지 않은 데서 찾았습니다. 다른 문서의 위치를 알려 주는 약 100줄짜리 안내 파일을 두고, 매주 금요일마다 사람이 하던 정리 작업을 에이전트가 계속 돌게 바꿨습니다. 팀은 다섯 달 동안 코드 약 100만 줄 규모의 제품을 만들었다고 보고했습니다.\n[출처] OpenAI 「Harness engineering: leveraging Codex in an agent-first world」(2026-02-11, 한국어판 포함), 2026-11-29 원문 확인',
    setup(el) {
      // c3_openai.png 는 왼쪽 3분의 1이 빈 벽이라 오른쪽에 맞추면(pos 100%) 사람과 큰 화면이 판 안에 든다
      this.ph = K.photo(el, 'assets/gen/c3_openai.webp', { x: 0, y: 0, w: 1152, h: 1080, r: '0 56px 56px 0', pos: '100% 50%' });
      const GX = 1228;                       // 글 열의 왼쪽 끝(판 오른쪽 끝 1152에서 76px). 오른쪽 끝은 1800(여백 120)
      this.hd = K.headline(el, 'OpenAI 팀도<br>처음에는 느렸습니다', { x: GX, y: 112, w: 1800 - GX, size: 66, lh: 1.16 });
      const RX = GX + 26, TX = GX + 80, TW = 1800 - TX;   // 세로 줄의 x, 글자 열의 x·폭
      const sv = K.svg(el);
      const line = (html, y, o = {}) => K.text(el, html, { x: TX, y, w: TW, size: o.size ?? 32, weight: o.weight ?? 600, ls: o.ls ?? -0.025, lh: o.lh ?? 1.45, color: o.color, style: o.style });
      // 표지: 지름 D 원을 (RX, cy)에 둔다
      const badge = (cy, D, st, html = '') => { const b = h('div', 'a', el, html); css(b, { left: RX - D / 2 + 'px', top: cy - D / 2 + 'px', width: D + 'px', height: D + 'px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', transform: 'scale(0)', ...st }); return b; };
      const rows = [
        { html: '느린 이유는 모델이 아니라,<br><b style="font-weight:800;color:var(--fg)">정해 두지 않은 환경</b>이었습니다', o: { color: 'var(--fg2)' }, gap: 50,
          mk: (cy) => badge(cy, 30, { border: '5px solid var(--fg3)', background: 'var(--peach)' }) },
        { html: '약 100줄짜리 안내 파일을 두었습니다', o: {}, gap: 46,
          mk: (cy) => badge(cy, 64, { background: '#FFFFFF', boxShadow: 'var(--shadow-1)', color: 'var(--fg)' }, K.icon('file', { size: 32 })) },
        { html: '금요일마다 사람이 하던 정리를<br>에이전트에게 맡겼습니다', o: {}, gap: 64,
          mk: (cy) => badge(cy, 64, { background: 'var(--agent)', boxShadow: 'var(--shadow-1)' }, K.icon('loop', { size: 32, color: '#FFFFFF' })) },
        { html: '다섯 달,<br>코드 약 100만 줄', o: { size: 58, weight: 800, ls: -0.045, lh: 1.12, style: { whiteSpace: 'nowrap' } }, gap: 0,
          mk: (cy) => badge(cy, 34, { background: 'var(--fg)' }) },
      ];
      let y = 334;
      this.rows = rows.map(r => {
        const tx = line(r.html, y, r.o);
        const lh = parseFloat(getComputedStyle(tx).lineHeight);
        const row = { tx, cy: y + lh / 2, mk: r.mk };
        y += tx.offsetHeight + r.gap;
        return row;
      }).map(r => ({ ...r, dot: r.mk(r.cy) }));
      const y0 = this.rows[0].cy, y1 = this.rows[3].cy;
      this.rail = K.path(sv, `M${RX},${y0} L${RX},${y1}`, { stroke: 'var(--fg3)', width: 4 });
    },
    render(t) {
      // 판이 왼쪽이므로 왼쪽 가장자리에서 드러나고 drift 는 양수(확대 1.08이 덮는 46px 안쪽이라 판 왼쪽에 틈이 생기지 않는다)
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 40 });
      this.hd.render(t, 0.45);
      this.rail.render(t, 0.95, 1.2, ease.snap);
      const st = [0.95, 1.4, 1.58, 1.95];
      this.rows.forEach((r, i) => {
        K.pop(r.dot, t, st[i]);
        K.rise(r.tx, t, st[i] + 0.05, { y: 0, x: -24, blur: 4, dur: 0.55 });
      });
    },
  });

  // 9. compare · 테마 카드(--card #F4F2EE) 두 장을 좌우에 두고(같은 진한 회색 머리띠, 머리띠 문구는 카드가 답하는 질문) 숫자 줄의 높이를 맞춘다.
  //    오른쪽(이 장의 주제)을 넓게, 숫자를 가장 크게. 오른쪽 카드 맨 아래에 두 줄 비교를 위아래로 두고, 둘째 줄 앞 「≈」를
  //    왼쪽 여백 칸에 내어 두 줄의 글머리를 맞춘다(식처럼 읽히게). 아래에 두 카드를 묶는 가로 괄호와 큰 결론 한 줄
  //    (강조: 두 줄 비교를 함께 테두리로 두르고 나머지를 흐리게)
  DECK.slide({
    id: 'c3-small-diff', title: '이미 만들어진 하네스끼리는 차이가 작았습니다', chapter: CH, layout: 'compare', theme: 'white', steps: 1,
    notes: '반대 결과도 보셔야 합니다. 2026년 10월에 나온 프리프린트는 이미 만들어진 코딩 에이전트 하네스 세 가지를 모델 일곱 개로 비교하고, 같은 조건으로 다시 돌려 보기도 했습니다. 늘 앞서는 하네스는 없었고, 차이를 잴 수 있던 비교에서 하네스 사이 차이는 2~5점 이내였습니다.\n[강조] 하네스를 바꿨을 때 결과가 달라진 과제 수가, 같은 하네스를 다시 돌렸을 때와 비슷했습니다. 다만 특정 모델과 하네스의 조합에서는 8~14점 차이가 난 예외도 있었습니다. 이것은 남이 만든 하네스끼리 비교한 결과이고, 내 일에 맞게 하네스를 고친 경우와는 다른 질문입니다.\n[출처] Liu & Han 「What Does a Harness Buy? Tokens, Mostly」(arXiv 2610.04433, 2026-10-03·v2 2026-11-18), LangChain 「Improving Deep Agents with harness engineering」(2026-02-17), 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '이미 만들어진 하네스끼리는 차이가 작았습니다', { x: 120, y: 80, w: 1700, size: 72 });
      // 이 장의 주제인 오른쪽 카드(이미 만든 하네스끼리 비교)를 넓게, 가장 큰 숫자를 두고, 왼쪽 카드는 앞 장의 수치를 다시 보이는 작은 카드로 둔다
      const Y = 212, CHH = 572, HB = 118;
      const side = (x, w, head, rows) => {
        const card = K.card(el, { x, y: Y, w, h: CHH, pad: 0, r: 36, shadow: 2, style: { overflow: 'hidden' },
          html: `<div style="position:absolute;left:0;right:0;top:0;height:${HB}px;background:#E4E0D8;padding:0 44px;box-sizing:border-box;display:flex;align-items:center;font-size:42px;font-weight:800;letter-spacing:-0.045em;white-space:nowrap">${head}</div>` });
        const rs = rows.map(([html, dy, o]) => K.text(el, html, { x: x + 44, y: Y + dy, w: w - 88, ...o }));
        return { card, rs };
      };
      const nw = { whiteSpace: 'nowrap' };
      const lead = { size: 34, weight: 700, ls: -0.03, style: nw };
      // 하네스 이름 세 개는 같은 모양의 칩으로(쉼표 목록 대신)
      const hn = (s) => `<span style="display:inline-block;background:#FFFFFF;color:var(--fg);border-radius:999px;padding:.16em .66em;margin-right:12px">${s}</span>`;
      const LX = 120, LW = 640, RXc = 800, RW = 1000;
      this.L = side(LX, LW, '내 일에 맞게 고치면 나아지나?', [
        ['LangChain', 214, lead],
        ['<span style="color:var(--fg2)">52.8%</span><span style="color:var(--fg3);margin:0 .2em;font-weight:700">→</span>66.5%', 290, { size: 68, weight: 800, cls: 'num', ls: -0.04, lh: 1.05, style: nw }],
      ]);
      this.R = side(RXc, RW, '이미 만든 하네스끼리 차이가 큰가?', [
        [hn('클로드 코드') + hn('mini-SWE-agent') + hn('OpenCode') + '<span style="color:var(--fg2)">· 모델 7개</span>', 148, { size: 28, weight: 650, ls: -0.02, style: nw }],
        ['하네스 사이 차이를 잴 수 있던 비교에서는', 214, lead],
        ['2~5점 이내', 266, { size: 104, weight: 800, cls: 'num', ls: -0.045, lh: 1.0, style: nw }],
      ]);
      // 두 줄 비교: 흰 면 하나에 두 줄을 묶고, 왼쪽 52px 칸에 「≈」(둘째 줄에만)를 두어 두 줄의 글머리를 같은 x에 맞춘다
      const GUT = 52;
      this.cmp = K.text(el,
        `<div style="display:grid;grid-template-columns:${GUT}px auto;align-items:center;row-gap:4px;width:max-content;background:#FFFFFF;border-radius:24px;padding:16px 30px 16px 18px">` +
        `<span></span><span>하네스를 바꿨을 때 결과가 달라진 과제 수</span>` +
        `<span style="font-size:46px;font-weight:800;line-height:1;color:var(--fg);text-align:center;margin-top:-4px">≈</span><span>같은 하네스를 다시 돌렸을 때 달라진 과제 수</span></div>`,
        { x: RXc + 44 - 18, y: Y + 400, w: RW - 88, size: 34, weight: 750, ls: -0.035, lh: 1.3, style: nw });
      const sv = K.svg(el);
      const BY = Y + CHH + 34, L = 120, R = 1800, M = 960;
      this.brace = K.path(sv, `M${L},${BY - 22} L${L},${BY} L${R},${BY} L${R},${BY - 22} M${M},${BY} L${M},${BY + 24}`, { stroke: 'var(--fg3)', width: 5 });
      this.end = K.text(el, '서로 다른 질문입니다', { x: 0, y: BY + 40, w: 1920, align: 'center', size: 84, weight: 800, ls: -0.045, lh: 1.1 });
      // 테두리는 두 줄을 묶은 면(「≈」 칸 포함)을 두른다. 면의 폭은 글자 폭(max-content)이라 grid 요소를 재서 쓴다
      const g = this.cmp.firstElementChild;
      const p = K.pos(this.cmp, el);
      this.fc = K.focus(el, { x: p.x, y: p.y, w: g.offsetWidth, h: g.offsetHeight, pad: 10, r: 32 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      [this.L, this.R].forEach((g, k) => {
        const st = 0.45 + k * 0.25;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 40 });
        g.rs.forEach((r, i) => K.rise(r, t, st + 0.2 + i * 0.07, { y: 20 }));
      });
      K.rise(this.cmp, t, 1.25, { y: 20 });
      this.brace.render(t, 1.55, 0.6);
      K.rise(this.end, t, 1.9, { y: 26 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      resetOp([this.brace]);
      K.dim([this.L.card, ...this.L.rs, ...this.R.rs, this.brace.el, this.end], e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 10. scene · 오른쪽 6할을 가장자리에 닿는 장면 판(기존 c3_revisit을 판 안에서 오른쪽에 맞춤)이 채우고,
  //     왼쪽 열에 제목·보조 문장·마지막 질문(따옴표 없이 가장 크게)
  DECK.slide({
    id: 'c3-revisit', title: '모델이 좋아지면 하네스를 다시 봅니다', chapter: CH, layout: 'scene', theme: 'white',
    notes: '마지막으로 하네스는 한 번 만들고 끝나는 것이 아닙니다. Anthropic은 하네스의 각 부분에 모델이 혼자 못 하는 것에 대한 가정이 들어 있어서, 모델이 좋아지면 낡을 수 있다고 썼습니다. 실제로 이전 모델에 필요해서 넣었던 장치를 새 모델에서는 뺐습니다. 그래서 모델이 바뀔 때마다 「무엇을 그만할 수 있는가」를 다시 묻습니다.\n[출처] Anthropic 「Harness design for long-running apps」(2026-03-24), Anthropic 「Harnessing Claude\'s intelligence」(2026-04-02), 2026-11-29 원문 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c3_revisit.webp', { x: 740, y: 0, w: 1180, h: 1080, r: '56px 0 0 56px', pos: '100% 50%' });
      this.hd = K.headline(el, '모델이 좋아지면<br>하네스를 다시 봅니다', { x: 120, y: 196, w: 580, size: 64, lh: 1.18 });
      this.sub = K.para(el, '하네스의 장치는 모델이 혼자<br>못 하던 일을 메우려고<br>넣은 것입니다', { x: 122, y: 382, w: 580, size: 32 });
      this.q = K.headline(el, '무엇을<br>그만할 수 있는가', { x: 120, y: 636, w: 600, size: 80, lh: 1.14 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.45);
      this.sub.render(t, 0.95);
      this.q.render(t, 1.35);
    },
  });
})();
