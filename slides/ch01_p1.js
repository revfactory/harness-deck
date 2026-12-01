/* 1장 파트 1 · 폴더에서 직접 읽습니다 (deck/storyboard/ch01.md 「## 파트 ch01_p1」)
 * 터미널 화면은 _workspace/02_design/captures/ 의 실제 실행 출력에서 옮겼다(경로는 /…/lab1, 요금제 표시는 지움).
 * 촬영: node deck/tools/shoot.mjs --unit ch01_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch01_p1 --match 'c1-ask|c1-behind|c1-loop' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '1장 처음으로 일을 맡기다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];

  // ───── 지역 부품 ─────
  // 키 칩·터미널 칩은 공용 부품(K.keycap, K.termChip)으로 옮겼다.
  // K.code 카드 높이를 내용 + extra px 로 맞춘다. c1-first-screen 은 아래 여백(extra)이 있는 화면으로 유지 판정을 받아
  // h: 'auto'(여백 없음)로 바꾸지 않고 이 함수를 그대로 쓴다
  const fitCode = (cd, extra = 10) => { cd.body.style.fontVariantLigatures = 'none'; cd.el.style.height = (60 + cd.body.offsetHeight + extra) + 'px'; };

  // 1. film · 1장 영상
  K.film({
    id: 'c1-film', title: '1장 영상', chapter: CH, theme: 'sky',
    src: 'films/ch01.mp4', first: 'assets/films/ch01_first.jpg', poster: 'assets/films/ch01_poster.jpg',
    notes: '[영상 26초. 들어오면 바로 재생됩니다.]\n논문 메모와 데이터 파일이 든 폴더에서 claude를 치고 「이 폴더가 뭔지 설명해 줘」라고 합니다. 파일이 하나씩 열려 읽히고, 폴더를 설명하는 답이 나옵니다. 영상은 「붙여 넣지 않았는데 어떻게 알았을까요?」라는 질문으로 끝납니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.',
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성)
  DECK.slide({
    id: 'c1-cover', title: '1장 처음으로 일을 맡기다', chapter: CH, layout: 'chapter-cover', theme: 'sky',
    notes: '1장에서는 두 가지 질문에 답하겠습니다. 채팅창에서 쓰던 AI와 무엇이 다른가, 그리고 내 파일을 마음대로 고치면 어떻게 하나. 먼저 처음 쓰는 분들이 흔히 해 보는 장면부터 보겠습니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '1장', title: '처음으로<br>일을 맡기다', q: '채팅창 AI와 뭐가 다르죠?<br>제 파일을 함부로 고치면요?', parts: PARTS, cur: 0, img: 'assets/gen/c1_cover.webp', pos: '8% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. scene · 이미지 판을 왼쪽에(앞 장 표지의 판이 오른쪽이라 쪽을 바꾼다)
  DECK.slide({
    id: 'c1-folder', title: '연구 폴더 하나를 맡겨 봅니다', chapter: CH, layout: 'scene', theme: 'paper',
    notes: '여기 연구원이라면 누구나 하나쯤 있는 폴더가 있습니다. 읽은 논문을 정리한 메모 세 개와, 세미나 만족도 설문을 담은 표 하나가 들어 있습니다. 실습 저장소에도 같은 폴더를 넣어 두었습니다. 이 폴더를 클로드 코드에게 처음 맡겨 보겠습니다.',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c1_folder.webp', side: 'left', ratio: 0.58, pos: '100% 50%', drift: 50,
        head: '연구 폴더 하나를<br><b class="t-human">맡겨 봅니다</b>', headSize: 72, y: 390,
        sub: '논문 메모 세 개와<br>설문 자료 하나가 든 폴더입니다' });
    },
    render(t) { this.sc.render(t, 0); },
  });

  // 4. checklist · 체크 칸이 위에서부터 차례로. Esc 줄만 화면 폭 가득한 판에 큰 키로 둔다(이 장에서 가장 자주 쓸 키)
  DECK.slide({
    id: 'c1-terminal-basics', title: '터미널이 처음이라면 네 가지만 기억하세요', chapter: CH, layout: 'checklist', theme: 'white',
    notes: '터미널이 낯선 분도 이 네 가지면 충분합니다. 터미널에서는 마우스로 누를 수 없어서 화살표 키로 고르고 Enter로 정합니다. 특히 Esc는 오늘 몇 번이고 다시 나옵니다. 클로드가 일하는 중에 언제든 멈추는 키입니다.\n[출처] Claude Code 공식 문서 「Terminal guide for new users」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '터미널이 처음이라면 네 가지만 기억하세요', { x: 120, y: 100, size: 76 });
      // 키 칸은 가운데 정렬, 폭은 줄마다 다르게 잡아 네 문장의 시작 x 를 맞춘다(x 626 안팎)
      const row = (keys, txt, kw) => `<div style="display:flex;align-items:center;gap:40px"><div style="flex:none;width:${kw}px;display:flex;align-items:center;justify-content:center;gap:14px">${keys}</div><div>${txt}</div></div>`;
      const one = (html, y, size, extra = {}) => {
        const c = K.checks(el, [html], { x: 150, y, w: 1640, size, gap: 0, ...extra });
        css(c.rows[0].r, { alignItems: 'center', marginBottom: '0px' }); c.rows[0].box.style.marginTop = '0px';
        return c;
      };
      this.band = K.card(el, { x: 100, y: 530, w: 1720, h: 260, r: 44, shadow: 0, bg: 'var(--card)' });
      this.r = [
        one(row(K.keycap('↑', { size: 36 }) + K.keycap('↓', { size: 36 }), '클릭 대신 화살표 키로 움직입니다', 365), 258, 42),
        one(row(K.keycap('Enter', { size: 36, w: 180 }), '다 쓰면 Enter를 눌러 보냅니다', 365), 398, 42),
        one(row(K.keycap('Esc', { size: 92, w: 340, bg: '#FFFFFF', cls: 'esc-key' }), '일하는 중에는 <b style="font-weight:800">Esc</b>를 눌러 멈춥니다', 340), 562, 56, { weight: 750 }),
        one(row(K.keycap('/help', { size: 36, w: 180 }), '<span class="mono" style="font-weight:700">/help</span> 를 치면 명령 목록이 나옵니다', 365), 856, 42),
      ];
      this.escKey = el.querySelector('.esc-key');
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = [0.55, 0.72, 0.98, 1.3];
      K.rise(this.band, t, 0.88, { from: 0.98, blur: 0, y: 30 });
      this.r.forEach((c, i) => c.render(t, T[i]));
      K.pop(this.escKey, t, 1.12, { f: 2.4, z: 0.55 });
    },
  });

  // 5. split · 왼쪽 열에 제목과 키 조작 안내, 오른쪽에 신뢰 확인 창(실제 화면 c1_01_trust.txt).
  // ❯ 는 실제 기본 선택인 「No, exit」에 있다가, 안내 문구가 나온 뒤 안내 속 ↓ 키가 눌리는 시각(TM)에 한 칸 내려온다.
  // ❯ 는 사람이 고르는 선택이라 터미널의 사람 색(--code-human)으로 두고, 내려온 뒤 창 밖에 사람 색 표식이 나온다
  DECK.slide({
    id: 'c1-trust', title: '처음 여는 폴더는 믿을 수 있는지 먼저 묻습니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '폴더에서 claude를 처음 실행하면 이 창이 먼저 뜹니다. 이 폴더의 파일을 읽고, 고치고, 실행해도 되는지 묻는 창입니다. 처음에는 「No, exit」가 골라져 있어서 그대로 Enter를 누르면 클로드 코드가 끝납니다. 내가 만든 폴더라면 아래 화살표로 「Yes, I trust this folder」에 옮긴 뒤 Enter를 누르면 됩니다. 남에게 받은 폴더라면 먼저 안에 무엇이 있는지 살펴보라고 창이 안내합니다.\n[출처] 실행 캡처 c1_01_trust.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '처음 여는 폴더는<br>믿을 수 있는지<br>먼저 묻습니다', { x: 120, y: 226, w: 700, size: 76 });
      this.lead = K.text(el, '내가 만든 폴더라면', { x: 122, y: 568, size: 34, weight: 600, color: 'var(--fg2)', ls: -0.025 });
      this.act = K.text(el, `${K.keycap('↓', { size: 30, cls: 'k-down' })} 키로 「Yes, I trust this folder」에<br>옮기고 ${K.keycap('Enter', { size: 30 })}를 누릅니다`,
        { x: 122, y: 622, w: 720, size: 36, weight: 700, lh: 1.95, ls: -0.03 });
      this.kDown = this.act.querySelector('.k-down');
      this.cd = K.code(el, { x: 880, y: 200, w: 960, h: 'auto', blank: 0.5, title: 'claude', size: 30, lines: [
        'Accessing workspace:', '',
        '/…/lab1', '',
        'Quick safety check: Is this a project you created', 'or one you trust?', '',
        "Claude Code'll be able to read, edit, and execute", 'files here.', '',
        { t: '  No, exit' },
        { t: '  Yes, I trust this folder' },
        '',
        { t: 'Enter to confirm · Esc to cancel', dim: true },
      ] });
      this.cd.el.style.top = Math.round((1080 - this.cd.el.offsetHeight) / 2) + 'px';
      // 선택 표시 ❯ : 카드 본문 안에 절대 배치해 카드의 등장 변환을 함께 따른다
      this.cd.body.style.position = 'relative';
      this.rNo = this.cd.rows[10]; this.rYes = this.cd.rows[11];
      this.y0 = this.rNo.r.offsetTop; this.y1 = this.rYes.r.offsetTop;
      this.cur = h('div', '', this.cd.body, '❯');
      css(this.cur, { position: 'absolute', left: '32px', top: this.y0 + 'px', color: 'var(--code-human, #93ABFF)', fontWeight: 700 });
      const p = K.pos(this.rYes.r, el);
      this.pick = K.text(el, K.icon('arrow', { size: 34, color: '#fff', stroke: 2.8 }), { x: 880 - 68 - 16, y: Math.round(p.y + p.h / 2 - 34),
        style: { width: '68px', height: '68px', borderRadius: '19px', background: 'var(--human)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-2)' } });
    },
    render(t) {
      const TM = 2.4;   // ↓ 키가 눌리고 ❯ 가 「Yes」 줄로 내려오는 시각
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.07 });
      K.rise(this.lead, t, 1.7, { y: 24 });
      K.rise(this.act, t, 1.82, { y: 24 });
      // ↓ 키 눌림: 아래로 5px 들어갔다 돌아온다
      const pr = prog(t, TM - 0.08, 0.08) * (1 - prog(t, TM + 0.14, 0.16));
      this.kDown.style.transform = `translateY(${(pr * 5).toFixed(1)}px) scale(${(1 - pr * 0.05).toFixed(3)})`;
      const m = prog(t, TM, 0.3, ease.swift);
      css(this.cur, { top: lerp(this.y0, this.y1, m).toFixed(1) + 'px', opacity: this.rNo.r.style.opacity });
      this.rNo.sp.style.fontWeight = m < 0.5 ? 700 : 400;
      this.rYes.sp.style.fontWeight = m < 0.5 ? 400 : 700;
      K.pop(this.pick, t, TM + 0.35);
    },
  });

  // 6. terminal · ink 전면(실제 화면 c1_02_first_screen_default.txt)
  DECK.slide({
    id: 'c1-first-screen', title: '그러면 이 화면이 나옵니다', chapter: CH, layout: 'terminal', theme: 'ink',
    notes: '신뢰 확인을 마치면 이 화면이 나옵니다. 맨 위에 버전과 지금 쓰는 모델, 그리고 작업 폴더가 보입니다. 작업 폴더가 중요합니다. 클로드는 이 폴더 안에서 일합니다. 모델 이름은 요금제와 설정에 따라 다르게 보일 수 있습니다.\n[출처] Claude Code 공식 문서 「Quickstart」, 2026-11-29 확인 · 실행 캡처 c1_02_first_screen_default.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '그러면 이 화면이 나옵니다', { x: 120, y: 80, size: 64 });
      this.cd = K.code(el, { x: 120, y: 210, w: 1680, h: 700, title: 'lab1 — claude', size: 48, bg: 'var(--card)', lines: [
        { t: 'Claude Code v2.1.332', bold: true }, { t: 'Opus 5.5' }, { t: '/…/lab1' },
        '', '',
        { rule: true }, { t: '❯ Try "how does <filepath> work?"', dim: true }, { rule: true },
        { t: '  ⏵⏵ auto mode on (shift+tab to cycle)', dim: true },
      ] });
      fitCode(this.cd, 20);
      // 「작업 폴더」 라벨만 굵고 크게(--fg 둥근 테두리), 「버전」「모델」 라벨은 작고 흐리게 둔다.
      // 작업 폴더 알약 바로 아래(/…/lab1 줄과 입력창 가로줄 사이의 빈 자리)에 보조 한 줄을 넣는다
      const sv = K.svg(el);
      this.labs = ['버전', '모델', '작업 폴더'].map((name, i) => {
        const key = i === 2;
        const row = this.cd.rows[i], p = K.pos(row.sp, el), cy = p.y + p.h / 2;
        const chip = key
          ? K.chip(el, name, { x: 1150, y: 0, size: 44, bg: 'rgba(255,255,255,.14)', color: 'var(--fg)', border: '3px solid var(--fg)', shadow: false, style: { fontWeight: 800 } })
          : K.chip(el, name, { x: 1150, y: 0, size: 28, bg: 'rgba(255,255,255,.07)', color: 'var(--fg2)', shadow: false, style: { fontWeight: 600 } });
        chip.style.top = Math.round(cy - chip.offsetHeight / 2) + 'px';
        const ln = K.path(sv, `M${p.x + p.w + 32},${cy} L1126,${cy}`, { stroke: key ? 'rgba(242,243,245,.6)' : 'rgba(242,243,245,.22)', width: 3, dash: '2 10' });
        return { chip, ln };
      });
      const kc = this.labs[2].chip;
      this.sub = K.text(el, '클로드는 이 폴더 안에서 일합니다', { x: 1150, y: kc.offsetTop + kc.offsetHeight + 22, size: 36, weight: 600, color: 'var(--fg)', ls: -0.025 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.06 });
      this.labs.forEach((L, i) => { L.ln.render(t, 1.3 + i * 0.12, 0.4); K.pop(L.chip, t, 1.45 + i * 0.12); });
      K.rise(this.sub, t, 1.85, { y: 16 });
    },
  });

  // 7. split · 터미널 55% + 답 카드 45% (강조: 접힌 회색 줄)
  // 실제 화면(사용자 설정 없음): 일하는 동안 「⏺ Listing folder contents」와 실행 중인 명령이 보이다가(c1_12_working.txt),
  // 끝나면 회색 한 줄로 접힌다(c1_03b_folder_explain_default.txt). 접히는 시각 TC 전후로 줄의 display 를 바꾼다.
  DECK.slide({
    id: 'c1-ask', title: '「이 폴더가 뭔지 설명해 줘」', chapter: CH, layout: 'split', theme: 'white', steps: 1,
    notes: '요청은 「이 폴더가 뭔지 설명해 줘」 한 줄이었습니다. 일하는 동안에는 지금 어떤 명령을 실행하는지 보이고, 끝나면 그 기록이 회색 한 줄로 접힙니다.\n[강조] 파일을 읽고, 폴더 목록을 보고, 명령을 실행했다는 기록입니다. 그런 다음에야 오른쪽처럼 폴더를 설명했습니다. 답의 문장과 걸리는 시간은 실행할 때마다 조금씩 다릅니다.\n[출처] Claude Code 공식 문서 「Quickstart」·「How Claude Code works」, 2026-11-29 확인 · 실행 캡처 c1_12_working.txt, c1_03b_folder_explain_default.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '「이 폴더가 뭔지 설명해 줘」', { x: 120, y: 120, size: 72 });
      this.cd = K.code(el, { x: 120, y: 280, w: 1060, h: 660, title: 'claude', size: 30, lines: [
        '❯ 이 폴더가 뭔지 설명해 줘', '',
        '⏺ Listing folder contents', '  ⎿  $ ls -la && find . -maxdepth 3 -not -path', { t: "      '*/.*' | head -100", dim: true },
        { t: '  Read 1 file, listed 1 directory, ran 1 shell command', dim: true }, '',
        '⏺ 이 폴더는 연구실(랩) 세미나나 연구 정리에 쓰는', '  작은 자료 모음입니다. …',
        { rule: true }, '❯ ', { rule: true }, { t: '  ⏵⏵ auto mode on (shift+tab to cycle)', dim: true },
      ] });
      this.cd.body.style.fontVariantLigatures = 'none';
      const R = this.cd.rows;
      this.work = [R[2], R[3], R[4]];
      this.done = [R[5], R[6], R[7], R[8]];
      this.tail = [R[9], R[10], R[11], R[12]];
      this.work.forEach(r => (r.r.style.display = 'none'));   // 접힌 뒤의 배치로 잰다
      const p = K.pos(R[5].sp, el);
      this.work.forEach(r => (r.r.style.display = ''));
      this.fc = K.focus(el, { x: p.x, y: p.y, w: p.w, h: p.h, pad: 14, r: 18, color: 'var(--mark)' });
      const tree = (name, desc, ico) => `<div style="display:flex;align-items:flex-start;gap:14px;margin-top:16px"><span style="color:var(--fg2);margin-top:2px">${K.icon(ico, { size: 32 })}</span><div><div class="mono" style="font-size:30px;font-weight:700;color:var(--fg)">${name}</div><div style="font-size:28px;color:var(--fg2);line-height:1.4">${desc}</div></div></div>`;
      this.ans = K.card(el, { x: 1220, y: 280, w: 580, h: 660, pad: 42, r: 28, shadow: 0, html:
        `<div class="kick" style="display:flex;align-items:center;color:var(--agent-text)">${K.mark('agent', 22)}클로드의 답</div>` +
        `<div style="font-size:30px;line-height:1.5;font-weight:600;color:var(--fg);letter-spacing:-0.025em;margin:16px 0 22px">이 폴더는 연구실(랩) 세미나나 연구 정리에 쓰는 작은 자료 모음입니다. 폴더 이름도 lab1이고, 들어 있는 파일은 메모 3개와 설문 CSV 1개뿐입니다.</div>` +
        `<div class="mono" style="font-size:30px;font-weight:700;color:var(--fg)">lab1/</div>` +
        `<div style="padding-left:18px">${tree('notes/', '논문 읽기 메모 3개', 'folder')}${tree('data/survey.csv', '세미나 만족도 설문 결과', 'table')}</div>` });
    },
    render(t, S) {
      const TC = 2.45;   // 일하는 줄이 접히는 시각(일하는 줄은 약 1초 동안 보인다)
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.3, { each: 0.1 });
      this.work.forEach(r => { r.r.style.display = t < TC ? '' : 'none'; });
      this.done.forEach((r, i) => { r.r.style.display = t < TC ? 'none' : ''; r.r.style.opacity = prog(t, TC + i * 0.06, 0.3).toFixed(3); });
      this.tail.forEach((r, i) => { r.r.style.opacity = prog(t, 1.45 + i * 0.05, 0.3).toFixed(3); });
      K.rise(this.ans, t, 2.55, { from: 0.97, blur: 0, y: 40 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim([this.ans, this.cd.rows[0].r, this.cd.rows[7].r, this.cd.rows[8].r, ...this.tail.map(r => r.r)], e);
      this.fc.render(S(1), 0.05);
      this.cd.rows[5].sp.style.color = `color-mix(in srgb, var(--code-fg, #E9EBF0) ${(e * 100).toFixed(0)}%, var(--code-dim, #8E96A6))`;
    },
  });

  // 8. compare · 두 카드를 위아래로 쌓아 같은 자리의 줄끼리 비교하고, 두 방식이 한 화면에 열린 장면 일러스트를 오른쪽 아래 판에 크게 둔다
  // (강조: 두 카드의 첫 줄에 테두리, 나머지 줄을 흐리게)
  DECK.slide({
    id: 'c1-not-pasted', title: '붙여 넣지 않았는데 파일을 읽었습니다', chapter: CH, layout: 'compare', theme: 'paper', steps: 1,
    notes: '채팅창 AI에게 폴더 이야기를 하려면 파일을 하나씩 올리거나 내용을 복사해 붙여 넣고, 받은 답을 다시 내 파일에 옮겨야 했습니다. 클로드 코드는 폴더 안의 파일을 직접 열었습니다.\n[강조] 이 차이가 핵심입니다. 직접 열고, 고치고, 명령을 실행할 수 있습니다. 이렇게 스스로 도구를 쓰며 일을 해 나가는 AI를 에이전트라고 부릅니다.\n[출처] Claude Code 공식 문서 「Overview」·「How Claude Code works」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '붙여 넣지 않았는데 파일을 읽었습니다', { x: 120, y: 90, size: 76 });
      this.ph = K.photo(el, 'assets/gen/c1_two_ways.webp', { x: 1010, y: 236, w: 910, h: 844, r: '56px 0 0 0', pos: '60% 40%' });
      const W = 830, H = 268;
      const side = (y, kind, name, ico, rows) => {
        const card = K.card(el, { x: 120, y, w: W, h: H, r: 36, shadow: 0, bg: kind === 'human' ? 'var(--human-soft)' : 'var(--agent-soft)' });
        const badge = `<span style="display:inline-flex;align-items:center;justify-content:center;width:68px;height:68px;border-radius:${kind === 'human' ? '19px' : '50%'};background:var(--${kind});margin-right:22px">${K.icon(ico, { size: 36, color: '#fff' })}</span>`;
        const head = K.text(el, badge + name, { x: 160, y: y + 34, size: 46, weight: 800, ls: -0.04, style: { display: 'flex', alignItems: 'center' } });
        const rs = rows.map((txt, i) => K.text(el, txt, { x: 166, y: y + 130 + i * 64, size: 40, weight: 700, ls: -0.035 }));
        return { card, head, rs };
      };
      this.L = side(250, 'human', '채팅창 AI', 'chat', ['내가 파일을 올리거나 붙여 넣는다', '답을 받아 내가 옮긴다']);
      this.R = side(546, 'agent', '클로드 코드', 'terminal', ['폴더의 파일을 직접 연다', '고치고, 명령을 실행한다']);
      this.end = K.text(el, '이렇게 스스로 도구를 쓰며 일하는<br>AI를 <b class="t-agent">에이전트</b>라고 부릅니다', { x: 122, y: 862, w: 860, size: 46, weight: 750, ls: -0.035, lh: 1.32 });
      this.f1 = K.focus(el, { target: this.L.rs[0], pad: 16, r: 22 });
      this.f2 = K.focus(el, { target: this.R.rs[0], pad: 16, r: 22 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.ph.render(t, 0.3, { dir: 'up', dur: 0.9, zoom: 1.08, settle: 2.4 });
      [this.L, this.R].forEach((g, k) => {
        const st = 0.55 + k * 0.28;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 36 });
        K.rise(g.head, t, st + 0.12, { y: 18 });
        g.rs.forEach((r, i) => K.rise(r, t, st + 0.24 + i * 0.07, { y: 18 }));
      });
      K.rise(this.end, t, 1.65);
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim([this.L.rs[1], this.R.rs[1]], e);
      this.f1.render(S(1), 0.05); this.f2.render(S(1), 0.12);
    },
  });

  // 9. flow · Ctrl+O 화면의 명령 세 개(c1_13_ctrl_o.txt)를 위에서 아래로, 결과 카드는 오른쪽에 크게
  DECK.slide({
    id: 'c1-behind', title: 'Ctrl+O를 누르면 한 일이 모두 보입니다', chapter: CH, layout: 'flow', theme: 'white',
    notes: '회색 줄을 자세히 보고 싶으면 Ctrl+O를 누릅니다. 클로드가 실행한 명령 세 개가 순서대로 나옵니다. 폴더 목록을 보고, 메모 세 개와 설문 표를 읽고, 인원을 세고 평균을 낸 뒤에 답했습니다. 사람이 하나하나 지시하지 않았습니다. 질문 하나를 받고 필요한 단계를 스스로 정해 이어 갔습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인 · 실행 캡처 c1_13_ctrl_o.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, 'Ctrl+O를 누르면 한 일이 모두 보입니다', { x: 120, y: 100, size: 72 });
      const hw = this.hd.el.offsetWidth;
      this.keys = K.text(el, `${K.keycap('Ctrl', { size: 34, w: 150 })}<span style="margin:0 14px;color:var(--fg2);font-weight:700">+</span>${K.keycap('O', { size: 34 })}`,
        { x: 120 + hw + 40, y: 100, size: 40, style: { display: 'flex', alignItems: 'center', height: '84px' } });
      const CX = 196, TX = 300;
      const steps = [
        ['폴더 목록을 봤다', 'folder', ['Bash(ls -la && find . -maxdepth 3 …)']],
        ['메모 세 개와 설문 표를 읽었다', 'file', ['Bash(for f in notes/*.md; do echo "=== $f";', '      cat "$f"; done; …)']],
        ['인원을 세고 평균을 냈다', 'calc', ['Bash(tail -n +2 data/survey.csv | awk …)']],
      ];
      let y = 268;
      this.rowsUI = steps.map(([lab, ico, cmd]) => {
        const label = K.text(el, lab, { x: TX, y, size: 44, weight: 750, ls: -0.035, lh: 1.2 });
        const chip = K.termChip(el, cmd, { x: TX, y: y + 70, size: 28 });
        const cy = y + 26;
        const node = K.node(el, { x: CX, y: cy, size: 120, kind: 'agent', icon: K.icon(ico, { size: 56, color: '#fff' }) });
        const hgt = 70 + chip.offsetHeight;
        const r = { label, chip, node, cy, bottom: y + hgt, cw: chip.offsetWidth, ch: chip.offsetHeight };
        y += hgt + 58;
        return r;
      });
      const sv = K.svg(el);
      this.links = [0, 1].map(i => K.link(sv, [CX, this.rowsUI[i].cy + 74], [CX, this.rowsUI[i + 1].cy - 74], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
      const last = this.rowsUI[2], ay = last.cy + 70 + last.ch / 2;
      this.toRes = K.link(sv, [TX + last.cw + 26, ay], [1296, ay], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      const cell = (w, dark) => `<span style="flex:none;width:${w}px;height:20px;border-radius:10px;background:${dark ? 'var(--fg3)' : 'var(--line)'};opacity:${dark ? 0.6 : 1}"></span>`;
      const trow = (i) => `<div style="display:flex;gap:16px;padding:16px 0;border-top:${i ? '2px solid var(--line)' : 'none'}">${cell(70, true)}${cell(150, false)}${cell(90, false)}</div>`;
      this.res = K.card(el, { x: 1320, y: 270, w: 480, h: 640, pad: 48, r: 36, shadow: 2, bg: '#FFFFFF', html:
        `<span style="display:inline-flex;align-items:center;justify-content:center;width:112px;height:112px;border-radius:50%;background:var(--agent-soft);color:var(--agent-text)">${K.icon('table', { size: 58 })}</span>` +
        `<div style="font-size:56px;font-weight:800;letter-spacing:-0.045em;line-height:1.16;margin:34px 0 40px">표로 정리해<br>답했다</div>${[0, 1, 2, 3].map(trow).join('')}` });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.pop(this.keys, t, 0.7);
      const T = [0.6, 1.05, 1.5, 2.0];
      this.rowsUI.forEach((r, i) => {
        r.node.render(t, T[i]);
        r.node.busy(t, t > T[i] + 0.2 && t < T[i + 1] + 0.05);
        K.rise(r.label, t, T[i] + 0.08, { y: 20, x: -16, blur: 0 });
        K.wipe(r.chip, t, T[i] + 0.18, { dir: 'left', dur: 0.5, r: 18 });
      });
      this.links.forEach((l, i) => l.render(t, T[i] + 0.25, 0.3));
      this.toRes.render(t, T[2] + 0.35, 0.35);
      K.rise(this.res, t, T[3], { from: 0.95, blur: 0, y: 30 });
    },
  });

  // 10. cycle · 고리 위의 세 단계와 도는 진행 점, 가운데에 사람 표식
  DECK.slide({
    id: 'c1-loop', title: '읽고, 하고, 확인합니다', chapter: CH, layout: 'cycle', theme: 'paper',
    notes: '클로드 코드 문서는 이 과정을 세 단계로 설명합니다. 맥락을 모으고, 행동하고, 결과를 확인합니다. 이 세 단계를 일이 끝날 때까지 되풀이합니다. 그리고 그 사이 어디서든 사람이 끼어들어 방향을 바꿀 수 있습니다. 끼어드는 방법은 둘째 파트에서 보겠습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인',
    setup(el) {
      this.hd = K.headline(el, '읽고, 하고,<br>확인합니다', { x: 120, y: 330, w: 820, size: 120, lh: 1.12 });
      const C = (this.C = [1270, 520]), R = (this.R = 310), NS = 150;
      const at = deg => [C[0] + R * Math.cos(deg * Math.PI / 180), C[1] + R * Math.sin(deg * Math.PI / 180)];
      const A = [-90, 30, 150];
      const sv = K.svg(el);
      const gap = (NS / 2 + 18) / R * 180 / Math.PI;
      this.arcs = A.map((a, i) => {
        const b = A[(i + 1) % 3] + (i === 2 ? 360 : 0);
        const p1 = at(a + gap), p2 = at(b - gap);
        return K.path(sv, `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} A${R},${R} 0 0 1 ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`, { stroke: 'var(--fg3)', width: 6, arrow: true });
      });
      this.dot = h('div', 'a', el);
      css(this.dot, { width: '28px', height: '28px', marginLeft: '-14px', marginTop: '-14px', borderRadius: '50%', background: 'var(--agent)', boxShadow: '0 0 0 8px rgba(242,92,42,.18)', opacity: 0 });
      this.at = at; this.A = A;
      const st = [['맥락 읽기', 'search', 'right'], ['행동하기', 'play', 'right'], ['결과 확인하기', 'check', 'left']];
      this.nodes = st.map(([lab, ico, side], i) => { const p = at(A[i]); return K.node(el, { x: p[0], y: p[1], size: NS, kind: 'agent', icon: K.icon(ico, { size: 70, color: '#fff' }), label: lab, labelSize: 44, side }); });
      this.me = K.node(el, { x: C[0], y: C[1] - 40, size: 124, kind: 'human', icon: K.icon('user', { size: 64, color: '#fff' }) });
      this.note = K.text(el, '사람은 언제든<br>끼어들 수 있습니다', { x: C[0] - 230, y: C[1] + 46, w: 460, size: 36, weight: 700, align: 'center', lh: 1.35, ls: -0.03 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = [0.55, 0.95, 1.35];
      this.nodes.forEach((n, i) => n.render(t, T[i]));
      this.arcs.forEach((a, i) => a.render(t, T[i] + 0.2, 0.45));
      this.me.render(t, 1.9);
      K.rise(this.note, t, 2.05, { y: 18 });
      // 진행 점: 고리가 다 그어진 뒤 6초에 한 바퀴. 지나는 단계의 노드만 일하는 중 고리를 켠다
      const t0 = 2.3, ph = t < t0 ? 0 : ((t - t0) / 6) % 1, deg = -90 + ph * 360;
      const p = this.at(deg);
      css(this.dot, { left: p[0].toFixed(1) + 'px', top: p[1].toFixed(1) + 'px', opacity: prog(t, t0, 0.4).toFixed(3) });
      this.nodes.forEach((n, i) => {
        let d = Math.abs(((deg - this.A[i]) % 360 + 540) % 360 - 180);
        n.busy(t, t > t0 && d < 22);
      });
    },
  });

  // 11. grid-cards · 왼쪽 위 두 줄 제목 아래에 큰 카드(명령 실행하기 + 한 줄 설명 + 실제로 실행한 Bash 줄),
  // 그 오른쪽에 작은 카드 세 장을 위아래로(스타일 프레임 sf-grid 의 큰 카드 + 작은 카드 구성). 카드 이름 64px < 제목 80px
  DECK.slide({
    id: 'c1-tools', title: '어떤 도구를 쓸지는 클로드가 고릅니다', chapter: CH, layout: 'grid-cards', theme: 'sky',
    notes: '어떤 도구를 쓸지는 클로드가 일에 맞춰 고릅니다. 방금은 명령을 실행하는 도구를 골랐습니다. Ctrl+O에서 본 세 줄이 모두 이 도구였습니다. 이 밖에 파일을 읽고 고치는 도구, 파일과 내용을 찾는 도구, 웹에서 찾아보는 도구가 있습니다. 문서에는 코드 구조를 분석하는 도구까지 다섯 가지로 나와 있습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인 · 실행 캡처 c1_13_ctrl_o.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '어떤 도구를 쓸지는<br><b class="t-agent">클로드가 고릅니다</b>', { x: 120, y: 110, w: 980, size: 80 });
      const badge = (ico, sz) => `<span style="display:inline-flex;align-items:center;justify-content:center;flex:none;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent)">${K.icon(ico, { size: Math.round(sz * 0.5), color: '#fff' })}</span>`;
      // 큰 카드(y 350~980)와 오른쪽 작은 카드 세 장(194px × 3 + 간격 24 × 2 = 630)의 위아래 끝을 맞춘다
      this.big = K.card(el, { x: 120, y: 350, w: 1000, h: 630, pad: 0, r: 44, shadow: 2 });
      this.bigIco = K.text(el, badge('terminal', 140), { x: 184, y: 440 });
      this.bigName = K.text(el, '명령 실행하기', { x: 182, y: 626, size: 64, weight: 800, ls: -0.045, lh: 1.1 });
      this.bigSub = K.text(el, 'Ctrl+O에서 본 세 줄이 모두 이 도구', { x: 184, y: 712, size: 34, weight: 600, color: 'var(--fg2)', ls: -0.025 });
      this.chip = K.termChip(el, ['Bash(ls -la && find . -maxdepth 3 …)'], { x: 184, y: 806, size: 30 });
      this.small = [['파일 읽고 고치기', 'edit'], ['파일과 내용 찾기', 'search'], ['웹에서 찾아보기', 'globe']].map(([name, ico], i) => {
        const y = 350 + i * 218;
        const card = K.card(el, { x: 1160, y, w: 640, h: 194, pad: 0, r: 36, shadow: 1 });
        const ic = K.text(el, badge(ico, 100), { x: 1208, y: y + 47 });
        const nm = K.text(el, name, { x: 1340, y: y + 66, size: 46, weight: 750, ls: -0.04, lh: 1.3 });
        return { card, ic, nm };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.big, t, 0.5, { from: 0.97, blur: 0, y: 40 });
      K.pop(this.bigIco, t, 0.78);
      K.rise(this.bigName, t, 0.86, { y: 24 });
      K.rise(this.bigSub, t, 0.98, { y: 20 });
      K.wipe(this.chip, t, 1.15, { dir: 'left', dur: 0.5, r: 18 });
      this.small.forEach((c, i) => {
        const st = 1.4 + i * 0.08;
        K.rise(c.card, t, st, { from: 0.96, blur: 0, y: 40 });
        K.pop(c.ic, t, st + 0.14);
        K.rise(c.nm, t, st + 0.2, { y: 18 });
      });
    },
  });

  // 12. photo-full · 장면이 화면 전체를 채우고, 왼쪽 빈 벽에 옅은 가림막을 깔아 제목과 두 줄을 올린다.
  // 가림막은 왼쪽 50% 안에서 사라지게 해서 오른쪽 세 사람의 화면은 흐려지지 않는다(concept 7절 photo-full).
  // 글자 덩어리는 세 사람의 머리 높이에 맞춰 화면 세로 가운데에 둔다. 할 일 세 가지는 한 낱말씩 차례로, 팀 줄은 마지막에
  DECK.slide({
    id: 'c1-not-code', title: '코드가 아닌 일에도 씁니다', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: '이름에 「코드」가 들어 있지만 코드만 다루지 않습니다. 문서에 따르면 명령줄에서 할 수 있는 일이면 문서 쓰기, 파일 정리, 조사도 합니다. Anthropic은 자기 회사의 마케팅팀과 디자인팀이 클로드 코드를 쓰는 사례를 공개했습니다. 성장 마케팅팀은 몇 시간 걸리던 광고 수백 건을 몇 분 만에 만드는 작업 절차를 만들었고, 제품 디자인팀은 설계 단계에서 예외 상황을 찾는 데 씁니다. 오늘 실습도 코드가 아니라 논문 메모와 설문 자료로 합니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인 · Claude 블로그 「How Anthropic teams use Claude Code」, 2025-07-24(2026-11-29 확인)',
    setup(el) {
      const Y = 262;
      this.sc = K.scene(el, { src: 'assets/gen/c1_not_code.webp', side: 'full', pos: '50% 45%', scrimSize: 0.5, scrimColor: 'rgba(255,255,255,.55)',
        head: '코드가 아닌 일에도<br>씁니다', headSize: 96, y: Y, textW: 840 });
      // 할 일 세 가지: 문구 그대로 한 줄. 낱말마다 span 으로 나눠 차례로 나오게 한다
      this.tasks = K.text(el, ['문서 쓰기,', '파일 정리,', '자료 조사'].map(w => `<span class="nc-w" style="display:inline-block;margin-right:.32em">${w}</span>`).join(''),
        { x: 122, y: Y + 286, size: 52, weight: 750, ls: -0.035, lh: 1.25 });
      this.words = [...this.tasks.querySelectorAll('.nc-w')];
      this.who = K.text(el, 'Anthropic의 <b style="font-weight:750;color:var(--fg)">마케팅팀</b>과 <b style="font-weight:750;color:var(--fg)">디자인팀</b>도 씁니다',
        { x: 124, y: Y + 384, size: 38, weight: 550, color: 'var(--fg2)', ls: -0.03 });
    },
    render(t) {
      this.sc.render(t, 0);
      this.words.forEach((w, i) => K.rise(w, t, 1.0 + i * 0.08, { y: 0, x: -22, blur: 4, dur: 0.5 }));
      K.rise(this.who, t, 1.42, { y: 20 });
    },
  });

  // 13. split · 이미지 판 왼쪽(가장자리까지), 오른쪽 열에 제목과 쓰는 곳 네 줄. 네 줄 모두 같은 흰 원 아이콘이고,
  // 「데스크톱 앱의 Code 탭」 줄만 --fg 둥근 테두리가 그어지며 그 안에 보조 문구 한 줄(사람·에이전트 색은 쓰지 않는다)
  DECK.slide({
    id: 'c1-where', title: '터미널 말고 앱에서도 씁니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '오늘은 터미널로 하지만 같은 클로드 코드를 다른 곳에서도 쓸 수 있습니다. 코드 편집기 안에서, 데스크톱 앱의 Code 탭에서, 웹 브라우저에서도 씁니다. 터미널이 어려운 분은 데스크톱 앱으로 시작하셔도 됩니다. 데스크톱 앱도 유료 요금제가 필요합니다.\n[출처] Claude Code 공식 문서 「Overview」, 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c1_where.webp', { x: 0, y: 0, w: 1060, h: 1080, r: '0 52px 52px 0', pos: '100% 50%' });
      const X = 1160;
      this.hd = K.headline(el, '터미널 말고<br>앱에서도 씁니다', { x: X, y: 150, w: 680, size: 76 });
      const circ = ico => `<span class="w-ico" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:50%;background:#FFFFFF;color:var(--fg);box-shadow:var(--shadow-2)">${K.icon(ico, { size: 40 })}</span>`;
      const row = (ico, html, y) => K.text(el, `${circ(ico)}${html}`, { x: X, y, size: 44, weight: 650, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '30px' } });
      this.rows = [
        row('terminal', '<span>터미널</span>', 412),
        row('code', '<span>VS Code 같은 편집기</span>', 530),
        row('app', '<div><div style="font-weight:750">데스크톱 앱의 Code 탭</div><div class="w-sub" style="font-size:32px;font-weight:550;color:var(--fg2);letter-spacing:-0.025em;margin-top:6px">터미널 대신 써도 됩니다</div></div>', 662),
        row('globe', '<span>웹 브라우저</span>', 0),
      ];
      const dk = this.rows[2], b = K.pos(dk, el);
      this.rows[3].style.top = (b.y + b.h + 20 + 28) + 'px';
      this.icos = this.rows.map(r => r.querySelector('.w-ico'));
      this.sub = dk.querySelector('.w-sub');
      // 데스크톱 앱 줄 둘레의 둥근 테두리(그어지며 나타난다)
      const x0 = X - 20, y0 = b.y - 20, x1 = b.x + b.w + 30, y1 = b.y + b.h + 20, R = 40;
      const sv = K.svg(el);
      this.ring = K.path(sv, `M${x0 + R},${y0} H${x1 - R} A${R},${R} 0 0 1 ${x1},${y0 + R} V${y1 - R} A${R},${R} 0 0 1 ${x1 - R},${y1} H${x0 + R} A${R},${R} 0 0 1 ${x0},${y1 - R} V${y0 + R} A${R},${R} 0 0 1 ${x0 + R},${y0} Z`,
        { stroke: 'var(--fg)', width: 4 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.45);
      this.rows.forEach((r, i) => {
        const st = 0.95 + i * 0.09;
        K.rise(r, t, st + 0.06, { y: 0, x: -24, blur: 4 });
        K.pop(this.icos[i], t, st);
      });
      this.ring.render(t, 1.55, 0.6);
      K.rise(this.sub, t, 1.75, { y: 14, blur: 0 });
    },
  });
})();
