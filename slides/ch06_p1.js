/* 6장 파트 1 · 브리프 한 장에서 시작했습니다 (deck/storyboard/ch06.md 「## 파트 ch06_p1」)
 * 촬영: node deck/tools/shoot.mjs --unit ch06_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch06_p1 --match 'c6-ten-agents|c6-two-checks|c6-factcheck|c6-files' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, css, h } = DECK;
  const CH = '6장 이 강의 자료를 팀으로 만들다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const CHK = '2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 요소를 y 가운데에 맞춘다
  const middle = (n, cy) => { n.style.top = Math.round(cy - n.offsetHeight / 2) + 'px'; return n; };
  // 에이전트 원 표식(글자 앞)
  const dotMark = (sz = 22) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent)"></span>`;
  // K.dim 은 현재 opacity 에 곱한다. 매 프레임 opacity 를 다시 쓰지 않는 요소는 1로 되돌린 뒤 흐리게 한다
  const fade = (els, e, to) => els.forEach(n => { if (!n) return; const x = n.el || n; x.style.opacity = lerp(1, to, e).toFixed(3); });
  // 취소선: 인라인 블록 글자의 가운데를 가로지르는 선이 왼쪽에서 그어진다(강조 단계). K.marker 와 같은 방식으로 글자 안에 붙인다
  const strike = (n, o = {}) => {
    if (getComputedStyle(n).position === 'static') n.style.position = 'relative';
    const w = o.w ?? 5, m = h('span', '', n);
    css(m, { position: 'absolute', left: '-0.08em', right: '-0.08em', top: (o.top ?? 54) + '%', height: w + 'px', marginTop: -w / 2 + 'px', borderRadius: w + 'px',
      background: o.color || 'var(--warn)', transformOrigin: '0 50%', transform: 'scaleX(0)', pointerEvents: 'none' });
    return { el: m, render(t, start) { const p = prog(t, start, o.dur ?? 0.4, ease.swift); m.style.transform = `scaleX(${p.toFixed(4)})`; return p; } };
  };

  // 1. film · 6장 영상(마지막 화면은 peach 단색)
  K.film({
    id: 'c6-film', title: '6장 영상', chapter: CH, theme: 'peach',
    src: 'films/ch06.mp4', first: 'assets/films/ch06_first.jpg', poster: 'assets/films/ch06_poster.jpg',
    notes: '[영상 약 26초. 들어오면 바로 재생됩니다.]\n첫 버전 슬라이드 낱장이 빠르게 넘어가다 멈추고, 평 두 줄 「이해하기 어렵고 번역투가 많다」와 「딱딱하고 누가 봐도 AI로 만든 슬라이드」가 뜹니다. 그다음 슬라이드 대신 지침 파일이 열리고, 영상은 「무엇을 고쳐야 다시 만들 수 있을까요?」라는 질문으로 끝납니다. 마지막 화면은 살구색 단색이라 장 표지로 그대로 이어집니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.\n[출처] 강의 브리프 「전달 원칙(2026-11-29 재작업 요청)」 · 프로젝트 CLAUDE.md 변경 이력, ' + CHK,
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성). 판에는 이미지 가로의 57%만 보이므로 두 폴더가 판 가운데에 오게 맞춘다
  DECK.slide({
    id: 'c6-cover', title: '6장 이 강의 자료를 팀으로 만들다', chapter: CH, layout: 'chapter-cover', theme: 'peach',
    notes: '사실 지금 보고 계신 이 강의 자료는 에이전트 팀이 만들었습니다. 6장에서는 그 과정을 그대로 보여 드립니다. 특히 첫 버전이 실패했을 때 무엇을 고쳤는지가 이 장의 질문입니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '6장', title: '이 강의 자료를<br>팀으로 만들다', q: '결과가 마음에 들지 않으면<br>무엇을 고치나요?', parts: PARTS, cur: 5, img: 'assets/gen/c6_cover.webp', pos: '52% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. doc · 브리프를 종이 한 장처럼: 흰 문서 카드가 왼쪽에서 화면 아래 끝까지 이어지고(아래로 잘림) 원문 두 줄을 크게(생략한 곳은 흐린 …).
  //    오른쪽 열에 제목과 회색 보조 한 줄. 카드가 아래에서 올라온 뒤 줄이 차례로 드러난다
  DECK.slide({
    id: 'c6-brief', title: '시작은 브리프 한 장이었습니다', chapter: CH, layout: 'doc', theme: 'paper',
    notes: '이 강의 자료도 오늘 보신 방법으로 만들었습니다. 4장에서 본 하네스 플러그인으로 팀을 만들고, 시작할 때 브리프라는 파일 한 장을 썼습니다. 누가 듣는지, 몇 장인지, 화면을 어떻게 움직일지를 적었습니다. 에이전트는 이 파일을 읽고 일을 시작합니다. 화면의 분량 줄은 첫 버전을 본 뒤 이렇게 고친 것입니다.\n[출처] 프로젝트 CLAUDE.md 변경 이력 · 강의 브리프 「전달 원칙」 · 강의 브리프 「2026-11-29 재작업에서 사용자가 정한 것」과 보관 폴더의 첫 브리프, ' + CHK,
    setup(el) {
      const item = (lab, txt, bold) => `<div style="display:flex;gap:30px;align-items:baseline"><span style="flex:none;width:92px;font-weight:800;color:var(--fg)">${lab}</span><span style="color:var(--fg);font-weight:${bold ? 700 : 500};line-height:1.5;letter-spacing:-0.025em">${txt}</span></div>`;
      const ell = '<div style="padding-left:122px;color:var(--fg3);font-weight:800;letter-spacing:.2em;line-height:1">…</div>';
      const X = 120, W = 1010, Y = 100;
      this.doc = K.doc(el, { x: X, y: Y, w: W, h: 1080 - Y + 80, name: '_workspace/00_input/brief.md', nameSize: 32, size: 40, bg: '#FFFFFF', lines: [
        item('분량', '200~250장(목표 225장)'),
        ell,
        item('', '각 페이지는 클릭 한 번으로 모든 요소가 보이고, 강조가 필요한 경우에만 클릭 한 번을 더 허용한다', true),
        ell,
      ] });
      css(this.doc.el, { borderRadius: '32px 32px 0 0' });
      css(this.doc.el.firstChild, { padding: '34px 56px' });
      css(this.doc.body, { padding: '48px 56px' });
      this.doc.rows.forEach((r, i) => css(r, { margin: i % 2 ? '20px 0 26px' : '0' }));
      // 오른쪽 열: 제목 + 보조 한 줄을 화면 가운데 높이에
      const RX = 1230;
      this.hd = K.headline(el, '시작은 브리프<br>한 장이었습니다', { x: RX, y: 0, w: 640, size: 80, lh: 1.2 });
      this.cap = K.text(el, `<span style="display:inline-flex;color:var(--fg3)">${K.icon('folder', { size: 32 })}</span><span>이 강의 자료를 만든 폴더의<br>실제 파일 일부</span>`,
        { x: RX + 2, y: 0, size: 32, weight: 600, ls: -0.02, lh: 1.45, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'flex-start', gap: '14px', whiteSpace: 'nowrap' } });
      const hh = this.hd.el.offsetHeight, top = Math.round(540 - (hh + 48 + this.cap.offsetHeight) / 2);
      this.hd.el.style.top = top + 'px';
      this.cap.style.top = top + hh + 48 + 'px';
    },
    render(t) {
      this.doc.render(t, 0.1, { each: 0.12, y: 120 });
      this.hd.render(t, 0.35);
      K.rise(this.cap, t, 1.3, { y: 18 });
    },
  });

  // 4. node-graph · 왼쪽 위에 두 줄 제목, 왼쪽 아래 모서리(왼쪽·아래 끝)에 닿는 큰 장면 판(모니터의 창 열 개).
  //    오른쪽은 가운데 리더 원에서 2×2로 놓인 네 묶음 카드로 선이 갈라지는 도식(위 줄 내용·화면, 아래 줄 소리와 영상·마지막 확인).
  //    묶음 카드마다 굵은 이름과 역할 칩을 세로로(칩마다 에이전트 점, 모두 열 개). 네 묶음은 같은 모양.
  //    묶음이 다 나온 뒤 「사실 대조」·「비평」 칩 둘에만 기본 글자색 둥근 테두리(3px)가 둘러진다(뒤에서 볼 판정 담당). 오른쪽 아래 회색 보조 한 줄
  DECK.slide({
    id: 'c6-ten-agents', title: '에이전트 열 종류가 일을 나눠 맡았습니다', chapter: CH, layout: 'node-graph', theme: 'white',
    notes: '이 팀에는 에이전트가 열 종류 있습니다. 조사, 구성, 사실 대조가 내용을 맡고, 아트 디렉션, 슬라이드 제작, 이미지가 화면을 맡습니다. 사운드와 영상 담당이 장마다 여는 영상을 만들고, 비평과 통합 검수가 마지막에 확인합니다. 이 가운데 사실 대조와 비평, 두 담당은 뒤에서 판정 담당으로 다시 봅니다. 지금 보시는 이 화면의 문구는 구성 담당이 썼습니다.\n[출처] lecture-deck-orchestrator SKILL.md 「팀」과 .claude/agents/ 파일 열 개 · 프로젝트 CLAUDE.md 변경 이력, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '에이전트 열 종류가<br>일을 나눠 맡았습니다', { x: 120, y: 132, w: 760, size: 80, lh: 1.16 });
      this.ph = K.photo(el, 'assets/gen/c6_ten_agents.webp', { x: 0, y: 480, w: 800, h: 600, r: '0 56px 0 0' });
      const sv = K.svg(el);   // 선은 노드·카드 아래에 깐다
      const G = [['내용', ['조사', '구성', '사실 대조']], ['화면', ['아트 디렉션', '슬라이드 제작', '이미지']], ['소리와 영상', ['사운드', '영상']], ['마지막 확인', ['비평', '통합 검수']]];
      const JUDGE = ['사실 대조', '비평'];   // 뒤(c6-factcheck~c6-no-edit)에서 다시 볼 판정 담당
      const CW = 320, XL = 900, XR = 1840 - CW, NX = Math.round((XL + CW + XR) / 2), PAD = 30, RG = 72;
      // 카드를 먼저 만들고 높이를 잰 뒤 줄마다 높이를 맞춘다
      this.rings = [];
      this.groups = G.map(([name, roles], i) => {
        const x = i % 2 ? XR : XL;
        const card = K.card(el, { x, y: 0, w: CW, pad: 0, r: 32, shadow: 0, bg: 'var(--card)' });
        const nm = K.text(el, name, { x: x + PAD, y: 0, size: 44, weight: 800, ls: -0.035, lh: 1.15, style: { whiteSpace: 'nowrap' } });
        const chips = roles.map(r => K.chip(el, r, { x: x + PAD, y: 0, size: 28, dot: 'agent', bg: '#FFFFFF', shadow: false, style: { fontWeight: 650 } }));
        const ch = chips[0].offsetHeight;
        const h = PAD + nm.offsetHeight + 22 + roles.length * ch + (roles.length - 1) * 12 + PAD + 4;
        return { name, roles, x, card, nm, chips, ch, h, right: i % 2 === 1 };
      });
      const r1 = Math.max(this.groups[0].h, this.groups[1].h), r2 = Math.max(this.groups[2].h, this.groups[3].h);
      const FOOT_GAP = 60, FOOT_H = 44;
      const top = Math.round(96 + (1004 - 96 - (r1 + RG + r2 + FOOT_GAP + FOOT_H)) / 2);
      const NY = top + r1 + RG / 2;
      this.groups.forEach((g, i) => {
        const y = i < 2 ? top : top + r1 + RG, hh = i < 2 ? r1 : r2;
        css(g.card, { top: y + 'px', height: hh + 'px' });
        g.nm.style.top = y + PAD + 'px';
        let cy = y + PAD + g.nm.offsetHeight + 22;
        g.chips.forEach((c, j) => {
          c.style.top = cy + 'px';
          if (JUDGE.includes(g.roles[j])) this.rings.push(K.focus(el, { target: c, pad: 3, r: 999, width: 3, dur: 0.4 }));
          cy += g.ch + 12;
        });
        // 리더 원의 옆에서 나와 카드 안쪽 가장자리 가운데로 들어가는 선
        const ex = g.right ? g.x - 6 : g.x + CW + 6, ey = y + hh / 2, mx = (NX + ex) / 2;
        g.link = K.path(sv, `M${NX},${NY} C${mx},${NY} ${mx},${ey} ${ex},${ey}`, { stroke: 'var(--fg3)', width: 5 });
      });
      this.lead = K.node(el, { x: NX, y: NY, size: 116, kind: 'agent', icon: K.icon('list', { size: 54, color: '#fff', stroke: 2.4 }), label: '리더', labelSize: 36 });
      this.foot = K.text(el, '하네스 플러그인으로 만든 팀 · <span class="mono" style="font-weight:600;color:var(--fg)">.claude/agents</span>에 역할 파일 열 개',
        { x: XL + 2, y: top + r1 + RG + r2 + FOOT_GAP, size: 30, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.3);
      this.lead.render(t, 0.75);
      this.lead.busy(t, t > 0.95 && t < 2.3);   // 리더가 일을 나눠 주는 동안만
      this.groups.forEach((g, i) => {
        const st = 1.0 + i * 0.24;
        g.link.render(t, st, 0.45);
        K.rise(g.card, t, st + 0.18, { from: 0.96, blur: 0, y: 0, x: g.right ? -18 : 18, dur: 0.5 });
        K.rise(g.nm, t, st + 0.26, { y: 14, blur: 0, dur: 0.45 });
        g.chips.forEach((c, j) => K.pop(c, t, st + 0.34 + j * 0.06));
      });
      // 네 묶음이 모두 나온 뒤 판정 담당 칩 둘에 테두리(들어올 때 한 번, 강조 클릭 없음)
      this.rings.forEach((r, i) => r.render(t, 2.45 + i * 0.12));
      K.rise(this.foot, t, 2.5, { y: 16 });
    },
  });

  // 5. flow · 세로 흐름. 왼쪽 열에 큰 제목(「두 군데」에 사람 색), 오른쪽에 위에서 아래로 그어지는 굵은 축과 일곱 단계.
  //    「구성안」·「스타일 시안」만 큰 사람 색 네모 + 「사람이 확인」 표식 + 큰 이름, 나머지는 축 위의 작은 에이전트 색 점과 이름.
  //    축 끝이 닿는 순간 그 단계가 켜진다
  DECK.slide({
    id: 'c6-two-checks', title: '사람이 확인하는 곳은 두 군데입니다', chapter: CH, layout: 'flow', theme: 'paper',
    notes: '일의 순서는 이렇습니다. 사람이 중간에 확인하는 곳은 두 군데뿐입니다. 장 구성을 정한 구성안, 그리고 실제 이미지가 들어간 스타일 시안입니다. 나머지 단계는 끝난 뒤 결과만 알려 줍니다. 5장에서 맡기기 전에 적을 것으로 본 「사람이 확인할 시점」을 이렇게 정했습니다.\n[출처] lecture-deck-orchestrator SKILL.md(현재 판과 수정 전 사본), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '사람이<br>확인하는 곳은<br><b class="t-human">두 군데</b>입니다', { x: 120, y: 0, w: 760, size: 104, lh: 1.14 });
      middle(this.hd.el, 530);
      const ST = [['조사'], ['구성안', true], ['스토리보드와 아트 디렉션'], ['스타일 시안', true], ['시범 제작'], ['본 제작'], ['검수와 마감']];
      const TX = 990;
      let yy = 70;
      this.ys = ST.map(([, hu]) => { const sz = hu ? 220 : 102; const c = yy + sz / 2; yy += sz; return c; });
      const sv = K.svg(el);
      this.track = K.path(sv, `M${TX},${this.ys[0]} L${TX},${this.ys[this.ys.length - 1]}`, { stroke: 'var(--fg3)', width: 6 });
      this.st = ST.map(([lab, hu], i) => {
        const cy = this.ys[i];
        if (hu) {
          const SZ = 164, LX = TX + SZ / 2 + 40;
          const sq = K.node(el, { x: TX, y: cy, size: SZ, kind: 'human', icon: K.icon('check', { size: 82, color: '#fff', stroke: 2.6 }) });
          const chip = K.chip(el, `<span style="display:inline-flex;margin-right:10px">${K.icon('user', { size: 30, stroke: 2.4 })}</span>사람이 확인`,
            { x: LX, y: 0, size: 30, bg: '#FFFFFF', color: 'var(--human-text)', style: { fontWeight: 750, display: 'inline-flex', alignItems: 'center', padding: '.34em .9em' } });
          const nm = K.text(el, lab, { x: LX, y: 0, size: 64, weight: 800, ls: -0.045, lh: 1.1, style: { whiteSpace: 'nowrap' } });
          const tot = chip.offsetHeight + 14 + nm.offsetHeight, top = Math.round(cy - tot / 2);
          chip.style.top = top + 'px'; nm.style.top = top + chip.offsetHeight + 14 + 'px';
          return { hu: true, sq, chip, nm };
        }
        const dot = h('div', 'a', el);
        css(dot, { left: TX - 24 + 'px', top: cy - 24 + 'px', width: '48px', height: '48px', borderRadius: '50%', background: 'var(--agent)', boxShadow: '0 0 0 10px var(--paper)' });
        const nm = middle(K.text(el, lab, { x: TX + 66, y: 0, size: 38, weight: 700, ls: -0.03, style: { whiteSpace: 'nowrap' } }), cy);
        return { hu: false, dot, nm };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      // 축이 위에서부터 그어지고, 축 끝이 닿는 순간 그 단계가 켜진다
      const A = 0.5, D = 1.8, Y0 = this.ys[0], Y1 = this.ys[this.ys.length - 1];
      this.track.render(t, A, D, ease.linear);
      this.st.forEach((s, i) => {
        const at = A + (D * (this.ys[i] - Y0)) / (Y1 - Y0);
        if (s.hu) {
          s.sq.render(t, at - 0.06);
          K.pop(s.chip, t, at + 0.1);
          K.rise(s.nm, t, at + 0.16, { x: -24, y: 0, blur: 0, dur: 0.45 });
        } else {
          K.pop(s.dot, t, at);
          K.rise(s.nm, t, at + 0.08, { x: -18, y: 0, blur: 0, dur: 0.4 });
        }
      });
    },
  });

  // 6. table · 회색 카드 안의 두 열 표(네 행). 오른쪽 열은 옅은 사람 색 면, 머리에 사람 표식. 행이 위에서부터 물음 → 답 순서로 나타난다
  DECK.slide({
    id: 'c6-asked', title: '에이전트가 묻고, 사람이 정했습니다', chapter: CH, layout: 'table', theme: 'white',
    notes: '에이전트는 조사를 마친 뒤와 구성안을 보여 준 뒤, 사람만 답할 수 있는 것을 물었습니다. 이야기를 어떤 순서로 할지, 이 자료를 만든 과정을 어디까지 보일지, 남의 사례를 어디까지 쓸지, 실습 파일을 어떻게 나눌지입니다. 답은 브리프에 더해져 다음 단계의 에이전트가 읽는 기준이 되었습니다. 오늘 강의에 개인의 작업기가 없는 것도 이 답 때문입니다.\n[출처] 강의 브리프 「조사 뒤 사용자가 정한 것」·「구성안 확인에서 사용자가 정한 것」 · 구성안 9절 「사용자 확인 결과와 남은 확인」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '에이전트가 묻고, 사람이 정했습니다', { x: 120, y: 80, size: 76 });
      const X = 120, Y = 222, W = 1680, HH = 92, RH = 156, H = HH + RH * 4 + 20, RX = X + 660;
      this.card = K.card(el, { x: X, y: Y, w: W, h: H, pad: 0, r: 36, shadow: 0, bg: 'var(--card)' });
      this.panel = h('div', 'a', el);
      css(this.panel, { left: RX + 'px', top: Y + 14 + 'px', width: X + W - 14 - RX + 'px', height: H - 28 + 'px', borderRadius: '26px', background: 'var(--human-soft)' });
      this.hL = K.text(el, `${K.mark('agent', 22)}물은 것`, { x: X + 52, y: Y + 30, size: 28, weight: 750, color: 'var(--fg2)' });
      this.hR = K.text(el, `${K.mark('human', 22)}사람이 정한 것`, { x: RX + 46, y: Y + 30, size: 28, weight: 750, color: 'var(--fg2)' });
      const D = [
        ['이야기의 줄거리', '발표자가 실제로 걸어온 순서', '가상 인물은 세우지 않음'],
        ['이 강의 자료를 만든 기록', '과정은 보이고, 호출 수·시간·비용 같은 수치는 빼기'],
        ['개인이 주인공인 남의 사례', '쓰지 않음', '회사·기관의 사례와 발표자 사례만'],
        ['실습 파일', '공개 GitHub 저장소로 나눔'],
      ];
      this.rows = D.map(([q, a, sub], i) => {
        const y = Y + HH + i * RH, cy = y + RH / 2;
        const rule = h('div', 'rule', el);
        css(rule, { left: X + 36 + 'px', top: y - 1 + 'px', width: W - 72 + 'px' });
        const L = middle(K.text(el, q, { x: X + 52, y: 0, w: 560, size: 38, weight: 750, ls: -0.035, lh: 1.3 }), cy);
        const R = middle(K.text(el, `<div>${a}</div>` + (sub ? `<div style="margin-top:8px;font-size:30px;font-weight:600;color:var(--fg2);letter-spacing:-0.02em">${sub}</div>` : ''),
          { x: RX + 46, y: 0, w: X + W - RX - 100, size: 38, weight: 700, ls: -0.035, lh: 1.3 }), cy);
        return { rule, L, R };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.98, blur: 0, y: 30 });
      K.wipe(this.panel, t, 0.6, { dir: 'down', dur: 0.6, r: 26 });
      K.rise(this.hL, t, 0.7, { y: 12, blur: 0, dur: 0.4 });
      K.rise(this.hR, t, 0.78, { y: 12, blur: 0, dur: 0.4 });
      this.rows.forEach((r, i) => {
        const st = 0.95 + i * 0.3;
        r.rule.style.opacity = prog(t, st - 0.05, 0.3).toFixed(3);
        K.rise(r.L, t, st, { y: 20, dur: 0.5 });
        K.rise(r.R, t, st + 0.14, { x: -24, y: 0, dur: 0.5 });
      });
    },
  });

  // 7. file-tree · 왼쪽에 어두운 카드 하나, 그 안에 폴더 나무를 터미널 글꼴로(가지는 상자 그림 글자). 줄이 위에서부터 한 줄씩 펼쳐지고,
  //    카드 오른쪽 바깥 열에 그 줄의 설명이 회색으로 따라 나온다. 줄은 모두 같은 색, deck/storyboard/ 아래 ch00.md … ch07.md 만 흐리게
  DECK.slide({
    id: 'c6-files', title: '일은 모두 폴더에 파일로 남습니다', chapter: CH, layout: 'file-tree', theme: 'paper',
    notes: '에이전트가 만든 결과는 모두 이 폴더에 파일로 남습니다. 조사 노트와 출처표, 구성안, 장마다 하나씩인 스토리보드가 있습니다. 4장에서 본 것처럼, 대화가 끝나도 새로 부른 에이전트가 이 파일을 읽고 이어 갑니다. 지금 이 화면도 deck/storyboard/ch06.md의 한 항목에서 나왔습니다.\n[출처] 이 강의 프로젝트 폴더 구조, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '일은 모두 폴더에 파일로 남습니다', { x: 120, y: 80, size: 76 });
      const T = [
        ['', '_workspace/'],
        ['├── ', '00_input/brief.md', '브리프'],
        ['├── ', '01_research/', '조사 노트와 출처표'],
        ['└── ', '02_design/', '구성안과 사실 대조 결과'],
        ['', 'deck/'],
        ['├── ', 'storyboard/', '장마다 스토리보드 한 파일'],
        ['│   └── ', 'ch00.md … ch07.md', null, true],
        ['└── ', 'slides/', '슬라이드 코드'],
        ['', 'films/', '영상'],
      ];
      const X = 120, Y = 212, W = 900, LH = 70;
      this.card = K.card(el, { x: X, y: Y, w: W, pad: 0, r: 30, shadow: 2, bg: 'var(--code-bg)', style: { overflow: 'hidden' } });
      const bar = h('div', '', this.card);
      css(bar, { height: '58px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 28px', borderBottom: '2px solid rgba(255,255,255,.08)' });
      for (let i = 0; i < 3; i++) { const d = h('span', '', bar); css(d, { width: '14px', height: '14px', borderRadius: '50%', background: 'var(--code-dot)' }); }
      const body = h('div', 'mono', this.card);
      css(body, { padding: '26px 44px 32px', fontSize: '40px', whiteSpace: 'pre' });
      this.lines = T.map(([br, name, desc, dim]) => {
        const r = h('div', '', body, `<span style="color:var(--code-dim)">${br}</span><span style="font-weight:${br ? 600 : 700};color:${dim ? 'var(--code-dim)' : 'var(--code-fg)'}">${name}</span>`);
        css(r, { height: LH + 'px', lineHeight: LH + 'px' });
        return { r, desc };
      });
      // 설명: 카드 오른쪽 바깥에서 그 줄의 높이에 맞춘다(카드 가장자리에서 짧은 표식이 이어진다)
      const DX = X + W + 44;
      this.descs = this.lines.map(L => {
        if (!L.desc) return null;
        const p = K.pos(L.r, el);
        return middle(K.text(el, `<span style="flex:none;width:30px;height:5px;border-radius:3px;background:var(--fg3)"></span><span>${L.desc}</span>`,
          { x: DX, y: 0, size: 38, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '22px', whiteSpace: 'nowrap' } }), p.y + p.h / 2);
      });
      this.T0 = i => 0.7 + i * 0.13;
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.35, { from: 0.97, blur: 0, y: 40 });
      this.lines.forEach((L, i) => {
        const st = this.T0(i);
        K.wipe(L.r, t, st, { dir: 'left', dur: 0.35 });
        if (this.descs[i]) K.rise(this.descs[i], t, st + 0.14, { x: -20, y: 0, dur: 0.45 });
      });
    },
  });

  // 8. compare · 왼쪽 위 모서리(왼쪽·위 끝)에 닿는 장면 판(형광펜으로 원고와 원문을 맞춰 보는 손), 그 오른쪽에 두 줄 제목.
  //    아래 줄에 흰 카드 두 장(왼쪽 회색 머리띠 「고치기 전」, 오른쪽 에이전트 색 머리띠 「고친 뒤」). 그 사이의 판정 카드(경고 색 테두리)는
  //    두 카드보다 한 단 올려 두어, 흐름이 판정에서 한 번 멈췄다가 내려가는 모양으로 읽히게 한다.
  //    두 카드의 말한 주체 라벨(「저장소 설명」 ↔ 「발표자 설명」)은 같은 자리에 46px로 크게 두어 바뀐 곳이 라벨임을 보인다.
  //    판정 카드 오른쪽에서 나와 「고친 뒤」 카드 머리로 꺾여 내려가는 화살표, 그 가로 구간 위에 「구성 담당이 고침」 칩(강조 전부터).
  //    왼쪽 → 가운데 → 화살표와 칩 → 오른쪽 순서. 강조: 「저장소 설명」에 경고 색 취소선, 판정 줄 두 줄에 형광펜
  DECK.slide({
    id: 'c6-factcheck', title: '문장마다 출처와 맞춰 봅니다', chapter: CH, layout: 'compare', theme: 'white', steps: 1,
    notes: '사실 대조 담당은 스토리보드의 문장을 출처표와 원문에 하나씩 맞춰 봅니다. 3장에서 보신 논문 인용 슬라이드도 처음에는 이렇게 틀렸습니다. 구성 담당은 저장소에 없는 문장을 저장소 설명으로 적었는데, 사실 대조 담당이 저장소와 논문 본문을 모두 찾아보고 그런 문장이 없다고 판정했습니다.\n[강조] 고치는 일은 판정한 쪽이 아니라 스토리보드를 쓴 쪽이 했습니다.\n[출처] lecture-deck-orchestrator SKILL.md 「팀」과 .claude/agents/ 파일 열 개 · revfactory/harness-paper README.md와 harness-engineering-survey-2026.md(2026-07-02) · 사실 대조 결과 factcheck_ch03.md(1·2회차)와 3장 스토리보드, ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_factcheck.webp', { x: 0, y: 0, w: 800, h: 534, r: '0 0 56px 0' });
      this.hd = K.headline(el, '문장마다<br>출처와 맞춰 봅니다', { x: 900, y: 0, w: 920, size: 84, lh: 1.16 });
      middle(this.hd.el, 262);

      const XL = 120, WL = 520, XM = 710, WM = 410, XR = 1170, WR = 670;
      const head = (inner, bg, color) => `<div style="height:74px;background:${bg};display:flex;align-items:center;gap:14px;padding:0 34px;font-size:34px;font-weight:800;letter-spacing:-0.035em;color:${color};white-space:nowrap">${inner}</div>`;
      // 말한 주체 라벨: 두 카드에서 같은 자리·같은 크기
      const who = (s) => `<div style="line-height:1"><span class="who" style="display:inline-block;font-size:46px;font-weight:800;letter-spacing:-0.04em;color:var(--fg);line-height:1.2">${s}</span></div>`;
      const txt = (s, mt) => `<div style="margin-top:${mt}px;font-size:32px;font-weight:550;line-height:1.46;letter-spacing:-0.03em;color:var(--fg)">${s}</div>`;
      const body = (html) => `<div style="padding:28px 34px 34px">${html}</div>`;
      const mkCard = (x, w, html) => K.card(el, { x, y: 0, w, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF', style: { overflow: 'hidden' }, html });
      this.L = mkCard(XL, WL, head(`고치기 전<span style="margin-left:auto;font-size:26px;font-weight:650;color:var(--fg2);letter-spacing:-0.02em">3장 논문 인용 슬라이드</span>`, '#ECE9E3', 'var(--fg)') +
        body(who('저장소 설명') + txt('논문이 있는지만 확인했고<br>내용 해석까지 보장하지는 않습니다', 16)));
      this.R = mkCard(XR, WR, head(`${dotMark(22)}고친 뒤`, 'var(--agent-soft)', 'var(--agent-text)') +
        body(who('발표자 설명') + txt('확인한 것은 논문이 실제로 있는지까지입니다', 16) + txt('내용을 바르게 옮겼는지는 따로 봅니다', 10)));
      const Hc = Math.max(this.L.offsetHeight, this.R.offsetHeight);
      const Y = 1004 - Hc;
      [this.L, this.R].forEach(c => { c.style.height = Hc + 'px'; c.style.top = Y + 'px'; });

      this.M = K.card(el, { x: XM, y: 0, w: WM, pad: 0, r: 28, shadow: 2, bg: '#FFFFFF', style: { boxShadow: 'inset 0 0 0 4px var(--warn), var(--shadow-2)', padding: '28px 32px 32px' },
        html: `<div style="display:flex;align-items:center;gap:12px;font-size:28px;font-weight:700;color:var(--fg2);letter-spacing:-0.02em;white-space:nowrap">${dotMark(20)}사실 대조 담당의 판정</div>` +
          `<div class="t-warn" style="display:flex;align-items:center;margin-top:14px;font-size:46px;font-weight:800;letter-spacing:-0.04em">${K.mark('warn', 42)}수정 필요</div>` +
          `<div style="margin-top:18px;font-size:32px;font-weight:700;line-height:1.55;letter-spacing:-0.03em;color:var(--fg)"><b class="m1" style="font-weight:700">저장소에 없는 문장을</b><br><b class="m2" style="font-weight:700">저장소 설명으로 적음</b></div>` });
      // 판정 카드는 두 카드보다 한 단 위
      const Mt = Y - 116, Hm = this.M.offsetHeight;
      this.M.style.top = Mt + 'px';

      // 왼쪽 → 가운데: 두 카드가 겹치는 높이의 가운데에 작은 화살표
      const ay = Math.round((Y + Math.min(Y + Hc, Mt + Hm)) / 2);
      this.a1 = middle(K.text(el, K.icon('arrow', { size: 44, stroke: 2.6 }), { x: Math.round((XL + WL + XM) / 2 - 22), y: 0, color: 'var(--fg3)', lh: 0 }), ay);

      // 가운데 → 오른쪽: 판정 카드의 오른쪽에서 나와 가로로 건너 「고친 뒤」 머리띠로 꺾여 내려가는 선. 가로 구간 가운데에 칩
      const sv = K.svg(el);
      const x0 = XM + WM + 8, yh = Mt + 48, x3 = XR + 400, y3 = Y - 10, rr = 20;
      this.arc = K.path(sv, `M${x0},${yh} L${x3 - rr},${yh} Q${x3},${yh} ${x3},${yh + rr} L${x3},${y3}`, { stroke: 'var(--fg3)', width: 5, arrow: 18 });
      this.fix = K.chip(el, '구성 담당이 고침', { x: 0, y: 0, size: 29, dot: 'agent', bg: '#FFFFFF', border: '3px solid var(--line)', shadow: false, style: { fontWeight: 750 } });
      css(this.fix, { left: Math.round((x0 + x3 - rr) / 2 - this.fix.offsetWidth / 2) + 'px', top: Math.round(yh - this.fix.offsetHeight / 2) + 'px' });

      // 강조 표시
      this.st = strike(this.L.querySelector('.who'), { w: 6 });
      this.mk1 = K.marker(this.M.querySelector('.m1'));
      this.mk2 = K.marker(this.M.querySelector('.m2'));
    },
    render(t, S) {
      this.ph.render(t, 0, { dir: 'down', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.4);
      K.rise(this.L, t, 0.9, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.a1, t, 1.25, { x: -16, y: 0, blur: 0, dur: 0.4 });
      K.rise(this.M, t, 1.35, { from: 0.94, blur: 0, y: 24, dur: 0.5 });
      this.arc.render(t, 1.8, 0.55);
      K.pop(this.fix, t, 1.95);
      K.rise(this.R, t, 2.15, { from: 0.97, blur: 0, y: 30 });
      this.st.render(S(1), 0.1);
      this.mk1.render(S(1), 0.3);
      this.mk2.render(S(1), 0.5);
    },
  });

  // 9. quote · ink. 제목은 위쪽에 작게, 큰 따옴표, 인용 두 문장을 크게(산세리프 700), 아래에 담당 이름 한 줄
  DECK.slide({
    id: 'c6-critic', title: '만든 과정을 모르는 에이전트가 화면만 보고 판정합니다', chapter: CH, layout: 'quote', theme: 'ink',
    notes: '비평 담당은 만든 과정을 모르는 채로, 촬영한 화면만 보고 판정합니다. 첫 버전 전체를 본 비평 담당은 제목이 「나눠서 얻은 것」처럼 주제어뿐인 슬라이드가 많아서, 제목만 이어 읽으면 이야기가 끊긴다고 적었습니다. 첫 버전에도 제목은 주장으로 쓰라는 지침이 있었습니다. 그런데 화면에서는 주제어로 줄어든 곳이 많았고, 이 차이는 화면만 본 비평 담당이 찾아냈습니다.\n[출처] 첫 제작본 전체 검토 review_whole.md 요약 2(2026-11-28) · 첫 제작본 화면 deck/qa/all/full/ · lecture-storyboard·deck-review SKILL.md(수정 전 사본 대 현재), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '만든 과정을 모르는 에이전트가 화면만 보고 판정합니다', { x: 120, y: 96, size: 52 });
      // 큰 따옴표: 굵은 글꼴의 “ 는 기울어진 막대 둘로 보여 SVG 로 그린다
      const qp = 'M4,98 L4,58 C4,28 20,9 50,2 L55,17 C36,24 27,36 27,50 L54,50 L54,98 Z';
      this.qm = K.text(el, `<svg width="150" height="118" viewBox="0 0 132 104"><path d="${qp}" fill="var(--fg3)"/><path d="${qp}" transform="translate(74 0)" fill="var(--fg3)"/></svg>`, { x: 120, y: 246, lh: 0 });
      this.q1 = K.headline(el, '화면 제목이 주제어인 슬라이드가 약 65장이다.', { x: 120, y: 420, w: 1680, size: 72, lh: 1.34, weight: 700, mode: 'word' });
      this.q2 = K.headline(el, '화면 제목만 이어 읽으면 3장 후반, 4장, 6장에서<br>주장이 이어지지 않는다.', { x: 120, y: 556, w: 1680, size: 72, lh: 1.34, weight: 700, mode: 'word' });
      this.by = K.text(el, `${dotMark(24)}<span>첫 버전 전체 검토 · 비평 담당</span>`, { x: 122, y: 846, size: 34, weight: 650, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '16px' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.qm, t, 0.4, { y: 30, blur: 0, dur: 0.5 });
      this.q1.render(t, 0.6, { each: 0.07 });
      this.q2.render(t, 1.3, { each: 0.06 });
      K.rise(this.by, t, 2.3, { x: -20, y: 0 });
    },
  });

  // 10. doc · 위쪽 두 줄 제목, 흰 문서 카드 두 장을 오른쪽으로 비켜 겹쳐 쌓는다(위 카드가 먼저).
  //     카드마다 파일 경로, 회색 주석 한 줄, 굵은 disallowedTools 줄. 강조: 두 disallowedTools 줄에 테두리, 나머지는 흐리게
  DECK.slide({
    id: 'c6-no-edit', title: '판정하는 두 담당에게는 고치는 도구를 주지 않았습니다', chapter: CH, layout: 'doc', theme: 'white', steps: 1,
    notes: '사실 대조 담당과 비평 담당의 정의 파일입니다. 두 파일 모두 파일을 고치는 Edit 도구를 뺐습니다. 4장에서 본 「판단하는 쪽에는 고칠 권한을 주지 않는다」를 정의 파일 한 줄로 정한 것입니다.\n[강조] Write와 Bash 같은 다른 도구는 남아 있습니다. 그래서 결과 파일에만 쓰라는 것은 정의에 지침으로 적었습니다. 도구로 막은 것과 지침으로 정한 것이 함께 있습니다.\n[출처] .claude/agents/fact-checker.md, deck-critic.md(lecture-deck-orchestrator SKILL.md 「팀」과 .claude/agents/ 파일 열 개), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '판정하는 두 담당에게는<br>고치는 도구를 주지 않았습니다', { x: 120, y: 72, size: 72, lh: 1.18 });
      const mk = (x, y, name, cm) => {
        const d = K.doc(el, { x, y, w: 1560, h: 300, name, nameSize: 32, size: 30, bg: '#FFFFFF', lines: [
          `<span class="mono" style="color:var(--fg2);letter-spacing:0">${cm}</span>`,
          `<span class="mono dt" style="display:inline-block;font-size:42px;font-weight:700;color:var(--fg);letter-spacing:0">disallowedTools: Edit, NotebookEdit</span>`,
        ] });
        css(d.el.firstChild, { padding: '24px 40px' });
        css(d.body, { padding: '24px 40px 30px' });
        css(d.rows[1], { marginTop: '12px' });
        d.el.style.height = 'auto';
        return d;
      };
      this.A = mk(120, 316, '.claude/agents/fact-checker.md', '# Edit를 뺀다: 검증 담당이 스토리보드를 직접 고치면 누가 무엇을 근거로 바꿨는지 남지 않는다.');
      this.B = mk(240, 316 + this.A.el.offsetHeight + 40, '.claude/agents/deck-critic.md', '# Edit를 뺀다: 비평 담당이 제작물을 직접 고치면 만든 사람과 판정하는 사람이 섞인다.');
      this.fA = K.focus(el, { target: this.A.rows[1].querySelector('.dt'), pad: 16, r: 22 });
      this.fB = K.focus(el, { target: this.B.rows[1].querySelector('.dt'), pad: 16, r: 22 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.A.render(t, 0.5, { each: 0.12, y: 40 });
      this.B.render(t, 1.15, { each: 0.12, y: 40 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      fade([this.hd.el, this.A.el.firstChild, this.B.el.firstChild], e, 0.4);
      K.dim([this.A.rows[0], this.B.rows[0]], e, 0.4);
      this.fA.render(S(1), 0.05);
      this.fB.render(S(1), 0.12);
    },
  });
})();
