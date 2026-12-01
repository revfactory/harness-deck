/* 6장 파트 2 · 첫 버전은 버렸습니다 (deck/storyboard/ch06.md 「## 파트 ch06_p2」)
 * 촬영: node deck/tools/shoot.mjs --unit ch06_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch06_p2 --match 'c6-first-gallery|c6-evolve|c6-memory|c6-before-after' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '6장 이 강의 자료를 팀으로 만들다';
  const CHK = '2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 요소를 y 가운데에 맞춘다
  const middle = (n, cy) => { n.style.top = Math.round(cy - n.offsetHeight / 2) + 'px'; return n; };
  // 아이콘 하나를 정확한 크기의 상자에 담는다(글자 줄 높이에 끌려 위치가 어긋나지 않게)
  const ico = (parent, name, o) => {
    const n = h('div', 'a', parent, K.icon(name, { size: o.size, stroke: o.stroke }));
    css(n, { left: o.x + 'px', top: (o.y ?? 0) + 'px', width: o.size + 'px', height: o.size + 'px', display: 'flex', color: o.color || 'var(--fg3)', ...(o.style || {}) });
    n.firstChild.style.verticalAlign = '0';
    return n;
  };
  // 인쇄한 낱장처럼 흰 테두리를 두른 슬라이드 한 장. 놓일 때 왼쪽 아래에서 미끄러져 들어와 기울기가 자리 잡는다
  const sheet = (parent, src, o) => {
    const wrap = h('div', 'a', parent);
    css(wrap, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: Math.round((o.w - 20) * 9 / 16 + 20) + 'px', padding: '10px', boxSizing: 'border-box',
      background: '#FFFFFF', borderRadius: '16px', boxShadow: 'var(--shadow-2)', transformOrigin: '50% 60%', opacity: 0 });
    const im = DECK.img(src);
    wrap.appendChild(im);
    css(im, { width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '7px' });
    return {
      el: wrap,
      render(t, start) {
        const p = prog(t, start, 0.62, ease.snap);
        css(wrap, { opacity: clamp(p * 1.8).toFixed(3),
          transform: `translate(${((1 - p) * -80).toFixed(1)}px, ${((1 - p) * 70).toFixed(1)}px) rotate(${lerp(o.rot - 3, o.rot, p).toFixed(2)}deg) scale(${lerp(1.03, 1, p).toFixed(4)})` });
        return p;
      },
    };
  };

  // 1. gallery · 첫 버전 낱장 세 장이 왼쪽부터 하나씩 기울어진 채 겹쳐 놓인다(작게). 아래쪽에 제목 한 줄과 분량 한 줄.
  //    노트가 예로 드는 둘째 낱장(어두운 바탕의 영어 원문)을 가운데에 조금 크게, 맨 위에 둔다. 양옆 낱장은 그 아래로 들어가
  //    셋째 낱장이 둘째 낱장의 문장을 가리지 않는다(셋째는 둘째 아래에서 오른쪽으로 빠져나오며 놓인다)
  DECK.slide({
    id: 'c6-first-gallery', title: '첫 버전은 논문 그림 형식으로 만든 화면이었습니다', chapter: CH, layout: 'gallery', theme: 'paper',
    notes: '이것이 이 강의의 첫 버전입니다. 슬라이드 258장과 영상 7편을 만들었습니다. 화면 한 장을 논문에 싣는 그림 형식으로 만들자는 방향이었고, 수치나 인용이 있는 장에는 아래에 근거를 적는 줄을 두었습니다. 두 번째 장처럼 어두운 바탕에 영어 원문을 크게 놓은 화면도 여러 장이었습니다.\n[출처] 첫 제작본 manifest.json · 첫 제작본 화면 deck/qa/all/full/ · art-direction.md와 motion-deck SKILL.md(수정 전 사본 대 현재) · 첫 제작본 전체 검토 review_whole.md · 첫 제작본 1장 스토리보드와 낱장 006·015·222, ' + CHK,
    setup(el) {
      const WS = 560, WM = 660;
      // DOM 순서가 쌓이는 순서다: 왼쪽, 오른쪽을 먼저 만들고 가운데를 맨 위에. 등장은 왼쪽 → 가운데 → 오른쪽
      // 오른쪽 낱장은 제목 줄(「문서 작성 · …」)의 첫 글자가 가운데 낱장에 가리지 않게 조금 오른쪽으로 둔다
      const L = sheet(el, 'assets/shots/c6_first_006.jpg', { x: 120, y: 262, w: WS, rot: -3.6 });
      const Rr = sheet(el, 'assets/shots/c6_first_222.jpg', { x: 1252, y: 272, w: WS, rot: 2.2 });
      const M = sheet(el, 'assets/shots/c6_first_015.jpg', { x: 960 - WM / 2, y: 196, w: WM, rot: -1.2 });
      this.sh = [L, M, Rr];
      this.hd = K.headline(el, '첫 버전은 논문 그림 형식으로 만든 화면이었습니다', { x: 120, y: 724, size: 76, style: { whiteSpace: 'nowrap' } });
      this.sub = K.text(el, '슬라이드 <b style="color:var(--fg);font-weight:800">258장</b> · 영상 <b style="color:var(--fg);font-weight:800">7편</b>',
        { x: 122, y: 844, size: 40, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.sh.forEach((s, i) => s.render(t, 0.12 + i * 0.3));
      this.hd.render(t, 1.0);
      K.rise(this.sub, t, 1.55, { y: 20 });
    },
  });

  // 2. quote · 왼쪽 6할에 인용 두 줄을 크게(한 줄씩), 오른쪽 4할은 가장자리에 닿는 세로 장면 판
  DECK.slide({
    id: 'c6-verdict', title: '첫 버전을 본 평은 두 줄이었습니다', chapter: CH, layout: 'quote', theme: 'peach',
    notes: '첫 버전을 본 사용자의 평은 이 두 줄이었습니다. 클로드 코드를 처음 보는 사람에게는 어렵고, 번역투 문장이 많고, 화면이 딱딱해서 AI가 만든 것이 바로 보인다는 것입니다. 사용자는 고쳐 쓰는 대신 전부 다시 만들자고 했습니다.\n[출처] 강의 브리프 「전달 원칙(2026-11-29 재작업 요청)」 · 프로젝트 CLAUDE.md 변경 이력, ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_verdict.webp', { x: 1152, y: 0, w: 768, h: 1080, r: '56px 0 0 56px', pos: '28% 50%' });
      const T = 214;
      this.hd = K.headline(el, '첫 버전을 본 평은 두 줄이었습니다', { x: 120, y: T, size: 52 });
      // 여는 괄호 「 의 폭만큼 둘째 줄을 들여 글자 머리를 맞춘다
      const probe = K.text(el, '「', { x: 0, y: 0, size: 84, weight: 800, ls: -0.045, style: { visibility: 'hidden' } });
      const ind = probe.offsetWidth;
      probe.remove();
      const Q = [['「이해하기 어렵고', '번역투가 많다」'], ['「딱딱하고 누가 봐도', 'AI로 만든 슬라이드」']];
      this.q = Q.map((lines, k) => lines.map((L, j) => K.text(el, L, { x: 120 + (j ? ind : 0), y: T + 164 + k * 272 + j * 98, size: 84, weight: 800, ls: -0.045, lh: 1.15, style: { whiteSpace: 'nowrap' } })));
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.3);
      this.q.forEach((lines, k) => lines.forEach((n, j) => K.rise(n, t, 0.8 + k * 0.6 + j * 0.1, { y: 34 })));
    },
  });

  // 3. compare · 위쪽 두 줄 제목, 가로로 긴 카드 두 장(흰 바탕 테마의 옅은 회색 카드 --card)을 위아래로. 카드 왼쪽 띠에 이름(첫 버전은 회색, 지금은 진한 띠).
  //    세 낱말을 같은 칸(1·2·3번째 자리)에 맞춰 위아래로 비교하게 하고, 낱말 사이 화살표가 차례로 그어진다. 아래 카드(지금)를 더 크게.
  //    강조: 아래 카드 전체에 테두리, 위 카드는 흐리게
  DECK.slide({
    id: 'c6-order', title: '정의부터 내놓으면 처음 보는 사람은 이해하기 어렵습니다', chapter: CH, layout: 'compare', theme: 'white', steps: 1,
    notes: '첫 버전은 정의와 근거부터 내놓았습니다. 처음 보는 분은 이 도구로 무엇을 할 수 있는지 알기 전에 용어부터 듣게 됩니다.\n[강조] 그래서 순서를 바꿨습니다. 실제로 일하는 장면을 먼저 보이고, 그 장면에 쓰인 기능에 이름을 붙입니다. 2장이 CLAUDE.md의 정의가 아니라 같은 설명을 다시 치는 장면으로 시작한 것이 이 때문입니다.\n[출처] lecture-storyboard SKILL.md 「1. 구성안」 구성 판단 기준 · 첫 제작본 1장 스토리보드와 낱장 006·015·222, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '정의부터 내놓으면 처음 보는 사람은<br>이해하기 어렵습니다', { x: 120, y: 96, size: 72, lh: 1.18 });
      const X = 120, W = 1680, TAB = 290, SX = X + TAB + 72, SLOT = 440;
      const mk = (y, hh, dark, label, words, ex, wsz, exsz) => {
        const card = K.card(el, { x: X, y, w: W, h: hh, pad: 0, r: 36, shadow: dark ? 2 : 1, style: { overflow: 'hidden' } });
        const band = h('div', '', card, label);
        css(band, { position: 'absolute', left: 0, top: 0, bottom: 0, width: TAB + 'px', display: 'flex', alignItems: 'center', padding: '0 46px', boxSizing: 'border-box',
          fontSize: '40px', fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.25, background: dark ? 'var(--fg)' : '#E2DED6', color: dark ? '#FFFFFF' : 'var(--fg2)' });
        const ws = words.map((w, i) => K.text(el, w, { x: SX + i * SLOT, y: 0, size: wsz, weight: 800, ls: -0.045, lh: 1.15, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } }));
        const exEl = K.text(el, ex, { x: SX, y: 0, w: X + W - 64 - SX, size: exsz, weight: 550, lh: 1.5, ls: -0.02, color: 'var(--fg2)' });
        const wh = ws[0].offsetHeight, wy = Math.round(y + (hh - (wh + 22 + exEl.offsetHeight)) / 2);
        ws.forEach(n => { n.style.top = wy + 'px'; });
        exEl.style.top = wy + wh + 22 + 'px';
        return { card, band, ws, exEl, cy: wy + wh / 2 };
      };
      this.L = mk(334, 236, false, '첫 버전의<br>순서', ['정의', '근거', '사례'], '「CLAUDE.md는 세션을 시작할 때마다 읽히는 파일입니다」로 시작', 56, 32);
      this.R = mk(610, 290, true, '지금의<br>순서', ['장면', '막힌 곳', '기능의 이름'], '같은 설명을 매번 치던 사람이 파일 하나에 적자, 다음 대화부터 바로 일이 시작되는 장면으로 시작', 68, 34);
      const sv = K.svg(el);
      [this.L, this.R].forEach(g => {
        g.links = [0, 1].map(i => K.link(sv, [SX + i * SLOT + g.ws[i].offsetWidth + 26, g.cy], [SX + (i + 1) * SLOT - 30, g.cy], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: 16 }));
      });
      this.fc = K.focus(el, { target: this.R.card, pad: 16, r: 50, width: 6 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      [this.L, this.R].forEach((g, k) => {
        const st = 0.5 + k * 0.55;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 36 });
        g.ws.forEach((n, j) => {
          K.rise(n, t, st + 0.2 + j * 0.16, { y: 0, x: -20, dur: 0.45, blur: 0 });
          if (j < 2) g.links[j].render(t, st + 0.3 + j * 0.16, 0.3);
        });
        K.rise(g.exEl, t, st + 0.75, { y: 16 });
      });
      const e = prog(S(1), 0, 0.45, ease.swift);
      // 선(path)은 render 가 opacity 를 다시 쓰지 않으므로 매 프레임 1로 되돌린 뒤 흐리게 한다(K.dim 은 현재 값에 곱한다)
      this.L.links.forEach(l => { l.el.style.opacity = 1; });
      K.dim([this.L.card, ...this.L.ws, this.L.exEl, ...this.L.links.map(l => l.el), ...this.L.links.map(l => l.head)], e, 0.35);
      this.fc.render(S(1), 0.05);
    },
  });

  // 4. doc · 왼쪽 7할에 흰 문서 카드, 오른쪽 3할은 가장자리에 닿는 화면 판.
  //    카드 머리띠는 세 줄: 「사용자의 평과 요청 여덟 가지를」 / 「하네스 플러그인의 harness:evolve 스킬에 넘겨」(회색) 아래에 「고친 지침 가운데 넷」(굵게, 크게).
  //    셋째 줄이 아래 네 줄의 머리가 되어, 네 줄이 넘긴 요청이 아니라 고친 결과임이 읽힌다.
  //    네 줄은 고침 표식(연필 원) + 스킬 이름(터미널 글꼴, 굵게) + 고친 내용이 위에서부터 하나씩
  DECK.slide({
    id: 'c6-evolve', title: '슬라이드 대신 지침을 고쳤습니다', chapter: CH, layout: 'doc', theme: 'paper',
    notes: '고친 곳은 슬라이드가 아니었습니다. 사용자의 평과 요청 여덟 가지를 하네스 플러그인의 harness:evolve 스킬에 넘겨, 에이전트가 따르는 지침을 고쳤습니다. 스토리보드 지침에 번역투 점검을 넣고, 슬라이드 지침에 AI가 만든 티가 나는 화면의 특징을 금지 목록으로 넣었습니다. 5장의 책을 쓴 팀처럼, 실패를 지침 한 줄로 바꾼 것입니다.\n[출처] 이 강의 제작 세션 기록(리더 확인) · lecture-storyboard SKILL.md 「쉬운 말과 번역투 점검」 · motion-deck SKILL.md, deck-review SKILL.md(수정 전 사본 대 현재) · chapter-film SKILL.md, narration-audio SKILL.md(수정 전 사본 대 현재) · lecture-storyboard·deck-review SKILL.md(수정 전 사본 대 현재), ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_evolve.webp', { x: 1344, y: 0, w: 576, h: 1080, r: '56px 0 0 56px', pos: '18% 50%' });
      this.hd = K.headline(el, '슬라이드 대신 지침을 고쳤습니다', { x: 120, y: 72, size: 72 });
      const X = 120, Y = 194, W = 1140, PX = 56, TX = X + PX + 88;
      this.card = K.card(el, { x: X, y: Y, w: W, h: 100, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF', style: { overflow: 'hidden' } });
      const band = h('div', '', this.card, '');
      // 스킬 이름은 머리띠 위의 흰 칩 안에 터미널 글꼴로
      const cmd = '<span class="mono" style="display:inline-block;font-size:0.92em;font-weight:700;color:var(--fg);background:#FFFFFF;border-radius:12px;padding:0.1em 0.42em;margin:0 0.12em;box-shadow:0 1px 0 rgba(26,29,36,.06)">harness:evolve</span>';
      const gray = { x: X + PX, y: 0, size: 34, weight: 600, ls: -0.03, lh: 1.3, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } };
      this.h1 = [K.text(el, '사용자의 평과 요청 여덟 가지를', gray), K.text(el, `하네스 플러그인의 ${cmd} 스킬에 넘겨`, gray)];
      this.h2 = K.text(el, '고친 지침 가운데 넷', { x: X + PX, y: 0, size: 48, weight: 800, ls: -0.04, lh: 1.15, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
      let hy = Y + 32;
      this.h1.forEach(n => { n.style.top = hy + 'px'; hy += n.offsetHeight + 2; });
      this.h2.style.top = hy + 8 + 'px';
      const bandH = hy + 8 + this.h2.offsetHeight + 32 - Y;
      css(band, { height: bandH + 'px', background: 'var(--bubble)' });
      const R = [
        ['lecture-storyboard', '「쉬운 말과 번역투 점검」 절을 더함'],
        ['motion-deck', '「누가 봐도 AI가 만든 화면」 특징 다섯 가지를 금지'],
        ['deck-review', '화면을 판정하는 기준을 클로드 코드를 처음 보는 사람으로 바꿈'],
        ['chapter-film', '장 영상을 20~30초로 줄임'],
      ];
      // 줄 간격: 카드 아래 끝이 y 1000 을 넘지 않게(머리띠가 세 줄이 되어 높아졌다)
      const y0 = Y + bandH + 38, P = Math.min(136, Math.floor((1000 - 46 - 92 - y0) / 3));
      this.rows = R.map(([nm, tx], i) => {
        const y = y0 + i * P;
        const n = K.text(el, nm, { x: TX, y, size: 30, weight: 700, cls: 'mono', lh: 1.25, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
        const d = K.text(el, tx, { x: TX, y: y + n.offsetHeight + 6, size: 36, weight: 650, ls: -0.035, lh: 1.3, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
        const blockH = n.offsetHeight + 6 + d.offsetHeight;
        // 고침 표식: 옅은 원 안의 연필. 줄 묶음의 세로 가운데에
        const ic = h('div', 'a', el, K.icon('edit', { size: 30, stroke: 2.3 }));
        css(ic, { left: X + PX + 'px', top: Math.round(y + blockH / 2 - 30) + 'px', width: '60px', height: '60px', borderRadius: '50%', background: 'var(--bubble)',
          color: 'var(--fg2)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
        ic.firstChild.style.verticalAlign = '0';
        this.lastBottom = y + blockH;
        return { ic, n, d };
      });
      this.cardH = this.lastBottom + 46 - Y;
      this.card.style.height = this.cardH + 'px';
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -40 });
      this.hd.render(t, 0.3);
      K.rise(this.card, t, 0.55, { from: 0.97, blur: 0, y: 50 });
      this.h1.forEach((n, i) => K.rise(n, t, 0.8 + i * 0.07, { y: 16 }));
      K.rise(this.h2, t, 1.0, { y: 16 });
      this.rows.forEach((r, i) => {
        const st = 1.3 + i * 0.18;
        K.pop(r.ic, t, st);
        K.rise(r.n, t, st + 0.04, { y: 0, x: -18, blur: 0, dur: 0.45 });
        K.rise(r.d, t, st + 0.1, { y: 18 });
      });
    },
  });

  // 5. table · 두 열 표 네 행. 행마다 왼쪽 회색 글자가 나타나고 취소선이 그어진 뒤, 화살표와 오른쪽 진한 글자가 나온다
  DECK.slide({
    id: 'c6-plain-table', title: '번역투는 표로 만들어 점검합니다', chapter: CH, layout: 'table', theme: 'white',
    notes: '첫 버전의 평 가운데 하나가 번역투였습니다. 그래서 자주 나오는 번역투 표현과 고친 예를 표로 만들어 스토리보드 지침에 넣었습니다. 구성 담당은 장 하나를 다 쓰면 이 표로 다시 읽고 고칩니다. 화면 문구 한 줄은 25자, 말할 내용 한 문장은 50자 안팎으로 맞춥니다.\n[출처] lecture-storyboard SKILL.md 「쉬운 말과 번역투 점검」 · 강의 브리프 「전달 원칙(2026-11-29 재작업 요청)」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '번역투는 표로 만들어 점검합니다', { x: 120, y: 92, size: 80 });
      const X = 120, Y = 252, W = 1680, H = 730;
      this.card = K.card(el, { x: X, y: Y, w: W, h: H, pad: 0, r: 36, shadow: 0 });
      const LX = 210, AX = 872, RX = 980;
      this.head = [K.text(el, '번역투', { x: LX, y: Y + 50, size: 28, weight: 700, color: 'var(--fg2)' }), K.text(el, '고친 예', { x: RX, y: Y + 50, size: 28, weight: 700, color: 'var(--fg2)' })];
      const rule = y => { const r = h('div', 'rule', el); css(r, { left: X + 60 + 'px', top: y + 'px', width: W - 120 + 'px', transformOrigin: '0 50%' }); return r; };
      this.rules = [rule(Y + 118)];
      const D = [
        ['~를 통해 결과를 얻는다', '~로 결과를 얻는다'],
        ['~에 대해 설명한다', '~를 설명한다'],
        ['~하는 것이 가능하다', '~할 수 있다'],
        ['효율적인, 다양한, 효과적인', '무엇이 얼마나 나아졌는지 사실로 쓴다'],
      ];
      const P = 146;
      this.rows = D.map(([a, b], i) => {
        const cy = Y + 118 + P * i + P / 2;
        const L = middle(K.text(el, a, { x: LX, y: 0, size: 44, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } }), cy);
        const st = h('div', 'a', el);
        css(st, { left: LX - 6 + 'px', top: Math.round(cy - 2) + 'px', width: L.offsetWidth + 12 + 'px', height: '4px', borderRadius: '2px', background: 'var(--fg2)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
        const ar = middle(ico(el, 'arrow', { x: AX, size: 48, stroke: 2.6 }), cy);
        const R = middle(K.text(el, b, { x: RX, y: 0, size: 44, weight: 750, ls: -0.035, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } }), cy);
        if (i < D.length - 1) this.rules.push(rule(Y + 118 + P * (i + 1)));
        return { L, st, ar, R };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.97, blur: 0, y: 40 });
      this.head.forEach(n => K.rise(n, t, 0.6, { y: 14, blur: 0 }));
      this.rules.forEach((r, i) => { r.style.transform = `scaleX(${prog(t, 0.62 + i * 0.3, 0.5).toFixed(4)})`; });
      this.rows.forEach((r, i) => {
        const s0 = 0.75 + i * 0.3;
        K.rise(r.L, t, s0, { y: 18 });
        r.st.style.transform = `scaleX(${prog(t, s0 + 0.3, 0.35, ease.outCubic).toFixed(4)})`;
        K.rise(r.ar, t, s0 + 0.45, { y: 0, x: -20, blur: 0, dur: 0.4 });
        K.rise(r.R, t, s0 + 0.52, { y: 0, x: -24, dur: 0.5 });
      });
    },
  });

  // 6. doc · 왼쪽 열에 세 줄 큰 제목(「사용자의 말」에 사람 색), 오른쪽은 화면 오른쪽 끝에서 잘리는 CLAUDE.md 문서 카드.
  //    변경 이력의 세 행을 행마다 두 줄로: 위는 변경 내용(회색), 아래는 사유(사람 색, 크게, 사람 표식). 행이 위에서부터 차례로
  DECK.slide({
    id: 'c6-claudemd-log', title: '고친 이유는 사용자의 말로 남겼습니다', chapter: CH, layout: 'doc', theme: 'paper',
    notes: '지침을 고칠 때마다 2장에서 본 CLAUDE.md의 변경 이력에 한 줄씩 남겼습니다. 이유 칸에는 사용자의 요청과 선택을 적었고, 따옴표 안은 사용자가 한 말 그대로입니다. 출처 줄을 화면에서 빼자는 선택, 이미지를 자주 넣어 달라는 말(codex-image는 그림을 만드는 스킬이고 뒤에서 다시 봅니다), 나레이션이 늘어지지 않게 해 달라는 말입니다. 나중에 왜 이렇게 정했는지 물으면 이 줄을 보면 됩니다.\n[출처] 프로젝트 CLAUDE.md 변경 이력, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '고친 이유는<br><b class="t-human">사용자의 말</b>로<br>남겼습니다', { x: 120, y: 0, w: 600, size: 88, lh: 1.16 });
      middle(this.hd.el, 540);
      const X = 760, W = 1260;
      this.doc = K.doc(el, { x: X, y: 0, w: W, h: 100, bg: '#FFFFFF', nameSize: 30, name: 'CLAUDE.md', lines: [] });
      const tab = this.doc.el.firstChild;
      tab.insertAdjacentHTML('beforeend', '<span style="margin-left:14px;color:var(--fg2);font-weight:650;font-family:var(--sans);letter-spacing:-0.02em">· 변경 이력</span>');
      css(tab, { padding: '30px 56px' });
      css(this.doc.el, { borderRadius: '32px 0 0 32px' });
      const CX = X + 60, MK = 30, RX = CX + MK + 22, RW = 1840 - RX;
      const D = [
        ['출처를 화면에서 빼고 발표자 노트로 옮김', '사용자 선택(출처 표기 줄이 화면을 딱딱하게 만듦)'],
        ['생성 이미지를 슬라이드의 30~40%로 늘림', '"codex-image로 이해하기 쉬운 이미지를 자주 배치" 요청'],
        ['나레이션 속도 0.9 → 1.1', '"나레이션이 들어가는 곳은 빠른 호흡으로 늘어지지 않게" 요청'],
      ];
      const rule = () => { const r = h('div', 'rule', el); css(r, { left: CX + 'px', top: 0, width: 1920 - CX + 'px', transformOrigin: '0 50%' }); return r; };
      const tabH = tab.offsetHeight;
      let y = tabH + 40;
      const ys = [];
      this.rows = D.map(([a, b], i) => {
        const A = K.text(el, a, { x: CX, y: 0, w: 1840 - CX, size: 32, weight: 600, lh: 1.4, ls: -0.025, color: 'var(--fg2)' });
        const B = K.text(el, b, { x: RX, y: 0, w: RW, size: 40, weight: 700, lh: 1.36, ls: -0.035, cls: 't-human' });
        const M = h('div', 'a', el);
        css(M, { left: CX + 'px', width: MK + 'px', height: MK + 'px', borderRadius: MK * 0.28 + 'px', background: 'var(--human)' });
        const r = i ? rule() : null;
        ys.push({ A, B, M, r, y });
        y += A.offsetHeight + 14 + B.offsetHeight + (i < D.length - 1 ? 72 : 48);
        return { A, B, M, r };
      });
      const H = y, Y = Math.round(540 - H / 2);
      css(this.doc.el, { top: Y + 'px', height: H + 'px' });
      ys.forEach(({ A, B, M, r, y: yy }) => {
        A.style.top = Y + yy + 'px';
        const by = Y + yy + A.offsetHeight + 14;
        B.style.top = by + 'px';
        M.style.top = Math.round(by + 54 * 0.5 - MK / 2 + 1) + 'px';
        if (r) r.style.top = Y + yy - 38 + 'px';
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.doc.el, t, 0.45, { from: 0.98, blur: 0, y: 0, x: 80, dur: 0.6 });
      this.rows.forEach((r, i) => {
        const st = 0.95 + i * 0.36;
        if (r.r) r.r.style.transform = `scaleX(${prog(t, st - 0.12, 0.5).toFixed(4)})`;
        K.rise(r.A, t, st, { y: 16 });
        K.pop(r.M, t, st + 0.16);
        K.rise(r.B, t, st + 0.2, { y: 0, x: -24, dur: 0.55 });
      });
    },
  });

  // 7. split · 왼쪽 6할에 제목, 그 아래 회색 보조 두 줄(2장 자동 메모리와의 관계), 간격을 두고 띄운 카드 하나(테마의 옅은 회색 --card)에 MEMORY.md 의 두 절을
  //    풀어 옮긴 두 줄(작은 번호). 카드 머리에 파일 이름을 두어 두 줄이 파일에 적힌 내용임을 보인다.
  //    오른쪽 4할은 가장자리에 닿는 장면 판(노트북 화면의 번호 붙은 문서 창). 카드 오른쪽 끝이 판 위로 조금 올라가 화면 속 문서와 이어져 보인다.
  //    날짜·버전과 형광펜은 두지 않는다(강조 클릭 없음)
  DECK.slide({
    id: 'c6-memory', title: '만들면서 겪은 일은 MEMORY.md에 남깁니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '지침과 따로, 만들면서 겪은 일은 MEMORY.md라는 파일에 남기게 했습니다. 2장에서 본 자동 메모리도 MEMORY.md라는 파일을 쓰지만, 그 파일은 내 홈 폴더의 .claude 아래에 있고 무엇을 적을지 클로드가 스스로 정합니다. 이 파일은 이름만 같고, 프로젝트 폴더에 두고 팀이 겪은 일을 적게 한 것입니다. 첫 줄은 2026년 11월 27일, 클로드 코드 2.1.332에서 겪은 일이라 버전이 바뀌면 다를 수 있습니다. 둘째 줄은 여러 슬라이드가 함께 쓰는 부품을 고치면 모든 슬라이드가 같이 바뀔 수 있어서, 고치기 전과 후에 전체를 찍어 달라진 슬라이드가 없는지 비교하게 한 것입니다. CLAUDE.md에는 지킬 규칙을, 이 파일에는 일하다 알게 된 사실을 적습니다.\n[출처] 프로젝트 MEMORY.md · 프로젝트 MEMORY.md(리더 수정본), ' + CHK + ' · Claude Code 공식 문서 「Manage Claude\'s memory」, 2026-11-30 확인',
    setup(el) {
      const PX = 1120;
      this.ph = K.photo(el, 'assets/gen/c6_memory.webp', { x: PX, y: 0, w: 1920 - PX, h: 1080, r: '56px 0 0 56px', pos: '0% 50%' });
      const X = 120, W = PX - 100 - X;
      this.hd = K.headline(el, '만들면서 겪은 일은<br>MEMORY.md에 남깁니다', { x: X, y: 0, w: W, size: 72, lh: 1.18 });
      this.sub = K.text(el, '2장의 자동 메모리와 이름만 같은 파일<br>프로젝트 폴더에 두고 팀이 겪은 일을 적게 함',
        { x: X + 2, y: 0, w: W, size: 32, weight: 550, lh: 1.5, ls: -0.02, color: 'var(--fg2)' });
      // 띄운 카드 하나에 파일 이름과 두 줄(흰 바탕에서 카드가 보이도록 테마의 --card 를 쓴다). 오른쪽 끝(약 70px)이 그림 판 위로 올라간다(판 안쪽 왼쪽은 화분과 창이라 가려도 된다)
      const CP = 56, CW = PX + 70 - X;
      this.card = K.card(el, { x: X, y: 0, w: CW, h: 100, pad: 0, r: 32, shadow: 2 });
      this.tab = K.text(el, `${K.icon('file', { size: 28, stroke: 2.2 })}<span class="mono" style="margin-left:10px">MEMORY.md</span>`,
        { x: X + CP, y: 0, size: 28, weight: 600, color: 'var(--fg2)', style: { whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' } });
      const I = ['새로 만든 역할 파일은<br>그 대화에서 바로 쓸 수 없었다', '여러 슬라이드가 함께 쓰는 부품을 고칠 때는<br>고치기 전후로 전체를 찍어 비교한다'];
      this.items = I.map((tx, i) => {
        const no = K.text(el, String(i + 1), { x: X + CP, y: 0, size: 32, weight: 800, cls: 'num', color: 'var(--fg2)' });
        const it = K.text(el, tx, { x: X + CP + 54, y: 0, w: CW - CP * 2 - 54, size: 40, weight: 650, lh: 1.4, ls: -0.035, color: 'var(--fg)' });
        return { no, it };
      });
      // 세로 배치: 제목 · 보조 · 카드를 화면 가운데 높이에 모은다
      const hh = this.hd.el.offsetHeight, sh = this.sub.offsetHeight, th = this.tab.offsetHeight, IG = 36;
      const cardH = 44 + th + 30 + this.items.reduce((a, r) => a + r.it.offsetHeight, 0) + IG * (this.items.length - 1) + 48;
      let y = Math.round(540 - (hh + 24 + sh + 60 + cardH) / 2);
      this.hd.el.style.top = y + 'px';
      y += hh + 24;
      this.sub.style.top = y + 'px';
      y += sh + 60;
      css(this.card, { top: y + 'px', height: cardH + 'px' });
      this.tab.style.top = y + 44 + 'px';
      y += 44 + th + 30;
      this.items.forEach(r => { r.it.style.top = y + 'px'; r.no.style.top = y + 8 + 'px'; y += r.it.offsetHeight + IG; });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.4);
      K.rise(this.sub, t, 0.85, { y: 20 });
      K.rise(this.card, t, 1.1, { from: 0.97, blur: 0, y: 40 });
      K.rise(this.tab, t, 1.25, { y: 0, x: -16, blur: 0, dur: 0.45 });
      this.items.forEach((r, i) => {
        const st = 1.4 + i * 0.22;
        K.rise(r.no, t, st, { y: 0, x: -14, blur: 0, dur: 0.4 });
        K.rise(r.it, t, st + 0.05, { y: 22 });
      });
    },
  });

  // 8. compare · 같은 내용을 다룬 두 제목을 위아래로 대조한다(촬영본은 쓰지 않는다).
  //    위 왼쪽: 옅은 회색 판(그림자 없음)에 라벨 「첫 버전」과 첫 버전 제목(보조 글자색, 40px).
  //    아래 오른쪽: 띄운 흰 카드에 진한 라벨 「지금」과 지금 제목(기본 글자색, 64px, 굵게). 두 판 모두 글자 길이에 맞춘 폭이라 작은 판 → 큰 판으로 읽힌다.
  //    굵은 화살표가 위 판 아래에서 꺾여 아래 카드로 그어진다(같은 compare 배치인 c6-order 의 「가로로 긴 카드 두 장」과 구성을 달리한다)
  DECK.slide({
    id: 'c6-before-after', title: '제목도 주제어에서 따라 쓸 문장으로 바꿨습니다', chapter: CH, layout: 'compare', theme: 'paper',
    notes: '같은 내용을 다룬 제목을 두 버전에서 나란히 놓았습니다. 첫 버전은 「문서 작성」이라는 주제어로 시작해 「요청을 어떻게 쓸 것인가」라고 물었습니다. 지금은 5장에서 보신 「논문 조사는 기간과 편수, 원문 링크까지 적어 맡깁니다」입니다. 제목만 읽어도 무엇을 하면 되는지 알 수 있게 바꾼 것입니다.\n[출처] 첫 제작본 화면 deck/qa/all/full/ · 첫 제작본 1장 스토리보드와 낱장 006·015·222, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '제목도 주제어에서 따라 쓸 문장으로 바꿨습니다', { x: 120, y: 96, size: 72, style: { whiteSpace: 'nowrap' } });
      const XA = 120, AP = 46, BP = 60, R = 1800;
      this.cardA = K.card(el, { x: XA, y: 0, w: 100, h: 100, pad: 0, r: 30, shadow: 0, bg: '#ECE9E3' });
      this.chA = K.chip(el, '첫 버전', { x: XA + AP, y: 0, size: 30, bg: '#FFFFFF', color: 'var(--fg2)', shadow: false });
      this.tA = K.text(el, '<b style="font-weight:750">문서 작성</b> · 요청을 어떻게 쓸 것인가', { x: XA + AP, y: 0, size: 40, weight: 550, ls: -0.03, lh: 1.3, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.cardB = K.card(el, { x: 0, y: 0, w: 100, h: 100, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF' });
      this.chB = K.chip(el, '지금', { x: 0, y: 0, size: 30, bg: 'var(--fg)', color: '#FFFFFF', shadow: false });
      this.tB = K.text(el, '논문 조사는 기간과 편수, 원문 링크까지 적어 맡깁니다', { x: 0, y: 0, size: 64, weight: 800, ls: -0.045, lh: 1.2, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
      // 크기: 판 폭은 글자 폭 + 안쪽 여백. 아래 카드는 오른쪽 끝을 x 1800 에 맞춘다
      const ch = this.chA.offsetHeight, ah = this.tA.offsetHeight, bh = this.tB.offsetHeight;
      const wA = this.tA.offsetWidth + AP * 2, hA = AP + ch + 16 + ah + AP;
      const wB = this.tB.offsetWidth + BP * 2, hB = BP + ch + 22 + bh + BP, XB = R - wB, GAP = 96;
      // 세로 배치: 제목 아래 남은 높이(y 210~1000)의 가운데에 모은다
      const yA = Math.round(605 - (hA + GAP + hB) / 2), yB = yA + hA + GAP;
      css(this.cardA, { top: yA + 'px', width: wA + 'px', height: hA + 'px' });
      this.chA.style.top = yA + AP + 'px';
      this.tA.style.top = yA + AP + ch + 16 + 'px';
      css(this.cardB, { left: XB + 'px', top: yB + 'px', width: wB + 'px', height: hB + 'px' });
      css(this.chB, { left: XB + BP + 'px', top: yB + BP + 'px' });
      css(this.tB, { left: XB + BP + 'px', top: yB + BP + ch + 22 + 'px' });
      // 첫 버전 → 지금: 위 판 아래에서 내려와 꺾여 아래 카드 왼쪽 끝으로
      const sv = K.svg(el), AX = XA + 96, y0 = yA + hA + 20, ym = yB + Math.round(hB / 2), x1 = XB - 24, rr = 40;
      this.arr = K.path(sv, `M${AX},${y0} L${AX},${ym - rr} Q${AX},${ym} ${AX + rr},${ym} L${x1},${ym}`, { stroke: 'var(--fg)', width: 8, arrow: 24 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.cardA, t, 0.5, { from: 0.97, blur: 0, y: 30 });
      K.pop(this.chA, t, 0.62);
      K.rise(this.tA, t, 0.68, { y: 18 });
      this.arr.render(t, 1.0, 0.55);
      K.rise(this.cardB, t, 1.4, { from: 0.97, blur: 0, y: 0, x: 40 });
      K.pop(this.chB, t, 1.55);
      K.wipe(this.tB, t, 1.62, { dir: 'left', dur: 0.6 });
    },
  });

  // 9. scene · 장면 판이 화면 위·오른쪽 가장자리에 닿게(이미지 전체가 보이게), 왼쪽 열에 세 줄 제목.
  //    화면 아래 전체 폭에 네 단계를 한 줄로: 같은 색 흰 칩 넷과 그 사이 화살표 셋이 왼쪽부터 차례로 그어진다
  DECK.slide({
    id: 'c6-redo', title: '조사부터 다시 해서 이 화면이 나왔습니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '지침을 고친 뒤에는 첫 버전을 고쳐 쓰지 않고 조사부터 다시 했습니다. 조사 노트도 원문을 다시 확인해 새로 썼습니다. 지금 보고 계신 화면은 모두 고친 지침으로 다시 만든 것입니다.\n[출처] 강의 브리프 「2026-11-29 조사 뒤 사용자가 정한 것」 · 강의 브리프 「전달 원칙(2026-11-29 재작업 요청)」 · 강의 브리프 「2026-11-29 재작업에서 사용자가 정한 것」과 보관 폴더의 첫 브리프, ' + CHK,
    setup(el) {
      const PH = 790;
      this.ph = K.photo(el, 'assets/gen/c6_redo.webp', { x: 820, y: 0, w: 1100, h: PH, r: '0 0 0 56px', pos: '50% 50%' });
      this.hd = K.headline(el, '조사부터 다시 해서<br>이 화면이<br>나왔습니다', { x: 120, y: 0, w: 660, size: 76, lh: 1.18 });
      middle(this.hd.el, PH / 2 + 10);
      const S = ['첫 버전', '평 두 줄', '지침 수정', '조사부터 다시'];
      const CY = 918, xs = [120, 0, 0, 0];
      this.chips = S.map(s => K.chip(el, s, { x: 0, y: 0, size: 44, bg: 'var(--card)', color: 'var(--fg)', style: { fontWeight: 800, padding: '.34em .9em', letterSpacing: '-0.04em' } }));
      // 칩 넷을 x 120~1800 에 같은 간격으로(화살표 칸이 같은 길이가 되게)
      const ws = this.chips.map(c => c.offsetWidth), gap = (1680 - ws.reduce((a, b) => a + b, 0)) / 3;
      for (let i = 1; i < 4; i++) xs[i] = xs[i - 1] + ws[i - 1] + gap;
      this.chips.forEach((c, i) => css(c, { left: Math.round(xs[i]) + 'px', top: Math.round(CY - c.offsetHeight / 2) + 'px' }));
      const sv = K.svg(el);
      this.links = [0, 1, 2].map(i => K.link(sv, [xs[i] + ws[i] + 34, CY], [xs[i + 1] - 34, CY], { straight: true, stroke: 'var(--fg2)', width: 5, arrow: 16 }));
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.45);
      this.chips.forEach((c, i) => {
        const st = 1.1 + i * 0.36;
        if (i) this.links[i - 1].render(t, st - 0.3, 0.32);
        K.pop(c, t, st);
      });
    },
  });
})();
