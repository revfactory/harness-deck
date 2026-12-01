/* 2장 파트 2 · 긴 대화와 반복하는 절차 (deck/storyboard/ch02.md 「## 파트 ch02_p2」)
 * 터미널·파일 화면은 _workspace/02_design/captures/c2_* 의 실제 실행 출력에서 옮겼다(경로는 /…/lab2, 계정 표시는 지움).
 * 촬영: node deck/tools/shoot.mjs --unit ch02_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch02_p2 --match 'c2-context$|c2-compact|c2-skill-load|c2-skill-call' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all
 *       node deck/tools/shoot.mjs --unit ch02_p2 --match 'c2-forgot|c2-weekly|c2-mcp' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '2장 같은 설명을 파일에 남기다';

  // ───── 지역 부품 ─────
  // 문장 안에 넣는 어두운 명령 칩(html 문자열)
  const inlineCmd = (txt) => `<span class="mono" style="display:inline-block;background:var(--code-bg);color:var(--code-fg);padding:.06em .42em .1em;border-radius:.32em;font-size:.86em;font-weight:600;letter-spacing:0;vertical-align:.04em">${txt}</span>`;
  // 번호 원(글자색 면)
  const numBadge = (n, sz) => `<span class="num" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--fg);color:var(--card);font-size:${Math.round(sz * 0.46)}px;font-weight:800">${n}</span>`;
  // 글자 없는 둥근 막대(문서 줄을 나타내는 표식)
  const bar = (w, hh = 16, col = 'var(--line)') => `<span style="display:block;width:${w}px;height:${hh}px;border-radius:${hh / 2}px;background:${col}"></span>`;
  // 텍스트 블록(둥근 면 + 가운데 맞춘 한 줄)
  const block = (parent, txt, o) => K.text(parent, txt, { x: o.x, y: o.y, w: o.w, size: o.size ?? 36, weight: 700, ls: -0.03,
    style: { height: o.h + 'px', lineHeight: o.h + 'px', padding: '0 30px', boxSizing: 'border-box', borderRadius: '22px', whiteSpace: 'nowrap',
      background: o.bg, color: o.color || 'var(--fg)', ...(o.style || {}) } });

  // 1. scene · 왼쪽 가장자리(위·아래·왼쪽)에 닿는 판(가로 62%), 오른쪽 열 세로 가운데에 문장 두 줄.
  //    앞 슬라이드(c2-auto-memory)가 왼쪽 글·오른쪽 판이라 판을 왼쪽으로 옮긴다. 이미지는 사람·노트북·컵이 오른쪽에 있어 오른쪽 끝에 맞춘다
  //    같은 파트의 c2-weekly(scene)는 아래·왼쪽에만 닿는 판 + 아래로 붙인 글이라 구성이 다르다
  DECK.slide({
    id: 'c2-forgot', title: '앞에서 정한 형식이 빠졌습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '대화를 길게 이어 가다 보면 이런 일도 생깁니다. 처음에 네 줄로 써 달라고 했는데, 어느새 긴 문단으로 답합니다. 대화 초반에 한 자세한 지시가 빠질 수 있다는 것은 공식 문서에도 적혀 있습니다. 왜 그런지 알면 대처할 수 있습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c2_forgot.webp', side: 'left', ratio: 0.62, r: 56, pos: '100% 50%', drift: 50,
        head: '앞에서 정한<br>형식이 빠졌습니다', headSize: 70, y: 372, textW: 560,
        sub: '처음에 <b style="color:var(--fg);font-weight:800">네 줄</b>로 써 달라고 했는데,<br>어느새 긴 문단으로 답합니다', subSize: 36 });
    },
    render(t) { this.sc.render(t, 0); },
  });

  // 2. layers · 왼쪽 열에 제목, 오른쪽에 한도를 나타내는 테두리 안으로 층 다섯 개가 아래부터 떨어져 쌓인다
  DECK.slide({
    id: 'c2-context', title: '한 대화에 담을 수 있는 분량이 정해져 있습니다', chapter: CH, layout: 'layers', theme: 'white',
    notes: '클로드가 한 번에 볼 수 있는 분량에는 한도가 있습니다. 여기에는 주고받은 대화뿐 아니라 읽은 파일, 명령 출력, CLAUDE.md, 불러온 절차 파일(뒤에서 볼 스킬), 시스템 지침이 모두 들어갑니다. 이것을 모두 합쳐 컨텍스트라고 부릅니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '한 대화에<br>담을 수 있는 분량이<br>정해져 있습니다', { x: 120, y: 150, w: 820, size: 76 });
      this.end = K.text(el, '이것을 모두 합쳐<br><b class="t-agent" style="font-weight:800">컨텍스트</b>라고 부릅니다', { x: 122, y: 790, w: 800, size: 48, weight: 700, ls: -0.035, lh: 1.35 });
      // 맨 위 층이 테두리에 거의 닿게(위 틈 12px, 아래·옆 여백 32px) 해서 한도까지 찼다는 것을 보인다
      const BX = 980, BW = 820, PAD = 32, LH = 134, GAP = 18, TOPGAP = 12;
      const names = [['시스템 지침', 'book'], ['CLAUDE.md와 자동 메모리', 'file'], ['불러온 절차 파일', 'list'], ['읽은 파일과 명령 출력', 'terminal'], ['주고받은 대화', 'chat']];
      const stackH = names.length * LH + (names.length - 1) * GAP;
      const BH = stackH + PAD + TOPGAP + 10;   // 테두리 두께 5 × 2
      const BY = Math.round((1080 - BH) / 2);
      this.box = K.card(el, { x: BX, y: BY, w: BW, h: BH, r: 46, shadow: 0, pad: 0, bg: 'var(--card)', style: { border: '5px solid var(--fg)' } });
      this.layers = names.map(([name, ico], i) => {
        const y = BY + BH - 5 - PAD - (i + 1) * LH - i * GAP;
        return K.text(el, `<span style="flex:none;display:inline-flex;color:var(--fg2)">${K.icon(ico, { size: 46 })}</span><span>${name}</span>`,
          { x: BX + 5 + PAD, y, w: BW - 10 - PAD * 2, size: 44, weight: 700, ls: -0.035,
            style: { height: LH + 'px', display: 'flex', alignItems: 'center', gap: '28px', padding: '0 40px', boxSizing: 'border-box', borderRadius: '28px', background: '#FFFFFF', boxShadow: 'var(--shadow-1)' } });
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.box, t, 0.4, { from: 0.98, blur: 0, y: 20 });
      this.layers.forEach((L, i) => K.rise(L, t, 0.75 + i * 0.22, { y: -70, dur: 0.5, blur: 0 }));
      K.rise(this.end, t, 2.0, { y: 24 });
    },
  });

  // 3. diagram · 위에 제목 한 줄, 아래에 요약 전·후 상자 두 개와 화살표(강조: CLAUDE.md 블록 테두리 + 나머지 흐리게)
  DECK.slide({
    id: 'c2-compact', title: '가득 차면 요약되고, 앞의 지시가 빠질 수 있습니다', chapter: CH, layout: 'diagram', theme: 'paper', steps: 1,
    notes: '한도에 가까워지면 클로드 코드는 앞의 대화를 자동으로 요약해서 자리를 만듭니다. 이때 대화 초반에 한 자세한 지시가 빠질 수 있습니다.\n[강조] 반면 CLAUDE.md는 요약한 뒤에도 파일에서 다시 읽습니다. 그래서 끝까지 지켜야 할 규칙은 대화가 아니라 CLAUDE.md에 적습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」·「Explore the context window」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '가득 차면 요약되고, 앞의 지시가 빠질 수 있습니다', { x: 120, y: 90, w: 1700, size: 72 });
      const Y = 320, BW = 700, P = 36, LH = 84, G = 16;
      const BH = 5 * LH + 4 * G + P * 2;
      const XL = 120, XR = 1100;
      this.bL = K.card(el, { x: XL, y: Y, w: BW, h: BH, r: 40, shadow: 1, pad: 0 });
      this.bR = K.card(el, { x: XR, y: Y, w: BW, h: BH, r: 40, shadow: 1, pad: 0 });
      this.lL = K.text(el, '요약 전', { x: XL + 4, y: Y - 66, size: 36, weight: 750, color: 'var(--fg2)', ls: -0.03 });
      this.lR = K.text(el, '요약 뒤', { x: XR + 4, y: Y - 66, size: 36, weight: 750, color: 'var(--fg2)', ls: -0.03 });
      const items = ['처음 지시', '대화', '파일 내용', '대화', '명령 출력'];
      const IW = BW - P * 2;
      this.left = items.map((txt, i) => block(el, txt, { x: XL + P, y: Y + P + i * (LH + G), w: IW, h: LH,
        bg: i === 0 ? 'var(--human-soft)' : 'var(--bubble)', color: i === 0 ? 'var(--human-text)' : 'var(--fg)' }));
      const sv = K.svg(el);
      const AY = Y + BH / 2;
      this.ar = K.path(sv, `M${XL + BW + 44},${AY} L${XR - 44},${AY}`, { stroke: 'var(--fg3)', width: 6, arrow: true });
      // 화살표를 지나며 사라지는 「처음 지시」 사본(왼쪽 상자의 블록은 요약 전 상태로 남는다).
      // 원래 줄의 글자와 겹치지 않도록 그 줄의 오른쪽 끝에서 짧은 블록으로 떨어져 나와, 같은 줄 높이로 상자 밖까지 수평으로 나간 뒤
      // 두 상자 사이 빈 칸(폭 280px)에서 화살표 높이로 내려온다. 글자는 36px 그대로 두고 화살표보다 위에 그린다
      const CW = 204;
      this.ghost = block(el, '처음 지시', { x: XL + BW - P - CW - 8, y: Y + P, w: CW, h: LH, bg: 'var(--human-soft)', color: 'var(--human-text)',
        style: { padding: '0', textAlign: 'center', boxShadow: '0 8px 22px rgba(40,60,130,.16)' } });
      this.ghost.style.opacity = 0;
      this.gw = { dx: (XL + BW + XR) / 2 - CW / 2 - (XL + BW - P - CW - 8), dy: AY - (Y + P + LH / 2) };
      // 요약 뒤: CLAUDE.md(사람 색)가 처음 지시가 있던 자리에, 그 아래 작은 대화 요약. 나머지는 빈 자리
      this.md = block(el, `<span class="mono" style="font-weight:700">CLAUDE.md</span><span style="opacity:.75;margin:0 .4em">·</span>다시 읽음`, { x: XR + P, y: Y + P, w: IW, h: LH, bg: 'var(--human)', color: '#FFFFFF' });
      this.sum = block(el, '대화 요약', { x: XR + P, y: Y + P + LH + G, w: 340, h: LH, bg: 'var(--bubble)' });
      this.end = K.text(el, '계속 지켜야 할 규칙은 <span class="mono" style="font-weight:700">CLAUDE.md</span>에 적습니다', { x: 122, y: Y + BH + 56, size: 46, weight: 750, ls: -0.035 });
      this.fc = K.focus(el, { target: this.md, pad: 14, r: 32 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.lL, t, 0.4, { y: 16 });
      K.rise(this.bL, t, 0.45, { from: 0.97, blur: 0, y: 30 });
      this.left.forEach((b, i) => K.rise(b, t, 0.62 + i * 0.07, { y: 18, blur: 0 }));
      K.rise(this.lR, t, 0.7, { y: 16 });
      K.rise(this.bR, t, 0.75, { from: 0.97, blur: 0, y: 30 });
      this.ar.render(t, 1.25, 0.45);
      // 처음 지시 사본(1.4~2.6초): 줄 오른쪽 끝에서 떠오름 → 수평으로 상자 밖 빈 칸까지 → 화살표 높이로 내려옴 → 화살표 위에서 오른쪽으로 조금 밀리며 흐려짐
      const G = this.gw;
      const ga = prog(t, 1.4, 0.2, ease.snap);
      const gx = prog(t, 1.55, 0.5, ease.inOutCubic);
      const gy = prog(t, 2.0, 0.4, ease.inOutCubic);
      const gf = prog(t, 2.3, 0.3, ease.inOutCubic);
      css(this.ghost, {
        opacity: (ga * (1 - gf)).toFixed(3),
        transform: `translate(${(G.dx * gx + 26 * gf).toFixed(1)}px, ${(G.dy * gy).toFixed(1)}px) scale(${lerp(0.92, 1, ga).toFixed(4)})`,
      });
      K.pop(this.md, t, 2.6, { f: 2.4, z: 0.6 });
      K.rise(this.sum, t, 2.74, { y: 18, blur: 0, dur: 0.45 });
      K.rise(this.end, t, 2.88, { y: 22, dur: 0.42 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.ar.el.style.opacity = '1';   // 화살표 선은 render 가 opacity 를 정하지 않으므로 K.dim 전에 되돌린다
      K.dim([this.bL, this.lL, ...this.left, this.ar.el, this.ar.head, this.sum, this.lR], e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 4. terminal · 제목 한 줄 아래, 왼쪽에 /context 출력 터미널을 크게(화면 아래로 재단), 오른쪽에 명령 세 줄.
  //    첫 명령 칩(/context)은 터미널의 같은 줄과 점선으로 잇는다
  DECK.slide({
    id: 'c2-context-cmd', title: '얼마나 찼는지 보고, 직접 줄입니다', chapter: CH, layout: 'terminal', theme: 'white',
    notes: '/context를 치면 지금 컨텍스트가 얼마나 찼는지 보여 줍니다. 새 대화에서 카드 한 장을 만든 뒤에 쳐 보니 6%였습니다. 이 화면의 한도는 100만 토큰이고, 2026년 11월 기준 공식 문서는 지금 모델 대부분이 이만큼이라고 적습니다. 숫자는 쓰는 모델과 연결한 도구에 따라 다르게 나옵니다. 다른 일로 넘어갈 때는 /clear로 비우고 새로 시작하고, 이어서 해야 하면 /compact로 지금까지를 요약해 줄입니다. 공식 문서도 일과 일 사이에는 /clear를 권합니다.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」·「Manage sessions」·「How Claude Code works」, 2026-11-29 확인 · 실행 캡처 c2_12_context.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '얼마나 찼는지 보고, 직접 줄입니다', { x: 120, y: 90, size: 76 });
      this.cd = K.code(el, { x: 120, y: 250, w: 1200, h: 'auto', title: 'claude', size: 36, lines: ['❯ /context', '  ⎿  Context usage'] });
      // 칸 그림: 20칸 × 10줄. 실제 출력에서 앞 12칸(⛁ 10, ⛀ 2)만 차 있다
      const row = h('div', '', this.cd.body);
      css(row, { display: 'flex', gap: '44px', alignItems: 'flex-start', margin: '18px 0 6px 40px' });
      const grid = h('div', '', row);
      const C = 22, G = 8;
      css(grid, { display: 'grid', gridTemplateColumns: `repeat(20, ${C}px)`, gap: G + 'px', flex: 'none' });
      this.cells = [];
      for (let i = 0; i < 200; i++) {
        const c = h('span', '', grid);
        const kind = i < 6 || (i >= 8 && i < 12) ? 2 : i < 8 ? 1 : 0;
        css(c, { width: C + 'px', height: C + 'px', borderRadius: '5px', boxSizing: 'border-box', border: '2px solid rgba(255,255,255,.16)' });
        this.cells.push({ c, kind });
      }
      const nums = h('div', '', row);
      css(nums, { display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '50px', flex: 'none', whiteSpace: 'nowrap' });
      this.n1 = h('div', '', nums, '57.6k/1m tokens (6%)');
      css(this.n1, { fontSize: '38px', fontWeight: 700, color: 'var(--code-fg)', marginBottom: '82px' });
      this.n2 = h('div', '', nums, 'Messages: 20.1k (2%)');
      this.n3 = h('div', '', nums, 'Free space: 909.4k (91%)');
      [this.n2, this.n3].forEach(n => css(n, { fontSize: '30px', color: 'var(--code-dim)' }));
      // 입력창(실제 화면처럼 마지막 출력 바로 아래)
      this.tail = [{ rule: true }, '❯ ', { rule: true }].map(L => {
        const r = h('div', '', this.cd.body);
        if (L.rule) css(r, { height: '2px', background: 'rgba(255,255,255,.08)', margin: '18px 0', borderRadius: '1px' });
        else { r.innerHTML = '<span style="color:var(--code-human);font-weight:700">❯</span>&nbsp;'; }
        return r;
      });
      // 명령 세 줄: 어두운 칩 + 설명. 첫 칩은 터미널의 「❯ /context」 줄 높이에 맞춘다
      const p0 = K.pos(this.cd.rows[0].sp, el), cy0 = p0.y + p0.h / 2;
      const CX = 1390, CH0 = Math.round(44 * 1.55 + 32);
      const cmds = [['/context', '얼마나 찼는지 보기'], ['/compact', '지금까지를 요약해 줄이기'], ['/clear', '비우고 새 대화 시작']];
      this.cmds = cmds.map(([c, d], i) => {
        const y = Math.round(cy0 - CH0 / 2) + i * 236;
        const chip = K.termChip(el, [c], { x: CX, y, size: 44, prefix: '❯' });
        const desc = K.text(el, d, { x: CX + 4, y: y + CH0 + 16, w: 420, size: 36, weight: 650, ls: -0.03 });
        return { chip, desc };
      });
      const sv = K.svg(el);
      this.link = K.path(sv, `M${120 + 1200 + 14},${cy0} L${CX - 14},${cy0}`, { stroke: 'var(--fg3)', width: 4, dash: '3 10' });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.08, y: 40 });
      // 칸 틀이 줄마다 나타나고, 차 있는 칸이 앞에서부터 채워진다
      this.cells.forEach(({ c, kind }, i) => {
        const r = Math.floor(i / 20);
        c.style.opacity = prog(t, 1.1 + r * 0.03, 0.25).toFixed(3);
        if (kind) {
          const f = prog(t, 1.5 + i * 0.045, 0.2);
          c.style.background = kind === 2 ? `rgba(233,235,240,${(0.92 * f).toFixed(3)})` : `rgba(233,235,240,${(0.45 * f).toFixed(3)})`;
          c.style.borderColor = f > 0.5 ? 'transparent' : 'rgba(255,255,255,.16)';
        }
      });
      K.rise(this.n1, t, 2.0, { y: 14, blur: 0 });
      K.rise(this.n2, t, 2.12, { y: 14, blur: 0 });
      K.rise(this.n3, t, 2.2, { y: 14, blur: 0 });
      this.tail.forEach((r, i) => { r.style.opacity = prog(t, 2.3 + i * 0.05, 0.3).toFixed(3); });
      this.link.render(t, 0.85, 0.35);
      this.cmds.forEach((m, i) => { K.wipe(m.chip, t, 1.0 + i * 0.2, { dir: 'left', dur: 0.5, r: 18 }); K.rise(m.desc, t, 1.12 + i * 0.2, { y: 18 }); });
    },
  });

  // 5. statement · 큰 문장 두 줄(앞 줄을 보조 글자색으로 먼저)과 보조 한 줄
  DECK.slide({
    id: 'c2-restart', title: '두 번 고쳐도 틀리면 새로 시작합니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '그래도 같은 실수가 되풀이될 때가 있습니다. 공식 문서는 두 번 고쳐 말해도 틀리면 세 번째로 고치지 말라고 합니다. /clear로 비우고, 그동안 알게 된 것을 넣어 처음 요청을 다시 쓰라고 합니다.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      this.h1 = K.headline(el, '두 번 고쳐도 틀리면', { x: 120, y: 230, w: 1700, size: 170, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-human">새로 시작</b>합니다', { x: 120, y: 440, w: 1700, size: 170, lh: 1.15 });
      this.sub = K.text(el, `${inlineCmd('/clear')} 하고, 알게 된 것을 넣어 다시 요청합니다`, { x: 126, y: 760, size: 48, weight: 650, ls: -0.03, color: 'var(--fg2)' });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7);
      K.rise(this.sub, t, 1.35, { y: 24 });
    },
  });

  // 6. split · 왼쪽 6할을 가장자리까지 닿는 장면 판, 오른쪽 4할에 제목과 명령 세 줄
  DECK.slide({
    id: 'c2-resume', title: '어제 하던 대화를 이어 엽니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '새 대화가 빈 상태로 시작한다고 해서 어제 대화가 사라지는 것은 아닙니다. claude --continue는 이 폴더에서 가장 최근에 한 대화를 이어서 엽니다. claude --resume은 목록을 보여 주고 고르게 합니다. 며칠 걸리는 일이면 /rename으로 대화에 이름을 붙여 두면 다시 찾기 쉽습니다.\n[출처] Claude Code 공식 문서 「Manage sessions」, 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c2_resume.webp', { x: 0, y: 0, w: 1100, h: 1080, r: '0 52px 52px 0', pos: '18% 50%' });
      this.hd = K.headline(el, '어제 하던 대화를<br>이어 엽니다', { x: 1190, y: 180, w: 640, size: 76 });
      const rows = [['$', 'claude --continue', '이 폴더에서 가장 최근에 한 대화'], ['$', 'claude --resume', '목록에서 골라 열기'], ['❯', '/rename', '대화에 이름 붙이기']];
      this.rows = rows.map(([p, c, d], i) => {
        const y = 440 + i * 180;
        const chip = K.termChip(el, [c], { x: 1190, y, size: 34, prefix: p });
        const desc = K.text(el, d, { x: 1194, y: y + 94, w: 640, size: 34, weight: 600, ls: -0.03, color: 'var(--fg2)' });
        return { chip, desc };
      });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.5);
      this.rows.forEach((r, i) => { K.wipe(r.chip, t, 1.0 + i * 0.16, { dir: 'left', dur: 0.5, r: 18 }); K.rise(r.desc, t, 1.12 + i * 0.16, { y: 18 }); });
    },
  });

  // 7. chat · 오른쪽에 대화창(요청 → 첫 질문 → 선택지 네 개)을 높이에 맞춰 크게, 왼쪽 열에 제목과 인터뷰가 끝나면 남는 SPEC.md 파일 카드.
  //    대화창의 선택지에서 파일 카드로 점선 화살표를 그어 「인터뷰 → SPEC.md → 새 대화」 순서를 보인다
  DECK.slide({
    id: 'c2-interview', title: '무엇을 만들지 막연하면 인터뷰부터 시킵니다', chapter: CH, layout: 'chat', theme: 'paper',
    notes: '무엇을 만들지 아직 막연할 때 쓰는 방법도 있습니다. 공식 문서는 클로드에게 먼저 인터뷰를 시키라고 권합니다. 이렇게 부탁하면 선택지가 달린 질문을 하나씩 합니다. 인터뷰가 끝나면 정리된 SPEC.md를 들고 새 대화에서 만들기를 시작합니다.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인 · 실행 캡처 c2_13_interview.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '무엇을 만들지<br>막연하면<br>인터뷰부터 시킵니다', { x: 120, y: 130, w: 720, size: 76 });
      const spec = `<span class="mono" style="font-weight:700;color:var(--fg)">SPEC.md</span>`;
      this.card = K.card(el, { x: 120, y: 600, w: 620, h: 330, r: 36, shadow: 2, pad: 44, bg: '#FFFFFF', html:
        `<div style="display:flex;align-items:center;gap:22px"><span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:24px;background:var(--bubble);color:var(--fg2)">${K.icon('file', { size: 46 })}</span>` +
        `<span class="mono" style="font-size:46px;font-weight:700;letter-spacing:0">SPEC.md</span></div>` +
        `<div style="font-size:34px;font-weight:600;color:var(--fg2);line-height:1.45;letter-spacing:-0.03em;margin-top:30px">인터뷰가 끝나면 ${spec}를 들고<br>새 대화에서 시작합니다</div>` });
      this.ch = K.chat(el, { x: 860, y: 150, w: 940, h: 800, title: 'claude', input: false });
      this.ch.add('user', `연구실 논문 메모를 모아 보는 정리 방식을 만들고<br>싶은데 아직 막연해. 나한테 하나씩 질문하면서<br>인터뷰하고, 끝나면 <span class="mono" style="font-weight:700">SPEC.md</span>로 정리해 줘.`, 0.7, { max: 94, size: 32 });
      this.ch.add('ai', `<b style="font-weight:750">첫 질문:</b> 메모를 '모아 보는' 방식이 필요한<br>가장 큰 이유는 뭔가요?`, 1.3, { max: 92, size: 32 });
      const opt = (n, txt, on) => `<div style="display:flex;align-items:center;gap:16px;padding:10px 24px 10px 16px;border-radius:18px;${on ? 'background:var(--human-soft);' : ''}font-weight:${on ? 750 : 550}">` +
        `<span class="mono" style="width:1em;color:var(--human-text);font-weight:700">${on ? '❯' : ''}</span><span class="mono" style="color:var(--fg2);font-weight:600">${n}.</span><span>${txt}</span></div>`;
      this.opts = this.ch.add('ai', [['1', '한눈에 훑어보기', true], ['2', '주제별로 찾기'], ['3', '비교·인용 준비'], ['4', '랩 구성원과 공유']].map(([n, x, on]) => opt(n, x, on)).join(''), 1.75,
        { max: 70, size: 34, style: { padding: '14px 14px', display: 'flex', flexDirection: 'column', gap: '4px' } });
      // 선택지 묶음 왼쪽에서 파일 카드 오른쪽으로 잇는 점선 화살표(대화창 → SPEC.md)
      const sv = K.svg(el);
      this.ar = K.path(sv, 'M852,830 C812,830 800,766 756,766', { stroke: 'var(--fg3)', width: 4, dash: '3 10', arrow: 18 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.ch.el, t, 0.35, { from: 0.97, blur: 0, y: 40 });
      this.ch.render(t);
      this.ar.render(t, 2.25, 0.4);
      K.rise(this.card, t, 2.35, { from: 0.96, blur: 0, y: 30 });
    },
  });

  // 8. scene · 아래 가장자리에만 닿는 판(카드를 내려놓는 손, 가로 60%). 위·왼쪽은 바탕을 띄우고 위 두 모서리만 둥글게, 이미지 그림자로 판의 끝을 세운다
  //    (그림 오른쪽의 빈 벽이 살구색 바탕과 비슷해 그림자 없이는 판 끝이 보이지 않는다).
  //    오른쪽 글은 아래로 붙여 마지막 줄을 그림 속 카드 줄 아래 끝에 맞춘다. c2-forgot(위·아래·왼쪽에 닿는 판, 글 세로 가운데)과 구성을 바꾼다
  DECK.slide({
    id: 'c2-weekly', title: '매번 같은 순서로 하는 일이 있습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: 'CLAUDE.md에는 매번 하는 설명을 적습니다. 그런데 매번 같은 순서로 하는 일도 있습니다. 예를 들어 새 논문 메모가 생길 때마다 같은 형식의 요약 카드를 만드는 일입니다. 이 순서를 매번 설명하는 대신 한 번 적어 두는 방법이 있습니다.',
    setup(el) {
      const PX = 80, PW = 1100, PY = 96, TX = PX + PW + 110;
      this.ph = K.photo(el, 'assets/gen/c2_weekly.webp', { x: PX, y: PY, w: PW, h: 1080 - PY, r: '56px 56px 0 0', pos: '0% 50%', shadow: true });
      this.hd = K.headline(el, '매번 <b style="font-weight:900">같은 순서</b>로<br>하는 일이<br>있습니다', { x: TX, y: 0, w: 540, size: 70, lh: 1.2 });
      this.hd.el.style.fontWeight = 640;
      this.sub = K.para(el, '새 메모가 생길 때마다<br>같은 형식의 요약 카드를 만듭니다', { x: TX + 2, y: 0, w: 540, cls: 'body', size: 36 });
      // 보조 문장의 아랫선을 그림 속 카드 줄의 아래(판 위 끝 + 판 높이의 약 87%)에 맞춘다
      const base = PY + Math.round((1080 - PY) * 0.87);
      const sh = this.sub.el.offsetHeight, hh = this.hd.el.offsetHeight;
      const sy = base - sh, hy = sy - 36 - hh;
      this.sub.el.style.top = sy + 'px';
      this.hd.el.style.top = hy + 'px';
    },
    render(t) {
      // 아래 가장자리에 닿은 판이므로 아래에서 위로 드러난다
      this.ph.render(t, 0, { dir: 'up', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.55);
      this.sub.render(t, 0.95);
    },
  });

  // 9. doc · 왼쪽 열에 제목, 오른쪽에 SKILL.md 문서 한 장. 위는 머리말(옅은 면), 아래는 여섯 단계를 번호와 세로선으로 이은 절차.
  //    강조: description: 에 형광펜 + 나머지 흐리게
  DECK.slide({
    id: 'c2-skill-md', title: '절차를 SKILL.md 한 장에 적습니다', chapter: CH, layout: 'doc', theme: 'white', steps: 1,
    notes: '그 순서를 적는 파일이 SKILL.md입니다. 이 파일도 직접 쓰지 않았습니다. 「메모 하나를 요약 카드로 만드는 절차를 paper-card 스킬로 만들어 줘」라고 하자 클로드가 59줄짜리 파일을 썼습니다. 맨 위에 이름과 설명, 그 아래에 여섯 단계가 있습니다.\n[강조] 이 설명 줄이 중요합니다. 클로드는 이 줄을 보고 언제 이 절차를 쓸지 정합니다.\n[출처] Claude Code 공식 문서 「Skills」, 2026-11-29 확인 · 실행 캡처 c2_06_make_skill.txt, c2_07_skill_md.md(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '절차를<br>SKILL.md 한 장에<br>적습니다', { x: 120, y: 360, w: 600, size: 76 });
      const DX = 740, DY = 70, DW = 1060;
      this.doc = K.doc(el, { x: DX, y: DY, w: DW, h: 940, name: '.claude/skills/paper-card/SKILL.md', nameSize: 30, size: 32, lines: [], bg: '#FFFFFF' });
      const b = this.doc.body;
      css(b, { padding: '28px 44px', color: 'var(--fg)' });
      const fm = (this.fm = h('div', '', b));
      css(fm, { background: 'var(--card)', borderRadius: '22px', padding: '22px 30px 24px', lineHeight: 1.5 });
      const key = k => `<span class="mono" style="font-weight:700;color:var(--fg2)">${k}</span>`;
      this.fmName = h('div', '', fm, `${key('name:')} <span class="mono" style="font-weight:700;color:var(--fg)">paper-card</span>`);
      css(this.fmName, { fontSize: '32px' });
      this.fmDesc = h('div', '', fm, `<span class="dkey">${key('description:')}</span> notes/ 폴더의 논문 메모 한 개를 「질문 · 방법 · 결과 · 한계」 네 줄 요약 카드로 만들어 cards/ 폴더에 저장한다. 사용자가 메모를 카드로 만들어 달라고 하거나, 메모 하나를 요약 카드로 정리해 달라고 할 때 쓴다.`);
      css(this.fmDesc, { marginTop: '8px', fontSize: '31px', fontWeight: 550, color: 'var(--fg)', letterSpacing: '-0.02em' });
      this.mk = K.marker(this.fmDesc.querySelector('.dkey'), { h: 0.62, bottom: 0 });
      this.dt = h('div', '', b, `<span class="mono" style="color:var(--fg3);margin-right:.4em">#</span>paper-card: 메모 한 개를 요약 카드로`);
      css(this.dt, { margin: '30px 0 20px', fontSize: '42px', fontWeight: 800, letterSpacing: '-0.035em' });
      // 여섯 단계: 번호 원을 세로선으로 잇는다(선이 위에서 아래로 그어지고 번호가 차례로 나온다)
      const secs = ['대상 메모 정하기', '메모 읽기', '카드 쓰기 규칙', '카드 형식', '저장', '마무리 보고'];
      const rail = (this.rail = h('div', '', b));
      css(rail, { position: 'relative', paddingLeft: '4px' });
      this.railLine = h('div', '', rail);
      const NS = 46, RG = 8;
      css(this.railLine, { position: 'absolute', left: (4 + NS / 2 - 2) + 'px', top: NS / 2 + 'px', width: '4px', bottom: NS / 2 + 'px', borderRadius: '2px', background: 'var(--line)', transformOrigin: '50% 0', transform: 'scaleY(0)' });
      this.secs = secs.map((s, i) => {
        const r = h('div', '', rail);
        css(r, { position: 'relative', display: 'flex', alignItems: 'center', gap: '24px', marginBottom: i < secs.length - 1 ? RG + 'px' : 0, fontSize: '36px', fontWeight: 650, letterSpacing: '-0.03em' });
        const n = h('span', 'num', r, String(i + 1));
        css(n, { flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: NS + 'px', height: NS + 'px', borderRadius: '50%', background: '#FFFFFF', border: '3px solid var(--fg3)', boxSizing: 'border-box', fontSize: '26px', fontWeight: 800, color: 'var(--fg2)' });
        const tx = h('span', '', r, s);
        return { r, n, tx };
      });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.doc.render(t, 0.4);
      K.rise(this.fm, t, 0.72, { y: 20, blur: 0 });
      K.rise(this.dt, t, 1.0, { y: 16, blur: 0 });
      this.railLine.style.transform = `scaleY(${prog(t, 1.2, 0.9, ease.inOutCubic).toFixed(4)})`;
      this.secs.forEach((s, i) => { K.pop(s.n, t, 1.2 + i * 0.15, { f: 2.6, z: 0.6 }); K.rise(s.tx, t, 1.26 + i * 0.15, { y: 0, x: -18, dur: 0.45, blur: 0 }); });
      const e = prog(S(1), 0, 0.45, ease.swift);
      // K.dim 은 현재 opacity 에 곱하므로, 등장 부품이 매 프레임 다시 정하지 않는 요소는 먼저 1로 되돌린다
      this.fmName.style.opacity = '1'; this.rail.style.opacity = '1';
      K.dim([this.fmName, this.dt, this.rail], e, 0.3);
      this.mk.render(S(1), 0.1);
    },
  });

  // 10. diagram · 위에 제목, 아래로 갈수록 커지는 상자 세 개(내용이 많아지는 순서). 아래 두 상자는 흐리게 있다가 차례로 켜진다
  DECK.slide({
    id: 'c2-skill-load', title: '평소에는 이름과 설명만 읽습니다', chapter: CH, layout: 'diagram', theme: 'paper',
    notes: '스킬을 여러 개 만들어 두어도 컨텍스트를 많이 차지하지 않습니다. 클로드는 평소에 스킬의 이름과 설명만 읽어 둡니다. 지금 하는 일과 맞으면 그때 본문을 읽고, 딸린 파일이나 스크립트는 필요할 때만 씁니다. 이렇게 필요할 때 불러 쓰는 절차 파일을 스킬이라고 부릅니다.\n[출처] Claude Code 공식 문서 「Extend Claude with skills」, 2026-11-30 확인 · 실행 캡처 c2_12_context.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '평소에는 이름과 설명만 읽습니다', { x: 120, y: 92, size: 76 });
      const B = [
        { t: '이름과 설명', s: '늘 읽어 둡니다', y: 236, w: 760, hh: 150 },
        { t: 'SKILL.md 본문', s: '하는 일과 맞을 때 읽습니다', y: 410, w: 1160, hh: 196 },
        { t: '딸린 파일과 스크립트', s: '필요할 때만 씁니다', y: 630, w: 1560, hh: 236 },
      ];
      const tile = (ico) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:118px;height:140px;border-radius:20px;background:var(--bubble);color:var(--fg2)">${K.icon(ico, { size: 54 })}</span>`;
      const visual = [
        `<div style="display:flex;flex-direction:column;gap:16px">${bar(200, 18, 'var(--fg3)')}${bar(250)}</div>`,
        `<div style="display:flex;flex-direction:column;gap:14px">${bar(300, 16, 'var(--fg3)')}${bar(380)}${bar(340)}${bar(400)}${bar(260)}</div>`,
        `<div style="display:flex;gap:22px">${tile('file')}${tile('file')}${tile('table')}${tile('terminal')}${tile('code')}</div>`,
      ];
      this.boxes = B.map((o, i) => {
        const card = K.card(el, { x: 120, y: o.y, w: o.w, h: o.hh, r: 36, shadow: 1, pad: 0 });
        const txt = K.text(el, `${numBadge(i + 1, 76)}<div><div style="font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.2;color:var(--fg)">${o.t}</div><div style="font-size:32px;font-weight:550;color:var(--fg2);margin-top:6px;letter-spacing:-0.02em">${o.s}</div></div>`,
          { x: 160, y: o.y, style: { height: o.hh + 'px', display: 'flex', alignItems: 'center', gap: '32px' } });
        const vis = K.text(el, visual[i], { x: 120 + o.w - 40, y: o.y, style: { height: o.hh + 'px', display: 'flex', alignItems: 'center', transform: 'translateX(-100%)' } });
        vis.style.left = (120 + o.w - 44) + 'px';
        return { card, txt, vis };
      });
      // 시각 요소는 오른쪽 끝에 맞춘다(폭을 재서 left 를 정한다)
      this.boxes.forEach((b, i) => { const w = b.vis.offsetWidth; b.vis.style.transform = ''; b.vis.style.left = (120 + B[i].w - 48 - w) + 'px'; });
      this.end = K.text(el, '이렇게 필요할 때 불러 쓰는 절차 파일을 <b class="t-agent" style="font-weight:800">스킬</b>이라고 부릅니다', { x: 122, y: 920, size: 44, weight: 700, ls: -0.035 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      const ON = [0.45, 1.6, 2.2];   // 켜지는 시각
      this.boxes.forEach((b, i) => {
        const st = 0.45 + i * 0.14;
        [b.card, b.txt, b.vis].forEach(n => K.rise(n, t, st, { from: n === b.card ? 0.98 : 1, blur: 0, y: 26 }));
        const on = i === 0 ? 1 : prog(t, ON[i], 0.45, ease.swift);
        const k = lerp(0.32, 1, on);
        [b.card, b.txt, b.vis].forEach(n => { n.style.opacity = (parseFloat(n.style.opacity) * k).toFixed(3); });
        b.card.style.boxShadow = on > 0.5 ? 'var(--shadow-2)' : 'none';
      });
      K.rise(this.end, t, 2.7, { y: 22 });
    },
  });

  // 11. terminal · ink 전면 터미널, 위아래 두 블록을 점선으로 나눈다(강조: ⏺ Skill(paper-card) 줄에 노란 테두리 + 나머지 흐리게)
  DECK.slide({
    id: 'c2-skill-call', title: '이름으로 부르거나, 알아서 부르게 둡니다', chapter: CH, layout: 'terminal', theme: 'ink', steps: 1,
    notes: '만든 스킬은 두 가지로 씁니다. 슬래시 뒤에 이름을 쳐서 직접 부르거나, 그냥 말로 부탁합니다. 직접 부를 때만 쓰도록 정해 둘 수도 있습니다.\n[강조] 아래쪽은 새 대화에서 스킬 이름 없이 「memo2를 카드로 만들어 줘」라고만 했습니다. 클로드가 설명 줄을 보고 paper-card 스킬을 불러왔습니다.\n[출처] Claude Code 공식 문서 「Skills」, 2026-11-29 확인 · 실행 캡처 c2_08_run_skill.txt, c2_11_skill_auto.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '이름으로 부르거나, 알아서 부르게 둡니다', { x: 120, y: 78, size: 64 });
      this.cd = K.code(el, { x: 120, y: 200, w: 1680, h: 'auto', title: 'lab2 — claude', size: 38, bg: 'var(--card)', lines: [
        { t: '이름으로 부르기' },
        '❯ /paper-card 3',
        '⏺ Write(cards/memo3-card.md)',
        '  ⎿  Wrote 10 lines to cards/memo3-card.md',
        { rule: true },
        { t: '말로 부탁하기' },
        '❯ memo2를 카드로 만들어 줘',
        '⏺ Skill(paper-card)',
        '  ⎿  Loaded skill',
        '⏺ memo2를 카드로 만들어 cards/memo2-card.md에 저장했습니다.',
      ] });
      const R = this.cd.rows;
      [R[0], R[5]].forEach(r => {
        css(r.sp, { fontFamily: 'var(--sans)', fontSize: '28px', fontWeight: 700, color: 'var(--fg)', background: 'rgba(255,255,255,.09)', padding: '6px 20px 8px', borderRadius: '999px', letterSpacing: '-0.01em' });
        css(r.r, { marginBottom: '10px' });
      });
      css(R[4].r, { height: '0px', background: 'none', borderTop: '3px dashed rgba(242,243,245,.24)', margin: '26px 0 30px' });
      css(this.cd.el, { height: 'auto' });
      this.skill = R[7];
      const pre = R[7].r.firstChild, p0 = K.pos(pre, el), p1 = K.pos(R[7].sp, el);
      this.fc = K.focus(el, { x: p0.x, y: p1.y, w: p1.x + p1.w - p0.x, h: p1.h, pad: 16, r: 18, color: 'var(--mark)' });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.1, pause: 0.12 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim(this.cd.rows.filter(r => r !== this.skill).map(r => r.r), e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 12. photo-full · 회의실 장면을 화면 전체에 깔고 왼쪽 빈 벽에 옅은 가림막(c2-blank 와 같은 흰 반투명)을 둔 뒤 제목·팀·한 줄·숫자를 올린다.
  //     숫자 줄은 왼쪽 사람의 머리(x 762~, y 594~)와 어깨(y 825 에서 x 700~)에 닿지 않게 x 740, y 830 안에 둔다
  DECK.slide({
    id: 'c2-legal', title: '검토 기준을 스킬로 만든 팀도 있습니다', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: '스킬은 회사 안에서도 씁니다. Anthropic은 자기 회사 법무팀이 법무 검토 기준을 스킬에 담아 쓰는 사례를 공개했습니다. 마케터가 글을 붙여 넣으면 클로드가 그 기준에 따라 위험도를 낮음, 중간, 높음으로 표시합니다. 회사는 검토 회신이 2~3일에서 24시간으로 줄었다고 소개합니다. 측정 조건이 공개되지 않은 회사의 설명이라는 점은 감안해 주세요.\n[출처] Claude 블로그 「How Anthropic\'s legal team cut review times from days to hours with Claude」(한국어판 「Anthropic이 법률 업무에 Claude를 활용하는 방법」), 2025-12-08',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c2_legal.webp', side: 'full', pos: '50% 50%', scrimSide: 'left', scrimSize: 0.4, scrimColor: 'rgba(255,255,255,.5)',
        head: '검토 기준을<br>스킬로 만든 팀도<br>있습니다', headSize: 80, headLines: 3, y: 92, textW: 720 });
      this.team = K.chip(el, `<span style="display:inline-flex;color:var(--fg2);margin-right:14px">${K.icon('team', { size: 36 })}</span>Anthropic 법무팀`, { x: 120, y: 418, size: 36, bg: '#FFFFFF', style: { display: 'flex', alignItems: 'center', padding: '.36em .9em .4em .8em' } });
      this.desc = K.text(el, '마케팅 글을 붙여 넣으면 위험도를<br>낮음·중간·높음으로 표시합니다', { x: 122, y: 522, w: 660, size: 36, weight: 600, lh: 1.45, ls: -0.03, color: 'var(--fg2)' });
      this.lab = K.text(el, '회사가 밝힌 검토 회신 시간', { x: 124, y: 680, size: 32, weight: 750, ls: -0.02, color: 'var(--fg2)' });
      // 비교 숫자(60px)와 화살표를 좁혀 「24시간」(108px)의 끝을 x 690 안팎에 둔다(머리까지 70px 띄움). 두 숫자의 아랫선을 맞춘다
      this.n0 = K.text(el, '2~3일', { x: 120, y: 761, size: 60, weight: 800, cls: 'num', ls: -0.04, lh: 1, color: 'var(--fg2)' });
      const n0w = this.n0.offsetWidth;
      const sv = K.svg(el);
      const ax = 120 + n0w + 22, ay = 792;
      this.ar = K.path(sv, `M${ax},${ay} L${ax + 54},${ay}`, { stroke: 'var(--fg3)', width: 6, arrow: true });
      this.n1 = K.text(el, '24시간', { x: ax + 84, y: 726, size: 108, weight: 800, cls: 'num', ls: -0.045, lh: 1 });
    },
    render(t) {
      this.sc.render(t, 0);
      K.pop(this.team, t, 1.0);
      K.rise(this.desc, t, 1.15, { y: 22 });
      K.rise(this.lab, t, 1.45, { y: 16 });
      K.rise(this.n0, t, 1.55, { y: 20, blur: 0 });
      this.ar.render(t, 1.8, 0.4);
      K.rise(this.n1, t, 2.05, { y: 26, blur: 0 });
    },
  });

  // 13. split · 왼쪽을 가장자리(위·아래·왼쪽)에 닿는 장면 판, 오른쪽 열에 제목·명령 칩·/mcp·기준 한 줄(사람 표식: 어떤 서버를 믿을지는 사람이 정한다).
  //     앞 c2-legal과 다음 c2-lab2-intro가 왼쪽 글·오른쪽 장면이라 판을 왼쪽에 둔다.
  //     그림의 터미널 창(원본 x 529~)과 앱 창 세 개(~x 1438)가 원본 909px에 걸쳐 있어, 판 폭 960에서는 양옆 여백이 0이 된다.
  //     판을 1040으로 넓혀 양옆에 40px씩 남기고, 명령 칩의 줄 나눔을 「--transport http」 뒤로 옮겨 칩 폭을 줄인다(글자 열 x 1130에서 끝이 x 1840 안)
  DECK.slide({
    id: 'c2-mcp', title: '바깥 서비스는 MCP로 연결합니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '클로드 코드는 내 폴더 밖의 서비스와도 연결할 수 있습니다. 이때 쓰는 표준이 MCP입니다. 공식 문서의 예처럼 명령 한 줄로 서비스를 추가하고, /mcp로 연결 상태를 봅니다. 문서는 믿을 수 있는 서버만 연결하라고 경고합니다. 다른 곳의 내용을 가져오는 서버는, 그 내용에 섞인 지시를 클로드가 따르게 될 위험이 있기 때문입니다.\n[출처] Claude Code 공식 문서 「Connect Claude Code to tools via MCP」, 2026-11-30 확인 · 「Troubleshooting」, 2026-11-29 확인',
    setup(el) {
      const PW = 1040, TX = 1130;
      this.ph = K.photo(el, 'assets/gen/c2_mcp.webp', { x: 0, y: 0, w: PW, h: 1080, r: '0 52px 52px 0', pos: '89.2% 50%' });
      this.hd = K.headline(el, '바깥 서비스는<br>MCP로 연결합니다', { x: TX, y: 0, w: 1840 - TX, size: 80 });
      // 이어지는 줄은 명령 첫 글자(claude) 아래에 맞춰 두 칸 들여 쓴다
      this.cmd = K.termChip(el, ['claude mcp add --transport http', '  notion https://mcp.notion.com/mcp'], { x: TX, y: 0, size: 30, prefix: '$', style: { padding: '22px 30px' } });
      this.mcp = K.text(el, `${inlineCmd('/mcp')}<span style="margin-left:.5em">연결 상태 보기</span>`, { x: TX + 2, y: 0, size: 40, weight: 700, ls: -0.03 });
      // 사람 표식(K.mark 의 margin-right 0.35em = 14px)과 글자 사이를 gap 8px 더해 22px 로 둔다
      this.rule = K.text(el, `${K.mark('human', 46)}<span>믿을 수 있는 서버만 연결합니다</span>`, { x: TX + 2, y: 0, size: 40, weight: 750, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '8px' } });
      // 네 묶음을 세로 가운데에 쌓는다(제목 → 칩 60, 칩 → /mcp 58, /mcp → 기준 40)
      const parts = [[this.hd.el, 0], [this.cmd, 60], [this.mcp, 58], [this.rule, 40]];
      const total = parts.reduce((s, [n, g]) => s + g + n.offsetHeight, 0);
      let y = Math.round((1080 - total) / 2) - 10;
      parts.forEach(([n, g]) => { y += g; n.style.top = y + 'px'; y += n.offsetHeight; });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.45);
      K.wipe(this.cmd, t, 0.95, { dir: 'left', dur: 0.6, r: 18 });
      K.rise(this.mcp, t, 1.45, { y: 20 });
      K.rise(this.rule, t, 1.7, { y: 20 });
    },
  });
})();
