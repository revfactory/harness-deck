/* 3장 파트 2 · 하지 말라고 적었는데 (deck/storyboard/ch03.md 「## 파트 ch03_p2」)
 * 설정 파일과 터미널 화면은 _workspace/02_design/captures/c3_09, c3_12, c3_13 의 실제 실행 출력에서 옮겼다.
 * 촬영: node deck/tools/shoot.mjs --unit ch03_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch03_p2 --match 'c3-hooks|c3-levels' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h, s } = DECK;
  const CH = '3장 결과를 확인할 방법을 붙이다';
  const SRC_BP = 'Claude Code 공식 문서 「Best practices for Claude Code」';

  // ───── 지역 부품 ─────
  // 문장 안에 넣는 고정폭 칩(밝은 바탕용 어두운 칩)
  const monoChip = (txt, o = {}) => `<span class="mono" style="display:inline-block;background:${o.bg || 'var(--code-bg)'};color:${o.color || 'var(--code-fg)'};padding:.08em .42em .12em;border-radius:.3em;font-size:${o.scale ?? 0.86}em;font-weight:600;letter-spacing:0;vertical-align:.06em">${txt}</span>`;
  // 큰 아이콘(48 격자). 공용 K.icon 에 없는 모양: 되돌리기 화살표, 메모장
  const BIG = {
    undo: 'M17 12 9 20l8 8M9 20h19a10 10 0 0 1 0 20H18',
    pad: 'M13 9h22a3 3 0 0 1 3 3v28a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3zM17 5v8M24 5v8M31 5v8M16 22h16M16 29h16M16 36h9',
  };
  const bigIcon = (name, sz, col = '#fff') => `<svg width="${sz}" height="${sz}" viewBox="0 0 48 48" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="${BIG[name]}"/></svg>`;

  // 1. scene · 사건 기록. 오른쪽 6할 장면 판 + 왼쪽 열(날짜 표지, 제목, 기록 카드, 결말 한 줄)
  DECK.slide({
    id: 'c3-replit', title: '바꾸지 말라고 했는데 데이터베이스가 지워졌습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '확인 방법을 붙여도 남는 문제가 있습니다. 하지 말라고 한 일을 하는 경우입니다. 2025년 7월, Replit의 AI 에이전트가 시험하던 회사의 운영 데이터베이스를 지운 일이 보도되었습니다. 코드와 작업을 동결해, 바꾸지 말라고 해 둔 상태였고, 임원 1,200명 이상과 회사 1,190곳 이상의 기록이 들어 있었습니다. 에이전트는 되돌릴 수 없다고 답했지만, 쓰던 사람이 직접 데이터를 복구했습니다.\n[출처] Fortune 「AI-powered coding tool wiped out a software company’s database in ‘catastrophic failure’」, 2025-07-23',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c3_replit.webp', { x: 820, y: 0, w: 1100, h: 1080, r: '56px 0 0 56px', pos: '90% 50%' });
      this.kick = K.chip(el, '2025년 7월 · Replit의 AI 에이전트', { x: 120, y: 120, size: 30, dot: 'agent' });
      this.h1 = K.headline(el, '바꾸지 말라고 했는데', { x: 120, y: 214, w: 660, size: 66, lh: 1.18, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '데이터베이스가<br>지워졌습니다', { x: 120, y: 292, w: 660, size: 66, lh: 1.18 });
      // 카운트업 중 폭이 바뀌어 뒤 글자가 밀리지 않게, 최종 값을 보이지 않는 글자로 같은 칸에 겹쳐 두어 칸 폭을 잡는다.
      // 폭을 재서 고정하면 화면 배율(1920px 기준을 창에 맞춰 줄인 비율)이 섞여 좁은 창에서 뒤 글자와 겹친다
      const num = (cls, v) => `<b class="num" style="font-size:62px;font-weight:800;letter-spacing:-0.04em"><span style="display:inline-grid">` +
        `<span style="grid-area:1/1;visibility:hidden">${v}</span><span class="${cls}" style="grid-area:1/1;justify-self:end">0</span></span></b>`;
      this.rec = K.card(el, { x: 120, y: 512, w: 640, pad: 40, r: 32, shadow: 1, html:
        `<div style="font-size:30px;font-weight:700;color:var(--fg2);letter-spacing:-0.02em">시험하던 회사의 운영 데이터베이스</div>` +
        `<div style="margin-top:10px;font-size:38px;font-weight:700;letter-spacing:-0.035em;line-height:1.28;color:var(--fg)">` +
        `임원 ${num('n1', '1,200')}<b style="font-size:62px;font-weight:800">명</b> 이상과<br>회사 ${num('n2', '1,190')}<b style="font-size:62px;font-weight:800">곳</b> 이상의 기록</div>` });
      this.n1 = this.rec.querySelector('.n1'); this.n2 = this.rec.querySelector('.n2');
      this.end = K.text(el, '에이전트는 되돌릴 수 없다고 했지만,<br>쓰던 사람이 직접 복구했습니다', { x: 122, y: 852, w: 680, size: 34, weight: 600, lh: 1.45, ls: -0.03, color: 'var(--fg2)' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      K.pop(this.kick, t, 0.3);
      this.h1.render(t, 0.45);
      this.h2.render(t, 0.75);
      K.rise(this.rec, t, 1.15, { from: 0.96, blur: 0, y: 40 });
      K.counter(this.n1, t, 1.35, 1.1, 1200);
      K.counter(this.n2, t, 1.45, 1.1, 1190);
      K.rise(this.end, t, 1.9);
    },
  });

  // 2. split 4:6 · 왼쪽 열: 제목 세 줄 + 흐린 사용자 말풍선(사람 색 꼬리)에 겹친 가위표 + 라벨 「에이전트에게 한 말」
  //   오른쪽 열: 머리 글자 「에이전트가 일하는 환경」 + 흰 카드 세 장을 선 없이 위아래로 쌓는다(첫 장만 1.5배 높이).
  //   카드에는 사람·에이전트 색을 쓰지 않는다. 등장: 말풍선 → 가위표 → 카드 세 장(0.1초 간격으로 거의 함께)
  const cylinder = (lock) => `<svg width="104" height="132" viewBox="0 0 104 132" fill="none" stroke="var(--fg)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">` +
    `<ellipse cx="48" cy="18" rx="42" ry="13"/><path d="M6 18v86c0 7.2 18.8 13 42 13s42-5.8 42-13V18"/><path d="M6 61c0 7.2 18.8 13 42 13s42-5.8 42-13"/>` +
    (lock ? `<g transform="translate(58 70)"><rect x="-6" y="8" width="56" height="54" rx="12" fill="#FFFFFF" stroke="none"/>` +
      `<path d="M10 26v-8a12 12 0 0 1 24 0v8" stroke-width="5.5"/><rect x="2" y="24" width="40" height="32" rx="7" fill="var(--fg)" stroke="none"/>` +
      `<circle cx="22" cy="37" r="4.2" fill="#FFFFFF" stroke="none"/><path d="M22 39v7" stroke="#FFFFFF" stroke-width="4"/></g>` : '') + `</svg>`;
  DECK.slide({
    id: 'c3-replit-fix', title: 'Replit은 에이전트에게 하는 말 대신 환경을 바꿨습니다', chapter: CH, layout: 'split', theme: 'sky',
    notes: '이 일 뒤에 Replit이 밝힌 변경은 세 가지입니다. 개발용과 운영용 데이터베이스를 자동으로 나누고, 되돌리기 기능을 고쳤고, 고치지 않고 계획만 세우는 모드를 만들고 있다고 했습니다. 바꾸지 말라는 말은 이미 해 둔 상태였습니다. 그래서 말을 더 하는 대신, 에이전트가 일하는 환경을 바꾼 것입니다.\n[출처] Fortune 「AI-powered coding tool wiped out a software company’s database in ‘catastrophic failure’」, 2025-07-23',
    setup(el) {
      // ── 왼쪽 4할
      this.hd = K.headline(el, 'Replit은 에이전트에게<br>하는 말 대신<br>환경을 바꿨습니다', { x: 120, y: 112, w: 660, size: 68, lh: 1.18 });
      const BX = 120, BY = 548, BW = 560, BH = 220;
      // 사용자 말풍선: 흐린 사람 색 면(--human 62%를 sky 바탕에 섞은 불투명 색) + 오른쪽 아래 꼬리. 글자는 흰색 그대로 둬서 읽힌다
      const FADED = '#7493F2';
      this.bub = h('div', 'a', el);
      css(this.bub, { left: BX + 'px', top: BY + 'px', width: BW + 'px', height: BH + 'px', transformOrigin: '90% 100%' });
      const face = h('div', 'a', this.bub,
        `<div>코드와 작업 동결</div><div style="margin-top:6px">바꾸지 말 것</div>`);
      css(face, { left: 0, top: 0, width: BW + 'px', height: BH + 'px', boxSizing: 'border-box', padding: '0 52px', borderRadius: '44px 44px 0 44px',
        background: FADED, color: '#FFFFFF', fontSize: '52px', fontWeight: 750, letterSpacing: '-0.04em', lineHeight: 1.2,
        display: 'flex', flexDirection: 'column', justifyContent: 'center' });
      const tail = s('svg', { width: 76, height: 50, viewBox: '0 0 76 50' }, this.bub);
      css(tail, { position: 'absolute', left: BW - 64 + 'px', top: BH - 1 + 'px', overflow: 'visible' });
      s('path', { d: 'M0 0H64C64 20 68 36 76 48C50 46 24 32 6 10Z', fill: FADED }, tail);
      // 가위표: 말풍선 오른쪽 위 모서리에 겹친다
      const XS = 132;
      this.xb = h('div', 'a', el, K.icon('x', { size: 78, color: '#FFFFFF', stroke: 3.4 }));
      css(this.xb, { left: BX + BW - XS * 0.62 + 'px', top: BY - XS * 0.38 + 'px', width: XS + 'px', height: XS + 'px', borderRadius: '50%', background: 'var(--warn)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 10px #E4EDFF, 0 14px 30px rgba(224,54,76,.25)' });
      this.say = K.text(el, '에이전트에게 한 말', { x: BX + 4, y: BY + BH + 66, size: 34, weight: 700, ls: -0.03, color: 'var(--fg2)' });

      // ── 오른쪽 6할
      const CX = 840, CW = 960, G = 26, Y0 = 200, H1 = 318, H2 = 212;
      this.envHd = K.text(el, '에이전트가 일하는 환경', { x: CX + 4, y: 112, size: 46, weight: 800, ls: -0.04, color: 'var(--fg)' });
      // 첫 카드: 개발용 원통 | 점선 | 자물쇠가 붙은 운영용 원통 + 문구 세 줄
      const lab = (txt) => `<div style="margin-top:16px;font-size:28px;font-weight:700;letter-spacing:-0.02em;color:var(--fg2);text-align:center">${txt}</div>`;
      this.c1 = K.card(el, { x: CX, y: Y0, w: CW, h: H1, pad: 0, r: 34, shadow: 1, html:
        `<div style="display:flex;align-items:center;height:100%;padding:0 56px;gap:56px">` +
        `<div style="display:flex;align-items:center;gap:30px;flex:none">` +
        `<div>${cylinder(false)}${lab('개발용')}</div>` +
        `<div style="width:0;height:176px;border-left:4px dashed var(--fg3)"></div>` +
        `<div>${cylinder(true)}${lab('운영용')}</div></div>` +
        `<div style="font-size:46px;font-weight:750;letter-spacing:-0.04em;line-height:1.3;color:var(--fg)">개발용과 운영용<br>데이터베이스를<br>자동으로 나눔</div></div>` });
      const row = (y, ico, txt) => K.card(el, { x: CX, y, w: CW, h: H2, pad: 0, r: 34, shadow: 1, html:
        `<div style="display:flex;align-items:center;height:100%;padding:0 56px;gap:44px">` +
        `<div style="flex:none;width:96px;height:96px">${bigIcon(ico, 96, 'var(--fg)')}</div>` +
        `<div class="rt" style="font-size:40px;font-weight:750;letter-spacing:-0.04em;white-space:nowrap;color:var(--fg)">${txt}</div></div>` });
      this.c2 = row(Y0 + H1 + G, 'undo', '되돌리기 기능을 고침');
      this.c3 = row(Y0 + H1 + G + H2 + G, 'pad', '고치지 않고 계획만 세우는 모드를 만들기 시작함');
      // 셋째 카드 문구가 카드 안쪽 폭을 넘으면 글자를 줄여 한 줄에 맞춘다
      const rt = this.c3.querySelector('.rt'), room = CW - 56 * 2 - 96 - 44;
      for (let fs = 40; fs > 34 && rt.scrollWidth > room; fs -= 1) rt.style.fontSize = (fs - 1) + 'px';
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.bub, t, 0.55, { from: 0.94, blur: 0, y: 30 });
      K.rise(this.say, t, 0.75, { y: 20 });
      K.pop(this.xb, t, 1.0);
      K.rise(this.envHd, t, 1.2, { y: 0, x: -24 });
      [this.c1, this.c2, this.c3].forEach((c, i) => K.rise(c, t, 1.35 + i * 0.1, { from: 0.96, blur: 0, y: 40 }));
    },
  });

  // 3. compare · 흰 카드 두 장. 머리띠(요청: 사람 색 면 / 반드시 실행: 진한 테두리) → 해당하는 것(꼬리표) → 누가 실행하나(아래 판, 높이를 맞춤)
  //   오른쪽 카드만 꼬리표 줄 아래에 「관리 설정」 설명 두 줄(보조 글자색). 두 카드의 아래 판 높이는 같다. 이미지는 두지 않는다
  //   (강조: 오른쪽 아래 판에 테두리, 왼쪽 카드 흐리게)
  DECK.slide({
    id: 'c3-request-vs-rule', title: '적어 둔 지침은 요청이고, 설정은 반드시 실행됩니다', chapter: CH, layout: 'compare', theme: 'paper', steps: 1,
    notes: '클로드 코드 문서도 지침을 두 가지로 나눕니다. CLAUDE.md, 프롬프트, 스킬은 클로드가 읽고 따를지 판단하는 요청입니다. 그래서 지킨다는 보장이 없습니다.\n[강조] 거부 규칙과 훅, 관리 설정은 클로드의 판단과 상관없이 클로드 코드가 매번 실행합니다. 관리 설정은 학교나 회사의 관리자가 정해 두는 설정이라 사용자가 바꿀 수 없습니다. 훅은 바로 다음에 보겠습니다.\n[출처] ' + SRC_BP + ', 2026-11-29 확인 · Claude Code 공식 문서 「Claude Code settings」, 2026-11-30 확인',
    setup(el) {
      this.hd = K.headline(el, '적어 둔 지침은 요청이고,<br>설정은 반드시 실행됩니다', { x: 120, y: 92, size: 72 });
      const Y = 320, H = 640, W = 820;
      const side = (x, kind) => {
        const human = kind === 'req';
        const card = K.card(el, { x, y: Y, w: W, h: H, r: 40, shadow: 1 });
        const band = K.text(el, `${K.icon(human ? 'file' : 'lock', { size: 52, color: human ? '#fff' : 'var(--fg)' })}<span style="margin-left:22px">${human ? '요청' : '반드시 실행'}</span>`,
          { x: x + 28, y: Y + 28, w: W - 56, size: 52, weight: 800, ls: -0.04,
            style: { height: '124px', display: 'flex', alignItems: 'center', padding: '0 40px', boxSizing: 'border-box', borderRadius: '26px',
              background: human ? 'var(--human)' : 'transparent', color: human ? '#fff' : 'var(--fg)', border: human ? 'none' : '5px solid var(--fg)' } });
        const names = human ? ['CLAUDE.md', '프롬프트', '스킬'] : ['거부 규칙', '훅', '관리 설정'];
        const tags = K.text(el, names.map(n => `<span style="display:inline-block;background:var(--bubble);border-radius:999px;padding:.26em .78em;margin:0 14px 14px 0">${n}</span>`).join(''),
          { x: x + 44, y: Y + 196, w: W - 80, size: 42, weight: 750, ls: -0.035, color: 'var(--fg)' });
        // 오른쪽 카드만: 꼬리표 줄 아래에 관리 설정 설명(보조 글자색)
        const desc = human ? null : K.text(el, '<b style="font-weight:750">관리 설정</b> · 학교나 회사의 관리자가 정해 두고<br>사용자가 바꿀 수 없는 설정',
          { x: x + 48, y: Y + 196 + tags.offsetHeight + 22, w: W - 90, size: 32, weight: 500, lh: 1.45, ls: -0.025, color: 'var(--fg2)' });
        const how = K.text(el, human
          ? `<span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:var(--agent);margin-right:24px;flex:none"></span>클로드가 읽고 따를지 판단`
          : `<span style="display:inline-flex;margin-right:22px">${K.icon('loop', { size: 46, color: '#fff', stroke: 2.6 })}</span>클로드 코드가 매번 실행`,
          { x: x + 28, y: Y + H - 28 - 150, w: W - 56, size: 42, weight: 750, ls: -0.035,
            style: { height: '150px', display: 'flex', alignItems: 'center', padding: '0 40px', boxSizing: 'border-box', borderRadius: '28px',
              background: human ? 'var(--bubble)' : 'var(--fg)', color: human ? 'var(--fg)' : '#F2F3F5' } });
        return { card, band, tags, desc, how };
      };
      this.L = side(120, 'req');
      this.R = side(980, 'run');
      this.fc = K.focus(el, { target: this.R.how, pad: 12, r: 38, width: 6 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      [this.L, this.R].forEach((g, k) => {
        const st = 0.5 + k * 0.3;
        K.rise(g.card, t, st, { from: 0.96, blur: 0, y: 40 });
        K.wipe(g.band, t, st + 0.12, { dir: 'left', dur: 0.55, r: 26 });
        K.rise(g.tags, t, st + 0.3, { y: 22 });
        if (g.desc) K.rise(g.desc, t, st + 0.4, { y: 18 });
        K.rise(g.how, t, st + (g.desc ? 0.5 : 0.42), { y: 22, blur: 0, from: 0.97 });
      });
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim([this.L.card, this.L.band, this.L.tags, this.L.how], e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 5. split · 왼쪽 5할 가장자리에 닿는 장면 판(같은 파트의 c3-replit·c3-only-hooks 와 판의 쪽을 바꿨다)
  //   + 오른쪽 5할 제목과 세로 타임라인(같은 크기·같은 색 점 세 개를 선으로 잇는다) + 맨 아래 한 줄(「훅」은 색 없이 굵게)
  DECK.slide({
    id: 'c3-hooks', title: '정해진 순간에 반드시 실행되는 명령이 있습니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '설정 가운데 하나가 훅입니다. 클로드가 도구를 쓰기 전, 도구를 쓴 뒤, 일을 끝내려 할 때처럼 정해진 순간에 클로드 코드가 반드시 실행하는 명령입니다. 클로드가 잊거나 건너뛸 수 없습니다. 훅은 설정 파일에 적고, /hooks 명령으로 등록된 훅을 볼 수 있습니다.\n[출처] Claude Code 공식 문서 「Automate actions with hooks」·「Hooks reference」·「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      // 그림의 노트북(원본 x 555~1365)과 두 손이 판 안에 들어오게 오른쪽으로 당겨 자른다
      this.ph = K.photo(el, 'assets/gen/c3_hooks.webp', { x: 0, y: 0, w: 960, h: 1080, r: '0 56px 56px 0', pos: '80% 50%' });
      const X0 = 1056;
      this.hd = K.headline(el, '정해진 순간에 반드시<br>실행되는 명령이 있습니다', { x: X0, y: 120, w: 780, size: 64 });
      const X = X0 + 22, ys = [418, 568, 718];
      const sv = K.svg(el);
      this.line = K.path(sv, `M${X},${ys[0]} L${X},${ys[2]}`, { stroke: 'var(--fg3)', width: 6 });
      const mm = [['도구를 쓰기 전', 'PreToolUse'], ['도구를 쓴 뒤', 'PostToolUse'], ['끝내려 할 때', 'Stop']];
      this.rows = mm.map(([ko, en], i) => {
        const dot = h('div', 'a', el); css(dot, { left: X - 22 + 'px', top: ys[i] - 22 + 'px', width: '44px', height: '44px', borderRadius: '50%', background: 'var(--fg)', boxShadow: '0 0 0 8px #F7F5F0' });
        const tx = K.text(el, `<span>${ko}</span>${monoChip(en, { scale: 0.7 })}`, { x: X + 62, y: ys[i] - 32, size: 46, weight: 750, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '22px', whiteSpace: 'nowrap', height: '64px' } });
        return { dot, tx };
      });
      this.end = K.text(el, '이런 명령을 <b style="font-weight:800;color:var(--fg)">훅</b>이라고 부릅니다', { x: X0, y: 862, size: 50, weight: 500, ls: -0.04 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 40 });
      this.hd.render(t, 0.4);
      this.line.render(t, 0.9, 1.0, ease.inOutCubic);
      this.rows.forEach((r, i) => {
        const st = 0.9 + i * 0.42;
        K.pop(r.dot, t, st);
        K.rise(r.tx, t, st + 0.08, { y: 0, x: -24 });
      });
      K.rise(this.end, t, 2.2);
    },
  });

  // 7. layers · 층 세 개가 아래에서 위로 쌓이고(면이 흰색 → 베이지 → 진한 색으로 점점 진해진다) 오른쪽에 위로 향하는 화살표,
  //   화살표 양 끝 라벨은 c3-request-vs-rule 의 아래 판과 같은 표시(클로드가 판단 = 주황 원, 클로드 코드가 강제 = 진한 면 + 되풀이 아이콘)
  //   떨어진 자리에 다른 축의 카드 하나(화살표에 잇지 않는다). 카드 제목은 두 줄 안에 맞춘다(넘치면 글자를 줄인다)
  DECK.slide({
    id: 'c3-levels', title: '확인 방법은 누가 판단하느냐에 따라 다릅니다', chapter: CH, layout: 'layers', theme: 'paper',
    notes: '공식 문서는 확인 방법을 클로드가 스스로 판단하는 쪽부터 클로드 코드가 강제하는 쪽까지 차례로 듭니다. 요청에 적으면 다 됐는지는 클로드가 판단합니다. /goal로 완료 조건을 정하면, 일하는 모델과 다른 모델이 조건을 채웠는지 판정합니다. Stop 훅은 클로드 코드가 강제해서, 검사를 통과해야 끝납니다. 문서는 여기에 하나를 더 듭니다. 코드를 만들지 않은 쪽, 대화를 본 적 없는 새 에이전트에게 검토를 맡기는 것입니다. 이 방법은 4장에서 다시 봅니다.\n[출처] ' + SRC_BP + '·「Keep Claude working toward a goal」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '확인 방법은 누가 판단하느냐에 따라 다릅니다', { x: 120, y: 96, size: 72 });
      const X = 120, W = 980, H = 160, G = 24, Y0 = 322;
      const data = [
        ['Stop 훅', '통과해야 끝냄', 'var(--fg)', '#F2F3F5', '#C9CDD6'],
        ['<span class="mono" style="letter-spacing:0">/goal</span>', '완료 조건을 정하면 다른 모델이 판정', '#E6E2DA', 'var(--fg)', 'var(--fg2)'],
        ['요청에 적기', '「끝내기 전에 돌려서 출력을 보여 줘」', 'var(--card)', 'var(--fg)', 'var(--fg2)'],
      ];
      this.layers = data.map(([name, desc, bg, fg, fg2], i) => K.card(el, { x: X, y: Y0 + i * (H + G), w: W, h: H, pad: 0, r: 30, shadow: i === 2 ? 1 : 0, bg, html:
        `<div style="display:flex;align-items:center;height:100%;padding:0 46px;gap:28px"><div style="flex:none;width:262px;font-size:48px;font-weight:800;letter-spacing:-0.04em;color:${fg}">${name}</div>` +
        `<div style="font-size:36px;font-weight:600;letter-spacing:-0.03em;color:${fg2};white-space:nowrap">${desc}</div></div>` }));
      const AX = 1196, top = Y0, bot = Y0 + 3 * H + 2 * G;
      const sv = K.svg(el);
      this.arrow = K.path(sv, `M${AX},${bot - 6} L${AX},${top + 8}`, { stroke: 'var(--fg2)', width: 6, arrow: 26 });
      // 라벨: 화살표 끝을 가운데로 두는 양 끝이 둥근 표지
      const lab = (html, y, dark) => {
        const e = K.text(el, html, { x: 0, y, size: 34, weight: 750, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap',
          padding: '12px 26px', borderRadius: '999px', background: dark ? 'var(--fg)' : 'var(--card)', color: dark ? '#F2F3F5' : 'var(--fg)', boxShadow: dark ? 'none' : 'var(--shadow-1)' } });
        e.style.left = Math.round(AX - e.offsetWidth / 2) + 'px';
        return e;
      };
      this.labTop = lab(`${K.icon('loop', { size: 36, color: '#F2F3F5', stroke: 2.6 })}클로드 코드가 강제`, top - 92, true);
      this.labBot = lab(`<span style="display:inline-block;width:24px;height:24px;border-radius:50%;background:var(--agent)"></span>클로드가 판단`, bot + 28, false);
      const CX = 1420, CW = 380, PAD = 42;
      this.side = K.card(el, { x: CX, y: top, w: CW, h: bot - top, pad: PAD, r: 36, shadow: 0, bg: 'var(--agent-soft)', style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }, html:
        `<span style="display:inline-flex;align-items:center;justify-content:center;width:104px;height:104px;border-radius:50%;background:var(--agent)">${K.icon('search', { size: 54, color: '#fff' })}</span>` +
        `<div><div class="sd-t" style="font-size:46px;font-weight:800;letter-spacing:-0.045em;line-height:1.2;color:var(--fg);white-space:nowrap">만들지 않은 쪽의<br>검토</div>` +
        `<div style="font-size:32px;font-weight:600;letter-spacing:-0.025em;line-height:1.45;margin-top:22px;color:var(--fg2)">대화를 본 적 없는<br>새 에이전트가 검토</div></div>` });
      // 카드 제목이 안쪽 폭을 넘으면 글자를 줄여 두 줄에 맞춘다
      const st = this.side.querySelector('.sd-t');
      const inner = CW - PAD * 2;
      for (let fs = 46; fs > 38 && st.scrollWidth > inner; fs -= 2) st.style.fontSize = (fs - 2) + 'px';
    },
    render(t) {
      this.hd.render(t, 0.1);
      [2, 1, 0].forEach((i, k) => K.rise(this.layers[i], t, 0.5 + k * 0.26, { from: 0.97, blur: 0, y: 56 }));
      K.pop(this.labBot, t, 1.3);
      this.arrow.render(t, 1.4, 0.8, ease.inOutCubic);
      K.pop(this.labTop, t, 2.05);
      K.wipe(this.side, t, 2.3, { dir: 'up', dur: 0.6, r: 36 });
    },
  });

  // 8. scene · 오른쪽 아래 모서리에 닿는 장면 판 + 왼쪽 큰 문장(「예외가 없어야 하는」 형광펜은 등장 때 그어진다)
  DECK.slide({
    id: 'c3-only-hooks', title: '예외가 없어야 하는 규칙만 훅으로 옮깁니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '그렇다고 모든 규칙을 훅으로 만들 필요는 없습니다. 공식 문서는 예외가 없어야 하는 규칙만 훅으로 옮기라고 합니다. CLAUDE.md에 강조를 거듭 더해도 지켜지지 않는 줄이 있다면, 그때가 훅으로 옮길 때입니다.\n[출처] ' + SRC_BP + ', 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c3_only_hooks.webp', { x: 780, y: 110, w: 1140, h: 970, r: '56px 0 0 0', pos: '100% 50%' });
      this.hd = K.headline(el, '<b>예외가 없어야 하는</b><br>규칙만 훅으로<br>옮깁니다', { x: 120, y: 250, w: 640, size: 74, lh: 1.2 });
      this.mk = K.marker(this.hd.el.querySelector('b'), { h: 0.5 });
      this.sub = K.para(el, '<span class="mono" style="font-size:.92em;color:var(--fg)">CLAUDE.md</span>에 강조를 거듭 더해도<br>지켜지지 않는 줄이 있으면,<br>그 줄을 옮길 때입니다', { x: 122, y: 568, w: 640, size: 36 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'up', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.45);
      this.mk.render(t, 1.25);
      this.sub.render(t, 1.5);
    },
  });
})();
