/* 0장 파트 1 · 오늘 따라갈 이야기 (deck/storyboard/ch00.md 「## 파트 ch00_p1」)
 * 이미지: assets/gen/c0_*.png(스타일 프레임과 같은 파일), 발표자 사진 assets/img/speaker.png(지름 640 원형, 모서리 투명).
 * 촬영: node deck/tools/shoot.mjs --unit ch00_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch00_p1 --match 'c0-route|c0-ready|c0-takeaway' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  // ───── 실습 저장소(c0-ready) ─────
  // 저장소 주소가 정해지면 이 두 값만 채운다. 둘 다 있어야 셋째 체크 항목 아래 주소 줄과 오른쪽 QR 카드가 나타난다.
  // 비어 있으면 둘 다 그리지 않는다(스토리보드: 주소가 오기 전에는 자리 표시를 화면에 두지 않는다).
  //   REPO_URL: 화면에 적을 주소. 대괄호 없이(예: 'github.com/계정/저장소'). 터미널 글꼴로 나온다
  //   REPO_QR : 그 주소로 만든 QR 이미지 경로(예: 'assets/img/repo_qr.png')
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { prog, ease, css, h } = DECK;
  const CH = '오프닝';

  // ───── 지역 부품 ─────
  // 카드 안에 넣는 실습 표지(html). K.practice 와 같은 모양이지만 카드와 함께 움직이도록 문자열로 만든다
  const labPill = (n, size = 28) => `<span style="display:inline-flex;align-items:center;gap:${Math.round(size * 0.42)}px;background:var(--practice);color:#fff;border-radius:999px;padding:${Math.round(size * 0.36)}px ${Math.round(size * 0.86)}px ${Math.round(size * 0.36)}px ${Math.round(size * 0.7)}px;font-size:${size}px;font-weight:800;letter-spacing:-0.02em;white-space:nowrap">${K.icon('keyboard', { size: Math.round(size * 1.15), color: '#fff' })}실습 ${n}</span>`;
  const sep = '<span style="margin:0 .42em;color:var(--fg3)">·</span>';

  // 1. film · 인트로 영상(덱의 첫 슬라이드라 한 번 눌러 재생)
  K.film({
    id: 'c0-film', title: '인트로 영상', chapter: CH, theme: 'paper', autoplay: false,
    src: 'films/intro.mp4', first: 'assets/films/intro_first.jpg', poster: 'assets/films/intro_poster.jpg',
    notes: '[영상 약 53초. 덱의 첫 슬라이드라 브라우저가 소리 있는 자동 재생을 막을 수 있어, 한 번 눌러 재생합니다.]\n빈 터미널에 첫 한 줄을 치는 장면, 새 대화창마다 같은 설명을 다시 치는 장면, 설명을 적은 파일 한 장, 「작업을 완료했습니다」 옆에서 합계가 틀린 표, 나란히 돌아가는 작업 창 여러 개, 쌓여 가는 슬라이드가 빠르게 이어집니다. 마지막 문장은 「한 줄 요청에서 강의 자료 한 벌까지, 그 사이에 무엇을 만들었을까요?」입니다.\n[강조] 클릭하면 영상이 재생됩니다. 영상은 표지와 같은 바탕색 화면으로 끝나니, 끝나면 →를 눌러 표지로 넘어갑니다.',
  });

  // 2. title · 표지(오른쪽 가장자리에 닿는 이미지 판, 왼쪽 열에 제목)
  DECK.slide({
    id: 'c0-title', title: '하네스 엔지니어링으로 AI 에이전트팀을 설계하고 운영하기', chapter: CH, layout: 'title', theme: 'paper',
    notes: '반갑습니다. 오늘은 AI에게 일을 맡기는 방법을 이야기합니다. 혼자 한 가지 일을 맡기는 데서 시작해, 여러 에이전트가 역할을 나눠 일하는 팀까지 가 보겠습니다.',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c0_title.webp', { x: 1000, y: 0, w: 920, h: 1080, r: '56px 0 0 56px', pos: '58% 50%' });
      this.lead = K.text(el, '하네스 엔지니어링으로', { x: 124, y: 300, size: 56, weight: 750, ls: -0.035, color: 'var(--fg2)' });
      this.hd = K.headline(el, '<b class="t-agent">AI 에이전트팀</b>을<br>설계하고 운영하기', { x: 120, y: 390, w: 880, size: 116, lh: 1.14 });
      this.by = K.text(el, `<b style="color:var(--fg);font-weight:750">황민호</b>${sep}카카오 수석${sep}AI Studio FDE`, { x: 124, y: 730, size: 32, weight: 600, color: 'var(--fg2)' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4 });
      K.rise(this.lead, t, 0.35, { y: 24 });
      this.hd.render(t, 0.5);
      K.rise(this.by, t, 1.2, { y: 20 });
    },
  });

  // 2-1. checklist · 목차(사용자 요청 2026-11-30). 왼쪽 열에 「목차」 표지(장 표지의 번호 표지와 같은 모양)와 세 줄 제목,
  //      오른쪽 가장자리에 닿는 흰 판에 여섯 장과 마무리를 한 줄씩(번호 원 · 장 이름 · 장 표지의 질문 · 시작 쪽).
  //      시작 쪽은 덱이 시작한 뒤 각 장의 첫 슬라이드(장 영상) 위치에서 센다. 장을 빼거나 넣어도 고칠 필요가 없다(실습 제외 판에서도 맞다)
  const TOC = [
    ['1', 'c1-cover', '처음으로 일을 맡기다', '채팅창 AI와 뭐가 다르죠? 제 파일을 함부로 고치면요?'],
    ['2', 'c2-cover', '같은 설명을 파일에 남기다', '새 대화를 열 때마다 이걸 또 설명해야 하나요?'],
    ['3', 'c3-cover', '결과를 확인할 방법을 붙이다', '「다 했습니다」라는 말을 믿어도 되나요?'],
    ['4', 'c4-cover', '일을 나눠 맡기다', '한 대화로 감당이 안 되면 어떻게 하죠?'],
    ['5', 'c5-cover', '팀을 늘리며 고쳐 가다', '에이전트를 늘리면 계속 좋아지나요?'],
    ['6', 'c6-cover', '이 강의 자료를 팀으로 만들다', '결과가 마음에 들지 않으면 무엇을 고치나요?'],
    ['', 'c7-cover', '마무리', '내일 내 폴더에서 무엇부터 할까요?'],
  ];
  DECK.slide({
    id: 'c0-toc', title: '오늘은 이 순서로 이야기합니다', chapter: CH, layout: 'checklist', theme: 'paper',
    notes: '오늘은 여섯 장과 마무리로 진행합니다. 1장에서 처음으로 일을 맡겨 보고, 2장에서 같은 설명을 파일에 남깁니다. 3장에서는 결과를 확인할 방법을 붙이고, 4장에서는 일을 나눠 맡깁니다. 5장에서 팀을 늘리며 고친 사례를 보고, 6장에서는 이 강의 자료를 만든 팀과, 같은 방법으로 만든 다른 팀 다섯 개를 보여 드리겠습니다. 장마다 오른쪽에 적은 질문 하나씩을 풉니다.',
    setup(el) {
      const PX = 760, CX = PX + 92, R = 1920 - 92;
      this.panel = K.card(el, { x: PX, y: 0, w: 1920 - PX, h: 1080, pad: 0, r: 0, shadow: 0, style: { borderRadius: '56px 0 0 56px' } });
      // 왼쪽 열: 표지와 제목 묶음의 세로 가운데를 540 에
      this.tag = K.text(el, '목차', { x: 120, y: 0, size: 32, weight: 800, cls: 'pill', style: { background: 'var(--card)', boxShadow: 'var(--shadow-1)', color: 'var(--fg)', padding: '12px 28px' } });
      this.hd = K.headline(el, '오늘은<br>이 순서로<br>이야기합니다', { x: 120, y: 0, w: 600, size: 92, lh: 1.14 });
      const tagH = this.tag.offsetHeight, hdH = this.hd.el.offsetHeight, GAP = 44, y0 = Math.round(540 - (tagH + GAP + hdH) / 2);
      this.tag.style.top = y0 + 'px';
      this.hd.el.style.top = (y0 + tagH + GAP) + 'px';
      // 오른쪽 판: 일곱 줄을 같은 높이로 나누고 줄 사이에 가는 선
      const TOP = 84, BOT = 996, RH = (BOT - TOP) / TOC.length;
      // 장 표지와 같은 장(chapter)에 속한 첫 슬라이드(장 영상이 있으면 장 영상)의 쪽
      const page = id => { const cov = DECK.slides.find(s => s.id === id); return DECK.slides.findIndex(s => s.chapter === cov.chapter) + 1; };
      this.rows = TOC.map(([no, id, name, q], i) => {
        const y = Math.round(TOP + i * RH), hh = Math.round(RH) + 'px';
        const badge = no ? `<span class="num" style="font-size:34px;font-weight:800;line-height:1">${no}</span>` : K.icon('check', { size: 34, color: 'var(--fg)', stroke: 3 });
        const row = K.text(el,
          `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:var(--bubble);margin-right:36px">${badge}</span>` +
          `<span style="display:flex;flex-direction:column;gap:6px">` +
          `<span style="font-size:44px;font-weight:800;letter-spacing:-0.04em;line-height:1.2;color:var(--fg)">${name}</span>` +
          `<span style="font-size:28px;font-weight:600;letter-spacing:-0.025em;line-height:1.35;color:var(--fg2)">${q}</span></span>`,
          { x: CX, y, style: { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', height: hh } });
        const pg = K.text(el, `<span>${page(id)}<span style="font-size:.6em;font-weight:700;margin-left:.12em;color:var(--fg2)">쪽</span></span>`,
          { x: R - 220, y, w: 220, size: 44, weight: 800, cls: 'num', ls: -0.03, style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', height: hh } });
        let rule = null;
        if (i) { rule = h('div', 'rule', el); css(rule, { left: CX + 'px', top: (y - 1) + 'px', width: (R - CX) + 'px', transformOrigin: '0 50%' }); }
        return { row, pg, rule };
      });
    },
    render(t) {
      K.wipe(this.panel, t, 0, { dir: 'right', dur: 0.8, r: 56 });
      K.pop(this.tag, t, 0.2);
      this.hd.render(t, 0.3);
      this.rows.forEach((r, i) => {
        const st = 0.6 + i * 0.09;
        if (r.rule) r.rule.style.transform = `scaleX(${prog(t, st - 0.05, 0.5, ease.swift).toFixed(4)})`;
        K.rise(r.row, t, st, { y: 18 });
        K.rise(r.pg, t, st + 0.05, { y: 18 });
      });
    },
  });

  // 3. question · 질문을 왼쪽 위에 크게, 이미지 판은 오른쪽 아래 모서리에 닿게
  DECK.slide({
    id: 'c0-hands', title: '터미널에서 AI에게 일을 맡겨 본 적 있으신가요?', chapter: CH, layout: 'question', theme: 'sky',
    notes: '손을 한번 들어 주시겠어요? 채팅창에서 AI와 대화해 본 분은 많으실 겁니다. 그런데 터미널 창에서 AI에게 파일을 맡기고, 고치게 하고, 명령을 실행하게 해 본 분은 몇 분 안 되실 것 같습니다. 오늘은 그 차이에서 시작합니다.',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c0_hands.webp', { x: 980, y: 300, w: 940, h: 780, r: '56px 0 0 0', pos: '62% 70%' });
      this.hd = K.headline(el, '터미널에서 AI에게<br><b class="t-human">일을 맡겨</b> 본 적<br>있으신가요?', { x: 120, y: 200, w: 860, size: 100, lh: 1.18 });
    },
    render(t) {
      this.ph.render(t, 0.15, { dir: 'up', dur: 0.9, zoom: 1.08, settle: 2.4 });
      this.hd.render(t, 0.1);
    },
  });

  // 4. bars · 설문 두 막대(강조: 20% 막대에 색, 숫자에 형광펜, 위 막대는 흐리게)
  DECK.slide({
    id: 'c0-survey', title: '챗봇은 써 봤어도, 일을 맡기는 도구는 아직 낯섭니다', chapter: CH, layout: 'bars', theme: 'paper', steps: 1,
    notes: 'Anthropic이 2026년 5월에 공개한 설문입니다. 정량 사회과학자 1,260명에게 물었더니 연구에 AI 챗봇을 써 본 사람이 81%였습니다.\n[강조] 그런데 클로드 코드 같은 명령줄 코딩 도구를 일주일에 한 번 넘게 쓰는 사람은 20%였습니다. 응답자는 클로드 유료 계정을 제공하는 연구에 지원한 사람들이라 AI에 관심 많은 쪽으로 치우쳤을 수 있고, 연구자 전체를 대표하지는 않습니다. 그래도 여기 계신 분들과 비슷한 출발점이라고 봅니다.\n[출처] Anthropic Research 「Coding Agents in the Social Sciences」, 2026-05-27',
    setup(el) {
      this.hd = K.headline(el, '챗봇은 써 봤어도,<br>일을 맡기는 도구는 아직 낯섭니다', { x: 120, y: 110, w: 1700, size: 76 });
      const W = 1380;   // 100% 길이. 옅은 트랙 위에 값만큼 막대가 자라고, 값은 트랙 끝 오른쪽 열에 둔다
      this.rowsUI = [['연구에 AI 챗봇을 써 봤다', 81], ['코딩 에이전트를 정기적으로 쓴다', 20]].map(([lab, v], i) => {
        const y = 420 + i * 240;
        const l = K.text(el, lab, { x: 122, y, size: 40, weight: 700, ls: -0.03 });
        const tr = K.bar(el, { x: 120, y: y + 70, w: W, h: 104, r: 24, color: 'var(--line)' });
        const b = K.bar(el, { x: 120, y: y + 70, w: W * v / 100, h: 104, r: 24, color: 'var(--fg3)' });
        const hi = i === 1 ? K.bar(el, { x: 120, y: y + 70, w: W * v / 100, h: 104, r: 24, color: 'var(--agent)' }) : null;
        if (hi) hi.el.style.opacity = 0;
        const n = K.text(el, '<span class="v">0</span><span style="font-size:.5em;margin-left:.04em">%</span>', { x: 120 + W + 44, y: y + 64, size: 104, weight: 800, cls: 'num', lh: 1.1, ls: -0.04 });
        return { l, tr, b, hi, n, v: n.querySelector('.v'), to: v };
      });
      this.mk = K.marker(this.rowsUI[1].n);
      this.cap = K.text(el, '정량 사회과학자 1,260명 설문', { x: 122, y: 930, size: 28, weight: 600, color: 'var(--fg2)' });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.rowsUI.forEach((r, i) => {
        const st = 0.6 + i * 0.25;
        K.rise(r.l, t, st, { y: 20 });
        r.tr.render(t, st, 0.6);
        r.b.render(t, st + 0.1, 1.0);
        if (r.hi) { r.hi.render(t, st + 0.1, 1.0); r.hi.el.style.opacity = prog(S(1), 0, 0.45, ease.swift).toFixed(3); }
        K.rise(r.n, t, st + 0.3, { y: 20, blur: 0 });
        K.counter(r.v, t, st + 0.3, 0.9, r.to);
      });
      K.rise(this.cap, t, 1.5, { y: 16 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      const top = this.rowsUI[0];
      // K.bar.render 는 opacity 를 정하지 않으므로, K.dim 이 앞 프레임 값에 거듭 곱하지 않도록 매 프레임 1로 되돌린다
      top.tr.el.style.opacity = '1';
      top.b.el.style.opacity = '1';
      K.dim([top.l, top.tr.el, top.b.el, top.n], e);
      this.mk.render(S(1), 0.1);
    },
  });

  // 5. profile · 발표자 소개. 오른쪽에 사진(둥근 네모), 왼쪽 열에 이름 → 직함 → 경력 연표 세 줄 → GitHub 줄.
  //    연표: 연도 열(JetBrains Mono 38px 500, --fg2. 순서를 알려 주는 글자라 --fg3 을 쓰지 않는다)과 직함 열(40px 700 --fg, 그 아래 소속·담당 30px --fg2)의 왼쪽 끝을 세 줄 모두 맞춘다.
  //    모든 글자의 오른쪽 끝은 x 1060 안쪽(사진 판은 x 1120부터). 넘치면 직함 글자를 1px씩 줄인다(36px까지).
  //    이름부터 GitHub 줄까지 묶음의 세로 가운데를 사진 판의 가운데(y 540)에 둔다
  DECK.slide({
    id: 'c0-profile', title: '발표자를 소개합니다', chapter: CH, layout: 'profile', theme: 'white',
    notes: '저는 2010년에 KISTI NTIS 사업단에서 프로젝트 연구원으로 일을 시작했습니다. 2013년에 카카오로 옮겨 검색팀과 광고팀을 거쳤고, AI Native 전략을 맡았습니다. 지금은 AI Studio FDE로 일하고 있습니다. 2026년 6월에는 『하네스 엔지니어링 with 클로드 코드』라는 책을 냈고, 오늘 보여 드릴 플러그인과 예제는 GitHub 계정에 공개해 두었습니다.\n[출처] 『하네스 엔지니어링 with 클로드 코드』 출간 정보(북토크 자료 p.90), 2026-06-11 · 하네스 플러그인 plugin.json과 책 원고의 저자 표기, 2026-11-29 확인 · 강의 브리프 「표지 문구」 · 사용자 제공 경력, 2026-11-30',
    setup(el) {
      // 원본은 원형으로 잘린 사진이라 모서리가 투명하다. 둥근 네모(모서리 96)가 원 안에 들어오도록 가운데 490px 를 판 크기로 키운다
      const S = 680, X = 1120, Y = 200, crop = 490;
      this.ph = K.photo(el, 'assets/img/speaker.png', { x: X, y: Y, w: S, h: S, r: 104, shadow: 'var(--shadow-2)' });
      const big = 640 * S / crop, off = -(big - S) / 2;
      css(this.ph.im, { width: big.toFixed(1) + 'px', height: big.toFixed(1) + 'px', marginLeft: off.toFixed(1) + 'px', marginTop: off.toFixed(1) + 'px' });
      this.hd = K.headline(el, '황민호', { x: 116, y: 0, size: 128 });
      this.role = K.text(el, `카카오 수석${sep}AI Studio FDE`, { x: 124, y: 0, size: 50, weight: 700, ls: -0.035 });
      // 경력 연표. 줄 = [연도, 직함, 소속·담당]
      const LX = 124, RMAX = 1060, YW = 136, RG = 34;
      const TL = [
        ['2010', 'KISTI 프로젝트 연구원', 'NTIS 사업단'],
        ['2013', '카카오 수석', '검색팀, 광고팀, AI Native 전략, FDE'],
        ['2026', '『하네스 엔지니어링 with 클로드 코드』 저자', ''],
      ];
      const rowHtml = ([yr, tt, sub], fs) =>
        `<span class="mono" style="flex:none;width:${YW}px;font-size:38px;font-weight:500;line-height:1;color:var(--fg2)">${yr}</span>` +
        `<span style="display:flex;flex-direction:column">` +
        `<span style="font-size:${fs}px;font-weight:700;letter-spacing:-0.035em;line-height:1.25;color:var(--fg)">${tt}</span>` +
        (sub ? `<span style="margin-top:6px;font-size:30px;font-weight:500;letter-spacing:-0.02em;line-height:1.3;color:var(--fg2)">${sub}</span>` : '') +
        '</span>';
      this.rowsUI = TL.map(r => K.text(el, rowHtml(r, 40), { x: LX, y: 0, style: { display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' } }));
      for (let fs = 39; fs >= 36 && Math.max(...this.rowsUI.map(r => LX + r.offsetWidth)) > RMAX; fs--) this.rowsUI.forEach((r, i) => { r.innerHTML = rowHtml(TL[i], fs); });
      this.gh = K.text(el, 'github.com/revfactory', { x: LX, y: 0, size: 36, weight: 600, cls: 'mono', color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 세로 배치: 이름 → 18 → 직함 → 72 → 연표(줄 사이 RG) → 60 → GitHub 줄. 묶음 가운데를 y 540 에
      const items = [[this.hd.el, 0], [this.role, 18], ...this.rowsUI.map((r, i) => [r, i ? RG : 72]), [this.gh, 60]];
      const total = items.reduce((a, [e, g]) => a + g + e.offsetHeight, 0);
      let y = Math.round(540 - total / 2);
      items.forEach(([e, g]) => { y += g; e.style.top = y + 'px'; y += e.offsetHeight; });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'up', dur: 0.85, zoom: 1.08, settle: 2.2 });
      this.hd.render(t, 0.3);
      K.rise(this.role, t, 0.7, { y: 24 });
      // 2010 → 2013 → 2026 순서로 0.08초 간격, 그 뒤 GitHub 줄
      this.rowsUI.forEach((r, i) => K.rise(r, t, 1.0 + i * 0.08, { y: 22 }));
      K.rise(this.gh, t, 1.42, { y: 18 });
    },
  });

  // 6. photo-full · 왼쪽 45%가 빈 이미지라 가림막 없이 제목과 명령 한 줄을 올린다.
  //    제목은 낱말 사이에서 세 줄로 나눈다. 가장 긴 줄(「AI 에이전트 팀을」)도 오른쪽 끝이 x 760 안쪽이라 노트북·손(x 880부터)에 닿지 않는다
  DECK.slide({
    id: 'c0-one-line', title: '터미널에서 AI 에이전트 팀을 시작하는 한 줄', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: 'AI 에이전트 팀도 시작은 아주 단순합니다. 터미널을 열고 폴더로 들어가 claude라고 한 줄 칩니다. 1장에서는 바로 그 한 줄부터 같이 해 보겠습니다.\n[출처] Claude Code 공식 문서 「Quickstart」, 2026-11-29 확인',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c0_one_line.webp', side: 'full', pos: '50% 40%', scrimSize: 0.01, scrimColor: 'rgba(255,255,255,0)',
        head: '터미널에서<br>AI 에이전트 팀을<br>시작하는 한 줄', headSize: 88, y: 110, textW: 760 });
      this.cmd = K.cmd(el, 'claude', { x: 120, y: 470, size: 64 });
    },
    render(t) { this.sc.render(t, 0); this.cmd.render(t, 1.3); },
  });

  // 7. statement(ink) · 강의의 주장 한 문장. 「일하는 환경」은 사람이 정해 파일로 만드는 것이라 사람 색.
  //    180px 세 줄(줄 높이 207px)의 묶음 세로 가운데를 y 540 에 둔다. c7-claim 과 같은 크기·색
  DECK.slide({
    id: 'c0-claim', title: '같은 AI라도 일하는 환경에 따라 결과가 달라집니다', chapter: CH, layout: 'statement', theme: 'ink',
    notes: '오늘 강의에서 드리고 싶은 말은 이 한 문장입니다. 같은 모델을 써도, 무엇을 알려 주고 어떻게 확인하고 누구에게 어떤 일을 나누는지에 따라 결과가 달라집니다. 얼마나 달라지는지는 3장에서 실험 수치와 그 한계까지 함께 보겠습니다. 오늘은 그 일하는 환경을 파일로 만들어 두는 방법을 하나씩 보여 드리겠습니다. 제목에 있는 「하네스」라는 말은 3장에서 설명하겠습니다.\n[출처] claude-code-harness 보고서 report-15cases(GitHub revfactory), 2026-03-05 · Liu & Han 「What Does a Harness Buy? Tokens, Mostly」(arXiv:2610.04433), 2026-10-03',
    setup(el) {
      const S = 180, LH = 1.15, top = Math.round(540 - S * LH * 1.5);
      this.h1 = K.headline(el, '같은 AI라도', { x: 120, y: top, w: 1720, size: S, lh: LH, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-human">일하는 환경</b>에 따라<br>결과가 달라집니다', { x: 120, y: Math.round(top + S * LH), w: 1720, size: S, lh: LH });
    },
    render(t) { this.h1.render(t, 0.1); this.h2.render(t, 0.75); },
  });

  // 8. timeline · 굵은 축 위에 선 칩 여섯 개. 두 칩 사이 축 위의 점에서 그 사이로 넘어가는 문제가 아래로 매달린다.
  //    칩 규격(c7-route 와 같게 쓴다): 장 이름 46px 800 --fg 한 줄(줄바꿈 없음), 번호 40px 800 --fg2(.num), 높이 172, 모서리 30, 그림자 2,
  //    안쪽 여백 좌우 22·위 22·아래 24. 칩 폭은 가장 긴 이름(「강의 만든 팀」)의 실제 폭 + 좌우 여백(약 258px)으로 정하고,
  //    여섯 칩을 x 96~1824 에 고르게 놓는다(칩 사이 약 37px). 축(--fg3, 굵기 12, 화면 양 끝까지)의 가운데는 칩 아래 끝에서 36px.
  //    두 칩 사이 축 위에 지름 44 의 → 표식, 그 아래 44px 에 문제 문구(34px --fg2 두 줄, 표식 가운데 정렬)
  const ROUTE = ['처음 맡기기', '설명 남기기', '확인 붙이기', '나눠 맡기기', '팀 키우기', '강의 만든 팀'];
  const ROUTE_GAPS = ['같은 설명을<br>매번 친다', '다 했다는 말을<br>믿기 어렵다', '한 대화로는<br>감당이 안 된다', '역할이 늘자<br>실패가 생긴다', '결과가 마음에<br>들지 않는다'];
  DECK.slide({
    id: 'c0-route', title: '앞 장에서 푼 것이 다음 장의 문제가 됩니다', chapter: CH, layout: 'timeline', theme: 'paper',
    notes: '혼자 일을 맡겨 보는 데서 시작합니다. 같은 설명을 매번 치다 보면 파일에 남기게 되고, 다 했다는 말을 믿기 어려우면 확인 방법을 붙입니다. 한 대화로 감당이 안 되면 일을 나눠 맡기고, 역할이 늘며 생기는 실패를 고친 사례를 봅니다. 마지막에는 결과가 마음에 들지 않을 때 무엇을 고쳤는지, 이 강의 자료를 만든 팀으로 돌아오겠습니다. 장마다 앞 장에서 푼 것이 다음 장의 문제가 됩니다.',
    setup(el) {
      this.hd = K.headline(el, '앞 장에서 푼 것이<br>다음 장의 문제가 됩니다', { x: 120, y: 100, w: 1680, size: 88 });
      const PADX = 22, CHH = 172, L = 96, R = 1824, Y = 496, AY = Y + CHH + 36;   // 칩·축·문구 묶음을 제목 아래 공간의 가운데에
      // 이름 폭을 재서 칩 폭을 정한다(가장 긴 이름이 한 줄에 들어가게)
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
      // 칩 사이(축 위)의 넘어가는 표식(→)과 그 아래 문제 문구. 문구는 표식을 가운데로 두 줄
      this.joints = ROUTE_GAPS.map((txt, i) => {
        const gx = cx(i) + CW + GAP / 2, D = 44;
        const dot = K.text(el, K.icon('arrow', { size: 26, color: '#fff', stroke: 3 }), { x: Math.round(gx - D / 2), y: AY - D / 2,
          style: { width: D + 'px', height: D + 'px', borderRadius: '50%', background: 'var(--fg)', boxShadow: '0 0 0 7px var(--paper, #F7F5F0)', display: 'flex', alignItems: 'center', justifyContent: 'center' } });
        const tx = K.text(el, txt, { x: Math.round(gx - 160), y: AY + 44, w: 320, align: 'center', size: 34, weight: 600, ls: -0.03, lh: 1.32, color: 'var(--fg2)' });
        return { dot, tx };
      });
      // 축의 앞 끝이 i번째 칩 가운데에 닿는 때 = 그 칩이 올라오는 때(0.55 + 0.3i)가 되게 일정한 빠르기로 긋는다
      const c0 = cx(0) + CW / 2, c5 = cx(5) + CW / 2, v = (c5 - c0) / 1.5;
      this.axisT0 = 0.55 - c0 / v; this.axisDur = 1920 / v;
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.axis.el.style.transform = `scaleX(${prog(t, this.axisT0, this.axisDur, ease.linear).toFixed(4)})`;
      // 칩 → 그 뒤의 문제 → 다음 칩 순서로 0.15초씩
      this.cards.forEach((c, i) => K.rise(c, t, 0.55 + i * 0.3, { from: 0.94, blur: 0, y: 36 }));
      this.joints.forEach((j, i) => {
        const st = 0.7 + i * 0.3;
        K.pop(j.dot, t, st);
        K.rise(j.tx, t, st + 0.05, { y: 18 });
      });
    },
  });

  // 9. checklist · 왼쪽 열에 제목, 오른쪽 가장자리에 닿는 판에 확인할 세 가지와 대안 한 줄.
  //     저장소 주소(맨 위 REPO_URL·REPO_QR)가 채워지면 셋째 항목 아래에 주소 줄, 판 오른쪽에 QR 카드가 나타난다
  DECK.slide({
    id: 'c0-ready', title: '실습에는 유료 요금제와 실습 파일이 필요합니다', chapter: CH, layout: 'checklist', theme: 'white',
    notes: '실습 전에 세 가지를 확인해 주세요. 터미널에서 claude --version을 쳐서 버전 번호가 나오면 설치는 끝난 것입니다. 클로드 코드는 무료 플랜에서는 쓸 수 없고, Pro·Max·Ultra 같은 유료 요금제나 Team·Enterprise·Console 계정이 있어야 합니다. 실습 파일은 화면의 저장소에서 받으시면 됩니다. 터미널이 낯설다면 데스크톱 앱의 Code 탭에서 같은 요청으로 따라오실 수 있습니다. 권한 모드를 바꾸는 방법만 조금 다르고, 1장 실습 때 알려 드리겠습니다.\n[출처] Claude Code 공식 문서 「Quickstart」·「Advanced setup」·「Overview」·「Claude Code Desktop」, 2026-11-29 확인',
    setup(el) {
      const hasRepo = !!(REPO_URL && REPO_QR);
      const PX = 700, CX = PX + 92, CW = 1920 - CX - 72;
      this.panel = K.card(el, { x: PX, y: 0, w: 1920 - PX, h: 1080, pad: 0, r: 0, shadow: 0, style: { borderRadius: '56px 0 0 56px' } });
      this.hd = K.headline(el, '실습에는<br>유료 요금제와<br>실습 파일이<br>필요합니다', { x: 120, y: Math.round(540 - 92 * 1.14 * 2), w: 570, size: 92, lh: 1.14 });
      const sub = (html, extra = '') => `<div style="font-size:34px;font-weight:500;color:var(--fg2);letter-spacing:-0.02em;line-height:1.3;margin-top:10px;${extra}">${html}</div>`;
      // 명령 칩. 뒤에 오는 조사(「을」)는 칩 바로 뒤에 붙인다(오른쪽 여백 없음)
      const cmd = '<span class="mono" style="display:inline-block;padding:.08em .42em .12em;margin:0;border-radius:.32em;background:var(--code-bg, #171B24);color:var(--code-fg, #E9EBF0);font-size:.84em;font-weight:600;letter-spacing:0;line-height:1.3;font-variant-ligatures:none">claude --version</span>';
      // 주소 줄: QR 카드 왼쪽까지 들어가도록 글자 크기를 맞춘다(34px에서 시작해 26px까지)
      const QS = 300, QX = 1920 - 90 - QS;
      const addrMax = QX - 40 - (CX + 50 * 1.1 + 30);
      const addrSize = Math.max(26, Math.min(34, Math.floor(addrMax / (Math.max(1, REPO_URL.length) * 0.6))));
      this.ck = K.checks(el, [
        `${cmd}을 치면 버전 번호가 나온다`,
        'Pro 이상 요금제로 로그인했다' + sub('<span class="free">무료 플랜은 쓸 수 없습니다</span>'),
        '실습 저장소를 받았다' + (hasRepo ? sub(REPO_URL, `font-family:var(--mono);font-size:${addrSize}px;font-weight:600;color:var(--fg);letter-spacing:0;white-space:nowrap`) : ''),
      ], { x: CX, y: 0, w: CW, size: 50, gap: 56 });
      this.foot = K.text(el, `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:68px;height:68px;border-radius:20px;background:var(--bubble);color:var(--fg2);margin-right:24px">${K.icon('app', { size: 38 })}</span>터미널이 어렵다면 데스크톱 앱의 Code 탭을 씁니다`,
        { x: CX, y: 0, size: 34, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' } });
      // 체크 목록과 대안 줄 묶음의 세로 가운데를 540 에
      const ckH = this.ck.el.offsetHeight - 56, footH = this.foot.offsetHeight, SP = 84;
      const y0 = Math.round(540 - (ckH + SP + footH) / 2);
      this.ck.el.style.top = y0 + 'px';
      this.foot.style.top = (y0 + ckH + SP) + 'px';
      this.free = K.marker(this.ck.rows[1].tx.querySelector('.free'));
      if (hasRepo) {
        const r3 = K.pos(this.ck.rows[2].r, el);
        const QY = Math.round(Math.min(r3.y + r3.h / 2 - QS / 2, y0 + ckH + SP - 40 - QS));   // 셋째 항목 가운데 높이, 대안 줄보다는 위
        this.qr = K.card(el, { x: QX, y: QY, w: QS, h: QS, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF' });
        this.qrImg = K.photo(this.qr, REPO_QR, { x: 22, y: 22, w: QS - 44, h: QS - 44, fit: 'contain', bg: '#FFFFFF' });
      }
    },
    render(t) {
      K.wipe(this.panel, t, 0, { dir: 'right', dur: 0.8, r: 56 });
      this.hd.render(t, 0.15);
      this.ck.render(t, 0.6, 0.22);
      K.rise(this.foot, t, 1.35, { y: 20 });
      if (this.qr) { K.rise(this.qr, t, 1.3, { from: 0.94, blur: 0, y: 30 }); this.qrImg.render(t, 1.3, { dir: 'up', dur: 0.6, zoom: 1, settle: 0.6 }); }
      // 들어올 때 한 곳에만 긋는 형광펜(본문이 다 나온 뒤): 가장 자주 막히는 조건
      this.free.render(t, 2.0);
    },
  });

  // 10. grid-cards · 흰 카드 2×2. 카드마다 「실습 N」 표지 → 파일이 하는 일(본문 글꼴, --fg) → 그 아래 파일 이름(터미널 글꼴 30px, --fg2).
  //     실습 1~3 은 설명 38px·아이콘 칸 60, 실습 4 만 설명 54px·아이콘 100 으로 키워 크기 차이를 실습 4 에만 둔다.
  //     실습 4 의 주황 원 둘은 그 파일이 정하는 두 에이전트(쓰는 역할, 검토하는 역할)다. 다른 카드의 아이콘은 무채색.
  //     카드 폭은 내용의 실제 폭을 재서 정하고, 남는 폭은 오른쪽 카드(실습 2, 실습 4)에 준다. 실습 4 가 가장 넓다
  DECK.slide({
    id: 'c0-takeaway', title: '실습이 끝나면 내 일에 쓸 파일이 남습니다', chapter: CH, layout: 'grid-cards', theme: 'paper',
    notes: '실습을 마치면 노트북에 이 파일들이 남습니다. 실습 1은 되돌리기까지 해 보므로 남는 파일이 없고, 실습 2부터 만든 파일은 여러분 연구나 수업에 그대로 가져가 고쳐 쓸 수 있습니다. 특히 마지막 실습에서는 여러분 업무에 맞는 에이전트 팀의 초안을 받아 가게 됩니다.',
    setup(el) {
      this.hd = K.headline(el, '실습이 끝나면 내 일에 쓸 파일이 남습니다', { x: 120, y: 92, w: 1720, size: 80 });
      const box = (name, B, isz) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${B}px;height:${B}px;border-radius:${Math.round(B * 0.28)}px;background:var(--bubble);color:var(--fg2)">${K.icon(name, { size: isz })}</span>`;
      // 에이전트 둘(쓰기·검토). 원 안에는 아이콘만 둔다(concept 2절)
      const agents = D => `<span style="flex:none;display:inline-flex">` + ['edit', 'check'].map((n, i) =>
        `<span class="ag" style="display:inline-flex;align-items:center;justify-content:center;width:${D}px;height:${D}px;border-radius:50%;background:var(--agent);${i ? `margin-left:${-Math.round(D * 0.24)}px;box-shadow:0 0 0 6px var(--card);` : ''}">${K.icon(n, { size: Math.round(D * 0.46), color: '#fff', stroke: 2.6 })}</span>`).join('') + '</span>';
      const mono = s => `<span class="mono" style="font-weight:500">${s}</span>`;
      // 파일 한 묶음 = 아이콘 칸 + (설명 줄, 파일 이름 줄). 설명 첫 줄의 가운데를 아이콘 가운데에 맞춘다
      const item = (icon, desc, file, o) => {
        const lh = Math.round(o.fs * 1.28);
        return `<div style="display:flex;align-items:flex-start;gap:${o.gap}px">` +
          `<div style="flex:none;width:${o.col}px;display:flex;justify-content:center">${icon}</div>` +
          `<div style="padding-top:${Math.max(0, Math.round((o.B - lh) / 2))}px">` +
          `<div style="font-size:${o.fs}px;font-weight:750;letter-spacing:-0.035em;line-height:${lh}px;color:var(--fg);white-space:nowrap">${desc}</div>` +
          (file ? `<div class="fn" style="margin-top:${o.fgap}px;font-size:30px;font-weight:500;letter-spacing:-0.01em;line-height:1.3;color:var(--fg2);white-space:nowrap">${file}</div>` : '') +
          '</div></div>';
      };
      const SM = { fs: 38, B: 60, col: 60, gap: 20, fgap: 8 };
      const LG = { fs: 54, B: 100, col: 176, gap: 32, fgap: 10 };
      const CARDS = [
        { n: 1, pad: 46, dir: 'column', igap: 0, items: [item(box('loop', 60, 34), '되돌리기를 해 봄<br>파일은 남지 않음', null, SM)] },
        { n: 2, pad: 46, dir: 'row', igap: 44, items: [
          item(box('file', 60, 34), '매번 하던 설명을 적은 파일', mono('CLAUDE.md'), SM),
          item(box('list', 60, 34), '메모를 카드로 만드는 절차 파일', mono('paper-card') + ' 스킬', SM)] },
        { n: 3, pad: 46, dir: 'column', igap: 0, items: [item(box('table', 60, 34), '요약표를 원자료와<br>대조하는 스크립트', mono('check.py'), SM)] },
        { n: 4, pad: 46, dir: 'column', igap: 26, items: [
          item(agents(100), '쓰는 역할과 검토하는 역할의 설명 파일', mono('writer.md, reviewer.md'), LG),
          item(box('folder', 100, 56), '내 일에 맞춘 팀 초안', mono('.claude/skills'), LG)] },
      ];
      const built = CARDS.map(c => {
        const card = K.card(el, { x: 0, y: 0, pad: c.pad, r: 36, shadow: c.n === 4 ? 2 : 1, style: { width: 'auto', whiteSpace: 'nowrap' },
          html: labPill(c.n, 30) + `<div style="display:flex;flex-direction:${c.dir};gap:${c.igap}px;margin-top:${c.n === 4 ? 28 : 26}px">${c.items.join('')}</div>` });
        return { card, nw: card.offsetWidth, nh: card.offsetHeight, n: c.n };
      });
      // 폭: 아랫줄은 실습 3 을 내용 폭 + 8, 나머지를 실습 4 에. 윗줄은 실습 2 를 실습 4 보다 80 좁게(내용 폭보다는 넓게),
      //     나머지를 실습 1 에 준다. 그래서 실습 4 가 가장 넓고 윗줄과 아랫줄의 나눔 위치가 다르다. 줄 안의 두 카드는 높이를 같게
      const G = 28, L = 120, W = 1680;
      const [c1, c2, c3, c4] = built;
      c3.w = c3.nw + 8; c4.w = W - G - c3.w;
      c2.w = Math.max(c2.nw, Math.min(W - G - c1.nw - 24, c4.w - 80)); c1.w = W - G - c2.w;
      const rows = [[c1, c2], [c3, c4]];
      rows.forEach(cs => { const hh = Math.max(cs[0].nh, cs[1].nh); cs.forEach(c => { c.h = hh; }); });
      // 두 줄 묶음의 세로 가운데를 제목 아래(약 y 240)와 화면 아래(1020) 사이 가운데에
      const H1 = rows[0][0].h, H2 = rows[1][0].h, top = Math.round((240 + 1020) / 2 - (H1 + G + H2) / 2);
      this.cards = []; this.fns = []; this.ags = [];
      rows.forEach((cs, ri) => {
        const y = ri === 0 ? top : top + H1 + G;
        cs.forEach((c, ci) => {
          css(c.card, { left: (ci === 0 ? L : L + cs[0].w + G) + 'px', top: y + 'px', width: c.w + 'px', height: c.h + 'px' });
          this.cards.push(c.card);
          this.fns.push([...c.card.querySelectorAll('.fn')]);
          this.ags.push([...c.card.querySelectorAll('.ag')]);
        });
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      // 카드가 왼쪽 위부터 차례로 올라오고, 파일 이름 줄은 카드가 자리 잡을 무렵 왼쪽부터 드러난다. 실습 4 의 에이전트 원은 튀어나온다
      this.cards.forEach((c, i) => {
        const st = 0.5 + i * 0.12;
        K.rise(c, t, st, { from: 0.96, blur: 0, y: 40 });
        this.fns[i].forEach((f, j) => K.wipe(f, t, st + 0.3 + j * 0.06, { dir: 'left', dur: 0.5 }));
        this.ags[i].forEach((a, j) => K.pop(a, t, st + 0.28 + j * 0.08));
      });
    },
  });
})();
