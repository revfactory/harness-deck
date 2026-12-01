/* 3장 파트 1 · 다 했다는데 아니었습니다 (deck/storyboard/ch03.md 「## 파트 ch03_p1」)
 * c3-show-output 의 터미널 줄은 _workspace/02_design/captures/c3_01_check_first.txt(실습 3 실제 실행 출력)에서 옮겼다.
 * 촬영: node deck/tools/shoot.mjs --unit ch03_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch03_p1 --match 'c3-give-check|c3-show-output|c3-citations' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h } = DECK;
  const CH = '3장 결과를 확인할 방법을 붙이다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const BP = 'Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인';
  const CAP = '실습 3 실행 캡처 c3_01_check_first.txt(Claude Code v2.1.332), 2026-11-29';

  // ───── 지역 부품 ─────
  // 터미널 줄을 카드 폭에 맞춰 단어 단위로 끊는다(setup 에서 실제 글자 폭을 잰다. 화면 배율이 섞이지 않게 offsetWidth 로 잰다). 다음 줄은 indent 로 들여 쓴다(실제 클로드 코드 출력은 2칸)
  const termWrapper = (el, size) => {
    const m = h('span', 'mono', el);
    css(m, { position: 'absolute', left: 0, top: 0, visibility: 'hidden', whiteSpace: 'pre', fontSize: size + 'px', fontWeight: 600, fontVariantLigatures: 'none' });
    const W = s => { m.textContent = s; return m.offsetWidth; };
    return {
      wrap(text, max, indent = '  ') {
        const out = []; let cur = '';
        for (const wd of text.split(' ')) {
          const cand = cur ? cur + ' ' + wd : wd;
          if (W(cand) > max && cur) { out.push(cur); cur = indent + wd; } else cur = cand;
        }
        if (cur) out.push(cur);
        return out;
      },
      done() { m.remove(); },
    };
  };
  // 클로드의 말 「…」 을 대화창 AI 말풍선 모양으로(두 줄에서 같은 모양으로 쓴다)
  const said = (txt, size = 44) => `<span style="flex:none;display:inline-block;background:var(--bubble);border-radius:28px 28px 28px 10px;padding:.3em .62em;font-size:${size}px;font-weight:800;letter-spacing:-0.04em;color:var(--fg);white-space:nowrap">${txt}</span>`;
  // 사람(둥근 네모)·에이전트(원)·통과(초록 원) 배지에 아이콘
  const badge = (kind, ico, sz = 64) => {
    const bg = kind === 'human' ? 'var(--human)' : kind === 'ok' ? 'var(--ok)' : 'var(--agent)';
    const rad = kind === 'human' ? Math.round(sz * 0.28) + 'px' : '50%';
    return `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:${rad};background:${bg};box-shadow:var(--shadow-1)">${K.icon(ico, { size: Math.round(sz * 0.56), color: '#fff', stroke: 2.6 })}</span>`;
  };
  const markBox = (kind, sz = 34) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:${kind === 'human' ? Math.round(sz * 0.28) + 'px' : '50%'};background:var(--${kind})"></span>`;

  // 1. film · 3장 영상(마지막 화면은 sky 단색)
  K.film({
    id: 'c3-film', title: '3장 영상', chapter: CH, theme: 'sky',
    src: 'films/ch03.mp4', first: 'assets/films/ch03_first.jpg', poster: 'assets/films/ch03_poster.jpg',
    notes: '[영상 26초. 들어오면 바로 재생됩니다.]\n「작업을 완료했습니다」라는 메시지가 뜬 뒤 결과 표를 열자, 전체 칸의 숫자가 원본 자료에서 센 숫자와 맞지 않습니다. 영상은 「다 했다는 말을 믿어도 될까요?」라는 질문으로 끝납니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.',
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성)
  DECK.slide({
    id: 'c3-cover', title: '3장 결과를 확인할 방법을 붙이다', chapter: CH, layout: 'chapter-cover', theme: 'sky',
    notes: '3장의 질문은 이것입니다. 클로드가 「다 했습니다」라고 할 때 그 말을 믿어도 될까요? 답부터 말하면, 믿을 수 있게 만드는 방법이 있습니다. 확인할 방법을 함께 주는 것입니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '3장', title: '결과를 확인할<br>방법을 붙이다', q: '「다 했습니다」라는 말을<br>믿어도 되나요?', parts: PARTS, cur: 2, img: 'assets/gen/c3_cover.webp', pos: '44% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. scene · 앞 장 표지가 오른쪽 전체 높이 판이므로 판을 위쪽 가로 띠로 바꾼다(위·양옆 가장자리에 닿고 아래 모서리만 둥글게).
  //    화면 속 두 창(완료 체크 창, 합계 칸에 주황 테두리가 있는 표)이 띠 가운데에 오게 맞추고, 문장은 띠 아래 한 줄로: 왼쪽 제목, 오른쪽 보조 문장
  DECK.slide({
    id: 'c3-wrong-total', title: '다 했다는데 합계가 맞지 않습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '2장처럼 규칙을 적어 두면 일이 매번 같은 방식으로 시작되니 점점 더 많이 맡기게 됩니다. 그러다 이런 일이 생깁니다. 「작업을 완료했습니다」라는 답을 보고 표를 열었더니 맨 아래 합계 칸이 원본에서 센 숫자와 맞지 않습니다. 공식 문서도 일이 기대와 다르게 진행되는 흔한 경우로 「다 했다고 하지만 아니다」를 꼽습니다.\n[출처] ' + BP,
    setup(el) {
      // 판을 화면 양옆 밖으로 넓혀 이미지를 키운다(왼쪽의 빈 화면 면과 오른쪽의 노트북 테두리가 화면 밖으로 나가고, 두 창과 합계 칸이 띠 안에 다 들어온다)
      this.ph = K.photo(el, 'assets/gen/c3_wrong_total.webp', { x: -145, y: 0, w: 2227, h: 780, r: '0 0 56px 56px', pos: '50% 49%' });
      this.hd = K.headline(el, '다 했다는데<br><b style="font-weight:920">합계</b>가 맞지 않습니다', { x: 120, y: 820, w: 1000, size: 72, lh: 1.18 });
      this.sub = K.para(el, '「작업을 완료했습니다」 뒤에 연 표의<br>맨 아래 합계 칸이 원본과 다릅니다', { x: 1060, y: 842, w: 780, size: 38 });
      this.sub.el.style.lineHeight = 1.5;
      // 「합계」 아래 굵은 밑줄(글자색). 굵기 800→920 차이만으로는 잘 보이지 않아 더한다
      const b = this.hd.el.querySelector("b"), r = K.pos(b, el), y0 = r.y + r.h + 10;
      this.ul = K.path(K.svg(el), `M${r.x + 2},${y0} L${r.x + r.w - 2},${y0}`, { stroke: 'var(--fg)', width: 9 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'down', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.5);
      this.ul.render(t, 1.25, 0.4);
      this.sub.render(t, 1.0);
    },
  });

  // 4. photo-full · white · 장면 일러스트가 화면 전체(사람·노트북은 오른쪽 55%, 왼쪽 45%는 빈 벽과 책상).
  //    왼쪽 빈 벽에 옅은 흰 가림막(화면 절반 안에서 사라져 인쇄한 표와 노트북은 흐려지지 않는다)을 깔고 제목 두 줄과 보조 한 줄.
  //    제목의 「사람이」만 사람 색(확인을 맡는 쪽이 사람). 따옴표·출처 줄은 두지 않는다
  DECK.slide({
    id: 'c3-tester', title: '확인할 방법이 없으면 사람이 확인 담당이 됩니다', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: '공식 문서는 이 상황을 이렇게 설명합니다. 결과가 맞는지 돌려 볼 방법이 없으면 사람이 그 확인을 맡게 되고, 실수는 사람이 우연히 알아챌 때까지 그대로 남습니다. 그러면 맡긴 의미가 줄어듭니다.\n[출처] ' + BP,
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c3_tester.webp', side: 'full', pos: '50% 30%', scrimSize: 0.5, scrimColor: 'rgba(255,255,255,.45)',
        head: '확인할 방법이 없으면<br><b class="t-human">사람이</b> 확인 담당이 됩니다', headSize: 84, headLines: 2, y: 256, textW: 980,
        sub: '클로드가 돌려 볼 확인 방법이 없으면,<br>결과가 맞는지는 사람이 하나씩 봐야 합니다', subSize: 38 });
    },
    render(t) { this.sc.render(t, 0); },
  });

  // 5. compare · paper · 흰 카드 두 장을 위아래로 겹쳐 놓고, 카드 안은 왼쪽에서 오른쪽으로 일의 순서. 카드 왼쪽 칸이 머리띠(사람 색 / 에이전트 색).
  //    두 카드의 「다 했습니다」 말풍선을 같은 모양으로 둬서, 확인 방법이 없으면 맨 앞에, 있으면 맨 뒤에 온다는 차이가 자리로 보이게 한다.
  //    장면 일러스트(가위표 두 줄 뒤 체크가 이어지는 터미널)는 아래 카드의 머리띠 칸 안에 둔다
  DECK.slide({
    id: 'c3-give-check', title: '확인 방법을 주면 스스로 고치고 다시 확인합니다', chapter: CH, layout: 'compare', theme: 'paper',
    notes: '확인할 방법을 함께 주면 달라집니다. 통과인지 실패인지 알려 주는 방법이 있으면, 클로드는 그것을 돌려 보고 실패하면 고친 뒤 다시 돌립니다. 공식 문서는 테스트, 빌드 종료 코드, 린터, 결과를 기준 파일과 비교하는 스크립트, 화면 캡처를 예로 듭니다. 연구 자료라면 원본에서 다시 계산해 맞춰 보는 스크립트가 여기에 해당합니다.\n[출처] ' + BP,
    setup(el) {
      this.hd = K.headline(el, '확인 방법을 주면 스스로 고치고 다시 확인합니다', { x: 120, y: 76, w: 1700, size: 64 });
      const X = 120, W = 1680, LW = 420;
      const A = { y: 212, h: 250 }, B = { y: 494, h: 372 };
      const mk = (box, soft) => {
        const c = K.card(el, { x: X, y: box.y, w: W, h: box.h, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF' });
        const b = h('div', '', c); css(b, { position: 'absolute', left: 0, top: 0, bottom: 0, width: LW + 'px', background: soft, borderRadius: '36px 0 0 36px' });
        return c;
      };
      this.cA = mk(A, 'var(--human-soft)');
      this.cB = mk(B, 'var(--agent-soft)');
      const head = (y, kind, name) => K.text(el, `${markBox(kind, 36)}<span>${name}</span>`, { x: X + 44, y, size: 46, weight: 800, ls: -0.04,
        style: { display: 'flex', alignItems: 'center', gap: '20px', whiteSpace: 'nowrap', height: '56px' } });
      const AY = A.y + A.h / 2, BY = B.y + 168;
      this.hA = head(AY - 28, 'human', '확인 방법 없이');
      this.hB = head(B.y + 34, 'agent', '확인 방법과 함께');
      // 아래 카드 머리띠 칸 안의 장면 일러스트
      this.ph = K.photo(el, 'assets/gen/c3_check_loop.webp', { x: X + 34, y: B.y + 112, w: LW - 68, h: 228, r: 22, pos: '70% 40%' });
      const sv = K.svg(el);
      const C1 = X + LW + 60;          // 첫째 칸 왼쪽
      const C3 = 1236;                 // 셋째 칸 왼쪽(두 카드 같은 x)
      // 위 카드: 「다 했습니다」 → 사람이 열어 보고 찾는다
      this.aSaid = K.text(el, said('「다 했습니다」'), { x: C1, y: AY - 44 });
      this.aArr = K.path(sv, `M${C1 + this.aSaid.offsetWidth + 34},${AY} H${C3 - 34}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      this.aFind = K.text(el, `${badge('human', 'search', 76)}<span>사람이 열어 보고 찾는다</span>`, { x: C3, y: AY - 38, size: 40, weight: 700, ls: -0.03,
        style: { display: 'flex', alignItems: 'center', gap: '24px', whiteSpace: 'nowrap' } });
      // 아래 카드: 돌려 본다 ⇄ 고친다 고리 → 통과한 출력과 함께 「다 했습니다」
      const R = 48, mid = C1 + 250, c1x = mid - 92, c2x = mid + 92;
      this.n1 = K.node(el, { x: c1x, y: BY, size: R * 2, kind: 'agent', icon: K.icon('play', { size: 42, color: '#fff' }) });
      this.n2 = K.node(el, { x: c2x, y: BY, size: R * 2, kind: 'agent', icon: K.icon('edit', { size: 42, color: '#fff', stroke: 2.6 }) });
      this.arcs = [
        K.path(sv, `M${c1x + 24},${BY - R - 6} Q${mid},${BY - R - 62} ${c2x - 28},${BY - R - 8}`, { stroke: 'var(--agent)', width: 5, arrow: true }),
        K.path(sv, `M${c2x - 24},${BY + R + 6} Q${mid},${BY + R + 62} ${c1x + 28},${BY + R + 8}`, { stroke: 'var(--agent)', width: 5, arrow: true }),
      ];
      this.loopTx = K.text(el, '돌려 보고, 실패하면 고친다', { x: mid - 260, y: BY + R + 82, w: 520, size: 38, weight: 700, ls: -0.03, align: 'center', style: { whiteSpace: 'nowrap' } });
      this.bArr = K.path(sv, `M${mid + 262},${BY} H${C3 - 34}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      this.bOk = K.text(el, `${badge('ok', 'check', 76)}<div><div style="margin-bottom:16px">통과한 출력과 함께</div>${said('「다 했습니다」')}</div>`, { x: C3, y: BY - 64, size: 40, weight: 700, ls: -0.03,
        style: { display: 'flex', alignItems: 'flex-start', gap: '24px', whiteSpace: 'nowrap' } });
      // 맨 아래 두 카드에 걸친 보조 한 줄: 확인 방법의 예(칩 세 개)
      const ex = ['테스트', '기준 파일과 비교하는 스크립트', '화면 캡처'];
      this.exLab = K.text(el, '확인 방법의 예', { x: 122, y: 918, size: 36, weight: 800, ls: -0.03 });
      let cx = 122 + this.exLab.offsetWidth + 34;
      this.exChips = ex.map(s => { const c = K.chip(el, s, { x: cx, y: 908, size: 34, bg: '#FFFFFF', color: 'var(--fg)', style: { fontWeight: 650, padding: '.36em .9em' } }); cx += c.offsetWidth + 18; return c; });
    },
    render(t) {
      this.hd.render(t, 0.1);
      // 위 카드
      K.rise(this.cA, t, 0.4, { from: 0.98, blur: 0, y: 30 });
      K.rise(this.hA, t, 0.55, { x: -20, y: 0, blur: 0, dur: 0.45 });
      K.pop(this.aSaid, t, 0.75, { f: 2.6, z: 0.62 });
      this.aArr.render(t, 0.95, 0.4);
      K.rise(this.aFind, t, 1.2, { y: 18 });
      // 아래 카드
      K.rise(this.cB, t, 1.0, { from: 0.98, blur: 0, y: 30 });
      K.rise(this.hB, t, 1.15, { x: -20, y: 0, blur: 0, dur: 0.45 });
      this.ph.render(t, 1.2, { dir: 'up', dur: 0.8, zoom: 1.08, settle: 2.0 });
      this.n1.render(t, 1.4);
      this.arcs[0].render(t, 1.55, 0.4);
      this.n2.render(t, 1.7);
      this.arcs[1].render(t, 1.85, 0.4);
      K.rise(this.loopTx, t, 1.6, { y: 16 });
      this.bArr.render(t, 2.1, 0.4);
      K.rise(this.bOk, t, 2.35, { y: 18 });
      K.rise(this.exLab, t, 2.6, { y: 16 });
      this.exChips.forEach((c, i) => K.pop(c, t, 2.62 + i * 0.06, { f: 2.8, z: 0.78 }));
    },
  });

  // 6. terminal · ink 전면(실제 화면 c3_01_check_first.txt). 요청 끝부분, 클로드의 첫 말 두 줄, 검사 결과 한 줄, 정정 줄. 사이는 흐린 … 한 줄로 줄였다.
  //    강조: 「정정:」 줄에 노란 테두리, 나머지 줄은 흐리게
  DECK.slide({
    id: 'c3-show-output', title: '끝났다고 하기 전에 확인한 출력을 보여 달라고 합니다', chapter: CH, layout: 'terminal', theme: 'ink', steps: 1,
    notes: '요청 끝에 한 문장을 붙였습니다. 끝났다고 하기 전에 확인한 출력을 보여 달라고요. 공식 문서도 「모두 통과」라는 말 대신 실행한 명령과 출력을 증거로 받으라고 권합니다. 그러자 클로드는 검사 스크립트를 먼저 만들고, 그 스크립트가 틀린 표를 잡는지부터 시험했습니다.\n[강조] 마지막 줄을 보세요. 처음에 무응답을 4명이라고 했는데, 검사 출력에는 3행으로 나왔고 답 끝에서 3명으로 바로잡았습니다.\n[출처] ' + BP + ' · ' + CAP,
    setup(el) {
      this.hd = K.headline(el, '끝났다고 하기 전에 확인한 출력을 보여 달라고 합니다', { x: 120, y: 66, w: 1700, size: 60 });
      const SZ = 38, MAX = 1680 - 64 - 24;
      const tw = termWrapper(el, SZ);
      const req = tw.wrap('❯ … 표를 만들기 전에 원본에서 다시 계산해 표와 대조하는 check.py부터 만들고(검사할 표 파일 이름을 받게), 끝났다고 하기 전에 돌려서 출력을 보여 줘.', MAX);
      const a1 = tw.wrap('⏺ Checker 먼저 작성합니다. 만족도가 빈 행(4명)은 README대로 무응답으로 보고 응답 수·평균에서 제외합니다.', MAX);
      const a2 = tw.wrap('⏺ Checker가 오류를 실제로 잡는지 먼저 wrong_table.csv로 확인합니다.', MAX);
      const fix = tw.wrap('  - 정정: 앞에서 무응답을 4명이라고 했는데, 실제로는 학과마다 1명씩 모두 3명입니다.', MAX, '    ');
      tw.done();
      const dots = { t: '  …', dim: true };
      const lines = [req[0], ...req.slice(1).map(t => ({ t })), ...a1, dots, ...a2, dots, { t: '  결과: 모두 일치 (PASS)', bold: true }, dots, ...fix.map(t => ({ t }))];
      this.cd = K.code(el, { x: 120, y: 176, w: 1680, h: 'auto', title: 'lab3 — claude', size: SZ, bg: 'var(--card)', lines });
      const R = this.cd.rows;
      // 요청의 이어지는 줄도 첫 줄과 같은 굵기
      req.slice(1).forEach((_, i) => css(R[1 + i].sp, { fontWeight: 600 }));
      this.nReq = req.length;
      const nFix = fix.length;
      this.fixRows = R.slice(R.length - nFix);
      this.otherRows = R.slice(0, R.length - nFix);
      const p0 = K.pos(this.fixRows[0].r, el), p1 = K.pos(this.fixRows[nFix - 1].r, el);
      this.fx = K.focus(el, { x: p0.x - 6, y: p0.y, w: 1680 - 64 + 12, h: p1.y + p1.h - p0.y, pad: 10, r: 18, color: 'var(--mark)' });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.075 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim(this.otherRows.map(r => r.r), e, 0.3);
      this.fx.render(S(1), 0.05);
    },
  });

  // 7. scene · sky · 왼쪽 3분의 2(1280px)를 가장자리에 닿는 장면 판이 채우고(c3-wrong-total 의 위쪽 띠와 판의 위치를 바꾼다),
  //    오른쪽 3분의 1에 제목과 보조 문장
  DECK.slide({
    id: 'c3-recompute', title: '원본에서 다시 계산해 맞춰 보게 합니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '연구 자료에서 쓸 수 있는 확인 방법은 이것입니다. 결과 표를 원본 자료에서 처음부터 다시 계산한 값과 한 칸씩 비교하는 스크립트를 둡니다. 방금 화면의 check.py가 그런 스크립트입니다. 공식 문서가 드는 「기준 파일과 비교하는 스크립트」를 연구 자료에 맞게 바꾼 것입니다.\n[출처] ' + BP + ' · ' + CAP,
    setup(el) {
      const PW = 1280, X = PW + 76, W = 1840 - X;
      this.ph = K.photo(el, 'assets/gen/c3_recompute.webp', { x: 0, y: 0, w: PW, h: 1080, r: '0 52px 52px 0', pos: '0% 50%' });
      this.hd = K.headline(el, '원본에서<br>다시 계산해<br>맞춰 보게 합니다', { x: X, y: 336, w: W, size: 68, lh: 1.2 });
      this.sub = K.para(el, '표를 만든 쪽과 다른 방법으로,<br>원본부터 다시 셉니다', { x: X + 2, y: 616, w: W - 2, cls: 'body', size: 36 });
      this.sub.el.style.whiteSpace = 'nowrap';
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.55);
      this.sub.render(t, 0.95);
    },
  });

  // 8. split · white · 왼쪽 6할에 제목, 사례 한 줄(보조 글자색, 두 줄), 세 가지 방법(체크), 결과 한 줄(회색 상자). 오른쪽 4할은 가장자리에 닿는 장면 판
  DECK.slide({
    id: 'c3-research-code', title: '연구 코드도 정답 기준을 두고 맡겼습니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '연구 코드에서도 같은 방법을 썼습니다. Anthropic 연구자가 우주배경복사 계산 프로그램을 클로드에게 처음부터 만들게 한 기록을 공개했습니다. 기존 프로그램의 결과와 대조하는 테스트를 두고, 실패한 시도를 기록에 남기게 했습니다. 끝났다고 하면 정말 끝났는지 되묻는 반복도 함께 권합니다. 결과는 여러 출력에서 기존 프로그램과 1% 안쪽으로 맞았고, 글쓴이는 모든 조건에서 충분히 정확하지는 않아 그대로 쓸 수준은 아니라고 밝혔습니다. 에이전트가 한동안 한 가지 조건에서만 시험하거나 기초적인 실수를 하기도 했다고 적었습니다.\n[출처] Anthropic 연구 글 「Long-running Claude for scientific computing」(2026-03-23), 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c3_research.webp', { x: 1150, y: 0, w: 770, h: 1080, r: '56px 0 0 56px', pos: '68% 50%' });
      this.hd = K.headline(el, '연구 코드도<br>정답 기준을 두고 맡겼습니다', { x: 120, y: 110, w: 1000, size: 68, lh: 1.18 });
      // 사례 한 줄: 누가 무엇을 했는지(제목에 주어가 없으므로 이 줄이 사례의 주인공을 알린다)
      this.caseLn = K.text(el, 'Anthropic 연구자가 우주배경복사 계산 프로그램을<br>클로드에게 처음부터 짜게 했습니다', { x: 122, y: 300, w: 1000, size: 32, weight: 600, lh: 1.45, ls: -0.025, color: 'var(--fg2)' });
      this.ck = K.checks(el, [
        '기존 프로그램과 결과를 대조하는 테스트',
        '실패한 시도를 기록에 남기기',
        '「정말 끝났나」 되묻기<span style="font-size:30px;font-weight:600;color:var(--fg2);margin-left:14px">(연구자가 함께 권하는 방식)</span>',
      ], { x: 122, y: 468, w: 1000, size: 40, gap: 34, weight: 700 });
      this.res = K.card(el, { x: 120, y: 794, w: 960, pad: 0, r: 28, shadow: 0, bg: 'var(--card)',
        html: `<div style="padding:30px 38px;font-size:32px;line-height:1.5;letter-spacing:-0.025em;color:var(--fg)"><b style="font-weight:800;margin-right:.5em">결과</b>여러 출력에서 기존 프로그램과 <b style="font-weight:800">1% 안쪽</b>으로 맞음</div>` });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -40 });
      this.hd.render(t, 0.45);
      K.rise(this.caseLn, t, 0.85, { y: 18 });
      this.ck.render(t, 1.05, 0.18);
      K.rise(this.res, t, 1.8, { from: 0.97, blur: 0, y: 30 });
    },
  });

  // 9. diagram · paper · 깔때기 세 칸(찾기 → 실제로 있는지 확인 95편 → 그중 2026년 5~7월 논문을 본문에 인용 86편), 마지막에 큰 「0건」 칸.
  //    찾기 칸과 95편 칸은 같은 높이의 네모(찾은 95편이 모두 실제로 있었으므로 첫 칸에서 걸러진 것처럼 보이지 않게), 86편 칸만 오른쪽으로 좁아진다.
  //    좁아져 생긴 86편 칸 아래 자리에 회색 작은 글자로 「범위 밖 9편 · 배경으로 인용」
  DECK.slide({
    id: 'c3-citations', title: '인용마다 논문이 실제로 있는지 확인했습니다', chapter: CH, layout: 'diagram', theme: 'paper',
    notes: '제가 공개한 저장소에도 같은 방식이 들어 있습니다. 하네스 엔지니어링 서베이 논문을 쓰면서, 인용할 논문마다 실제로 있는지 arXiv에서 확인하는 단계를 두었습니다. 95편을 확인했고, 그 가운데 서베이가 다루는 2026년 5~7월 논문 86편을 본문에 인용했습니다. 범위 밖 9편은 배경으로만 인용했습니다. 저장소 설명에 따르면 지어낸 인용은 0건입니다. 다만 확인한 것은 논문이 있는지까지이고, 내용을 바르게 해석했는지는 따로 봐야 합니다.\n[출처] revfactory/harness-paper 저장소 README·서베이 본문(마지막 커밋 2026-07-02), 2026-11-29 확인 · 발표자의 이전 발표 자료',
    setup(el) {
      this.hd = K.headline(el, '인용마다 논문이 실제로 있는지 확인했습니다', { x: 120, y: 80, w: 1700, size: 68 });
      this.repo = K.text(el, `<span style="display:inline-flex;color:var(--fg2)">${K.icon('folder', { size: 38 })}</span><span>발표자의 공개 저장소</span><span class="mono" style="font-weight:700;color:var(--fg);font-size:32px">harness-paper</span>`,
        { x: 122, y: 186, size: 34, weight: 650, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' } });
      // 칸: 왼쪽 높이 hL, 오른쪽 높이 hR(가운데 y 를 맞춘다). 둥근 모서리는 같은 색의 굵은 선(linejoin round)으로 만든다
      const MY = 560, H = 460, HN = 340;
      const C = [
        { x: 120, w: 330, hL: H, hR: H },
        { x: 474, w: 420, hL: H, hR: H },
        { x: 918, w: 440, hL: H, hR: HN },
      ];
      const sv = K.svg(el);
      const RJ = 30;   // 둥근 모서리 반지름(선 굵기의 절반)
      this.cells = C.map((c, i) => {
        const x0 = c.x + RJ, x1 = c.x + c.w - RJ;
        const tl = MY - c.hL / 2 + RJ, bl = MY + c.hL / 2 - RJ, tr = MY - c.hR / 2 + RJ, br = MY + c.hR / 2 - RJ;
        const fill = i === 1 ? 'var(--agent-soft)' : '#FFFFFF';
        const p = DECK.s('path', { d: `M${x0},${tl} L${x1},${tr} L${x1},${br} L${x0},${bl} Z`, fill, stroke: fill, 'stroke-width': RJ * 2, 'stroke-linejoin': 'round' }, sv);
        p.style.filter = i === 1 ? 'none' : 'drop-shadow(0 2px 3px rgba(26,29,36,.05)) drop-shadow(0 14px 26px rgba(26,29,36,.09))';
        p.style.transformBox = 'fill-box'; p.style.transformOrigin = '50% 50%';
        return p;
      });
      // 1칸: 찾기
      this.c1 = K.text(el, `<div style="color:var(--fg2);display:flex">${K.icon('search', { size: 104, stroke: 2 })}</div><div style="margin-top:30px">찾기</div>`,
        { x: C[0].x, y: MY - 104, w: C[0].w, size: 56, weight: 800, ls: -0.04, align: 'center', style: { display: 'flex', flexDirection: 'column', alignItems: 'center' } });
      // 2칸: 실제로 있는지 확인(에이전트 색) 95편, 3칸: 그중 2026년 5~7월 논문을 본문에 인용 86편
      const numCell = (c, label, to, pre) => {
        const lab = K.text(el, `${pre || ''}<span>${label}</span>`, { x: c.x + 44, y: MY - 156, w: c.w - 70, size: 36, weight: 750, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '14px', lineHeight: 1.25, whiteSpace: 'nowrap' } });
        const num = K.text(el, '', { x: c.x + 44, y: MY + 12, size: 132, weight: 800, cls: 'num', lh: 1, ls: -0.05, style: { whiteSpace: 'nowrap' } });
        const ghost = h('span', '', num, `${to}<span style="font-size:56px;letter-spacing:-0.03em;margin-left:.08em">편</span>`); ghost.style.visibility = 'hidden';
        const live = h('span', '', num); css(live, { position: 'absolute', left: 0, top: 0 });
        const n = h('span', '', live); h('span', '', live, '<span style="font-size:56px;letter-spacing:-0.03em;margin-left:.08em">편</span>');
        return { lab, num, n, to };
      };
      this.c2 = numCell(C[1], '실제로 있는지<br>확인', 95, badge('agent', 'check', 60));
      this.c3 = numCell(C[2], '그중 2026년 5~7월<br>논문을 본문에 인용', 86);
      // 86편 칸 아래(칸이 좁아져 생긴 자리): 범위 밖 9편
      this.out9 = K.text(el, '범위 밖 9편 · 배경으로 인용', { x: C[2].x + 44, y: MY + H / 2 + 22, size: 30, weight: 650, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 3칸 → 0건 칸 화살표
      this.arr = K.path(sv, `M${C[2].x + C[2].w + 26},${MY} H${1446}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      // 0건 칸
      this.zero = K.card(el, { x: 1476, y: MY - H / 2, w: 344, h: H, pad: 0, r: 36, shadow: 3, bg: '#FFFFFF' });
      this.zLab = K.text(el, '지어낸 인용', { x: 1476, y: MY - H / 2 + 52, w: 344, size: 44, weight: 800, ls: -0.04, align: 'center' });
      this.zNum = K.text(el, '0<span style="font-size:110px;letter-spacing:-0.03em;margin-left:.04em">건</span>', { x: 1476, y: MY - 90, w: 344, size: 280, weight: 800, cls: 'num', lh: 1, ls: -0.05, align: 'center', style: { whiteSpace: 'nowrap' } });
      // 맨 아래 회색 보조 한 줄
      this.foot = K.text(el, '확인한 것은 논문이 실제로 있는지까지입니다 · 내용을 바르게 옮겼는지는 따로 봅니다', { x: 122, y: 934, size: 34, weight: 600, ls: -0.025, color: 'var(--fg2)' });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.repo, t, 0.45, { y: 16 });
      const T = [0.6, 0.95, 1.3];
      // 칸이 왼쪽에서 차례로 밀려 들어온다(깔때기를 따라 흐르는 순서)
      this.cells.forEach((c, i) => {
        const p = prog(t, T[i], 0.55, ease.snap);
        c.style.opacity = clamp(p * 1.4).toFixed(3);
        c.style.transform = `translate(${((1 - p) * -48).toFixed(1)}px, 0) scale(${lerp(0.97, 1, p).toFixed(4)})`;
      });
      K.rise(this.c1, t, T[0] + 0.15, { y: 16 });
      [this.c2, this.c3].forEach((c, i) => {
        const st = T[i + 1] + 0.12;
        K.rise(c.lab, t, st, { y: 16 });
        K.rise(c.num, t, st + 0.08, { y: 20, blur: 0 });
        c.n.textContent = String(Math.round(c.to * prog(t, st + 0.1, 0.9, ease.outQuart)));
      });
      K.rise(this.out9, t, 1.75, { y: -14 });
      this.arr.render(t, 1.85, 0.4);
      K.rise(this.zero, t, 2.05, { from: 0.96, blur: 0, y: 30 });
      K.rise(this.zLab, t, 2.2, { y: 16 });
      K.pop(this.zNum, t, 2.3, { f: 2.4, z: 0.62 });
      K.rise(this.foot, t, 2.6, { y: 16 });
    },
  });
})();
