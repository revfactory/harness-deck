/* 5장 파트 2 · 공개된 회사 사례 (deck/storyboard/ch05.md 「## 파트 ch05_p2」)
 * 촬영: node deck/tools/shoot.mjs --unit ch05_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch05_p2 --match 'c5-compiler-fix|c5-airbnb-bars|c5-codex|c5-stripe' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all
 * 강조 단계의 K.dim 은 요소의 현재 opacity 에 곱한다. K.bar·K.path·K.headline 의 el 처럼 등장 함수가 매 프레임 opacity 를 쓰지 않는 요소는
 * 프레임마다 곱해져 0 으로 줄어들므로, K.dim 앞에서 opacity 를 1 로 되돌린다. */
(function () {
  const { prog, ease, lerp, clamp, css, h, kf, win } = DECK;
  const CH = '5장 팀을 늘리며 고쳐 가다';
  const SRC_CC = 'Anthropic 「Building a C compiler with parallel Claudes」(2026-02-05), 2026-11-29 확인';
  const SRC_AIR = 'Airbnb Tech Blog 「Accelerating Large-Scale Test Migration with LLMs」, 2026-11-29 확인';
  const SRC_VER = 'Vercel Blog 「We removed 80% of our agent\'s tools」(2025-12-22), 2026-11-29 확인';
  const SRC_STR = 'Stripe Dev Blog 「Minions: Stripe\'s one-shot, end-to-end coding agents, Part 2」(2026-02-19), 2026-11-29 확인';
  const SRC_OAI = 'OpenAI Developers 「Run long horizon tasks with Codex」, 2026-11-29 확인';
  // 아홉 사례의 정리(c5-five-common): 발표자의 저장소·책 네 팀과 회사 글 다섯 편
  const SRC_ALL = 'revfactory/webtoon-harness·tower-defense·harness-paper 공개 저장소 README, 『하네스 엔지니어링 with 클로드 코드』 10장, '
    + 'Anthropic 「Building a C compiler with parallel Claudes」, Airbnb Tech Blog 「Accelerating Large-Scale Test Migration with LLMs」, '
    + 'Vercel Blog 「We removed 80% of our agent\'s tools」, Stripe Dev Blog 「Minions: Stripe\'s one-shot, end-to-end coding agents, Part 2」, '
    + 'OpenAI Developers 「Run long horizon tasks with Codex」, 2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 원본 이미지(1536×1024)의 한 영역을 판에 맞춰 잘라 넣는다. crop: 원본 기준 { x, y, w } — 판 폭에 그 영역 폭을 맞춘다.
  // render 의 dx·dy 는 드러나는 동안 이미지가 제자리로 돌아오는 거리(px), zoom 은 시작 확대율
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
        const p = K.wipe(box, t, start, { dir: r.dir || 'up', dur: r.dur ?? 0.9 });
        const q = ease.outCubic(clamp((t - start) / (r.settle ?? 2.4)));
        css(im, { transform: `translate(${((1 - q) * (r.dx ?? 0)).toFixed(1)}px, ${((1 - q) * (r.dy ?? 0)).toFixed(1)}px) scale(${lerp(r.zoom ?? 1.08, 1, q).toFixed(4)})` });
        return p;
      },
    };
  };
  // 아이콘을 넣은 둥근 칸(도구 칸, 파일 칸)
  const tile = (ico, o = {}) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${o.sz ?? 64}px;height:${o.sz ?? 64}px;border-radius:${o.r ?? 18}px;background:${o.bg || 'var(--bubble)'};color:${o.color || 'var(--fg2)'}">${K.icon(ico, { size: Math.round((o.sz ?? 64) * 0.52), stroke: o.stroke ?? 2.2 })}</span>`;
  // 회사 이름 표지(흰 면, 그림자 없음)
  const tag = (el, txt, x, y, ico) => K.chip(el, (ico ? `<span style="display:inline-flex;margin-right:12px;color:var(--fg2)">${K.icon(ico, { size: 30 })}</span>` : '') + txt,
    { x, y, size: 30, bg: 'var(--card)', color: 'var(--fg)', shadow: false, style: { fontWeight: 750, padding: '.42em 1em', display: 'inline-flex', alignItems: 'center' } });
  // 글자 앞 아이콘 한 줄
  const iconLine = (el, ico, html, o) => K.text(el, `<span style="flex:none;display:inline-flex;margin-top:4px;color:var(--fg2)">${K.icon(ico, { size: 36 })}</span><span>${html}</span>`,
    { x: o.x, y: o.y, w: o.w, size: o.size ?? 32, weight: 600, lh: 1.45, ls: -0.025, style: { display: 'flex', alignItems: 'flex-start', gap: '18px' } });

  // 1. scene · 앞 장(c5-records)이 ink 한 문장이므로 peach 바탕에 오른쪽 판으로 연다.
  //    판은 모니터의 창 열여섯 개와 오른쪽 폴더 창만 보이게 잘라 넣고, 왼쪽 열에 회사 표지 → 제목 → 숫자 두 개 → 두 줄
  DECK.slide({
    id: 'c5-compiler', title: '에이전트 16개가 C 컴파일러를 만들었습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: 'Anthropic 연구자가 에이전트 16개에게 C 컴파일러를 처음부터 만들게 한 기록입니다. 약 2주 동안 약 10만 줄을 썼고, 결과물로 리눅스 커널을 빌드할 수 있었습니다. 조율하는 에이전트는 따로 두지 않았습니다. 대신 함께 쓰는 폴더에 맡을 일의 이름으로 파일을 하나 써서 그 일을 맡았다고 표시했고, 두 에이전트가 같은 일을 고르면 git이 뒤에 온 쪽에게 다른 일을 고르게 했습니다. 다만 일부 단계는 기존 컴파일러인 GCC를 불러 썼다고 밝혔습니다.\n[출처] ' + SRC_CC,
    setup(el) {
      this.pl = plate(el, 'assets/gen/c5_compiler.webp', { x: 780, y: 0, w: 1140, h: 1080, r: '56px 0 0 56px', crop: { x: 420, y: 6, w: 1070 } });
      this.tg = tag(el, 'Anthropic 연구', 120, 190, 'book');
      this.hd = K.headline(el, '에이전트 <b class="t-agent">16개</b>가<br>C 컴파일러를<br>만들었습니다', { x: 120, y: 280, w: 620, size: 72, lh: 1.2 });
      const stat = (x, v) => K.text(el, `<span style="font-size:32px;font-weight:600;color:var(--fg2);margin-right:10px">약</span>${v}`, { x, y: 590, size: 60, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } });
      const s1 = stat(120, '2주');
      const sx = 120 + s1.offsetWidth + 36;   // 구분선을 두 숫자 사이 가운데에
      this.sep = h('div', 'a', el); css(this.sep, { left: sx + 'px', top: '606px', width: '3px', height: '56px', borderRadius: '2px', background: 'var(--fg3)', opacity: 0.6 });
      this.st = [s1, stat(sx + 39, '10만 줄')];
      this.l1 = iconLine(el, 'file', '조율하는 에이전트 없이,<br>맡은 일을 파일로 표시해 나눔', { x: 122, y: 720, w: 620 });
      this.l2 = iconLine(el, 'check', '리눅스 커널을 빌드함<br><span style="color:var(--fg2);white-space:nowrap">일부 단계는 기존 컴파일러 GCC를 불러 씀</span>', { x: 122, y: 850, w: 620 });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, dx: -50, settle: 2.4 });
      K.pop(this.tg, t, 0.4);
      this.hd.render(t, 0.55);
      this.st.forEach((s, i) => K.rise(s, t, 1.05 + i * 0.08, { y: 24 }));
      K.rise(this.sep, t, 1.1, { y: 0, blur: 0 });
      K.rise(this.l1, t, 1.3, { y: 22 });
      K.rise(this.l2, t, 1.38, { y: 22 });
    },
  });

  // 2. table(강조) · 카드(white 바탕에서는 옅은 회색 면) 안에 두 열 세 행. 왼쪽 「문제」는 경고 표식과 회색 글자,
  //    오른쪽 「정한 것」은 흰 띠에 사람 표식(연구자가 정한 기준)과 굵은 글자. 행마다 문제 → 화살표 → 띠 순서로 드러난다.
  //    표 아래 한 줄은 글쓴이의 말을 발표자가 풀어 쓴 문장이므로 따옴표와 말한 사람 표기를 두지 않는다.
  //    강조: 그 줄에 형광펜, 카드와 표 안을 흐리게
  DECK.slide({
    id: 'c5-compiler-fix', title: '문제 세 가지에 맞춰 일하는 방식을 정했습니다', chapter: CH, layout: 'table', theme: 'white', steps: 1,
    notes: '이 기록에서 볼 것은 문제와 그에 맞춰 정한 것입니다. 새 기능이 기존 기능을 깨자 자동 검사를 엄격하게 했습니다. 테스트 출력이 길면 컨텍스트를 채우는 문제는 미리 대비해서, 처음부터 몇 줄만 출력하고 자세한 내용은 파일에 남기게 했습니다. 리눅스 커널을 빌드할 때는 모두 같은 버그를 고치다가 서로의 수정을 덮어써서, GCC의 결과를 정답 기준으로 두고 파일을 나눠 맡겼습니다.\n[강조] 글쓴이는 결과를 검사하는 쪽이 거의 완벽해야 에이전트가 엉뚱한 문제를 풀지 않는다고 썼습니다.\n[출처] ' + SRC_CC,
    setup(el) {
      this.hd = K.headline(el, '문제 세 가지에 맞춰 일하는 방식을 정했습니다', { x: 120, y: 96, size: 72 });
      const CY = 226, CHH = 604;
      this.card = K.card(el, { x: 120, y: CY, w: 1680, h: CHH, r: 40, shadow: 0 });
      const LX = 176, LW = 660, AX = 856, BX = 944, BW = 800, BH = 124, RH = 160, Y0 = CY + 106;   // 왼쪽 글자가 한 줄에 들어가도록 왼쪽 열을 넓게
      this.heads = [
        K.text(el, '문제', { x: LX, y: CY + 42, size: 28, weight: 750, ls: -0.02, color: 'var(--fg2)' }),
        K.text(el, '정한 것', { x: BX + 40, y: CY + 42, size: 28, weight: 750, ls: -0.02, color: 'var(--human-text)' }),
      ];
      const rows = [
        ['새 기능을 넣으면 기존 기능이 자주 깨짐', '자동 검사를 엄격하게 둠'],
        ['테스트 출력이 길면 컨텍스트를 채움', '출력은 몇 줄로, 자세한 내용은 파일에'],
        ['모두 같은 버그를 고치며 서로의 수정을 덮어씀', 'GCC를 정답 기준으로 두고 파일을 나눠 맡김'],
      ];
      const sv = K.svg(el);
      this.rows = rows.map(([a, b], i) => {
        const y = Y0 + i * RH, cy = y + BH / 2;
        const L = K.text(el, `<span style="flex:none;display:inline-flex">${K.mark('warn', 34)}</span><span>${a}</span>`,
          { x: LX, y, w: LW, size: 33, weight: 600, lh: 1.38, ls: -0.03, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', height: BH + 'px', gap: '6px', whiteSpace: 'nowrap' } });
        const ar = K.path(sv, `M${AX},${cy} L${AX + 60},${cy}`, { stroke: 'var(--fg3)', width: 5, arrow: 18 });
        const band = K.card(el, { x: BX, y, w: BW, h: BH, r: 30, shadow: 0, bg: '#FFFFFF', style: { display: 'flex', alignItems: 'center', padding: '0 40px' },
          html: `<span style="flex:none;width:30px;height:30px;border-radius:9px;background:var(--human);margin-right:24px"></span><span class="bt" style="font-size:40px;font-weight:800;letter-spacing:-0.04em;line-height:1.25;color:var(--fg);white-space:nowrap">${b}</span>` });
        return { L, ar, band };
      });
      this.q = K.text(el, '<span class="qt">검사가 정확해야 에이전트가 엉뚱한 문제를 풀지 않습니다</span>', { x: 120, y: 884, size: 56, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } });
      this.mk = K.marker(this.q.querySelector('.qt'));
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.35, { from: 0.98, blur: 0, y: 30 });
      this.heads.forEach((e, i) => K.rise(e, t, 0.5 + i * 0.06, { y: 14 }));
      this.rows.forEach((r, i) => {
        const st = 0.7 + i * 0.3;
        K.rise(r.L, t, st, { y: 18 });
        r.ar.render(t, st + 0.2, 0.35);
        K.wipe(r.band, t, st + 0.32, { dir: 'left', dur: 0.55, r: 30 });
      });
      K.rise(this.q, t, 2.0, { y: 24 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.rows.forEach(r => { r.ar.el.style.opacity = 1; });   // K.path 는 opacity 를 다시 쓰지 않으므로 K.dim 이 프레임마다 곱해지지 않게 되돌린다
      K.dim([this.card, ...this.heads, ...this.rows.flatMap(r => [r.L, r.ar.el, r.ar.head, r.band])], e, 0.4);
      this.mk.render(S(1), 0.1);
    },
  });
  // 3. scene · 앞의 c5-compiler(오른쪽 판)와 구성을 바꾼다. 이미지의 왼쪽 3분의 1이 빈 벽이므로 화면 전체에 깔고,
  //    왼쪽에 하늘색 가림막을 둔 뒤 글자를 올린다. 결과 두 줄은 흰 카드에 통과·실패 표식과 함께
  DECK.slide({
    id: 'c5-airbnb', title: '테스트 파일 약 3,500개, 첫 실행에서 75%를 옮겼습니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: 'Airbnb는 React 테스트 파일 약 3,500개를 다른 테스트 도구로 옮기는 일을, 언어 모델을 부르는 자동화 스크립트로 처리했습니다. 파일마다 단계를 나누고, 단계마다 검증에서 나온 오류와 최신 파일을 넣어 정해 둔 횟수까지 다시 시도하게 했습니다. 첫 일괄 실행에서 4시간 만에 75%를 옮겼습니다. 그런데 나머지 약 900개 파일은 검증을 통과하지 못했습니다. 회사는 여기서 무엇을 바꿨을까요?\n[출처] ' + SRC_AIR,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c5_airbnb.webp', { x: 0, y: 0, w: 1920, h: 1080, pos: '50% 52%', scrim: { side: 'left', color: 'rgba(228,237,255,.97)', size: 0.5 } });
      this.tg = tag(el, 'Airbnb', 120, 170);
      this.lead = K.headline(el, '테스트 파일 약 3,500개,', { x: 120, y: 262, w: 680, size: 46, lh: 1.2, color: 'var(--fg2)' });
      this.hd = K.headline(el, '첫 실행에서<br><b class="t-agent">75%</b>를 옮겼습니다', { x: 120, y: 334, w: 680, size: 72, lh: 1.2 });
      this.l1 = K.text(el, '테스트 파일을 새 테스트 도구로<br>옮기는 일을 언어 모델에 맡김', { x: 122, y: 540, w: 640, size: 32, weight: 600, lh: 1.45, ls: -0.025, color: 'var(--fg2)' });
      this.res = K.card(el, { x: 120, y: 676, w: 570, pad: 40, r: 32, shadow: 1, html:
        `<div style="display:flex;align-items:center;font-size:36px;font-weight:750;letter-spacing:-0.03em">${K.mark('ok', 36)}4시간 만에 75%</div>` +
        `<div style="display:flex;align-items:center;font-size:34px;font-weight:600;letter-spacing:-0.03em;margin-top:22px;color:var(--fg)">${K.mark('warn', 36)}나머지는 검증을 통과하지 못함</div>` });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.06, settle: 2.4, drift: -40 });
      K.pop(this.tg, t, 0.45);
      this.lead.render(t, 0.55);
      this.hd.render(t, 0.8);
      K.rise(this.l1, t, 1.25, { y: 20 });
      K.rise(this.res, t, 1.45, { from: 0.97, blur: 0, y: 30 });
    },
  });

  // 4. bars(강조) · 트랙 셋이 위에서부터 자란다. 75%·97%는 에이전트 색, 셋째 트랙은 97% 자리를 옅게 두고 끝의 3%만 사람 색으로 채운다.
  //    값 열은 숫자 둘과 사람 표식. 그 아래 기간 한 줄. 맨 아래 옅은 판에 「고친 방법」 세 단계를 번호와 화살표로 잇는다
  //    (둘째 단계 문구가 길어 칩 한 줄에 들어가지 않으므로 단계마다 두 줄까지 쓰는 칸으로 바꿨다).
  //    강조: 셋째 줄에 둥근 테두리, 나머지를 흐리게. 테두리가 둘째 막대·「전체 6주」 줄과 붙지 않도록 셋째 줄만 28px 더 띄우고
  //    (테두리 윗선 ↔ 둘째 막대 22px, 테두리 아랫선 ↔ 기간 줄 글자 약 29px), 기간 줄과 판도 내린다(판 높이를 186 → 170으로 줄여 아래 여백 70px 유지)
  DECK.slide({
    id: 'c5-airbnb-bars', title: '나흘 고쳐 97%, 나머지 3%는 사람이 했습니다', chapter: CH, layout: 'bars', theme: 'white', steps: 1,
    notes: '나흘 동안 요청 문장과 스크립트를 고치자 97%까지 올라갔습니다. 방법은 이렇습니다. 실패한 파일을 모두 돌려 자주 걸리는 문제를 찾고, 그 문제가 보이는 파일 5~10개로 요청 문장과 스크립트를 고쳐 본 뒤, 남은 파일 전체에 다시 돌렸습니다.\n[강조] 남은 약 3%는 50번에서 100번까지 다시 시도해도 통과하지 못한 파일이 많아서, 사람이 약 1주 동안 직접 고쳤습니다. 전체는 6주가 걸렸고, 회사는 사람이 했다면 1.5년이 걸렸을 것으로 추정했습니다.\n[출처] ' + SRC_AIR,
    setup(el) {
      this.hd = K.headline(el, '나흘 고쳐 97%, 나머지 <b class="t-human">3%는 사람이</b> 했습니다', { x: 120, y: 92, size: 72 });
      const W = 1380, X = 120, VX = X + W + 44;
      const data = [['첫 실행', 75, 'agent'], ['나흘 조정 뒤', 97, 'agent'], ['남은 약 3% · 사람이 약 1주', 3, 'human']];
      this.rowsUI = data.map(([lab, v, kind], i) => {
        const y = 212 + i * 162 + (i === 2 ? 28 : 0);   // 셋째 줄(강조 대상)만 위 막대와 더 띄운다
        const l = K.text(el, lab, { x: X + 2, y, size: 36, weight: 700, ls: -0.03 });
        const by = y + 58;
        const tr = K.bar(el, { x: X, y: by, w: W, h: 84, r: 22, color: 'var(--line)' });
        let ghost = null, b;
        if (kind === 'human') {
          ghost = K.bar(el, { x: X, y: by, w: W * 0.97, h: 84, r: 22, color: 'var(--fg3)' });
          ghost.el.style.opacity = 0.28;
          b = K.bar(el, { x: X + W * 0.97 - 6, y: by, w: W * 0.03 + 6, h: 84, r: 22, color: 'var(--human)' });
        } else b = K.bar(el, { x: X, y: by, w: W * v / 100, h: 84, r: 22, color: 'var(--agent)' });
        const n = kind === 'human'
          ? K.text(el, `<span style="display:inline-flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:24px;background:var(--human)">${K.icon('user', { size: 46, color: '#fff' })}</span>`, { x: VX, y: by })
          : K.text(el, `<span class="v">${v}</span><span style="font-size:.5em;margin-left:.04em">%</span>`, { x: VX, y: by - 14, size: 96, weight: 800, cls: 'num', lh: 1.1, ls: -0.04 });
        return { l, tr, ghost, b, n, v: n.querySelector('.v'), to: v, y, by };
      });
      const r3 = this.rowsUI[2];
      this.fc = K.focus(el, { x: X - 10, y: r3.y - 8, w: VX + 84 - X + 20, h: r3.by + 84 - r3.y + 16, pad: 18, r: 34 });
      this.total = K.text(el, `<span style="flex:none;display:inline-flex;color:var(--fg2)">${K.icon('clock', { size: 38 })}</span><span>전체 <b style="font-weight:800">6주</b> · 사람이 했다면 <b style="font-weight:800">1.5년</b>으로 추정</span>`,
        { x: 120, y: 756, size: 38, weight: 600, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '18px', whiteSpace: 'nowrap' } });
      // 고친 방법: 옅은 판 왼쪽에 라벨, 오른쪽에 번호 붙은 세 단계(단계마다 두 줄까지). 단계 사이는 화살표
      const PY = 840, PH = 170;
      this.mPanel = K.card(el, { x: 120, y: PY, w: 1680, h: PH, r: 34, shadow: 0 });
      this.mLab = K.text(el, '고친 방법', { x: 164, y: PY + PH / 2 - 20, size: 30, weight: 750, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      const steps = ['실패한 파일에서<br>흔한 문제를 찾고', '파일 5~10개로 요청 문장과<br>스크립트를 고쳐 본 뒤', '전체에 다시 돌림'];
      this.mSteps = steps.map((s, i) => K.text(el, `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:50%;background:var(--fg);color:var(--card);font-size:28px;font-weight:800">${i + 1}</span><span>${s}</span>`,
        { x: 0, y: 0, size: 32, weight: 650, lh: 1.4, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '18px', whiteSpace: 'nowrap' } }));
      // 단계 폭을 재서 라벨 뒤 ~ 판 오른쪽 안쪽 사이에 고르게 놓고(높이는 판 가운데), 단계 사이 빈칸 가운데에 화살표
      const L0 = 356, R0 = 1756, ws = this.mSteps.map(e => e.offsetWidth);
      const gap = (R0 - L0 - ws.reduce((a, b) => a + b, 0)) / (steps.length - 1);
      let x = L0;
      this.mArr = [];
      this.mSteps.forEach((e, i) => {
        e.style.left = x.toFixed(0) + 'px';
        e.style.top = Math.round(PY + (PH - e.offsetHeight) / 2) + 'px';
        x += ws[i];
        if (i < steps.length - 1) {
          this.mArr.push(K.text(el, K.icon('arrow', { size: 38, stroke: 2.6 }), { x: Math.round(x + gap / 2 - 19), y: PY + PH / 2 - 19, color: 'var(--fg3)', style: { lineHeight: 0 } }));
          x += gap;
        }
      });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.rowsUI.forEach((r, i) => {
        const st = 0.55 + i * 0.28;
        K.rise(r.l, t, st, { y: 20 });
        r.tr.render(t, st, 0.6);
        if (r.ghost) { r.ghost.render(t, st + 0.1, 0.9); r.b.render(t, st + 0.75, 0.45); K.pop(r.n, t, st + 0.85); }
        else { r.b.render(t, st + 0.1, 1.0); K.rise(r.n, t, st + 0.1, { y: 20, blur: 0 }); K.counter(r.v, t, st + 0.1, 1.0, r.to); }   // 숫자가 막대와 같이 자란다
      });
      K.rise(this.total, t, 1.75, { y: 20 });
      K.rise(this.mPanel, t, 1.9, { from: 0.98, blur: 0, y: 24 });
      K.rise(this.mLab, t, 2.0, { y: 16 });
      this.mSteps.forEach((c, i) => K.rise(c, t, 2.08 + i * 0.18, { x: -24, y: 0, blur: 0 }));
      this.mArr.forEach((a, i) => K.rise(a, t, 2.2 + i * 0.18, { x: -12, y: 0, blur: 0 }));
      const e = prog(S(1), 0, 0.45, ease.swift);
      const dimmed = [];
      this.rowsUI.slice(0, 2).forEach(r => dimmed.push(r.l, r.tr.el, r.b.el, r.n));
      dimmed.push(this.total, this.mPanel, this.mLab, ...this.mSteps, ...this.mArr);
      this.rowsUI.forEach(r => { r.tr.el.style.opacity = 1; r.b.el.style.opacity = 1; });   // K.bar 는 opacity 를 다시 쓰지 않는다(위와 같은 이유)
      K.dim(dimmed, e);
      this.fc.render(S(1), 0.05);
    },
  });

  // 5. compare · 제목과 회색 한 줄을 가운데에 두고 흰 카드 두 장. 왼쪽은 작은 도구 칸 열일곱 개가 빽빽하게, 오른쪽은 이름이 붙은
  //    큰 칸 두 개만(카드 위쪽이 비어 보이는 것이 줄인 결과다). 성공 수는 통과·실패 표식 다섯 개로 보인다.
  //    이미지와 강조 클릭은 두지 않는다(스토리보드 2차)
  DECK.slide({
    id: 'c5-vercel-d0', title: '도구를 17개에서 2개로 줄이자 빨라졌습니다', chapter: CH, layout: 'compare', theme: 'paper',
    notes: '늘리는 것만 답은 아닙니다. Vercel은 사내 데이터 질의 에이전트가 깨지기 쉽고 느리고 계속 손봐야 했다고 적었습니다. 도구 17개를 명령 실행과 SQL 실행 두 개로 줄이고, 대신 데이터 설명 파일들을 명령으로 직접 읽게 하자 평균 시간이 274.8초에서 77.4초로 줄었고, 성공도 5개 중 4개에서 5개 모두로 늘었습니다. 다만 질의 5개로 잰 Vercel 자체 결과입니다.\n[출처] ' + SRC_VER,
    setup(el) {
      this.hd = K.headline(el, '도구를 17개에서 2개로 줄이자 빨라졌습니다', { x: 120, y: 76, w: 1680, size: 72, align: 'center' });
      this.who = K.text(el, 'Vercel 사내 데이터 질의 에이전트', { x: 120, y: 176, w: 1680, size: 32, weight: 600, align: 'center', color: 'var(--fg2)' });
      const Y = 262, H = 630, CW = 820;
      const ICS = ['search', 'file', 'table', 'chart', 'globe', 'list', 'code', 'calc', 'folder', 'book', 'chat', 'edit', 'clock', 'lock', 'loop', 'image', 'terminal'];
      const side = (x0, head, tools, sec, ok) => {
        const card = K.card(el, { x: x0, y: Y, w: CW, h: H, r: 36, shadow: 1 });
        const hd = K.text(el, head, { x: x0 + 52, y: Y + 44, size: 52, weight: 800, ls: -0.04 });
        const rule = h('div', 'a', el); css(rule, { left: x0 + 52 + 'px', top: Y + 352 + 'px', width: CW - 104 + 'px', height: '2px', background: 'var(--line)' });
        const lab = K.text(el, '평균', { x: x0 + 54, y: Y + 384, size: 30, weight: 650, color: 'var(--fg2)' });
        const num = K.text(el, `${sec}<span style="font-size:.46em;font-weight:750;margin-left:.06em">초</span>`, { x: x0 + 48, y: Y + 420, size: 104, weight: 800, cls: 'num', lh: 1, ls: -0.045, style: { whiteSpace: 'nowrap' } });
        const dots = [0, 1, 2, 3, 4].map(i => {
          const d = h('div', 'a', el, K.icon(i < ok ? 'check' : 'x', { size: 26, color: '#fff', stroke: 3.2 }));
          css(d, { left: x0 + 52 + i * 54 + 'px', top: Y + 552 + 'px', width: '42px', height: '42px', borderRadius: '50%', background: i < ok ? 'var(--ok)' : 'var(--warn)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
          return d;
        });
        const res = K.text(el, ok === 5 ? '5개 모두 성공' : '5개 중 4개 성공', { x: x0 + 52 + 5 * 54 + 18, y: Y + 549, size: 34, weight: 700, ls: -0.03 });
        return { card, hd, rule, lab, num, dots, res, tools };
      };
      this.L = side(120, '도구 17개', null, '274.8', 4);
      this.R = side(980, '도구 2개', null, '77.4', 5);
      // 왼쪽: 도구 칸 17개(9 + 8)
      this.L.tools = ICS.map((ic, i) => K.text(el, tile(ic, { sz: 66 }), { x: 172 + (i % 9) * 78, y: Y + 150 + Math.floor(i / 9) * 80 }));
      // 오른쪽: 이름이 붙은 큰 칸 둘(왼쪽의 작은 칸보다 확실히 크게)
      this.R.tools = [['terminal', '명령 실행'], ['table', 'SQL 실행']].map(([ic, name], i) =>
        K.text(el, tile(ic, { sz: 92, r: 26, bg: 'var(--fg)', color: 'var(--card)' }) + `<span>${name}</span>`, { x: 1032, y: Y + 132 + i * 108, size: 44, weight: 750, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '26px', whiteSpace: 'nowrap' } }));
      this.arr = K.text(el, K.icon('arrow', { size: 40, stroke: 2.8 }), { x: 922, y: Y + 280, color: 'var(--fg)', style: { width: '76px', height: '76px', borderRadius: '50%', background: 'var(--card)', boxShadow: 'var(--shadow-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.who, t, 0.5, { y: 16 });
      [this.L, this.R].forEach((g, k) => {
        const st = 0.6 + k * 0.25;
        K.rise(g.card, t, st, { from: 0.96, blur: 0, y: 40 });
        K.rise(g.hd, t, st + 0.15, { y: 20 });
        g.tools.forEach((c, i) => K.pop(c, t, st + 0.3 + i * (k ? 0.12 : 0.03)));
        K.rise(g.rule, t, st + 0.5, { y: 0, blur: 0 });
        K.rise(g.lab, t, st + 0.55, { y: 16 });
        K.rise(g.num, t, st + 0.6, { y: 26, blur: 0 });
        g.dots.forEach((d, i) => K.pop(d, t, st + 0.85 + i * 0.06));
        K.rise(g.res, t, st + 1.1, { y: 16 });
      });
      K.pop(this.arr, t, 1.5);
    },
  });

  // 6. split · 왼쪽 4할은 가장자리에 닿는 장면 판, 오른쪽 6할: 회사 표지 → 제목(「사람에게」만 사람 색)
  //    → 제목을 그대로 그린 흐름(에이전트 원 둘이 차례로 일하고, 화살표 끝에 사람 네모) → 사실 세 줄(매주 반영 수는 굵고 크게)
  DECK.slide({
    id: 'c5-stripe', title: '자동 검사를 두 번 돌리면 사람에게 돌려보냅니다', chapter: CH, layout: 'split', theme: 'white',
    notes: 'Stripe에서는 에이전트가 만든 코드 변경이 매주 1,300건 넘게 사람의 검토를 거쳐 반영됩니다. 에이전트는 자동 검사를 두 번까지 돌리고, 그 뒤에는 사람에게 돌려보내 직접 보게 합니다. 4장의 「다시 시도할 횟수를 정하고, 넘으면 사람에게 넘긴다」가 이것입니다. 에이전트마다 개발 환경을 하나씩 따로 주어 실수가 그 안에서 끝나게 하고, 기본으로는 도구를 몇 개만 줍니다.\n[출처] ' + SRC_STR,
    setup(el) {
      this.pl = plate(el, 'assets/gen/c5_stripe.webp', { x: 0, y: 0, w: 800, h: 1080, r: '0 56px 56px 0', crop: { x: 214, y: 6, w: 752 } });
      const X = 900, W = 900;
      this.tg = tag(el, 'Stripe', X, 96);
      this.hd = K.headline(el, '자동 검사를 두 번 돌리면<br><b class="t-human">사람에게</b> 돌려보냅니다', { x: X, y: 176, w: W, size: 72, lh: 1.2 });
      // 흐름: 에이전트 원 둘(다시 도는 화살표 아이콘) → 사람 네모
      const FY = 466, SZ = 108;
      this.ag = [X + 58, X + 196].map(x => K.node(el, { x, y: FY, size: SZ, kind: 'agent', icon: K.icon('loop', { size: 54, color: '#fff', stroke: 2.4 }) }));
      this.hu = K.node(el, { x: X + 468, y: FY, size: SZ, kind: 'human', icon: K.icon('user', { size: 56, color: '#fff', stroke: 2.4 }) });
      const sv = K.svg(el);
      this.lk0 = K.path(sv, `M${X + 116},${FY} L${X + 138},${FY}`, { stroke: 'var(--fg3)', width: 5 });
      this.lk1 = K.path(sv, `M${X + 268},${FY} L${X + 396},${FY}`, { stroke: 'var(--fg3)', width: 5, arrow: 20 });
      this.fl = [
        K.text(el, '자동 검사 두 번', { x: X, y: FY + 76, w: 254, size: 30, weight: 700, align: 'center', color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } }),
        K.text(el, '사람에게', { x: X + 368, y: FY + 76, w: 200, size: 30, weight: 750, align: 'center', cls: 't-human', style: { whiteSpace: 'nowrap' } }),
      ];
      this.rule = h('div', 'a', el); css(this.rule, { left: X + 'px', top: '628px', width: W + 'px', height: '2px', background: 'var(--line)', transformOrigin: '0 50%' });
      this.l0 = iconLine(el, 'edit', '에이전트가 만든 코드 변경이 <b style="font-size:40px;font-weight:800;letter-spacing:-0.04em;color:var(--fg)">매주 1,300건 넘게</b><br>사람 검토를 거쳐 반영됨', { x: X + 4, y: 664, w: W });
      this.l1 = iconLine(el, 'app', '에이전트마다 개발 환경을 하나씩 따로 줌<br><span style="color:var(--fg2)">실수는 그 안에서 끝남</span>', { x: X + 4, y: 796, w: W });
      this.l2 = iconLine(el, 'list', '기본으로는 도구를 몇 개만 줌', { x: X + 4, y: 922, w: W });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, dx: 50, settle: 2.4 });
      K.pop(this.tg, t, 0.4);
      this.hd.render(t, 0.5);
      // 원 하나가 일하고(고리) 다음 원으로, 두 번 뒤 화살표가 사람 네모로 그어진다
      const A = [1.05, 1.4], HT = 1.9;
      this.ag.forEach((n, i) => { n.render(t, A[i]); n.busy(t, t > A[i] + 0.15 && t < A[i] + 0.45); });
      this.lk0.render(t, A[1] - 0.1, 0.2);
      this.lk1.render(t, A[1] + 0.3, 0.35);
      this.hu.render(t, HT);
      K.rise(this.fl[0], t, A[1] + 0.2, { y: 14 });
      K.rise(this.fl[1], t, HT + 0.12, { y: 14 });
      this.rule.style.transform = `scaleX(${prog(t, 2.0, 0.5, ease.swift).toFixed(4)})`;
      [this.l0, this.l1, this.l2].forEach((l, i) => K.rise(l, t, 2.1 + i * 0.08, { y: 20 }));
    },
  });

  // 7. big-number · 시간축·점·지시선을 뺐다(스토리보드 3차). 파일 카드 네 장(높이 318)을 화면 가운데 한 줄로 크게 두고,
  //    카드마다 위에 파일 아이콘과 파일 이름(터미널 글꼴, 굵게), 카드 아래쪽에 한 줄 설명(크게, 줄 끝을 카드 바닥에 맞춤).
  //    그 아래 「약 25시간 · 약 3만 줄」을 큰 숫자 한 줄로. 25는 세어 오르고 3은 뒤따라 찍힌다.
  //    자리 잡은 뒤에는 움직이지 않는다
  DECK.slide({
    id: 'c5-codex-25h', title: '25시간 동안 파일 네 개를 보며 일했습니다', chapter: CH, layout: 'big-number', theme: 'paper',
    notes: 'OpenAI는 Codex를 빈 저장소에서 약 25시간 동안 쉬지 않고 돌린 실험을 공개했습니다. 그동안 에이전트는 파일 네 개를 되풀이해 보며 일했습니다. 만들 것과 완료 조건, 단계와 검증 명령, 일하는 방식, 진행 상태와 결정 기록입니다. 단계마다 검사와 테스트를 돌려 고쳤습니다. 글쓴이는 이 일이 실험이었고 결과도 그대로 쓸 수준은 아니라고 밝혔습니다.\n[출처] ' + SRC_OAI,
    setup(el) {
      this.tg = tag(el, 'OpenAI Codex 장시간 실행 실험', 120, 60);
      this.hd = K.headline(el, '25시간 동안 파일 네 개를 보며 일했습니다', { x: 120, y: 136, size: 72 });
      const files = [['prompt.md', '만들 것과<br>완료 조건'], ['plans.md', '단계와 단계마다<br>돌릴 검증 명령'], ['implement.md', '일하는 방식'], ['documentation.md', '진행 상태와<br>결정 기록']];
      const CW = 396, GAP = 32, CY = 268, CHH = 318;
      this.cards = files.map(([name, desc], i) => K.card(el, { x: 120 + i * (CW + GAP), y: CY, w: CW, h: CHH, pad: 34, r: 32, shadow: 2,
        style: { display: 'flex', flexDirection: 'column' }, html:
        `<span style="flex:none;display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:18px;background:var(--bubble);color:var(--fg2)">${K.icon('file', { size: 36, stroke: 2 })}</span>` +
        `<div class="mono" style="margin-top:22px;font-size:32px;font-weight:700;color:var(--fg);white-space:nowrap;letter-spacing:-0.01em">${name}</div>` +
        `<div style="margin-top:auto;font-size:38px;font-weight:750;line-height:1.3;letter-spacing:-0.04em;color:var(--fg);white-space:nowrap">${desc}</div>` }));
      // 큰 숫자 한 줄: 「약」과 단위는 작게, 숫자만 크게. 칸 너비를 최종 값으로 잡아 세어 오르는 동안 옆 글자가 밀리지 않게 한다
      const small = 'font-size:76px;font-weight:700;color:var(--fg2);letter-spacing:-0.03em';
      const unit = 'font-size:108px;font-weight:800;letter-spacing:-0.04em';
      const num = v => `<span style="position:relative;display:inline-block"><span style="visibility:hidden">${v}</span><span class="nv" style="position:absolute;right:0;top:0">${v}</span></span>`;
      this.big = K.text(el,
        `<span style="${small};margin-right:22px">약</span>${num('25')}<span style="${unit};margin-left:14px">시간</span>` +
        `<span style="${small};margin:0 44px">·</span>` +
        `<span style="${small};margin-right:22px">약</span>${num('3')}<span style="${unit};margin-left:14px">만 줄</span>`,
        { x: 116, y: 598, size: 290, weight: 800, cls: 'num', lh: 1, ls: -0.05, style: { display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' } });
      this.nv = [...this.big.querySelectorAll('.nv')];
    },
    render(t) {
      K.pop(this.tg, t, 0.1);
      this.hd.render(t, 0.2);
      this.cards.forEach((c, i) => K.rise(c, t, 0.6 + i * 0.08, { from: 0.96, blur: 0, y: 40 }));
      K.rise(this.big, t, 1.25, { y: 30, blur: 0 });
      K.counter(this.nv[0], t, 1.3, 1.1, 25);
      K.counter(this.nv[1], t, 1.6, 0.3, 3);
    },
  });

  // 8. checklist · 뺀 c5-common을 합친 장(스토리보드 3차). 왼쪽 3분의 1에 장면 판(c5_common, 가장자리에 닿고 안쪽 모서리만 둥글게),
  //    오른쪽 열에 제목 두 줄과 체크 다섯 줄. 줄마다 굵은 이름과 회색 예. 체크 칸은 사람 색(사람이 정해 두는 것).
  //    구석 라벨은 두지 않는다(발표자의 정리라는 점은 노트로 전한다)
  DECK.slide({
    id: 'c5-five-common', title: '아홉 사례를 모으면 다섯 가지가 보입니다', chapter: CH, layout: 'checklist', theme: 'white',
    notes: '이 장에서 본 아홉 사례를 제 나름대로 정리하면 다섯 가지가 보입니다. 맞는지 판단할 정답 기준, 확인만 맡는 단계, 실패를 남기는 기록, 사람에게 넘기는 지점, 그리고 필요 없는 것을 덜어 내기입니다. 제 팀 네 개와 회사 사례 다섯 개가 처음부터 두었거나 막힌 뒤에 바꾼 것은 에이전트 수가 아니라 이것들이었습니다.\n[출처] ' + SRC_ALL,
    setup(el) {
      this.pl = plate(el, 'assets/gen/c5_common.webp', { x: 0, y: 0, w: 680, h: 1080, r: '0 56px 56px 0', crop: { x: 448, y: 0, w: 636 } });
      const X = 780;
      this.hd = K.headline(el, '아홉 사례를 모으면<br>다섯 가지가 보입니다', { x: X, y: 92, w: 1020, size: 72, lh: 1.18 });
      const item = (name, ex) => `<div style="font-size:44px;font-weight:800;letter-spacing:-0.04em;line-height:1.28;color:var(--fg)">${name}</div><div style="font-size:32px;font-weight:550;letter-spacing:-0.025em;line-height:1.42;color:var(--fg2);margin-top:4px;white-space:nowrap">${ex}</div>`;
      this.ck = K.checks(el, [
        item('정답 기준', '인물 기준 그림, 승인 기준 22개, GCC의 결과, 완료 조건'),
        item('확인만 맡는 단계', '컷 검증, 인용 확인, 표본 재확인'),
        item('실패를 남기는 기록', '책 팀의 변경 이력, 오류를 적은 파일, 진행 기록'),
        item('사람에게 넘기는 지점', '자동 검사 두 번, 남은 3%'),
        item('덜어 내기', '도구 17개를 2개로'),
      ], { x: X + 4, y: 322, w: 1020, size: 42, gap: 30 });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, dx: 40, settle: 2.4 });
      this.hd.render(t, 0.45);
      this.ck.render(t, 0.95, 0.2);
    },
  });
})();
