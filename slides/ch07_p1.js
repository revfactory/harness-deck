/* 마무리 파트 1 · 마무리 (deck/storyboard/ch07.md 「## 파트 ch07_p1」)
 * 이미지: assets/gen/c7_cover.webp, c7_tomorrow.png, c7_thanks.png
 * 촬영: node deck/tools/shoot.mjs --unit ch07_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch07_p1 --match 'c7-route|c7-files|c7-claim|c7-thanks' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  // ───── 실습 저장소(c7-thanks) ─────
  // 저장소 주소가 정해지면 이 두 값만 채운다. 둘 다 있어야 「질문을 받겠습니다」 아래에 QR 카드와 주소 줄이 나타난다.
  // 비어 있으면 둘 다 그리지 않는다(스토리보드: 주소가 오기 전에는 자리 표시를 화면에 두지 않는다).
  //   REPO_URL: 화면에 적을 주소. 대괄호 없이(예: 'github.com/계정/저장소'). 터미널 글꼴로 나온다
  //   REPO_QR : 그 주소로 만든 QR 이미지 경로(예: 'assets/img/repo_qr.png')
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { css, h } = DECK;
  const CH = '마무리';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const CHK = '2026-11-29 확인';

  // ───── 지역 부품 ─────
  const sep = '<span style="margin:0 .42em;color:var(--fg3)">·</span>';
  // 글 속 명령·요청을 터미널 글꼴의 옅은 칩으로
  const codeChip = txt => `<span class="mono" style="display:inline-block;padding:.06em .3em .1em;margin-right:.06em;border-radius:.3em;background:var(--card);box-shadow:var(--shadow-1);font-size:.86em;font-weight:600;color:var(--fg);letter-spacing:0;line-height:1.3">${txt}</span>`;
  // 실습 번호 칩(실습 표지와 같은 초록 면에 키보드 아이콘 + 「실습 N」)
  const labNo = (n, size = 28) => `<span style="display:inline-flex;align-items:center;gap:${Math.round(size * 0.36)}px;background:var(--practice);color:#fff;border-radius:999px;padding:${Math.round(size * 0.28)}px ${Math.round(size * 0.72)}px ${Math.round(size * 0.28)}px ${Math.round(size * 0.56)}px;font-size:${size}px;font-weight:800;letter-spacing:-0.02em;white-space:nowrap">${K.icon('keyboard', { size: Math.round(size * 1.1), color: '#fff' })}실습 ${n}</span>`;
  // 요소의 opacity 에 곱한다(등장 부품이 opacity 를 정한 뒤에 부른다)
  const mulOpacity = (n, f) => { const b = n.style.opacity === '' ? 1 : parseFloat(n.style.opacity); n.style.opacity = (b * f).toFixed(3); };

  // 1. chapter-cover · 장 표지 공용 구성. 장 번호 자리에 「마무리」. 여섯 장을 모두 지나왔으므로 진행 표시의 번호 원을 모두 채운다
  DECK.slide({
    id: 'c7-cover', title: '마무리', chapter: CH, layout: 'chapter-cover', theme: 'sky',
    notes: '이제 정리하겠습니다. 마지막 질문은 이것입니다. 강의실을 나가서 내일 내 연구 폴더에서 무엇부터 하면 될까요?',
    setup(el) {
      this.c = K.chapter(el, { no: '마무리', title: '오늘 본 것을<br>정리합니다', q: '내일 내 폴더에서<br>무엇부터 할까요?', parts: PARTS, cur: -1, img: 'assets/gen/c7_cover.webp', pos: '57% 50%' });
      this.c.cells.forEach(c => css(c, { background: 'var(--fg)', color: 'var(--card)', border: 'none' }));
    },
    render(t) { this.c.render(t); },
  });

  // 2. timeline · 칩과 축은 오프닝 c0-route 의 규격을 그대로 쓴다(칩 이름 글자까지 같게):
  //    장 이름 46px 800 --fg 한 줄, 번호 40px 800 --fg2(.num), 높이 172, 모서리 30, 그림자 2, 안쪽 여백 좌우 22·위 22·아래 24.
  //    칩 폭은 가장 긴 이름(「강의 만든 팀」)의 실제 폭 + 좌우 여백, 여섯 칩을 x 96~1824 에 고르게. 축은 --fg3·굵기 12·화면 양 끝, 칩 아래 끝에서 36px.
  //    c0-route 의 칩 사이 문제 문구 자리에, 여기서는 칩마다 축 위의 점과 그 장의 답을 칩 이름 왼쪽 선에 맞춰 매단다.
  //    읽을 것은 답이므로 답(50px 800 --fg)을 칩 이름(46px)보다 크게 둔다. 가장 긴 줄 「실패할 때마다」가 약 259px라 답 칸(약 279px)에 들어간다.
  //    제목도 c0-route 와 같은 88px·y 100
  //    축을 먼저 긋고, 칩이 왼쪽부터 놓이며 칩마다 점과 답이 뒤따른다
  const ROUTE = ['처음 맡기기', '설명 남기기', '확인 붙이기', '나눠 맡기기', '팀 키우기', '강의 만든 팀'];
  DECK.slide({
    id: 'c7-route', title: '터미널 한 줄에서 시작해 팀까지 왔습니다', chapter: CH, layout: 'timeline', theme: 'paper',
    notes: '오늘 본 여섯 장을 답만 이어 읽어 보겠습니다. 클로드 코드는 내 폴더에서 직접 일합니다. 매번 하는 설명은 CLAUDE.md에, 절차는 스킬에 적습니다. 결과를 믿으려면 확인할 방법을 먼저 정합니다. 일이 커지면 만드는 쪽과 확인하는 쪽을 나누고, 실패할 때마다 기준 파일, 확인 단계, 규칙 한 줄을 더합니다. 그리고 결과가 마음에 들지 않으면 지침을 고칩니다. 처음은 터미널에 친 한 줄이었고, 끝은 이 강의 자료를 만든 팀이었습니다.',
    setup(el) {
      this.hd = K.headline(el, '터미널 한 줄에서 시작해<br>팀까지 왔습니다', { x: 120, y: 100, w: 1680, size: 88 });
      const answers = ['내 폴더에서<br>직접 일한다', '설명은<br><span class="mono" style="font-weight:700;font-size:.86em;letter-spacing:0">CLAUDE.md</span>,<br>절차는 스킬', '확인할<br>방법부터<br>정한다', '만드는 쪽과<br>확인하는 쪽을<br>나눈다', '실패할 때마다<br>기준과 확인을<br>더한다', '결과보다<br>지침을<br>고친다'];   // 6번은 두 줄이면 안전 영역(x 1840)을 넘어 세 줄로
      // 묶음 높이 = 칩(172) + 축까지(36) + 답 위 여백(46) + 답 세 줄(50 × 1.25 × 3 ≈ 188) ≈ 442.
      // 제목 아래 끝(y 304)과 화면 아래 끝 사이의 가운데(y 692)에 묶음 가운데를 두면 칩 위 끝 Y ≈ 471
      const PADX = 22, CHH = 172, L = 96, R = 1824, Y = 471, AY = Y + CHH + 36;
      const nameCss = 'font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.2;color:var(--fg);white-space:nowrap';
      const probe = ROUTE.map(nm => K.text(el, `<span style="${nameCss}">${nm}</span>`, { x: 0, y: 0 }));
      const nameW = Math.max(...probe.map(p => p.firstChild.offsetWidth));
      probe.forEach(p => p.remove());
      const CW = Math.ceil(nameW) + PADX * 2, GAP = (R - L - CW * 6) / 5;
      const cx = i => Math.round(L + i * (CW + GAP));
      this.axis = K.bar(el, { x: 0, y: AY - 6, w: 1920, h: 12, r: 6, color: 'var(--fg3)' });
      this.cards = ROUTE.map((nm, i) => K.card(el, { x: cx(i), y: Y, w: CW, h: CHH, pad: 0, r: 30, shadow: 2, html:
        `<div class="num" style="position:absolute;left:${PADX}px;top:22px;font-size:40px;font-weight:800;letter-spacing:-0.04em;line-height:1;color:var(--fg2)">${i + 1}</div>` +
        `<div style="position:absolute;left:${PADX}px;bottom:24px;${nameCss}">${nm}</div>` }));
      // 축 위의 점(지름 30, 왼쪽 끝을 칩 이름 왼쪽 선에)과 그 아래 답. 답은 다음 칩의 답 앞 16px 까지 쓸 수 있다
      const D = 30;
      this.dots = ROUTE.map((_, i) => K.text(el, '', { x: cx(i) + PADX, y: AY - D / 2, style: { width: D + 'px', height: D + 'px', borderRadius: '50%', background: 'var(--fg)', boxShadow: '0 0 0 7px var(--paper, #F7F5F0)' } }));
      this.ans = answers.map((a, i) => K.text(el, a, { x: cx(i) + PADX, y: AY + 46, w: Math.floor(CW + GAP - 16), size: 50, weight: 800, ls: -0.045, lh: 1.25, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } }));
    },
    render(t) {
      this.hd.render(t, 0.1);
      // 축을 먼저 긋고(0.3~1.1초), 칩이 0.18초 간격으로 왼쪽부터 놓인다. 칩마다 점(+0.12)과 답(+0.18)이 뒤따른다
      this.axis.render(t, 0.3, 0.8);
      this.cards.forEach((c, i) => {
        const st = 0.75 + i * 0.18;
        K.rise(c, t, st, { from: 0.94, blur: 0, y: 36 });
        K.pop(this.dots[i], t, st + 0.12);
        K.rise(this.ans[i], t, st + 0.18, { y: 22 });
      });
    },
  });

  // 3. file-tree · 왼쪽 흰 바탕에 practice/ 폴더 나무(터미널 글꼴)가 위에서부터 한 줄씩, 오른쪽 가장자리에 닿는 회색 판에 줄마다 한 줄 설명.
  //    실습 번호마다 왼쪽에 초록 번호 칩. lab1 줄은 칩과 경로만 흐리게(설명은 그대로 읽힌다)
  DECK.slide({
    id: 'c7-files', title: '실습에서 만든 파일은 내 폴더로 옮겨 고쳐 씁니다', chapter: CH, layout: 'file-tree', theme: 'white',
    notes: '실습을 따라 하셨다면 노트북에 이 파일들이 남아 있습니다. 실습 1은 되돌리기까지 해 봤으니 남는 파일이 없습니다. 실습 2의 CLAUDE.md와 paper-card 스킬, 실습 3의 check.py와 확인 규칙, 실습 4의 에이전트 정의 둘과 하네스 플러그인이 만든 스킬이 있습니다. 내 연구 폴더로 복사해 내 일에 맞게 고치면 됩니다.\n[출처] 실습 1~4 실행 캡처(Claude Code v2.1.332, c1_08~c1_10·c2_02~c2_14·c3_01~c3_06·c4_01~c4_11), ' + CHK,
    setup(el) {
      const PX = 1210;   // 설명 판이 시작하는 x
      this.panel = K.card(el, { x: PX, y: 0, w: 1920 - PX, h: 1080, pad: 0, r: 0, shadow: 0, style: { borderRadius: '56px 0 0 56px' } });
      this.hd = K.headline(el, '실습에서 만든 파일은<br>내 폴더로 옮겨 고쳐 씁니다', { x: 120, y: 84, w: 1040, size: 72 });
      this.root = K.text(el, `<span style="display:inline-flex;color:var(--fg);margin-right:16px">${K.icon('folder', { size: 40 })}</span>practice/`,
        { x: 120, y: 300, size: 36, cls: 'mono', weight: 700, style: { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', height: '64px' } });
      const spec = [
        { d: 0, lab: 1, name: 'lab1/', folder: true, desc: '되돌리기를 해 봄, 남는 파일 없음', dim: true },
        { d: 0, lab: 2, name: 'lab2/', folder: true },
        { d: 1, name: 'CLAUDE.md', desc: '「내 규칙」 세 줄' },
        { d: 1, name: '.claude/skills/paper-card/SKILL.md', desc: '요약 카드 절차' },
        { d: 0, lab: 3, name: 'lab3/', folder: true },
        { d: 1, name: 'check.py', code: true, desc: '표를 원본과 다시 계산해 대조' },
        { d: 1, name: 'CLAUDE.md', desc: '확인 규칙 한 줄' },
        { d: 0, lab: 4, name: 'lab4/', folder: true },
        { d: 1, name: '.claude/agents/writer.md, reviewer.md', desc: '쓰는 역할과 보는 역할' },
        { d: 1, name: '.claude/skills/', folder: true, desc: '하네스 플러그인이 만든 스킬' },
      ];
      const X0 = 316, IND = 66, Y0 = 368, RH = 64, DX = PX + 64, ICO = 36;
      const sv = K.svg(el);
      let lastLab = null;
      this.rowsUI = spec.map((r, i) => {
        const y = Y0 + i * RH, cy = y + RH / 2, x = X0 + r.d * IND;
        const box = { height: RH + 'px', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' };
        const ic = K.icon(r.folder ? 'folder' : r.code ? 'code' : 'file', { size: ICO });
        const nm = K.text(el, `<span style="display:inline-flex;color:${r.folder ? 'var(--fg)' : 'var(--fg2)'};margin-right:16px">${ic}</span><span>${r.name}</span>`,
          { x, y, size: 33, cls: 'mono', weight: r.folder ? 700 : 500, color: 'var(--fg)', style: box });
        const chip = r.lab ? K.text(el, labNo(r.lab, 26), { x: 120, y, style: box }) : null;
        const ds = r.desc ? K.text(el, `<span>${r.desc}</span>`, { x: DX, y, size: 32, weight: 500, ls: -0.02, color: 'var(--fg2)', style: box }) : null;
        // 나무 선: 하위 줄은 위 폴더 아이콘 가운데에서 내려와 오른쪽으로 꺾인다
        let ln = null;
        if (r.d === 1 && lastLab) {
          const px = X0 + ICO / 2, top = (spec[i - 1].d === 0 ? lastLab.cy + 22 : Y0 + (i - 1) * RH + RH / 2);
          ln = K.path(sv, `M${px},${top} L${px},${cy} L${x - 12},${cy}`, { stroke: 'var(--fg3)', width: 4 });
        }
        if (r.d === 0) lastLab = { cy };
        return { nm, chip, ds, ln, dim: !!r.dim };
      });
    },
    render(t) {
      K.wipe(this.panel, t, 0, { dir: 'right', dur: 0.8, r: 56 });
      this.hd.render(t, 0.15);
      K.rise(this.root, t, 0.55, { y: 0, x: -24, dur: 0.5, blur: 0 });
      this.rowsUI.forEach((r, i) => {
        const st = 0.7 + i * 0.1;
        if (r.ln) r.ln.render(t, st - 0.05, 0.3);
        K.rise(r.nm, t, st, { y: 0, x: -24, dur: 0.5, blur: 0 });
        if (r.chip) K.pop(r.chip, t, st);
        if (r.ds) K.rise(r.ds, t, st + 0.12, { y: 16, dur: 0.5 });
        // 흐림은 왼쪽 「실습 1」 칩과 lab1/ 경로·폴더 아이콘에만 준다. 설명 줄은 다른 설명과 같은 --fg2 로 읽히게 둔다
        if (r.dim) [r.nm, r.chip].forEach(n => n && mulOpacity(n, 0.42));
      });
    },
  });

  // 4. statement(ink) · 오프닝 c0-claim 과 같은 세 줄, 같은 크기, 같은 색. 「일하는 환경」은 사람이 정해 파일로 만드는 것이라 사람 색.
  //    180px 세 줄(줄 높이 207px)의 묶음 세로 가운데를 y 540 에 둔다(c0-claim 과 같은 값)
  DECK.slide({
    id: 'c7-claim', title: '같은 AI라도 일하는 환경에 따라 결과가 달라집니다', chapter: CH, layout: 'statement', theme: 'ink',
    notes: '오프닝에서 이 문장으로 시작했습니다. 방금 본 CLAUDE.md, 스킬, 확인 스크립트, 역할 파일은 모두 모델이 아니라 폴더에 둔 파일입니다. 3장에서 이 파일들에 하네스라는 이름을 붙였습니다. 오늘 본 사례에서는 같은 클로드가 이 파일이 있는 폴더에서 다르게 일하는 것을 보셨습니다.\n[출처] claude-code-harness 최종 보고서 report-15cases(GitHub revfactory), 2026-03-05 · Liu & Han 「What Does a Harness Buy? Tokens, Mostly」(arXiv:2610.04433), 2026-10-03 · LangChain 「The Anatomy of an Agent Harness」, 2026-03-10 · 실습 2·3 실행 캡처(c2_01·c2_05, c3_04~c3_06), ' + CHK,
    setup(el) {
      const S = 180, LH = 1.15, top = Math.round(540 - S * LH * 1.5);
      this.h1 = K.headline(el, '같은 AI라도', { x: 120, y: top, w: 1720, size: S, lh: LH, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-human">일하는 환경</b>에 따라<br>결과가 달라집니다', { x: 120, y: Math.round(top + S * LH), w: 1720, size: S, lh: LH });
    },
    render(t) { this.h1.render(t, 0.1); this.h2.render(t, 0.75); },
  });

  // 5. grid-cards · 제목 두 줄을 위에, 그 아래 화면 폭 가득 흰 카드 2×2(폭 826, 가로·세로 틈 28). 테두리는 네 장 모두 같은 회색, 경고 색 없음.
  //    카드마다 왼쪽 위에 굵은 이름(효과 · 발표자의 실험 / 효과 · 다른 연구 / 비용 / 기능), 아래쪽에 설명 한두 줄과 핵심 어구를 크게.
  //    「효과 · 발표자의 실험」은 큰 글자 「49.5점 → 79.3점」 아래에 회색 두 줄(조건 셋: 과제 15개, 코드 실행 없이 채점, 같은 팀이 설계).
  //    나머지 세 장은 설명 줄 아래에 핵심 어구(2~5점 이내 + 작은 「프리프린트」, 약 15배 토큰, 실험 기능). 두 카드의 점수는 서로 다른 시험이라
  //    카드 사이를 잇거나 견주는 표시는 두지 않는다. 설명 줄은 카드 폭 안에서 낱말 사이로만 나누고 글자 크기를 줄이지 않는다.
  //    카드가 왼쪽 위부터 하나씩 올라오고, 카드마다 핵심 어구가 0.16초 뒤에 따라 올라온다
  DECK.slide({
    id: 'c7-unknown', title: '효과도 비용도 기능도 아직 확인할 것이 많습니다', chapter: CH, layout: 'grid-cards', theme: 'white',
    notes: '효과도, 비용도, 기능도 아직 확인할 것이 많습니다. 3장의 49.5점과 79.3점은 발표자가 과제 15개로 직접 잰 결과이고, 코드를 실제로 실행하지 않고 채점했으며, 하네스와 평가 기준을 같은 팀이 만들었습니다. 공개된 하네스 세 가지를 모델 일곱 개로 비교한 프리프린트에서는, 하네스 사이 점수 차이를 잴 수 있던 비교에서 그 차이가 2~5점 이내였고, 모델과 하네스의 조합에 따라 방향이 뒤집히는 예외도 있었습니다. 두 결과는 서로 다른 시험에서 잰 점수라 크기를 바로 견줄 수는 없습니다. Anthropic은 2025년 6월 자사 조사 시스템에서 여러 에이전트가 채팅보다 토큰을 약 15배 썼다고 밝혔습니다. 클로드 코드의 에이전트 팀 기능은 2026년 11월 기준 실험 기능이고 기본으로 꺼져 있습니다. 그러니 오늘 본 방법은 내 일에서 직접 재 보고 쓰시기 바랍니다.\n[출처]claude-code-harness 최종 보고서 report-15cases(GitHub revfactory), 2026-03-05 · Hwang 「Harness: Structured Pre-Configuration for Enhancing LLM Code Agent Output Quality」 7절, 2026-03-05 · Liu & Han 「What Does a Harness Buy? Tokens, Mostly」(arXiv:2610.04433), 2026-10-03 · Anthropic Engineering 「How we built our multi-agent research system」, 2025-06-13 · Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '효과도 비용도 기능도<br>아직 확인할 것이 많습니다', { x: 120, y: 66, w: 1680, size: 80 });
      // 큰 글자 옆의 작은 표지(둘째 카드 「2~5점 이내」 뒤의 「프리프린트」)
      const tag = '<span style="display:inline-block;vertical-align:.42em;margin-left:22px;padding:.2em .68em;border-radius:999px;background:var(--card);font-size:26px;font-weight:700;color:var(--fg2);letter-spacing:-0.01em;line-height:1.3">프리프린트</span>';
      // 핵심 어구 앞뒤에 붙는 작은 글자(넷째 카드의 「아직」「, 기본 꺼짐」)
      const small = (s, mr = 0) => `<span style="font-size:40px;font-weight:700;letter-spacing:-0.03em;color:var(--fg2);margin-right:${mr}px">${s}</span>`;
      // 카드 이름 안의 가운뎃점(「효과 · 발표자의 실험」)
      const dot = '<span style="margin:0 .3em;color:var(--fg3);font-weight:700">·</span>';
      // 첫째 카드 큰 글자 안의 화살표. 같은 카드 안의 바뀌기 전·뒤를 잇는다(두 카드 사이를 견주는 표시가 아니다)
      const arw = '<span style="margin:0 .16em;color:var(--fg3);font-weight:700">→</span>';
      const G = 28, X = 120, R = 1800, Y1 = 296, B = 1010, PX = 46;
      const W = (R - X - G) / 2, H = (B - Y1 - G) / 2, X2 = X + W + G, Y2 = Y1 + H + G;
      const spec = [
        { x: X, y: Y1, name: `효과${dot}발표자의 실험`, fig: `49.5점${arw}79.3점`, after: `과제 15개${sep}코드 실행 없이 채점<br>하네스와 평가 기준을 같은 팀이 설계` },
        { x: X2, y: Y1, name: `효과${dot}다른 연구`, line: '공개된 하네스 3종을 모델 7개로 비교<br>하네스 사이 차이를 잴 수 있던 비교에서', fig: '2~5점 이내' + tag },
        { x: X, y: Y2, name: '비용', line: 'Anthropic 조사 시스템에서<br>여러 에이전트는 채팅의', fig: '약 15배 토큰' },
        { x: X2, y: Y2, name: '기능', line: '클로드 코드<br>에이전트 팀 기능은', fig: `${small('아직', 12)}실험 기능${small(',&nbsp;기본 꺼짐')}` },
      ];
      const gray = s => `<div style="font-size:33px;font-weight:500;letter-spacing:-0.025em;line-height:1.42;color:var(--fg2);white-space:nowrap">${s}</div>`;
      this.cards = spec.map(c => K.card(el, { x: c.x, y: c.y, w: W, h: H, pad: 0, r: 36, shadow: 0, bg: '#FFFFFF', style: { border: '3px solid var(--line)' }, html:
        `<div style="position:absolute;left:${PX}px;top:38px;font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.2;color:var(--fg);white-space:nowrap">${c.name}</div>` +
        `<div style="position:absolute;left:${PX}px;right:${PX}px;bottom:30px">` +
        (c.line ? gray(c.line) : '') +
        `<div class="fig num" style="margin-top:4px;font-size:92px;font-weight:800;letter-spacing:-0.045em;line-height:1.08;color:var(--fg);white-space:nowrap">${c.fig}</div>` +
        (c.after ? `<div style="margin-top:6px">${gray(c.after)}</div>` : '') + '</div>' }));
      this.figs = this.cards.map(c => c.querySelector('.fig'));
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cards.forEach((c, i) => {
        const st = 0.55 + i * 0.15;
        K.rise(c, t, st, { from: 0.97, blur: 0, y: 40 });
        K.rise(this.figs[i], t, st + 0.16, { y: 22, blur: 0, dur: 0.5 });
      });
    },
  });

  // 6. checklist · 왼쪽 6할에 제목과 체크 세 줄, 오른쪽 4할은 가장자리에 닿는 장면 판(노트북과 메모지)
  DECK.slide({
    id: 'c7-tomorrow', title: '내일 내 폴더에서 이 세 가지를 해 봅니다', chapter: CH, layout: 'checklist', theme: 'paper',
    notes: '내일 해 보실 일은 세 가지면 됩니다. 내 연구 폴더에서 claude를 켜고 이 폴더가 뭔지 물어봅니다. 새 대화마다 하게 되는 설명이 있으면 세 줄로 CLAUDE.md에 적습니다. 그리고 결과를 맡기기 전에 확인할 방법을 하나 정합니다. 합계를 다시 계산하는 스크립트여도 되고, 사람이 볼 체크리스트여도 됩니다. 팀은 그다음입니다.\n[출처] Claude Code 공식 문서 「Overview」·「Quickstart」, ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c7_tomorrow.webp', { x: 1150, y: 0, w: 770, h: 1080, r: '56px 0 0 56px', pos: '18% 50%' });
      this.hd = K.headline(el, '내일 내 폴더에서<br>이 세 가지를 해 봅니다', { x: 120, y: 132, w: 1000, size: 84 });
      this.ck = K.checks(el, [
        `${codeChip('claude')}를 켜고<div style="margin-top:14px">${codeChip('「이 폴더가 뭔지 설명해 줘」')}</div>`,
        `매번 하는 설명 세 줄을<br>${codeChip('CLAUDE.md')}에 적기`,
        '결과를 확인할 방법 하나 정하기',
      ], { x: 124, y: 420, w: 960, size: 50, gap: 58 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.4);
      this.ck.render(t, 0.95, 0.28);
    },
  });

  // 7. table · 흰 카드(그림자로 흰 바탕에서 띄움) 안에 두 열 표, 다섯 행(가로 구분선만). 행이 위에서부터 하나씩.
  //    자료 열은 줄 머리에 옅은 면의 아이콘 칸 + 이름(36px 750), 주소 열은 터미널 글꼴 31px(셋째 행의 회사 이름과 마지막 행의 설명은 본문 글꼴 32px).
  //    주소가 한 줄에 들어가지 않는 행은 주소 단위(「·」 자리)에서만 두 줄로 나눈다. 행 높이는 다섯 행 모두 같다.
  //    표 아래 회색 한 줄이 덱에서 생성 이미지를 밝히는 유일한 자리(아이콘 칸 모양을 표의 아이콘 칸과 맞춘다)
  DECK.slide({
    id: 'c7-refs', title: '오늘 쓴 사실마다 출처를 발표자 노트에 적었습니다', chapter: CH, layout: 'table', theme: 'white',
    notes: '오늘 쓴 사실의 근거는 이 자료들에 있습니다. 클로드 코드의 기능은 공식 문서와 도움말에서, 여러 에이전트를 다룬 내용은 주로 Anthropic의 연구 글과 공식 문서에서 가져왔고, 회사 사례는 각 회사가 공개한 글과 보도에서 가져왔습니다. 실습 화면은 실습 폴더를 제 컴퓨터에서 실제로 실행해 옮긴 것이고, 6장의 제작 기록은 이 강의를 만든 폴더의 파일에서 옮겼습니다. 슬라이드별 출처는 발표자 노트에 적어 두었습니다. 그리고 오늘 보신 일러스트는 모두 AI로 만들었습니다.\n[출처] Claude Code 공식 문서 「Overview」 · Claude Platform 문서 「Models overview」 · Claude 도움말 「Create and edit files with Claude」, ' + CHK + ' · Anthropic 「How we built our multi-agent research system」, 2025-06-13 · Anthropic 「A harness for every task: dynamic workflows in Claude Code」, 2026-06-02 · OpenAI 「Harness engineering: leveraging Codex in an agent-first world」, 2026-02-11 · LangChain 「Improving Deep Agents with harness engineering」, 2026-02-17 · Vercel Blog 「AGENTS.md outperforms skills in our agent evals」, 2026-01-27 · Stripe Dev Blog 「Minions: Stripe\'s one-shot, end-to-end coding agents, Part 2」, 2026-02-19 · Airbnb Tech Blog 「Accelerating Large-Scale Test Migration with LLMs」 · Liu & Han 「What Does a Harness Buy? Tokens, Mostly」(arXiv:2610.04433), 2026-10-03 · Fortune, 2025-07-23 · GitHub revfactory/harness README_KO · 『하네스 엔지니어링 with 클로드 코드』, 2026-06-11 · Claude 블로그 「How Anthropic teams use Claude Code」, 2025-07-24 · 이 강의 프로젝트의 MEMORY.md, 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '오늘 쓴 사실마다 출처를 발표자 노트에 적었습니다', { x: 120, y: 70, w: 1700, size: 72 });
      const CX = 120, CY = 190, CW = 1680, P = 52, C1 = CX + P, C2 = CX + P + 610, RH = 122, HH = 70, IB = 60;
      const m = s => `<span class="mono" style="font-size:31px;font-weight:500;letter-spacing:0">${s}</span>`;
      const ln = parts => `<div style="white-space:nowrap">${parts.join(sep)}</div>`;
      const rows = [
        ['book', 'Claude 공식 문서와 도움말', ln([m('code.claude.com/docs'), m('platform.claude.com')]) + ln([m('support.claude.com')])],
        ['file', 'Anthropic 연구 글과 블로그', ln([m('anthropic.com/research'), m('claude.com/blog')]) + ln([m('claude.dev') + ' 외'])],
        ['globe', '회사 발표, 연구, 보도', ln(['OpenAI, LangChain, Vercel, Stripe, Airbnb, arXiv, Fortune 외'])],
        ['user', '발표자의 공개 자료', ln([m('github.com/revfactory'), '『하네스 엔지니어링 with 클로드 코드』'])],
        ['terminal', '실습 실행 화면과<br>이 강의 제작 기록', ln(['실습 폴더 사본을 발표자 컴퓨터에서 실제로 실행해 옮김']) + ln(['이 강의를 만든 폴더의 지침과 기록 파일'])],
      ];
      const CH_ = HH + rows.length * RH + 12;
      this.card = K.card(el, { x: CX, y: CY, w: CW, h: CH_, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF' });
      this.head = [
        K.text(el, '자료', { x: C1, y: CY + 26, size: 26, weight: 700, color: 'var(--fg2)' }),
        K.text(el, '주소', { x: C2, y: CY + 26, size: 26, weight: 700, color: 'var(--fg2)' }),
      ];
      const icoBox = (name) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${IB}px;height:${IB}px;border-radius:18px;background:var(--card);color:var(--fg2);margin-right:24px">${K.icon(name, { size: 34 })}</span>`;
      this.rowsUI = rows.map(([ic, a, b], i) => {
        const y = CY + HH + i * RH;
        const box = { height: RH + 'px', display: 'flex', alignItems: 'center' };
        const rule = h('div', 'rule', el);
        css(rule, { left: C1 + 'px', top: y + 'px', width: (CW - P * 2) + 'px' });
        const l = K.text(el, `${icoBox(ic)}<span>${a}</span>`, { x: C1, y, w: C2 - C1 - 24, size: 36, weight: 750, ls: -0.035, lh: 1.22, style: box });
        const r = K.text(el, `<div>${b}</div>`, { x: C2, y, w: CX + CW - P - C2, size: 32, weight: 500, ls: -0.02, color: 'var(--fg)', lh: 1.42, style: box });
        return { rule, l, r };
      });
      this.note = K.text(el, `${icoBox('image')}이 강의의 일러스트는 AI로 만들었습니다`,
        { x: C1, y: CY + CH_ + 34, size: 34, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.35, { from: 0.98, blur: 0, y: 40 });
      this.head.forEach(n => K.rise(n, t, 0.55, { y: 12, blur: 0 }));
      this.rowsUI.forEach((r, i) => {
        const st = 0.68 + i * 0.13;
        K.wipe(r.rule, t, st - 0.05, { dir: 'left', dur: 0.5 });
        K.rise(r.l, t, st, { y: 20, x: -16 });
        K.rise(r.r, t, st + 0.06, { y: 20 });
      });
      K.rise(this.note, t, 1.55, { y: 20 });
    },
  });

  // 8. title · 오프닝 c0-title 과 같은 구성: 오른쪽 가장자리에 닿는 장면 판(x 1000, 920×1080, 모서리 56), 왼쪽 열에 큰 글자.
  //    「고맙습니다」 150px가 가장 크고, 그 아래 「질문을 받겠습니다」 56px, 공개 자료 줄 28px(이미지 판 앞 80px 안쪽에서 끝난다).
  //    저장소 주소(맨 위 REPO_URL·REPO_QR)가 없으면 세 줄 묶음만 화면 세로 가운데에 둔다(자리 표시 없음).
  //    둘 다 채우면 「질문을 받겠습니다」와 공개 자료 줄 사이에 흰 QR 카드(300px)와 「실습 저장소」·주소 줄(터미널 글꼴, 대괄호 없이)이 들어가고,
  //    묶음 전체가 다시 세로 가운데에 놓인다. 주소가 카드 오른쪽 칸에 26px로도 들어가지 않으면 주소 줄을 카드 아래로 내린다
  //    (왼쪽 열 폭에서 24px까지 줄이고, 그래도 넘치면 「/」 뒤에서만 줄을 바꾼다)
  DECK.slide({
    id: 'c7-thanks', title: '고맙습니다', chapter: CH, layout: 'title', theme: 'sky',
    notes: '오늘 강의는 여기까지입니다. 실습 저장소에는 직접 따라 해 볼 수 있는 실습 네 개의 파일이 모두 있습니다. 질문을 받겠습니다.\n[출처] GitHub revfactory/harness README_KO, ' + CHK,
    setup(el) {
      const hasRepo = !!(REPO_URL && REPO_QR);
      const X = 124, COLR = 950;   // 왼쪽 열(x 124 ~ 950). 이미지 판은 x 1000 부터
      this.ph = K.photo(el, 'assets/gen/c7_thanks.webp', { x: 1000, y: 0, w: 920, h: 1080, r: '56px 0 0 56px', pos: '88% 50%' });
      this.hd = K.headline(el, '고맙습니다', { x: X - 6, y: 0, w: COLR - X, size: 150 });
      this.sub = K.text(el, '질문을 받겠습니다', { x: X, y: 0, size: 56, weight: 750, ls: -0.035, lh: 1.25, color: 'var(--fg2)' });
      this.pub = K.text(el, `<span class="mono" style="font-weight:600;letter-spacing:0">github.com/revfactory</span>${sep}『하네스 엔지니어링 with 클로드 코드』`,
        { x: X, y: 0, size: 28, weight: 600, ls: -0.02, lh: 1.3, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      const HD = Math.round(150 * 1.12), SUB = this.sub.offsetHeight, PUB = this.pub.offsetHeight;
      const place = (n, y) => { n.style.top = Math.round(y) + 'px'; };
      if (!hasRepo) {
        // 제목 → 22 → 부제 → 64 → 공개 자료 줄
        const y0 = 540 - (HD + 22 + SUB + 64 + PUB) / 2;
        place(this.hd.el, y0); place(this.sub, y0 + HD + 22); place(this.pub, y0 + HD + 22 + SUB + 64);
        return;
      }
      // 실습 저장소: QR 카드(300) 오른쪽 칸에 「실습 저장소」와 주소 줄. 주소는 34px에서 시작해 26px까지 줄이며 칸에 맞춘다
      const QS = 300, QX = X - 4, TX = QX + QS + 40, SIDE = COLR - TX;
      this.qr = K.card(el, { x: QX, y: 0, w: QS, h: QS, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF' });
      this.qrImg = K.photo(this.qr, REPO_QR, { x: 22, y: 22, w: QS - 44, h: QS - 44, fit: 'contain', bg: '#FFFFFF' });
      this.repoLab = K.text(el, '실습 저장소', { x: TX, y: 0, size: 34, weight: 750, ls: -0.03, lh: 1.3, color: 'var(--fg)' });
      this.repoUrl = K.text(el, REPO_URL, { x: TX, y: 0, size: 34, cls: 'mono', weight: 700, lh: 1.3, color: 'var(--fg)', style: { whiteSpace: 'nowrap', letterSpacing: 0 } });
      const fit = (maxW, min) => { for (let fs = 34; fs >= min; fs--) { this.repoUrl.style.fontSize = fs + 'px'; if (this.repoUrl.offsetWidth <= maxW) return true; } return false; };
      const beside = fit(SIDE, 26);
      if (!beside) {
        // 카드 아래로 내려 왼쪽 열 폭 전체를 쓴다. 24px로도 넘치면 「/」 뒤에서만 줄을 바꾼다
        this.repoUrl.style.left = X + 'px';
        if (!fit(COLR - X, 24)) { this.repoUrl.innerHTML = REPO_URL.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\//g, '/<wbr>'); css(this.repoUrl, { whiteSpace: 'normal', width: (COLR - X) + 'px', wordBreak: 'keep-all' }); }
      }
      const URLH = this.repoUrl.offsetHeight, LABH = this.repoLab.offsetHeight;
      // 제목 → 22 → 부제 → 64 → QR 카드(→ 28 → 주소 줄, 카드 아래로 내린 경우) → 56 → 공개 자료 줄
      const blockH = QS + (beside ? 0 : 28 + URLH);
      const y0 = 540 - (HD + 22 + SUB + 64 + blockH + 56 + PUB) / 2, qy = y0 + HD + 22 + SUB + 64;
      place(this.hd.el, y0); place(this.sub, y0 + HD + 22); place(this.qr, qy);
      if (beside) { const ty = qy + (QS - (LABH + 10 + URLH)) / 2; place(this.repoLab, ty); place(this.repoUrl, ty + LABH + 10); }
      else { place(this.repoLab, qy + (QS - LABH) / 2); place(this.repoUrl, qy + QS + 28); }
      place(this.pub, qy + blockH + 56);
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.5);
      K.rise(this.sub, t, 0.95, { y: 24 });
      if (this.qr) {
        K.rise(this.qr, t, 1.25, { from: 0.94, blur: 0, y: 30 });
        this.qrImg.render(t, 1.25, { dir: 'up', dur: 0.6, zoom: 1, settle: 0.6 });
        K.rise(this.repoLab, t, 1.4, { y: 16 });
        K.rise(this.repoUrl, t, 1.47, { y: 16 });
      }
      K.rise(this.pub, t, this.qr ? 1.65 : 1.25, { y: 18 });
    },
  });
})();
