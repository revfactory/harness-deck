/* 2장 파트 1 · 새 대화는 아무것도 모릅니다 (deck/storyboard/ch02.md 「## 파트 ch02_p1」)
 * 터미널 화면과 요약 문장은 _workspace/02_design/captures/c2_* 의 실제 실행 출력에서 옮겼다(경로는 /…/lab2).
 * c2-claudemd 의 문구는 이 강의 프로젝트 루트 CLAUDE.md(2026-11-29 상태)에서 옮겼다.
 * 촬영: node deck/tools/shoot.mjs --unit ch02_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch02_p1 --match 'c2-repeat|c2-blank|c2-init' --times 0.2,0.5,0.8,1.2,1.7,2.2,2.6,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, kf, css, h } = DECK;
  const CH = '2장 같은 설명을 파일에 남기다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const MEM = 'Claude Code 공식 문서 「How Claude remembers your project」, 2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 사람(둥근 네모)·에이전트(원) 표식 칸. 글자 앞에 flex 항목으로 넣는다
  const markBox = (kind, sz = 34) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:${kind === 'human' ? Math.round(sz * 0.28) + 'px' : '50%'};background:var(--${kind})"></span>`;
  // 아이콘을 넣은 둥근 배지(사람 색 면이면 둥근 네모)
  const badge = (ico, bg, color, sz = 64, round = false) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:${round ? '50%' : Math.round(sz * 0.28) + 'px'};background:${bg};color:${color}">${K.icon(ico, { size: Math.round(sz * 0.55), color })}</span>`;

  // 1. film · 2장 영상(마지막 화면은 peach 단색)
  K.film({
    id: 'c2-film', title: '2장 영상', chapter: CH, theme: 'peach',
    src: 'films/ch02.mp4', first: 'assets/films/ch02_first.jpg', poster: 'assets/films/ch02_poster.jpg',
    notes: '[영상 24초. 들어오면 바로 재생됩니다.]\n새 대화창을 열 때마다 「답은 한국어로, 인용은 APA로, 표는 마크다운으로」 세 줄을 다시 치는 장면이 세 번 되풀이되고, 되풀이될수록 빨라집니다. 영상은 「이 설명, 매번 다시 해야 할까요?」라는 질문으로 끝납니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.',
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성)
  DECK.slide({
    id: 'c2-cover', title: '2장 같은 설명을 파일에 남기다', chapter: CH, layout: 'chapter-cover', theme: 'peach',
    notes: '2장은 이 질문에서 시작합니다. 새 대화를 열 때마다 같은 설명을 다시 해야 할까요? 답은 아니오입니다. 설명을 파일에 적어 두면 됩니다. 어떤 파일에 어떻게 적는지 보겠습니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '2장', title: '같은 설명을<br>파일에 남기다', q: '새 대화를 열 때마다<br>이걸 또 설명해야 하나요?', parts: PARTS, cur: 1, img: 'assets/gen/c2_cover.webp', pos: '50% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. scene · 설명 세 줄은 앞 영상이 보였으므로 화면에 쓰지 않는다. 판을 왼쪽에 둬서 글자 쪽이
  //    표지(왼쪽) → 이 장(오른쪽) → c2-blank(왼쪽) → c2-one-file(오른쪽)로 번갈아 바뀌게 한다.
  //    판 1280×972는 왼쪽·아래 가장자리에 닿고 오른쪽 위 모서리만 둥글다(c2-one-file 의 판은 전체 높이라 모양이 다르다).
  //    그림은 오른쪽에 맞춰 써서 창 세 개가 판 오른쪽, 곧 글자 열 옆에 온다. 판은 왼쪽 가장자리에서 세 번 끊어 드러난다.
  //    끊는 자리가 그림 속 창의 왼쪽 끝이라 뒤 창 → 가운데 창 → 앞 창 순서로 하나씩 열린다.
  //    오른쪽 열(x 1360~1820)에 제목 네 줄을 판 윗변에 맞춰 붙이고, 보조 문장을 그 아래에 둔다
  DECK.slide({
    id: 'c2-repeat', title: '새 대화를 열 때마다 같은 설명을 칩니다', chapter: CH, layout: 'scene', theme: 'paper',
    notes: '1장처럼 폴더 일을 맡기며 며칠 쓰다 보면 이런 일이 생깁니다. 대화를 새로 열 때마다 「답은 한국어로, 인용은 APA로, 표는 마크다운으로」 같은 설명을 다시 칩니다. 한두 번은 괜찮지만 매번 치다 보면 빠뜨리는 날도 생깁니다.',
    setup(el) {
      // 판 1280×972. 이미지(3:2)는 높이에 맞춰 1458px 폭이 되고 오른쪽에 붙인다. 판 안에서 창 왼쪽 끝은 약 303(뒤)·500(가운데)·755(앞)px
      this.ph = K.photo(el, 'assets/gen/c2_repeat.webp', { x: 0, y: 108, w: 1280, h: 972, r: '0 56px 0 0', pos: '100% 50%' });
      // 제목 첫 줄 글자 윗선을 판 윗변(y 108)에 맞춘다
      this.hd = K.headline(el, '새 대화를<br>열 때마다<br>같은 설명을<br>칩니다', { x: 1360, y: 98, w: 460, size: 72, lh: 1.18 });
      this.sub = K.text(el, '한두 번은 괜찮지만,<br>매번 치다 보면<br><b style="color:var(--fg);font-weight:750">빠뜨리는 날</b>이 생깁니다',
        { x: 1362, y: 500, w: 460, size: 36, weight: 600, lh: 1.5, ls: -0.03, color: 'var(--fg2)' });
    },
    render(t) {
      // 드러나는 경계(판 안 px, 화면 왼쪽 끝이 0). 창 왼쪽 끝 앞에서 잠깐 멈췄다가 다음 창까지 연다
      const P = kf(t, [[0, -70], [0.42, 460, ease.swift], [0.6, 460], [0.98, 725, ease.swift], [1.15, 725], [1.6, 1360, ease.swift]]);
      const m = P >= 1350 ? 'none' : `linear-gradient(90deg, #000 ${(P - 46).toFixed(1)}px, transparent ${(P + 46).toFixed(1)}px)`;
      css(this.ph.el, { maskImage: m, webkitMaskImage: m, opacity: P > -60 ? 1 : 0 });
      // 판이 왼쪽이므로 그림은 오른쪽에서 왼쪽으로 조금 밀려 들어오며 자리 잡는다
      const q = ease.outCubic(clamp(t / 2.4));
      css(this.ph.im, { transform: `translateX(${((1 - q) * 30).toFixed(1)}px) scale(${lerp(1.06, 1, q).toFixed(4)})` });
      this.hd.render(t, 0.4);
      K.rise(this.sub, t, 1.0, { y: 24 });
    },
  });

  // 4. split · 이미지를 화면 전체에 깔고, 이미지 왼쪽의 빈 벽에 제목과 문장 한 줄을 올린다.
  //    결론(파일에 적어 둔다)은 다음 장 c2-one-file 이 말하므로 두지 않는다. 제목과 문장 묶음(y 291~789)을 세로 가운데에 둔다
  DECK.slide({
    id: 'c2-blank', title: '새 대화는 빈 상태로 시작합니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '클로드 코드는 대화를 새로 열 때마다 빈 상태로 시작합니다. 앞 대화에서 주고받은 말은 새 대화에 들어 있지 않습니다. 클로드가 스스로 적어 두는 메모도 있지만, 무엇을 적을지는 클로드가 정합니다. 내가 꼭 이어 가고 싶은 설명이 거기에 들어간다고 장담할 수 없습니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」, 2026-11-29 확인 · 같은 문서 「Auto memory」 절, 2026-11-30 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c2_blank.webp', { x: 0, y: 0, w: 1920, h: 1080, pos: '50% 62%', scrim: { side: 'left', color: 'rgba(255,255,255,.42)', size: 0.36 } });
      // 제목 세 줄 높이 92×1.14×3 ≈ 315, 문장 두 줄 108, 사이 75 → 묶음 498px 를 화면 높이 가운데(540)에 맞춘다
      this.hd = K.headline(el, '새 대화는<br>빈 상태로<br>시작합니다', { x: 120, y: 291, w: 560, size: 92, lh: 1.14 });
      this.l1 = K.text(el, '앞 대화에서 주고받은 말은<br>새 대화에 들어 있지 않습니다', { x: 122, y: 681, w: 600, size: 36, weight: 600, lh: 1.5, ls: -0.025, color: 'var(--fg2)' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -40 });
      this.hd.render(t, 0.5);
      K.rise(this.l1, t, 1.05, { y: 24 });
    },
  });

  // 5. scene · 판을 왼쪽에(c2-blank 와 글자 쪽을 바꾼다), 오른쪽에 문장
  DECK.slide({
    id: 'c2-one-file', title: '설명을 파일 한 장에 적어 둡니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '그래서 꼭 이어져야 하는 설명은 내가 파일 한 장에 적어 둡니다. 공식 문서도 대화가 바뀌어도 남아야 하는 내용은 파일에 적는다고 설명합니다. 클로드 코드는 대화를 시작할 때마다 이 파일을 먼저 읽습니다. 한 번 적어 두면 새 대화에서도 같은 설명을 다시 칠 필요가 없습니다.\n[출처] ' + MEM,
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c2_one_file.webp', side: 'left', ratio: 0.62, pos: '0% 50%', drift: 50,
        head: '설명을<br><b class="t-human">파일 한 장</b>에<br>적어 둡니다', headSize: 76, headLines: 3, y: 300,
        sub: '클로드는 대화를 시작할 때<br>이 파일부터 읽습니다' });
    },
    render(t) { this.sc.render(t, 0); },
  });

  // 6. doc · 화면 아래로 이어지는 흰 문서 창 하나(실제 CLAUDE.md 의 제목·목표·변경 이력 한 행, 생략한 곳은 흐린 …).
  //    창 머리줄 오른쪽에 「이 강의 자료를 만든 폴더에 있는 실제 파일입니다」. 강조: 「청중 다수가 클로드 코드를 처음 보므로」에 형광펜
  DECK.slide({
    id: 'c2-claudemd', title: '이 파일이 CLAUDE.md입니다', chapter: CH, layout: 'doc', theme: 'paper', steps: 1,
    notes: '이 파일 이름이 CLAUDE.md입니다. 지금 보시는 것은 이 강의 자료를 만든 폴더에 실제로 있는 CLAUDE.md입니다. 무엇을 만드는지, 그리고 언제 무엇을 바꿨는지가 적혀 있습니다.\n[강조] 여기 「청중 다수가 클로드 코드를 처음 보므로」라고 적어 두었습니다. 그래서 이 폴더에서 대화를 열 때마다 클로드는 이 문장을 먼저 읽고 일을 시작합니다.\n[출처] ' + MEM + ' · 이 강의 프로젝트의 CLAUDE.md, 2026-11-29 상태',
    setup(el) {
      this.hd = K.headline(el, '이 파일이 CLAUDE.md입니다', { x: 120, y: 78, w: 1680, size: 84 });
      const dim = s => `<span style="color:var(--fg2)">${s}</span>`;
      // 창의 아래쪽은 화면 밖으로 이어진다(파일이 더 길다는 뜻). 창 높이를 화면보다 길게 잡는다
      this.doc = K.doc(el, { x: 120, y: 250, w: 1680, h: 900, name: 'CLAUDE.md', nameSize: 56, size: 40, lines: [
        `<span style="color:var(--fg2);font-weight:700;margin-right:.4em">#</span><span style="color:var(--fg);font-weight:800">서강대 강의 덱</span>`,
        '',
        `<span style="color:var(--fg)"><b style="font-weight:800">목표:</b> ${dim('…')} <span class="hl" style="white-space:nowrap">청중 다수가 클로드 코드를 처음 보므로</span> 이야기 흐름, 쉬운 우리말, 자주 나오는 생성 이미지, 밝고 친근한 화면으로 만든다 ${dim('…')}</span>`,
        '',
        `<b style="color:var(--fg);font-weight:800">변경 이력</b>`,
        `<div style="display:grid;grid-template-columns:250px 1fr 520px;gap:34px;align-items:start;background:var(--bubble);border-radius:22px;padding:24px 34px;margin-top:12px;font-size:34px;line-height:1.45;color:var(--fg)">` +
          `<span class="mono" style="font-size:32px;font-weight:700">2026-11-29</span>` +
          `<span>청중 기준을 「클로드 코드를 처음 보는 대학원생·교수」로 바꾸고 ${dim('…')}</span>` +
          `<span>"이해하기 어렵고 번역투가 많다", ${dim('…')} 피드백</span></div>`,
        dim('…'),
      ] });
      const R = this.doc.rows;
      css(R[0], { fontSize: '50px', lineHeight: 1.3, marginTop: '4px' });
      css(R[1], { height: '20px' }); css(R[3], { height: '26px' });
      css(R[2], { lineHeight: 1.55 });
      css(R[6], { marginTop: '10px', paddingLeft: '34px' });
      css(this.doc.body, { padding: '34px 48px 36px' });
      // 머리줄: 파일 이름은 왼쪽, 「실제 파일」 표지는 오른쪽 끝
      const tab = this.doc.el.firstChild;
      css(tab, { display: 'flex', alignItems: 'center', padding: '26px 40px' });
      this.cap = h('span', '', tab, `<span style="display:inline-flex;margin-right:14px">${K.icon('folder', { size: 34 })}</span>이 강의 자료를 만든 폴더에 있는 실제 파일입니다`);
      css(this.cap, { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--sans)', fontSize: '32px', fontWeight: 650, letterSpacing: '-0.03em', color: 'var(--fg2)',
        background: 'var(--bubble)', borderRadius: '999px', padding: '12px 28px' });
      this.mk = K.marker(R[2].querySelector('.hl'));
      this.others = [R[0], R[4], R[5], R[6]];
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.doc.render(t, 0.4, { each: 0.1, y: 120 });
      K.rise(this.cap, t, 1.3, { y: 0, x: 24, dur: 0.5, blur: 0 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim(this.others, e, 0.4);
      this.mk.render(S(1), 0.1);
    },
  });

  // 7. compare · 맨 위 가운데 요청 칩에서 두 갈래 선이 두 카드로 내려간다(같은 요청, 다른 답).
  //    두 카드의 항목을 가로로 맞춘다(요약↔질문, 방법, 결과, 한계). 왼쪽에만 있는 「메모 작성자 의견」 줄은 오른쪽 카드보다 아래로 내려간다.
  //    오른쪽 카드 바로 아래 빈 자리에 사람 쪽 옅은 카드(--human-soft)로 「CLAUDE.md 끝에 더한 규칙」 세 줄. 오른쪽 답이 무엇을 따랐는지를 강조 전에 보인다.
  //    강조: 왼쪽 「16%p 올랐습니다」·「메모 작성자 의견」 줄(규칙을 어긴 곳), 오른쪽 「(인용 주의)」(규칙을 따른 곳)에 테두리, 나머지 줄은 흐리게(규칙 카드는 그대로)
  DECK.slide({
    id: 'c2-before-after', title: '같은 요청인데 답이 달라졌습니다', chapter: CH, layout: 'compare', theme: 'white', steps: 1,
    notes: '같은 메모를 같은 말로 요약해 달라고 했습니다. 왼쪽은 폴더에 CLAUDE.md가 없을 때, 오른쪽은 CLAUDE.md를 만든 뒤입니다. 이 파일은 잠시 뒤에 볼 /init으로 초안을 받고, 끝에 내 규칙 세 줄을 더했습니다. 규칙은 네 줄로만 쓸 것, 메모에 없는 계산은 붙이지 말 것, 비교군이 없으면 「인용 주의」를 붙일 것이었습니다.\n[강조] 왼쪽은 메모에 없는 16%p를 계산해 넣고 작성자 의견까지 붙였습니다. 오른쪽은 네 줄로 쓰고 결과 끝에 「인용 주의」를 붙였습니다. 각각 한 번 실행한 결과라서, 같은 요청이라도 문장은 실행할 때마다 조금씩 다릅니다.\n[출처] 실행 캡처 c2_01_before_claudemd.txt, c2_05_after_claudemd.txt, c2_02_init.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '같은 요청인데 답이 달라졌습니다', { x: 120, y: 52, w: 1680, size: 72, align: 'center' });
      const QY = 158;
      this.req = K.termChip(el, 'memo2.md를 요약해 줘', { x: 0, y: QY, size: 32, prefix: '❯' });
      const rw = this.req.offsetWidth, rh = this.req.offsetHeight;
      this.req.style.left = Math.round(960 - rw / 2) + 'px';
      const CY = 294, CW = 840, XL = 100, XR = 980, PX = 40, HEAD = 96, VP = 16;
      const head = (x, name, kind) => K.text(el, `${kind === 'before' ? badge('x', 'var(--line)', 'var(--fg2)', 56) : badge('check', 'var(--human)', '#fff', 56)}${name}`,
        { x: x + PX, y: CY + 26, size: 36, weight: 800, ls: -0.04, style: { display: 'flex', alignItems: 'center', gap: '18px', whiteSpace: 'nowrap' } });
      // 강조 테두리를 두를 어절. 강조 전에는 띄어쓰기 한 칸만 두고, 강조할 때 어절 앞 여백이 .38em 벌어지며 테두리가 들어갈 자리를 만든다(두 어절 모두 줄 끝이라 뒤 글자는 밀리지 않는다)
      const tg = s => `<span class="tg" style="display:inline-block;white-space:nowrap">${s}</span>`;
      const pairs = [
        ['요약:', '연구실 회의록을 공유 문서로 남기면 다음 회의 전까지 할 일을 끝내는 비율이 오르는지 살펴본 논문 메모입니다.', '질문:', '회의 직후 할 일을 문서로 공유하면 다음 회의 전까지 끝내는 비율이 오르는가'],
        ['방법:', '연구실 9곳을 12주 동안 관찰했습니다. 회의록을 공유하기 전 6주와 공유한 뒤 6주를 비교했습니다.', '방법:', '연구실 9곳을 12주 동안 관찰했고, 회의록 공유 전 6주와 후 6주를 비교함'],
        ['결과:', `할 일 완료율이 58%에서 74%로 ${tg('16%p 올랐습니다.')}`, '결과:', `할 일 완료율이 58%에서 74%로 올랐다 ${tg('(인용 주의)')}`],
        ['한계:', '참여한 연구실이 스스로 신청했고, 비교군이 없습니다.', '한계:', '연구실이 스스로 참여를 신청했고, 비교군이 없음'],
        ['메모 작성자 의견:', '비교군 없이 전후만 비교했으므로 인용할 때 조심해야 합니다.', null, null],
      ];
      // 카드(면)를 먼저 만들고 그 위에 줄을 올린다. 줄 높이는 같은 행의 두 칸 가운데 큰 쪽에 맞춘다
      this.L = K.card(el, { x: XL, y: CY, w: CW, h: 100, r: 36, shadow: 2, bg: '#FFFFFF' });
      this.R = K.card(el, { x: XR, y: CY, w: CW, h: 100, r: 36, shadow: 2, bg: '#FFFFFF' });
      this.hL = head(XL, '폴더에 CLAUDE.md가 없을 때', 'before');
      this.hR = head(XR, 'CLAUDE.md를 만든 뒤', 'after');
      const cell = (x, y, lab, txt) => K.text(el, `<b style="font-weight:800">${lab}</b> ${txt}`, { x: x + PX, y, w: CW - PX * 2, size: 32, weight: 500, lh: 1.42, ls: -0.025 });
      let y = CY + HEAD + 14;
      this.rowsUI = pairs.map(([la, ta, lb, tb], i) => {
        const a = cell(XL, y + VP, la, ta), b = lb ? cell(XR, y + VP, lb, tb) : null;
        const hh = Math.max(a.offsetHeight, b ? b.offsetHeight : 0) + VP * 2;
        const sep = [XL, XR].map((x, k) => {
          if (k === 1 && !b) return null;
          const d = h('div', 'a', el); css(d, { left: x + PX + 'px', top: y + 'px', width: CW - PX * 2 + 'px', height: '2px', borderRadius: '1px', background: 'var(--line)' });
          return d;
        });
        const r = { a, b, y, h: hh, sep };
        y += hh;
        return r;
      });
      const last = this.rowsUI[this.rowsUI.length - 1], prev = this.rowsUI[this.rowsUI.length - 2];
      this.L.style.height = last.y + last.h + 22 - CY + 'px';
      const rBot = prev.y + prev.h + 22;
      this.R.style.height = rBot - CY + 'px';
      // 오른쪽 카드 아래: CLAUDE.md 끝에 더한 규칙(사람이 정한 것이라 사람 쪽 옅은 카드). 왼쪽 열에 라벨, 오른쪽 열에 규칙 세 줄
      const rule = s => `<div style="display:flex;align-items:center;gap:16px"><span style="flex:none;width:14px;height:14px;border-radius:4px;background:var(--human)"></span><span>${s}</span></div>`;
      this.rules = K.card(el, { x: XR, y: rBot + 20, w: CW, pad: 0, r: 30, shadow: 0, bg: 'var(--human-soft)',
        style: { display: 'grid', gridTemplateColumns: '214px 1fr', columnGap: '26px', alignItems: 'center', padding: '24px 34px 24px 36px' },
        html: `<div class="rl" style="font-size:26px;font-weight:750;line-height:1.36;letter-spacing:-0.02em;color:var(--human-text)"><span class="mono" style="font-weight:700;letter-spacing:0">CLAUDE.md</span> 끝에<br>더한 규칙</div>` +
          `<div style="display:flex;flex-direction:column;gap:6px;font-size:30px;font-weight:650;line-height:1.3;letter-spacing:-0.03em;color:var(--fg)">` +
          ['네 줄로만 쓴다', '메모에 없는 계산은 붙이지 않는다', '비교군이 없으면 「인용 주의」를 붙인다'].map(rule).join('') + '</div>' });
      this.ruleRows = [this.rules.querySelector('.rl'), ...this.rules.lastChild.children];
      // 요청 칩에서 두 카드로 내려가는 갈래 선
      const sv = K.svg(el), my = QY + rh / 2, cl = XL + CW / 2, cr = XR + CW / 2, x0 = 960 - rw / 2 - 16, x1 = 960 + rw / 2 + 16;
      this.br = [
        K.path(sv, `M${x0},${my} H${cl + 30} Q${cl},${my} ${cl},${my + 30} V${CY - 12}`, { stroke: 'var(--fg3)', width: 5, arrow: true }),
        K.path(sv, `M${x1},${my} H${cr - 30} Q${cr},${my} ${cr},${my + 30} V${CY - 12}`, { stroke: 'var(--fg3)', width: 5, arrow: true }),
      ];
      // 어절 테두리는 여백이 벌어진 뒤의 위치로 잰다
      this.tgs = [this.rowsUI[2].a.querySelector('.tg'), this.rowsUI[2].b.querySelector('.tg')];
      this.tgs.forEach(n => { n.style.marginLeft = '.38em'; });
      const wordBox = n => { const p = K.pos(n, el); return K.focus(el, { x: p.x - 12, y: p.y - 6, w: p.w + 24, h: p.h + 12, pad: 0, r: 14 }); };
      this.fx = [wordBox(this.tgs[0]), K.focus(el, { target: last.a, pad: 12, r: 18 }), wordBox(this.tgs[1])];
      this.tgs.forEach(n => { n.style.marginLeft = '0'; });
      this.dimEls = [0, 1, 3].flatMap(i => [this.rowsUI[i].a, this.rowsUI[i].b]);
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.req, t, 0.4, { y: 20, blur: 0, from: 0.96 });
      this.br.forEach((b, i) => b.render(t, 0.7 + i * 0.06, 0.45));
      K.rise(this.L, t, 0.95, { from: 0.97, blur: 0, y: 36 });
      K.rise(this.R, t, 1.05, { from: 0.97, blur: 0, y: 36 });
      K.rise(this.hL, t, 1.15, { y: 16, blur: 0 });
      K.rise(this.hR, t, 1.25, { y: 16, blur: 0 });
      // 같은 행의 두 칸이 함께 나온다(행끼리 비교되게)
      this.rowsUI.forEach((r, i) => {
        const st = 1.35 + i * 0.14;
        K.rise(r.a, t, st, { y: 14, dur: 0.45, blur: 0 });
        if (r.b) K.rise(r.b, t, st + 0.04, { y: 14, dur: 0.45, blur: 0 });
        r.sep.forEach(d => { if (d) d.style.opacity = prog(t, st - 0.05, 0.3).toFixed(3); });
      });
      // 규칙 카드는 오른쪽 카드의 마지막 행 다음에 올라오고, 라벨과 규칙 줄이 차례로 나온다
      K.rise(this.rules, t, 2.0, { from: 0.97, blur: 0, y: 24, dur: 0.5 });
      this.ruleRows.forEach((r, k) => K.rise(r, t, 2.12 + k * 0.07, { y: 10, x: k ? 14 : 0, dur: 0.42, blur: 0 }));
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.tgs.forEach(n => { n.style.marginLeft = (0.38 * e).toFixed(3) + 'em'; });
      K.dim(this.dimEls, e, 0.3);
      this.fx.forEach((f, i) => f.render(S(1), 0.05 + i * 0.07));
    },
  });

  // 8. terminal · ink 전면(실제 화면 c2_02_init.txt, 경로만 바꿈). 밝기는 초안 쪽이 밝다:
  //    영어 문단은 흐린 줄(--code-dim), 왼쪽 줄을 그은 미리보기 네 줄(절 제목 셋은 굵게)은 본문 글자색(--code-fg).
  //    영어 문단을 문장 끝에서 끊어 네 줄로 다시 접고(가장 긴 줄 49자), 오른쪽에 빈 열을 만들어 흰 칩 두 개를 같은 x 에 세운다.
  //    칩은 묶음 오른쪽의 얇은 괄호에서 점선으로 이어진다. 문단 → 「코드가 아니라 메모 모음이라고 알아봄」, 미리보기 → 「폴더를 읽고 쓴 초안 33줄」.
  //    칩은 줄이 다 나온 뒤 차례로 붙고(3초 안), 터미널 글자를 가리지 않는다
  DECK.slide({
    id: 'c2-init', title: '/init이 초안을 만들어 줍니다', chapter: CH, layout: 'terminal', theme: 'ink',
    notes: 'CLAUDE.md를 처음부터 쓸 필요는 없습니다. /init을 치면 클로드가 폴더를 읽고 초안을 써 줍니다. 이 폴더가 코드가 아니라 메모 모음이라는 것을 알아보고, 메모 형식과 다룰 때 주의할 점을 33줄로 적었습니다. 설명은 영어로 나왔지만 파일 내용은 메모에 맞춰 한국어로 썼습니다.\n[출처] ' + MEM + ' · 실행 캡처 c2_02_init.txt, c2_03_init_claudemd.md(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '/init이 초안을 만들어 줍니다', { x: 120, y: 76, size: 68 });
      this.cd = K.code(el, { x: 120, y: 200, w: 1680, h: 'auto', title: 'lab2 — claude', size: 34, bg: 'var(--card)', blank: 0.5, lines: [
        '❯ /init', '',
        "⏺ This isn't a codebase: it's three Korean",
        '  paper-reading memos with a fixed format.',
        "  There's no build, lint, or test tooling, so the",
        '  CLAUDE.md records the memo conventions instead.', '',
        '⏺ Write(/…/lab2/CLAUDE.md)',
        '  ⎿  Wrote 33 lines to /…/lab2/CLAUDE.md',
        { t: '## 이 저장소의 성격', bold: true },
        { t: '코드가 아니라 논문을 읽고 남긴 메모 모음이다.' },
        { t: '## 메모 형식', bold: true },
        { t: '## 메모를 다룰 때', bold: true },
      ] });
      const R = this.cd.rows;
      this.para = R.slice(2, 6);
      this.para.forEach(r => css(r.sp, { color: 'var(--code-dim)' }));   // ⏺ 표시는 에이전트 색 그대로
      this.prev = R.slice(9, 13);
      this.prev.forEach((r, i) => css(r.r, { marginLeft: '86px', paddingLeft: '30px', borderLeft: '4px solid rgba(242,243,245,.22)', color: 'var(--code-fg)',
        paddingTop: i === 0 ? '8px' : '0', paddingBottom: i === 3 ? '6px' : '0', marginTop: i === 0 ? '6px' : '0' }));
      // 묶음의 위아래와 가장 긴 줄의 오른쪽 끝을 잰다. 괄호는 두 묶음 모두 같은 x 에 둔다
      const box = rows => {
        const ps = rows.map(r => K.pos(r.r, el)), ss = rows.map(r => K.pos(r.sp, el));
        return { top: ps[0].y + 8, bot: ps[ps.length - 1].y + ps[ps.length - 1].h - 8, right: Math.max(...ss.map(s => s.x + s.w)) };
      };
      const A = box(this.para), B = box(this.prev);
      const bx = Math.max(A.right, B.right) + 34;
      const chipOf = s => K.chip(el, s, { x: 0, y: 0, size: 30, bg: '#FFFFFF', color: '#1A1D24', shadow: false, style: { fontWeight: 700, letterSpacing: '-0.025em' } });
      const cA = chipOf('코드가 아니라 메모 모음이라고 알아봄'), cB = chipOf('폴더를 읽고 쓴 초안 33줄');
      const cw = Math.max(cA.offsetWidth, cB.offsetWidth);
      const cx = Math.min(bx + 96, 1764 - cw);   // 카드 오른쪽 안쪽(1764) 안에 들어오게
      const sv = K.svg(el);
      this.labs = [[A, cA], [B, cB]].map(([g, c]) => {
        const mid = Math.round((g.top + g.bot) / 2);
        css(c, { left: cx + 'px', top: Math.round(mid - c.offsetHeight / 2) + 'px' });
        const br = K.path(sv, `M${bx - 14},${g.top} H${bx} V${g.bot} H${bx - 14}`, { stroke: 'rgba(242,243,245,.34)', width: 3 });
        const ln = K.path(sv, `M${bx + 12},${mid} H${cx - 16}`, { stroke: 'rgba(242,243,245,.45)', width: 3, dash: '2 10' });
        return { chip: c, br, ln };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.08, pause: 0.22 });
      // 문단 마지막 줄이 나온 직후(약 1.6초)와 미리보기 마지막 줄이 나온 직후(약 2.15초)에 괄호 → 점선 → 칩
      [1.72, 2.26].forEach((st, i) => {
        const L = this.labs[i];
        L.br.render(t, st, 0.3);
        L.ln.render(t, st + 0.16, 0.26);
        K.pop(L.chip, t, st + 0.3);
      });
    },
  });

  // 9. checklist · 왼쪽에 큰 제목 세 줄, 오른쪽 가장자리에 붙은 흰 종이 한 장. 머리줄에 파일 이름 CLAUDE.md(터미널 글꼴 굵게).
  //    체크 네 줄마다 굵은 갈래 이름(44px) 아래 이 장에서 본 예 한 줄(32px 보조 글자색). 예는 체크가 그어진 직후 올라온다. 구분선 아래 보조 문장
  DECK.slide({
    id: 'c2-what-to-write', title: '폴더를 읽어도 알 수 없는 것만 적습니다', chapter: CH, layout: 'checklist', theme: 'paper',
    notes: '무엇을 적을지는 공식 문서가 기준을 줍니다. 클로드가 폴더를 읽어서 알 수 있는 내용은 적지 않습니다. 문서는 코드를 읽어서 알 수 있는 것은 빼라고 하는데, 연구 폴더라면 파일을 읽어서 알 수 있는 것입니다. 대신 결과를 확인하는 방법, 헷갈리기 쉬운 곳, 폴더 밖에서 정한 것, 두 번 고쳐 준 것을 적습니다. 예를 들면 요약한 수치는 메모 원문과 맞춰 본다, 「내 생각」 줄은 작성자의 의견이다, 인용은 APA로, 요약은 네 줄로 같은 줄입니다. 파일 하나는 200줄 미만을 목표로 합니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」·「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '폴더를 읽어도<br>알 수 없는 것만<br>적습니다', { x: 120, y: 316, w: 720, size: 96, lh: 1.16 });
      // 오른쪽 가장자리에 닿는 종이(안쪽 모서리만 둥글게)
      this.sheet = K.card(el, { x: 860, y: 96, w: 1060, h: 888, pad: 0, r: 0, shadow: 3, bg: '#FFFFFF', style: { borderRadius: '44px 0 0 44px' } });
      this.top = K.text(el, `<span style="display:inline-flex;color:var(--fg2)">${K.icon('file', { size: 44 })}</span><span class="mono" style="font-size:40px;font-weight:700;letter-spacing:0;color:var(--fg)">CLAUDE.md</span>`,
        { x: 940, y: 138, style: { display: 'flex', alignItems: 'center', gap: '18px', whiteSpace: 'nowrap' } });
      this.topRule = h('div', 'a', el);
      css(this.topRule, { left: '860px', top: '226px', width: '1060px', height: '2px', background: 'var(--line)' });
      const item = (name, ex) => `<div style="font-size:44px;font-weight:750;letter-spacing:-0.035em;line-height:1.3;color:var(--fg)">${name}</div>` +
        `<div class="ex" style="font-size:32px;font-weight:550;letter-spacing:-0.025em;line-height:1.4;margin-top:8px;color:var(--fg2)">${ex}</div>`;
      this.ck = K.checks(el, [
        item('결과를 확인하는 방법', '요약한 수치는 메모 원문과 맞춰 본다'),
        item('헷갈리기 쉬운 곳', '「내 생각」 줄은 작성자의 의견이다'),
        item('폴더 밖에서 정한 것', '인용은 APA로'),
        item('두 번 고쳐 준 것', '요약은 네 줄로'),
      ], { x: 940, y: 276, w: 900, size: 44, gap: 34, weight: 750 });
      this.exs = this.ck.rows.map(r => r.tx.querySelector('.ex'));
      this.rule = h('div', 'a', el);
      css(this.rule, { left: '940px', top: '866px', width: '860px', height: '3px', borderRadius: '2px', background: 'var(--line)' });
      this.foot = K.text(el, '파일 하나는 <b style="color:var(--fg);font-weight:800">200줄 미만</b>을 목표로 합니다', { x: 940, y: 894, size: 38, weight: 600, ls: -0.03, color: 'var(--fg2)' });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sheet, t, 0.35, { x: 120, y: 0, dur: 0.7, blur: 0 });
      K.rise(this.top, t, 0.6, { x: 60, y: 0, dur: 0.5, blur: 0 });
      this.topRule.style.opacity = prog(t, 0.6, 0.4).toFixed(3);
      const T = [0.8, 0.96, 1.12, 1.28];
      this.ck.render(t, T);
      this.exs.forEach((ex, i) => K.rise(ex, t, T[i] + 0.42, { y: 12, dur: 0.45, blur: 0 }));
      K.wipe(this.rule, t, 1.85, { dir: 'left', dur: 0.5 });
      K.rise(this.foot, t, 1.95, { y: 20 });
    },
  });

  // 10. file-tree · ~/.claude/CLAUDE.md 는 위쪽 판에 따로, my-research/ 트리는 아래쪽 판에. data/ 아래는 한 칸 더 짙은 띠로 범위를 보인다.
  //     파일마다 오른쪽 열에 같은 흰 설명 칩(점선으로 이름과 잇는다)
  DECK.slide({
    id: 'c2-where', title: '둔 곳에 따라 적용 범위가 다릅니다', chapter: CH, layout: 'file-tree', theme: 'white',
    notes: 'CLAUDE.md는 어디에 두느냐에 따라 적용 범위가 달라집니다. 홈 폴더의 .claude 안에 두면 내 컴퓨터의 모든 폴더에서 읽습니다. 연구 폴더 맨 위에 두면 그 폴더에서 읽고, 같은 폴더를 쓰는 사람과 나눌 수 있습니다. 나만 쓸 설정은 CLAUDE.local.md에 둡니다. 하위 폴더에 둔 파일은 그 폴더 일을 할 때 읽습니다.\n[출처] ' + MEM,
    setup(el) {
      this.hd = K.headline(el, '둔 곳에 따라 적용 범위가 다릅니다', { x: 120, y: 84, size: 76 });
      this.pTop = K.card(el, { x: 100, y: 236, w: 1720, h: 132, r: 36, shadow: 0 });
      this.pBot = K.card(el, { x: 100, y: 412, w: 1720, h: 580, r: 36, shadow: 0 });
      this.band = K.card(el, { x: 236, y: 776, w: 1560, h: 192, r: 28, shadow: 0, bg: 'rgba(26,29,36,.045)' });
      const IX = 168, IND = 84, CX = 1000;
      const D = [
        { name: '~/.claude/CLAUDE.md', ico: 'file', d: 0, y: 302, chip: '내 컴퓨터의 모든 폴더에서 읽습니다' },
        { name: 'my-research/', ico: 'folder', d: 0, y: 478 },
        { name: 'CLAUDE.md', ico: 'file', d: 1, y: 588, chip: '이 폴더에서 읽고, 함께 쓰는 사람과 나눕니다' },
        { name: 'CLAUDE.local.md', ico: 'file', d: 1, y: 698, chip: '이 폴더에서 읽고, 나만 씁니다' },
        { name: 'data/', ico: 'folder', d: 1, y: 822 },
        { name: 'CLAUDE.md', ico: 'file', d: 2, y: 922, chip: 'data 폴더 일을 할 때 읽습니다' },
      ];
      const sv = K.svg(el);
      this.rowsUI = D.map(r => {
        const x = IX + r.d * IND;
        const folder = r.ico === 'folder';
        const row = K.text(el, `<span style="color:${folder ? 'var(--fg2)' : 'var(--fg)'};display:inline-flex">${K.icon(r.ico, { size: 44 })}</span><span class="mono" style="font-weight:${folder ? 600 : 700};color:${folder ? 'var(--fg2)' : 'var(--fg)'}">${r.name}</span>`,
          { x, y: r.y - 32, size: 40, style: { display: 'flex', alignItems: 'center', gap: '18px', height: '64px', whiteSpace: 'nowrap' } });
        let chip = null, lead = null;
        if (r.chip) {
          chip = K.chip(el, r.chip, { x: CX, y: r.y - 31, size: 32, bg: '#FFFFFF', color: 'var(--fg2)', style: { fontWeight: 650, padding: '.38em .9em' } });
          const endX = x + row.offsetWidth + 26;
          lead = K.path(sv, `M${endX},${r.y} L${CX - 22},${r.y}`, { stroke: 'var(--fg3)', width: 3, dash: '2 11' });
        }
        return { row, chip, lead, x, y: r.y, d: r.d };
      });
      // 들여쓰기 선(폴더 아이콘 아래에서 자식 아이콘 앞까지)
      const branch = (pi, kids) => {
        const p = this.rowsUI[pi], px = p.x + 22, top = p.y + 30, last = this.rowsUI[kids[kids.length - 1]].y;
        const d = `M${px},${top} V${last - 18} Q${px},${last} ${px + 18},${last} H${p.x + IND - 14}` + kids.slice(0, -1).map(k => ` M${px},${this.rowsUI[k].y} H${p.x + IND - 14}`).join('');
        return K.path(sv, d, { stroke: 'var(--fg3)', width: 4 });
      };
      this.lines = [branch(1, [2, 3, 4]), branch(4, [5])];
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.pTop, t, 0.4, { from: 0.98, blur: 0, y: 30 });
      K.rise(this.pBot, t, 0.55, { from: 0.98, blur: 0, y: 30 });
      K.rise(this.band, t, 1.15, { from: 0.98, blur: 0, y: 16 });
      const T = [0.6, 0.85, 1.05, 1.17, 1.29, 1.5];
      this.rowsUI.forEach((r, i) => {
        K.rise(r.row, t, T[i], { y: 0, x: -24, dur: 0.5, blur: 0 });
        if (r.lead) r.lead.render(t, T[i] + 0.25, 0.4);
        if (r.chip) K.pop(r.chip, t, T[i] + 0.4);
      });
      this.lines[0].render(t, 0.98, 0.6);
      this.lines[1].render(t, 1.42, 0.3);
    },
  });

  // 11. split · 왼쪽 4할에 제목과 두 줄 대비(흰 카드 두 장, 둥근 네모·원 표식), 오른쪽 6할은 가장자리에 닿는 장면 판.
  //     누가 쓰는지가 대비되게 「내가 씁니다」는 사람 색, 「클로드가 적습니다」는 에이전트 색. 무엇을 적는지(내가 고쳐 준 것과 좋아하는 방식)는 본문 색
  DECK.slide({
    id: 'c2-auto-memory', title: '클로드가 직접 적는 메모도 있습니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: 'CLAUDE.md는 내가 쓰는 파일입니다. 이와 따로 클로드가 직접 적는 메모가 있는데, 이것을 자동 메모리라고 부릅니다. 내가 고쳐 준 것이나 선호하는 방식을 클로드가 적어 두고, 다음 대화를 시작할 때 MEMORY.md의 앞부분을 읽습니다. /memory를 치면 무엇이 적혔는지 보고, 켜거나 끌 수 있습니다.\n[출처] ' + MEM,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c2_memory.webp', { x: 806, y: 0, w: 1114, h: 1080, r: '56px 0 0 56px', pos: '100% 50%' });
      this.hd = K.headline(el, '클로드가 직접 적는<br>메모도 있습니다', { x: 120, y: 150, w: 660, size: 68, lh: 1.18 });
      const row = (kind, name, desc, mono) => `<div style="display:flex;align-items:center;gap:20px">${markBox(kind, 36)}<span class="${mono ? 'mono' : ''}" style="font-size:38px;font-weight:${mono ? 700 : 800};letter-spacing:${mono ? 0 : '-0.035em'};color:var(--fg)">${name}</span></div>` +
        `<div class="t-${kind}" style="font-size:36px;font-weight:700;letter-spacing:-0.03em;line-height:1.4;margin-top:14px;padding-left:56px">${desc}</div>`;
      this.cA = K.card(el, { x: 120, y: 356, w: 620, pad: 36, r: 32, shadow: 1, html: row('human', 'CLAUDE.md', '내가 씁니다', true) });
      const yB = 356 + this.cA.offsetHeight + 22;
      this.cB = K.card(el, { x: 120, y: yB, w: 620, pad: 36, r: 32, shadow: 1, html: row('agent', '자동 메모리', '<span style="color:var(--fg);font-weight:600">내가 고쳐 준 것과<br>좋아하는 방식을</span><br>클로드가 적습니다', false) });
      const yM = yB + this.cB.offsetHeight + 48;
      this.mem = K.text(el, `<span class="mono" style="background:var(--code-bg);color:var(--code-fg);border-radius:16px;padding:10px 22px;font-weight:600;font-size:34px">/memory</span><span>로 열어 보고, 켜고 끕니다</span>`,
        { x: 122, y: yM, size: 34, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -40 });
      this.hd.render(t, 0.45);
      K.rise(this.cA, t, 0.95, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.cB, t, 1.15, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.mem, t, 1.5, { y: 20, blur: 0 });
    },
  });
})();
