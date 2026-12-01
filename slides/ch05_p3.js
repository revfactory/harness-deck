/* 5장 파트 3 · 연구실로 가져오면 (deck/storyboard/ch05.md 「## 파트 ch05_p3」)
 * 촬영: node deck/tools/shoot.mjs --unit ch05_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch05_p3 --match 'c5-scale|c5-review-team|c5-before-delegate|c5-answer' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '5장 팀을 늘리며 고쳐 가다';
  const BOOK = '발표자 북토크 자료';

  // ───── 지역 부품 ─────
  // 원본 이미지(1536×1024)의 한 영역을 판에 맞춰 잘라 넣는다. crop: 원본 기준 { x, y, w } — 판 폭에 그 영역 폭을 맞춘다.
  const plate = (el, src, o) => {
    const box = h('div', 'a', el);
    css(box, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px', overflow: 'hidden', borderRadius: o.r || '0', boxShadow: o.shadow || 'none' });
    const im = DECK.img(src);
    box.appendChild(im);
    const k = o.w / o.crop.w;
    css(im, { position: 'absolute', left: (-o.crop.x * k).toFixed(1) + 'px', top: (-(o.crop.y || 0) * k).toFixed(1) + 'px',
      width: (1536 * k).toFixed(1) + 'px', height: (1024 * k).toFixed(1) + 'px', maxWidth: 'none', display: 'block', transformOrigin: o.origin || '50% 50%' });
    return {
      el: box, im,
      render(t, start, r = {}) {
        const p = K.wipe(box, t, start, { dir: r.dir || 'up', dur: r.dur ?? 0.85 });
        const q = ease.outCubic(clamp((t - start) / (r.settle ?? 2.2)));
        css(im, { transform: `translate(${((1 - q) * (r.dx ?? 0)).toFixed(1)}px, ${((1 - q) * (r.dy ?? 0)).toFixed(1)}px) scale(${lerp(r.zoom ?? 1.08, 1, q).toFixed(4)})` });
        return p;
      },
    };
  };
  // 글자 아래에 사람 색 밑줄이 왼쪽부터 그어진다(요청에서 사람이 정해 준 부분). html 안의 <u> 요소에 붙인다
  const underline = u => {
    css(u, { textDecoration: 'none', position: 'relative', display: 'inline' });
    const b = h('span', '', u);
    css(b, { position: 'absolute', left: '-0.04em', right: '-0.04em', bottom: '-0.04em', height: '0.11em', borderRadius: '0.06em', background: 'var(--human)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
    return { render(t, start) { b.style.transform = `scaleX(${prog(t, start, 0.45, ease.swift).toFixed(4)})`; } };
  };
  // 아이콘을 넣은 둥근 배지(round: 원)
  const badge = (ico, bg, color, sz = 64, round = false) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:${round ? '50%' : Math.round(sz * 0.28) + 'px'};background:${bg};color:${color}">${K.icon(ico, { size: Math.round(sz * 0.52), color })}</span>`;
  // 글 속의 파일·폴더 이름. tight: 바로 뒤에 조사가 붙을 때 옆 여백을 줄인다(「writer와」가 띄어 쓴 것처럼 보이지 않게)
  const M = (s, tight) => `<span class="mono" style="font-size:.88em;font-weight:600;background:var(--bubble);border-radius:10px;padding:${tight ? '.04em .16em' : '.04em .32em'}">${s}</span>`;

  // 1. layers · 규모에 따라 달라지는 모양
  //    판 셋이 화면 왼쪽 끝에서 자라 나와 아래에서 위로 쌓인다(혼자 → 연구실 → 조직). 위로 갈수록 길어져 오른쪽 끝이 계단을 이루고,
  //    가장 위의 「조직」은 화면 오른쪽 끝까지 닿는다. 세 판은 같은 흰색.
  //    판마다 그 규모에서 쓰는 것의 아이콘(문서 한 장 → 폴더 → 방패) + 큰 이름 + 한 줄. 파일·폴더 이름은 고정폭 표지로
  DECK.slide({
    id: 'c5-scale', title: '혼자면 CLAUDE.md 한 장, 연구실이면 역할 파일과 스킬을 함께 씁니다', chapter: CH, layout: 'layers', theme: 'paper',
    notes: '이제 연구실로 가져와 보겠습니다. 규모에 따라 모양이 달라집니다. 혼자 쓸 때는 내 폴더의 CLAUDE.md 한 장으로 시작합니다. 연구실이라면 4장에서 만든 역할 파일과 스킬을 공동 저장소의 .claude 폴더에 넣어 함께 씁니다. 학과나 회사처럼 큰 조직은 3장에서 본 관리 설정으로 반드시 지킬 규칙을 정합니다. 이 세 단계는 제 나름의 정리입니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」·「Create custom subagents」·「Extend Claude with skills」·「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '혼자면 CLAUDE.md 한 장,<br>연구실이면 역할 파일과 스킬을 함께 씁니다', { x: 120, y: 84, size: 72 });
      const H = 188, D = 20, R = 56;   // 판 높이, 두께, 오른쪽 모서리
      const rows = [   // 아래층부터. 왼쪽 끝(x 0)에서 시작해 위로 갈수록 길다
        { name: '혼자', ico: 'file', line: `내 폴더의 ${M('CLAUDE.md')} 한 장`, y: 806, w: 1180 },
        { name: '연구실', ico: 'folder', line: `역할 파일과 스킬이 든 ${M('.claude')} 폴더를 공동 저장소에 넣어 함께 씀`, y: 584, w: 1660 },
        { name: '조직', ico: 'shield', line: '관리 설정으로 반드시 지킬 규칙을 정함', y: 362, w: 1920 },
      ];
      this.slabs = rows.map(r => {
        const full = r.w >= 1920;
        const rad = full ? '0' : `0 ${R}px ${R}px 0`;
        const g = h('div', 'a', el);
        css(g, { left: 0, top: r.y + 'px', width: r.w + 'px', height: H + D + 'px' });
        const edge = h('div', '', g);
        css(edge, { position: 'absolute', left: 0, right: 0, top: D + 'px', height: H + 'px', borderRadius: rad, background: '#E4DED2' });
        const face = h('div', '', g);
        css(face, { position: 'absolute', left: 0, right: 0, top: 0, height: H + 'px', borderRadius: rad, background: '#FFFFFF', boxShadow: '0 22px 40px rgba(26,29,36,.07)' });
        const ic = h('div', '', face, badge(r.ico, 'var(--bubble)', 'var(--fg)', 104, true));
        css(ic, { position: 'absolute', left: '120px', top: (H - 104) / 2 + 'px' });
        const nm = h('div', '', face, r.name);
        css(nm, { position: 'absolute', left: '262px', top: '50%', transform: 'translateY(-50%)', fontSize: '64px', fontWeight: 800, letterSpacing: '-0.045em', whiteSpace: 'nowrap' });
        const ln = h('div', '', face, r.line);
        css(ln, { position: 'absolute', left: '520px', top: '50%', transform: 'translateY(-50%)', fontSize: '40px', fontWeight: 600, letterSpacing: '-0.025em', lineHeight: 1.4, color: 'var(--fg)', whiteSpace: 'nowrap' });
        return { g, ic, nm, ln };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.slabs.forEach((b, i) => {
        const st = 0.5 + i * 0.32;
        K.wipe(b.g, t, st, { dir: 'left', dur: 0.62 });
        K.pop(b.ic, t, st + 0.24);
        K.rise(b.nm, t, st + 0.22, { y: 0, x: -24, dur: 0.45, blur: 0 });
        b.nm.style.transform += ' translateY(-50%)';
        b.ln.style.opacity = prog(t, st + 0.36, 0.4).toFixed(3);
      });
    },
  });

  // 2. photo-full · 작게 시작하기
  //    이미지의 왼쪽 45%가 빈 벽이라 옅은 가림막만 깔고 제목 네 줄과 두 줄을 올린다. 「3~5개」만 에이전트 글자색, 「에이전트」는 기본 글자색
  DECK.slide({
    id: 'c5-start-small', title: '처음에는 검토 같은 일부터, 에이전트 3~5개로 시작합니다', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: '어디서 시작할지도 정해 볼 수 있습니다. 4장에서 구분해 둔 에이전트 팀 기능은 2026년 11월 기준 클로드 코드의 실험 기능입니다. 그 문서는 처음 쓸 때 조사나 검토처럼 코드를 쓰지 않는 일부터 하고, 대부분의 일은 에이전트 세 개에서 다섯 개로 시작하라고 권합니다. 이 기능을 쓰지 않고 역할 파일로 팀을 만들 때도 같은 순서로 시작할 수 있습니다. 4장에서 본 writer와 reviewer도 글을 쓰고 검토하는, 코드를 쓰지 않는 일이었습니다.\n[출처] Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」, 2026-11-29 확인',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c5_start_small.webp', side: 'full', pos: '50% 40%', textSide: 'left', scrimSize: 0.48, scrimColor: 'rgba(255,255,255,.45)',
        head: '처음에는<br>검토 같은 일부터,<br>에이전트 <b class="t-agent">3~5개</b>로<br>시작합니다', headSize: 84, y: 104, textW: 800 });
      this.lines = ['조사와 검토처럼 코드를 쓰지 않는 일부터', `4장의 ${M('writer', 1)}와 ${M('reviewer', 1)}도<br>코드를 쓰지 않는 일이었습니다`].map((s, i) =>
        K.text(el, s, { x: 122, y: 566 + i * 72, size: 38, weight: 650, ls: -0.03, lh: 1.4, style: { whiteSpace: 'nowrap' } }));
    },
    render(t) {
      this.sc.render(t, 0);
      this.lines.forEach((l, i) => K.rise(l, t, 1.0 + i * 0.12, { y: 22 }));
    },
  });

  // 3. grid-cards · 사람이 정하는 네 가지
  //    화면 위쪽 넓게 2×2 카드, 네 카드의 안쪽 모서리가 만나는 곳에 사람 표식(코발트 둥근 네모). 제목 한 줄은 카드 아래에 가운데 맞춤.
  //    카드마다 사람 색 머리띠 + 굵은 이름 + 질문 한 줄. 제목이 먼저, 사람 표식, 카드가 왼쪽 위부터 하나씩 올라온다
  DECK.slide({
    id: 'c5-human-four', title: '목표, 기준, 판단, 책임은 사람이 정합니다', chapter: CH, layout: 'grid-cards', theme: 'paper',
    notes: '팀이 커져도 사람이 맡아야 할 일이 있습니다. 무엇을 왜 하는지 정하는 목표, 어디까지가 좋은 결과인지 정하는 기준, 이 상황에 맞는지 보는 판단, 그리고 결과에 대한 책임과 윤리입니다. 에이전트가 실행을 많이 맡을수록 사람은 목표와 기준을 더 분명하게 정해야 합니다.\n[출처] ' + BOOK + ' p.88-89·완성 자료 p.46, 2026-11-29 확인',
    setup(el) {
      const data = [['목표', '무엇을, 왜 하는가'], ['품질 기준', '어디까지가 좋은 결과인가'], ['맥락 판단', '이 상황에 맞는 결과인가'], ['책임과 윤리', '내 이름으로 낼 수 있는가']];
      const X = [120, 980], Y = [64, 444], W = 820, HH = 340, G = 40;
      const CX = X[1] - G / 2, CY = Y[1] - G / 2;   // 사람 표식의 중심(네 카드의 안쪽 모서리가 만나는 곳)
      this.cards = data.map(([name, q], i) => {
        const c = i % 2, r = Math.floor(i / 2);
        const card = K.card(el, { x: X[c], y: Y[r], w: W, h: HH, pad: 0, r: 36, shadow: 1, style: { overflow: 'hidden' } });
        const band = h('div', '', card);
        css(band, { position: 'absolute', left: 0, top: 0, width: '100%', height: '20px', background: 'var(--human)', transformOrigin: c ? '0 50%' : '100% 50%' });
        const px = c ? 120 : 72;   // 오른쪽 열은 사람 표식 자리를 비운다
        const nm = h('div', '', card, name);
        css(nm, { position: 'absolute', left: px + 'px', top: '98px', fontSize: '72px', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.1, whiteSpace: 'nowrap' });
        const qq = h('div', '', card, q);
        css(qq, { position: 'absolute', left: px + 2 + 'px', top: '206px', fontSize: '42px', fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.3, color: 'var(--fg2)', whiteSpace: 'nowrap' });
        return { card, band, nm, qq, dx: c ? -40 : 40 };
      });
      const S = 150;
      this.me = h('div', 'a', el, K.icon('user', { size: 76, color: '#fff', stroke: 2.4 }));
      css(this.me, { left: CX - S / 2 + 'px', top: CY - S / 2 + 'px', width: S + 'px', height: S + 'px', borderRadius: Math.round(S * 0.28) + 'px', background: 'var(--human)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 16px #F7F5F0, var(--shadow-2)' });
      this.hd = K.headline(el, '목표, 기준, 판단, 책임은 <b class="t-human">사람이</b> 정합니다', { x: 0, y: 858, w: 1920, size: 88, lh: 1.16, align: 'center', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.pop(this.me, t, 0.5, { f: 2.4, z: 0.6 });
      this.cards.forEach((c, i) => {
        const st = 0.7 + i * 0.13;
        K.rise(c.card, t, st, { y: 44, from: 0.97, blur: 0, dur: 0.6 });
        c.band.style.transform = `scaleX(${prog(t, st + 0.18, 0.5, ease.swift).toFixed(4)})`;
        K.rise(c.nm, t, st + 0.14, { y: 16, blur: 0, dur: 0.5 });
        K.rise(c.qq, t, st + 0.22, { y: 16, blur: 0, dur: 0.5 });
      });
    },
  });

  // 4. doc · 논문 조사 요청 예시
  //    흰 요청 카드(사람 표식 + 요청 세 문장). 사람이 정해 준 기간·편수·링크·표시 조건에 사람 색 밑줄이 차례로 그어진다. 아래 칸에 더 적으면 좋은 것
  DECK.slide({
    id: 'c5-research-request', title: '논문 조사는 기간과 편수, 원문 링크까지 적어 맡깁니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '연구실에서 가장 먼저 맡겨 볼 일은 논문 조사일 것입니다. 이렇게 적어 보세요. 기간과 편수를 정하고, 원문 링크와 발표일을 적게 하고, 확인할 수 없는 내용은 표시하게 합니다. 초록만 봤는지 전문까지 봤는지도 적게 하면, 나중에 어느 것을 직접 읽어야 할지 알 수 있습니다.\n[출처] ' + BOOK + ' p.48-55, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '논문 조사는 기간과 편수,<br>원문 링크까지 적어 맡깁니다', { x: 120, y: 86, size: 72 });
      this.card = K.card(el, { x: 120, y: 300, w: 1680, h: 524, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF' });
      const av = h('div', '', this.card, badge('user', 'var(--human)', '#fff', 84));
      css(av, { position: 'absolute', left: '56px', top: '64px' });
      this.av = av;
      const tx = h('div', '', this.card,
        '관심 분야에서 <u>최근 6개월</u> 논문 <u>5편</u>을 찾아 줘.<br>' +
        '<u>원문 링크와 발표일</u>을 함께 적고, 고른 이유와 연구 질문을<br>정리해 줘. ' +
        '<u>확인할 수 없는 내용은 표시</u>해 줘.');
      css(tx, { position: 'absolute', left: '184px', top: '52px', width: '1440px', fontSize: '56px', fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.55, color: 'var(--fg)' });
      this.tx = tx;
      this.uls = [...tx.querySelectorAll('u')].map(underline);
      const rule = h('div', '', this.card);
      css(rule, { position: 'absolute', left: '56px', right: '56px', top: '366px', height: '2px', background: 'var(--line)', transformOrigin: '0 50%' });
      this.rule = rule;
      const plus = s => `<span style="display:inline-flex;align-items:center;gap:14px;background:#F4F2EE;border-radius:999px;padding:14px 30px 14px 22px;font-size:32px;font-weight:650;letter-spacing:-0.025em;color:var(--fg);white-space:nowrap">${K.icon('plus', { size: 30, color: 'var(--human)', stroke: 3 })}${s}</span>`;
      const ex = h('div', '', this.card);
      css(ex, { position: 'absolute', left: '56px', top: '410px', right: '56px', display: 'flex', alignItems: 'center', gap: '22px' });
      const kk = h('span', '', ex, '더 적으면 좋은 것');
      css(kk, { fontSize: '30px', fontWeight: 750, color: 'var(--fg2)', letterSpacing: '-0.02em', marginRight: '12px', whiteSpace: 'nowrap' });
      this.exk = kk;
      this.exs = [plus('초록만 봤는지 전문을 봤는지'), plus(`논문마다 노트를 <span class="mono" style="font-weight:700">notes</span> 폴더에 저장`)].map(s => h('span', '', ex, s));
      this.cap = K.text(el, '요청 예시', { x: 124, y: 850, size: 26, weight: 650, color: 'var(--fg2)' });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.5, { from: 0.97, blur: 0, y: 50 });
      K.pop(this.av, t, 0.75);
      K.rise(this.tx, t, 0.8, { y: 20, blur: 4 });
      this.uls.forEach((u, i) => u.render(t, 1.35 + i * 0.16));
      this.rule.style.transform = `scaleX(${prog(t, 1.7, 0.5, ease.swift).toFixed(4)})`;
      K.rise(this.exk, t, 1.85, { y: 14, blur: 0 });
      this.exs.forEach((e, i) => K.rise(e, t, 1.95 + i * 0.1, { y: 14, blur: 0, from: 0.96 }));
      K.rise(this.cap, t, 2.2, { y: 10, blur: 0 });
    },
  });

  // 5. node-graph · 연구실 팀 세 가지
  //    세 열에 작은 그래프. 판단하는 노드(검토자 셋, 다시 계산, 사실 대조)는 이름·회색 칩 「고치지 않음」과 함께 같은 모양의 흰 띠로 묶는다.
  //    띠는 판단 노드와 함께 나타난다. 그래프마다 끝은 사람 노드 「나」.
  //    장면 일러스트는 오른쪽 위 모서리에 닿는 판(원고와 세 색 표시가 보이도록 원본 왼쪽 부분을 잘라 넣는다)
  DECK.slide({
    id: 'c5-review-team', title: '연구실 일도 만드는 쪽과 판단하는 쪽으로 나눌 수 있습니다', chapter: CH, layout: 'node-graph', theme: 'sky',
    notes: '오늘 배운 것으로 연구실의 팀을 그려 보면 이렇습니다. 논문 리뷰는 방법, 통계, 문헌을 맡은 검토자 셋이 동시에 읽고, 종합 담당이 지적을 모읍니다. 데이터 분석은 정리와 분석 뒤에 원자료에서 다시 계산하는 담당을 둡니다. 3장에서 본 확인과 같습니다. 강의 자료는 이 강의처럼 조사, 구성, 사실 대조로 나눕니다. 세 팀 모두 판단하는 쪽은 파일을 고치지 않고, 무엇을 받아들일지는 마지막에 사람이 고릅니다.\n[출처] 이 강의 자료를 만든 하네스(lecture-deck-orchestrator 스킬과 .claude/agents/ 파일 열 개), 2026-11-29 확인',
    setup(el) {
      this.ph = plate(el, 'assets/gen/c5_review_team.webp', { x: 1360, y: 0, w: 560, h: 330, r: '0 0 0 48px', crop: { x: 120, y: 330, w: 1000 } });
      this.hd = K.headline(el, '연구실 일도 만드는 쪽과<br>판단하는 쪽으로 나눌 수 있습니다', { x: 120, y: 84, size: 68 });
      // 판단하는 쪽을 묶는 흰 띠(선·노드보다 아래). 크기는 노드를 만든 뒤 정한다
      const band = () => { const b = h('div', 'a', el); css(b, { background: 'rgba(255,255,255,.7)', borderRadius: '40px', transformOrigin: '50% 50%' }); return b; };
      const fit = (b, x1, y1, x2, y2) => css(b, { left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
      const bands = [band(), band(), band()];
      const sv = K.svg(el);
      const NS = 76;
      const ag = (x, y, ico, label, side) => K.node(el, { x, y, size: NS, kind: 'agent', icon: K.icon(ico, { size: 36, color: '#fff' }), label, labelSize: 32, side });
      const chip = (x, y) => K.chip(el, '고치지 않음', { x, y, size: 26, bg: 'rgba(26,29,36,.07)', color: 'var(--fg2)', shadow: false, style: { fontWeight: 700 } });
      const head = (x, s) => K.text(el, s, { x, y: 368, size: 40, weight: 800, ls: -0.04 });
      const arrow = (x, y1, y2) => K.path(sv, `M${x},${y1} L${x},${y2}`, { stroke: 'var(--fg3)', width: 4, arrow: 12 });
      const YD = 900;   // 「나」의 높이(세 열 공통)

      // 논문 리뷰: 한 점 → 검토자 셋(띠 하나로 묶음, 칩은 띠 안 오른쪽 끝) → 종합 → 나
      const P = { x0: 120, cx: 320 };
      const pr = { head: head(P.x0, '논문 리뷰'), band: bands[0] };
      pr.dot = h('div', 'a', el);
      css(pr.dot, { left: P.cx - 11 + 'px', top: 456 - 11 + 'px', width: '22px', height: '22px', borderRadius: '50%', background: 'var(--fg)' });
      const RY = 556, rx = [P.cx - 130, P.cx, P.cx + 130];
      pr.revs = rx.map((x, i) => ag(x, RY, 'check', ['방법', '통계', '문헌'][i], 'bottom'));
      pr.fan = rx.map(x => K.path(sv, `M${P.cx},${467} C${P.cx},${500} ${x},${490} ${x},${RY - NS / 2 - 6}`, { stroke: 'var(--fg3)', width: 4 }));
      pr.chip = chip(rx[2] + NS / 2 + 34, 0);
      pr.chip.style.top = RY - pr.chip.offsetHeight / 2 + 'px';
      const labB = RY - NS / 2 + NS + 16 + pr.revs[0].lab.offsetHeight;   // 검토자 이름표 아래 끝
      const bB = labB + 16;
      fit(pr.band, rx[0] - NS / 2 - 26, RY - NS / 2 - 24, pr.chip.offsetLeft + pr.chip.offsetWidth + 26, bB);
      const SY = 762;
      pr.join = rx.map(x => K.path(sv, `M${x},${bB + 4} C${x},${SY - 50} ${P.cx},${SY - 66} ${P.cx},${SY - NS / 2 - 6}`, { stroke: 'var(--fg3)', width: 4, arrow: x === P.cx ? 12 : false }));
      pr.sum = ag(P.cx, SY, 'list', '종합', 'right');
      pr.me = K.node(el, { x: P.cx, y: YD, size: NS, kind: 'human', icon: K.icon('user', { size: 38, color: '#fff' }), label: '나', labelSize: 32, side: 'right' });
      pr.a2 = arrow(P.cx, SY + NS / 2 + 6, YD - NS / 2 - 8);
      this.pr = pr;

      // 데이터 분석·강의 자료: 세 노드가 한 줄로 → 나. 셋째(판단) 노드는 이름·칩과 함께 띠로 묶는다
      const chain = (x0, title, steps, b) => {
        const cx = x0 + 52, ys = [470, 613, 756, YD];
        const g = { head: head(x0, title), band: b };
        g.nodes = steps.map(([ico, lab], i) => ag(cx, ys[i], ico, lab, 'right'));
        g.me = K.node(el, { x: cx, y: YD, size: NS, kind: 'human', icon: K.icon('user', { size: 38, color: '#fff' }), label: '나', labelSize: 32, side: 'right' });
        g.links = [0, 1, 2].map(i => arrow(cx, ys[i] + NS / 2 + 6, ys[i + 1] - NS / 2 - 8));
        g.chip = chip(cx + NS / 2 + 24, ys[2] + 22);
        const lab = g.nodes[2].lab;
        lab.style.transform = 'translateY(-82%)';   // 이름표를 조금 올려 아래에 칩 자리를 둔다
        const right = Math.max(cx + NS / 2 + 24 + lab.offsetWidth, g.chip.offsetLeft + g.chip.offsetWidth);
        fit(b, cx - NS / 2 - 22, ys[2] - NS / 2 - 22, right + 28, Math.max(ys[2] + NS / 2, g.chip.offsetTop + g.chip.offsetHeight) + 18);
        return g;
      };
      this.da = chain(850, '데이터 분석', [['table', '정리'], ['chart', '분석'], ['calc', '원자료에서 다시 계산']], bands[1]);
      this.le = chain(1400, '강의 자료', [['book', '조사'], ['edit', '구성'], ['check', '사실 대조']], bands[2]);

      this.end = K.text(el, '판단하는 쪽은 고치지 않고, 마지막은 <b class="t-human">사람이 고릅니다</b>', { x: 120, y: 970, size: 40, weight: 750, ls: -0.035, style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.ph.render(t, 0.2, { dir: 'right', dx: -30 });
      this.hd.render(t, 0.1);
      const B0 = { y: 0, from: 0.94, blur: 0, dur: 0.45 };
      // 논문 리뷰(0.55~)
      const p = this.pr, A = 0.55;
      K.rise(p.head, t, A, { y: 18 });
      K.pop(p.dot, t, A + 0.12);
      p.fan.forEach((f, i) => f.render(t, A + 0.2 + i * 0.04, 0.4));
      K.rise(p.band, t, A + 0.36, B0);
      p.revs.forEach((n, i) => n.render(t, A + 0.42 + i * 0.06));
      K.pop(p.chip, t, A + 0.7);
      p.join.forEach((j, i) => j.render(t, A + 0.76 + i * 0.04, 0.4));
      p.sum.render(t, A + 1.0);
      p.a2.render(t, A + 1.15, 0.35);
      p.me.render(t, A + 1.4);
      // 데이터 분석(1.05~), 강의 자료(1.55~)
      [[this.da, 1.05], [this.le, 1.55]].forEach(([g, B]) => {
        K.rise(g.head, t, B, { y: 18 });
        K.rise(g.band, t, B + 0.48, B0);
        g.nodes.forEach((n, i) => n.render(t, B + 0.12 + i * 0.2));
        g.links.forEach((l, i) => l.render(t, B + 0.24 + i * 0.2, 0.25));
        g.me.render(t, B + 0.72);
        K.pop(g.chip, t, B + 0.62);
      });
      K.rise(this.end, t, 2.4, { y: 20 });
    },
  });

  // 6. checklist · 맡기기 전에 적을 것
  //    왼쪽에 화면 아래로 이어지는 종이 한 장(맡기기 전에 채우는 양식), 제목은 오른쪽 열. 네 항목은 같은 형식(체크 칸 + 굵은 이름 + 점선 칸 위의 회색 안내 글)이고
  //    위에서부터 차례로 체크된다(모두 사람 색). 네 항목이 다 체크된 뒤 제목의 「팀이든 한 대화든」에 형광펜을 한 번 긋는다(강조 클릭 없음)
  DECK.slide({
    id: 'c5-before-delegate', title: '맡기기 전에 적을 것은 팀이든 한 대화든 같습니다', chapter: CH, layout: 'checklist', theme: 'white',
    notes: '팀이든 한 대화든 맡기기 전에 적을 것은 같습니다. 무엇을 누가 읽을지, 어떤 자료를 쓰고 무엇은 하지 않을지, 언제 끝났다고 볼지, 그리고 사람이 중간에 언제 볼지입니다. 「보고서 만들어 줘」 한 줄에는 이 네 가지가 모두 빠져 있습니다.\n[출처] ' + BOOK + ' p.14-26, 2026-11-29 확인',
    setup(el) {
      this.sheet = K.card(el, { x: 120, y: 96, w: 1020, h: 1120, pad: 0, r: 44, shadow: 3, bg: '#FBFAF7' });
      const field = hint => `<div style="margin-top:14px;padding-bottom:10px;border-bottom:3px dashed var(--fg3);font-size:34px;line-height:1.3;font-weight:500;color:var(--fg2);letter-spacing:-0.02em;white-space:nowrap">${hint}</div>`;
      this.ck = K.checks(el, [['결과물과 독자', '무엇을 누가 읽을 것인가'], ['자료 범위와 하지 않을 것', '어떤 자료를 쓰고 무엇은 하지 않을 것인가'], ['끝났다고 볼 기준', '언제 끝났다고 볼 것인가'], ['사람이 확인할 시점', '사람이 중간에 언제 볼 것인가']].map(([a, b]) => a + field(b)),
        { x: 204, y: 192, w: 860, size: 54, gap: 66, weight: 800 });
      this.ck.rows.forEach(r => css(r.tx, { flex: '1' }));   // 점선 칸이 행 끝까지 이어지게
      this.hd = K.headline(el, '맡기기 전에<br>적을 것은<br><span class="hl">팀이든 한 대화든</span><br>같습니다', { x: 1240, y: 340, w: 600, size: 80, lh: 1.2 });
      this.mk = K.marker(this.hd.el.querySelector('.hl'), { h: 0.42, bottom: 0.06 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sheet, t, 0.3, { y: 140, blur: 0, dur: 0.7 });
      this.ck.render(t, 0.75, 0.26);
      this.mk.render(t, 2.2);
    },
  });

  // 7. statement · 5장의 답
  //    두 줄 문장이 화면 폭을 채운다. 앞 줄 「실패할 때마다」(보조 글자색)를 먼저, 0.6초 뒤 「기준 파일, 확인 단계, / 규칙 한 줄을 더합니다」(200px)가 두 줄로.
  //    세 낱말은 기본 글자색, 「을 더합니다」는 보조 글자색(사람·에이전트 색은 쓰지 않는다)
  DECK.slide({
    id: 'c5-answer', title: '실패할 때마다 기준 파일, 확인 단계, 규칙 한 줄을 더합니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '5장의 질문에 답하면 이렇습니다. 에이전트를 늘린다고 계속 좋아지지는 않습니다. 오늘 본 팀과 회사들은 실패가 나오면 에이전트를 더 넣기보다 기준 파일, 확인 단계, 규칙 한 줄을 더했습니다. 그렇다면 이 강의 자료는 어떻게 만들었을까요? 6장에서 이 강의 자료를 만든 팀과, 그 팀의 첫 결과가 실패한 이야기를 보여 드리겠습니다.\n[출처] 『하네스 엔지니어링 with 클로드 코드』 10장, 2026-06-11 · Anthropic 「Building a C compiler with parallel Claudes」(2026-02-05), 2026-11-29 확인',
    setup(el) {
      this.h1 = K.headline(el, '실패할 때마다', { x: 124, y: 236, w: 1700, size: 104, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '기준 파일, 확인 단계,<br>규칙 한 줄<span style="color:var(--fg2)">을 더합니다</span>', { x: 110, y: 400, w: 1740, size: 200, lh: 1.12 });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7, { each: 0.04 });
    },
  });
})();
