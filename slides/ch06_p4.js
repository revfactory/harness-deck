/* 6장 파트 4 · 하네스 응용 사례 (deck/storyboard/ch06.md 「## 파트 ch06_p4」)
 * 촬영: node deck/tools/shoot.mjs --unit ch06_p4 --steps all
 *       node deck/tools/shoot.mjs --unit ch06_p4 --match 'c6-case-pat-team|c6-case-var-team|c6-case-sfn-team|c6-case-wtn-team|c6-cases-common' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, css, h } = DECK;
  const CH = '6장 이 강의 자료를 팀으로 만들다';
  const CHK = '2026-11-30 확인';

  // ───── 지역 부품 ─────
  // 요소를 y 가운데·x 가운데에 맞춘다(setup 에서)
  const middle = (n, cy) => { n.style.top = Math.round(cy - n.offsetHeight / 2) + 'px'; return n; };
  // 강조 단계에서 요소의 opacity 를 직접 정한다(등장 부품이 매 프레임 opacity 를 다시 쓰지 않는 요소에 쓴다)
  const fade = (els, e, to) => els.forEach(n => { if (!n) return; const x = n.el || n; x.style.opacity = lerp(1, to, e).toFixed(3); });
  // 글자 앞 표식(flex 안에서 줄어들지 않게)
  const dotMark = (sz = 22) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent)"></span>`;
  const sqMark = (sz = 22) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:${Math.round(sz * 0.28)}px;background:var(--human)"></span>`;
  // 검사를 맡는 원의 둥근 테두리(기본 글자색 3px)
  const RING = 'outline:3px solid var(--fg);outline-offset:3px';
  // 에이전트 수만큼의 원(html). rings: 테두리를 두를 원의 순번. 원마다 class "ad" 로 하나씩 등장시킨다
  const agentDots = (n, sz, rings = []) => Array.from({ length: n }, (_, i) =>
    `<span class="ad" style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent);transform:scale(0)${rings.includes(i) ? ';' + RING : ''}"></span>`).join('');
  // 범례용 테두리 원 하나(html)
  const ringDot = (sz) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent);${RING}"></span>`;
  // K.node 원에 검사 담당 테두리를 두른다
  const ringNode = (n) => { css(n.mark, { outline: '3px solid var(--fg)', outlineOffset: '3px' }); return n; };
  const popAll = (els, t, start, each = 0.05) => els.forEach((d, i) => K.pop(d, t, start + i * each, { f: 2.6, z: 0.55 }));
  const strong = (s) => `<b style="color:var(--fg);font-weight:800">${s}</b>`;

  // 영상 장(screenshot · white) 다섯 장이 같이 쓰는 구성.
  //   가운데 16:9 영상 틀(1424×801, 둥근 모서리, 가는 테두리, 어두운 단색 바탕), 위에 가운데 맞춤 제목,
  //   아래 왼쪽에 보조 한 줄, 아래 오른쪽에 주소 한 줄(터미널 글꼴). 영상 위에는 아무것도 올리지 않는다.
  //   촬영·PDF·발표자 화면(DECK.STILL)에서는 video 요소를 만들지 않고 포스터만 보인다.
  //   발표 화면에서는 들어올 때 처음부터 소리 없이 재생하고(loop 는 장마다 정한다), 떠날 때 멈추고, 내릴 때 파일을 놓는다.
  //   재생이 거부되면 R 키 안내를 띄운다(R 은 enter 를 다시 불러 재생한다). 파일을 불러오지 못하면 포스터와 안내를 띄운다.
  const caseFilm = (o) => DECK.slide({
    id: o.id, title: o.title, chapter: CH, layout: 'screenshot', theme: 'white', notes: o.notes,
    setup(el) {
      const FW = 1424, FH = 801, FX = Math.round((1920 - FW) / 2), FY = 150;
      this.hd = K.headline(el, o.title, { x: 160, y: 54, w: 1600, size: 60, lh: 1.16, align: 'center' });
      const fr = (this.frame = h('div', 'a', el));
      css(fr, { left: FX + 'px', top: FY + 'px', width: FW + 'px', height: FH + 'px', borderRadius: '28px', overflow: 'hidden',
        background: 'var(--code-bg)', boxShadow: '0 0 0 2px rgba(26,29,36,.12), var(--shadow-2)' });
      const still = (this.still = DECK.img(o.poster));
      fr.appendChild(still);
      css(still, { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' });
      this.subEl = K.text(el, o.sub, { x: FX + 4, y: FY + FH + 22, size: 30, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.addrEl = K.text(el, o.addr, { x: 0, y: FY + FH + 24, size: 28, weight: 500, cls: 'mono', color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
      this.addrEl.style.left = FX + FW - 4 - this.addrEl.offsetWidth + 'px';
      this.vid = null; this.broken = false; this.blocked = false;
      if (DECK.STILL) return;
      const v = (this.vid = h('video', '', fr));
      v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
      v.playsInline = true; v.setAttribute('playsinline', '');
      v.preload = 'auto'; v.loop = !!o.loop; v.disablePictureInPicture = true;
      css(v, { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' });
      v.addEventListener('error', () => { this.broken = true; console.warn('[ch06_p4] 영상 파일을 불러오지 못했습니다', o.src); });
      v.src = o.src;
      const note = (this.note = h('div', 'a', fr));
      css(note, { left: '24px', bottom: '24px', fontSize: '26px', fontWeight: 600, color: '#fff', background: 'rgba(0,0,0,.62)', padding: '10px 18px', borderRadius: '12px', display: 'none' });
    },
    enter() {
      const v = this.vid;
      if (!v || this.broken) return;
      this.blocked = false;
      try { v.currentTime = 0; } catch (e) { /* 아직 메타데이터가 없으면 처음부터 재생된다 */ }
      const p = v.play();
      if (p && p.catch) p.catch((e) => {
        if (e && e.name === 'AbortError') return;   // 재생이 시작되기 전에 다른 슬라이드로 넘어간 경우
        this.blocked = true;
        console.warn('[ch06_p4] 영상 자동 재생이 거부되었습니다', o.id, e && e.name);
      });
    },
    leave() { if (this.vid) this.vid.pause(); },
    dispose() { const v = this.vid; if (v) { v.pause(); v.removeAttribute('src'); v.load(); this.vid = null; } },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.frame, t, 0.3, { from: 0.97, blur: 0, y: 40, dur: 0.6 });
      K.rise(this.subEl, t, 0.75, { y: 16, blur: 0, dur: 0.45 });
      K.rise(this.addrEl, t, 0.85, { y: 16, blur: 0, dur: 0.45 });
      const v = this.vid;
      this.still.style.display = !v || this.broken ? '' : 'none';
      if (!v) return;
      v.style.display = this.broken ? 'none' : '';
      const msg = this.broken ? '영상 파일을 불러오지 못했습니다: ' + o.src : this.blocked ? '브라우저가 자동 재생을 허용하지 않았습니다. R 키를 누르면 재생합니다' : '';
      if (this.note.textContent !== msg) this.note.textContent = msg;
      this.note.style.display = msg ? '' : 'none';
    },
  });

  // 1. grid-cards · sky. 왼쪽 3분의 1에 왼쪽 가장자리까지 닿는 세로 장면 판(노트북 화면의 폴더 다섯 개, 위 셋 · 아래 둘).
  //    오른쪽에 구간 표지 → 두 줄 제목 → 「팀이 맡는 일」 → 같은 크기 흰 카드 다섯 장(위 줄 셋, 아래 줄 둘은 가운데 맞춤, 그림의 폴더 배치와 같게).
  //    카드는 뒤에 나올 순서대로 왼쪽 위부터 하나씩 올라온다. 맨 아래 보조 한 줄
  DECK.slide({
    id: 'c6-cases-intro', title: '같은 방법으로 만든 팀 다섯 개를 더 보겠습니다', chapter: CH, layout: 'grid-cards', theme: 'sky',
    notes: '여기까지는 이 강의 자료 하나를 만든 팀이었습니다. 같은 방법을 다른 일에 쓰면 어떤 팀이 되는지, 제가 만든 하네스 다섯 개로 보여 드리겠습니다. 특허, 3D 한옥 마을, 게임, SF 소설, 웹툰입니다. 사례마다 에이전트를 어떻게 나눴는지 먼저 보고, 이어서 영상을 봅니다. 볼 때마다 두 가지를 확인해 보세요. 사람이 어디에서 정하는지, 그리고 만든 결과를 누가 확인하는지입니다.\n[출처] patent-harness README · xr-studio-harness README · varco-platform README 「VARCO Game Studio 하네스」 · sf-novel README · webtoon-harness README, ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c6_cases.webp', { x: 0, y: 0, w: 640, h: 1080, r: '0 48px 48px 0', pos: '50% 50%' });
      const X = 730, W = 1070;
      this.kick = K.chip(el, '하네스 응용 사례', { x: X, y: 100, size: 28, bg: '#FFFFFF', style: { fontWeight: 750, padding: '.34em .9em' } });
      this.hd = K.headline(el, '같은 방법으로 만든<br>팀 다섯 개를 더 보겠습니다', { x: X, y: 172, w: W, size: 72, lh: 1.18 });
      this.lab = K.text(el, '팀이 맡는 일', { x: X + 2, y: 404, size: 28, weight: 750, color: 'var(--fg2)' });
      const D = [['특허', '메모에서<br>출원 준비 서류까지'], ['사계절 한옥 섬', '브라우저에서 둘러보는<br>3D 한옥 마을'], ['게임', '아이디어 한 줄에서<br>출시 판정까지'], ['SF 소설', '설계, 집필, 검토'], ['웹툰', '인기 흐름 조사에서<br>세로 스크롤 뷰어까지']];
      const G = 24, CW = Math.floor((W - 2 * G) / 3), CHh = 212, Y1 = 452, Y2 = Y1 + CHh + G;
      const x2 = X + Math.round((W - (2 * CW + G)) / 2);
      const P = [[X, Y1], [X + CW + G, Y1], [X + 2 * (CW + G), Y1], [x2, Y2], [x2 + CW + G, Y2]];
      this.cards = D.map(([nm, s], i) => K.card(el, { x: P[i][0], y: P[i][1], w: CW, h: CHh, pad: 30, r: 30, shadow: 1, bg: '#FFFFFF', html:
        `<div style="font-size:44px;font-weight:800;letter-spacing:-0.045em;line-height:1.14;white-space:nowrap">${nm}</div>` +
        `<div style="margin-top:14px;font-size:30px;font-weight:600;letter-spacing:-0.03em;line-height:1.38;color:var(--fg2);white-space:nowrap">${s}</div>` }));
      this.foot = K.text(el, '사례마다 에이전트 구성 한 장, 영상 한 장', { x: X + 2, y: Y2 + CHh + 50, size: 32, weight: 600, ls: -0.025, color: 'var(--fg2)' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      K.pop(this.kick, t, 0.35);
      this.hd.render(t, 0.45);
      K.rise(this.lab, t, 0.95, { y: 14, blur: 0, dur: 0.45 });
      this.cards.forEach((c, i) => K.rise(c, t, 1.05 + i * 0.12, { from: 0.96, blur: 0, y: 30 }));
      K.rise(this.foot, t, 1.85, { y: 16 });
    },
  });

  // 2. flow · paper. 왼쪽 위 두 줄 제목과 보조 한 줄(숫자 굵게). 아래에 흰 카드 다섯 장(조사 → 판단 → 작성 → 검수 → 마무리)이 왼쪽부터 켜진다.
  //    카드마다 위에 에이전트 수만큼의 원(3·3·5·2·2), 굵은 이름과 수, 한 줄. 판단과 작성 사이 선 위에 사람 네모와 그 위 한 줄.
  //    검수에서 작성으로 돌아가는 굽은 화살표와 그 아래 한 줄은 강조 전부터 보인다.
//    「검수 2」의 원 둘에 테두리(따로 확인하는 에이전트 표시). 흐름 아래 왼쪽에 범례 한 줄(테두리 원 하나와 글자). 범례는 다섯 노드가 다 켜진 뒤 나타난다.
  //    강조: 작성·검수 두 카드를 한 테두리로 묶고, 돌아가는 화살표를 굵은 글자색 선으로 다시 긋고 그 줄을 굵게, 나머지를 흐리게
  DECK.slide({
    id: 'c6-case-pat-team', title: '특허 팀은 쓰는 쪽과 거절하는 쪽을 따로 뒀습니다', chapter: CH, layout: 'flow', theme: 'paper', steps: 1,
    notes: '첫 사례는 특허입니다. 아이디어 메모나 선행조사 보고서를 넣으면, 에이전트 15개가 출원 준비 서류 여덟 가지를 만드는 하네스입니다. 조사, 판단, 작성, 검수, 마무리 순서로 일합니다. 사람에게 묻는 곳은 세 군데로 정해 뒀고, 그 가운데 하나가 화면에 있는 출원할 후보 고르기입니다.\n[강조] 이 팀에서는 특허로 보호받을 범위를 적는 청구항을 쓰는 에이전트와, 그 청구항의 거절 이유를 쓰는 에이전트가 다릅니다. 테두리를 두른 원이 이렇게 따로 확인하는 에이전트이고, 뒤의 사례에서도 같은 표시를 씁니다. 거절 이유가 나오면 쓴 쪽이 고치고, 이것을 두 번까지 되풀이합니다. 여기서 나온 서류는 초안이고, 출원 전에 변리사가 검토해야 합니다.\n[출처] patent-harness README 첫머리와 요약 표 · 「작동 방식」 · 「주의」 · 「청구항을 쓰는 에이전트와 거절하는 에이전트가 따로 있다」 · patent-orchestrator SKILL.md 「사용자 확인 지점」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '특허 팀은 쓰는 쪽과<br>거절하는 쪽을 따로 뒀습니다', { x: 120, y: 76, size: 76, lh: 1.16 });
      this.sub = K.text(el, `에이전트 ${strong('15')}개 · 출원 준비 서류 ${strong('8')}종`, { x: 122, y: 282, size: 36, weight: 600, ls: -0.03, cls: 'num', color: 'var(--fg2)' });
      const CW = 270, CHh = 296, Y = 500, GAPS = [60, 150, 60, 60];
      const XS = []; let x = 120;
      for (let i = 0; i < 5; i++) { XS.push(x); x += CW + (GAPS[i] || 0); }
      const D = [['조사', 3, '문헌을 찾고<br>원문과 맞춰 봄'], ['판단', 3, '새 발명인지,<br>남의 특허와<br>겹치는지'], ['작성', 5, '청구항, 도면,<br>명세서 등'], ['검수', 2, '거절 이유 쓰기,<br>형식 검사'], ['마무리', 2, '출원 일정,<br>보고서']];
      this.cards = D.map(([nm, n, s], i) => {
        const c = K.card(el, { x: XS[i], y: Y, w: CW, h: CHh, pad: 0, r: 30, shadow: 1, bg: '#FFFFFF', html:
          `<div style="padding:30px 28px 0"><div style="display:flex;gap:${i === 3 ? 18 : 9}px;height:34px;padding-left:${i === 3 ? 6 : 0}px">${agentDots(n, 34, i === 3 ? [0, 1] : [])}</div>` +
          `<div style="margin-top:22px;font-size:46px;font-weight:800;letter-spacing:-0.04em;line-height:1.1;white-space:nowrap">${nm} <span class="num">${n}</span></div>` +
          `<div style="margin-top:12px;font-size:28px;font-weight:600;letter-spacing:-0.025em;line-height:1.36;color:var(--fg2);white-space:nowrap">${s}</div></div>` });
        return { c, dots: [...c.querySelectorAll('.ad')] };
      });
      const MY = Y + CHh / 2;
      const svA = (this.svA = K.svg(el)), svB = K.svg(el);   // svA: 강조 때 흐려지는 선, svB: 작성 → 검수 선과 돌아가는 화살표
      this.links = [0, 1, 2, 3].map(i => K.link(i === 2 ? svB : svA, [XS[i] + CW + 12, MY], [XS[i + 1] - 12, MY], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
      // 사람 표식: 판단과 작성 사이 선 위. 한 줄은 카드 위쪽 높이에, 표식과 세로선으로 잇는다
      const HX = Math.round((XS[1] + CW + XS[2]) / 2);
      this.conn = K.path(svA, `M${HX},${Y - 30} L${HX},${MY - 34}`, { stroke: 'var(--fg3)', width: 3 });
      this.hum = K.node(el, { x: HX, y: MY, size: 52, kind: 'human', icon: K.icon('user', { size: 28, color: '#fff', stroke: 2.4 }) });
      this.humLab = K.text(el, '<b class="t-human" style="font-weight:800">사람</b> · 출원할 후보를 고름', { x: HX - 320, y: Y - 80, w: 640, align: 'center', size: 30, weight: 650, ls: -0.03, style: { whiteSpace: 'nowrap' } });
      // 검수 → 작성으로 돌아가는 화살표(카드 아래)
      const c3 = XS[2] + CW / 2, c4 = XS[3] + CW / 2, BY = Y + CHh + 14;
      const d = `M${c4},${BY} C${c4},${BY + 92} ${c3},${BY + 92} ${c3},${BY}`;
      this.back = K.path(svB, d, { stroke: 'var(--fg3)', width: 5, arrow: true });
      this.backHi = K.path(svB, d, { stroke: 'var(--fg)', width: 8, arrow: true });
      this.backLab = K.text(el, '거절 이유 → 고쳐 씀 · 최대 2회', { x: (c3 + c4) / 2 - 320, y: BY + 90, w: 640, align: 'center', size: 30, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.fc = K.focus(el, { x: XS[2], y: Y, w: XS[3] + CW - XS[2], h: CHh, pad: 20, r: 46, width: 5 });
      this.legend = middle(K.text(el, `${ringDot(30)}<span>테두리 원 · 따로 확인하는 에이전트</span>`, { x: 126, y: 0, size: 30, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '20px', whiteSpace: 'nowrap' } }), BY + 90 + 18);
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.sub, t, 0.55, { y: 18 });
      const T = [0.8, 1.1, 1.55, 1.85, 2.15];
      this.cards.forEach((k, i) => { K.rise(k.c, t, T[i], { from: 0.96, blur: 0, y: 26, dur: 0.5 }); popAll(k.dots, t, T[i] + 0.15, 0.05); });
      this.links.forEach((l, i) => l.render(t, T[i] + 0.25, 0.3));
      this.hum.render(t, 1.4);
      this.conn.render(t, 1.45, 0.3);
      K.rise(this.humLab, t, 1.42, { y: 14, dur: 0.45 });
      this.back.render(t, 2.4, 0.5);
      K.rise(this.backLab, t, 2.6, { y: 12, dur: 0.45 });
      K.rise(this.legend, t, 2.75, { x: -16, y: 0, dur: 0.45 });
      // 강조
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.backHi.render(S(1), 0.05, 0.5);
      this.backLab.style.color = e > 0.5 ? 'var(--fg)' : 'var(--fg2)';
      this.backLab.style.fontWeight = Math.round(lerp(650, 820, e));
      this.fc.render(S(1), 0.05);
      K.dim([this.cards[0].c, this.cards[1].c, this.cards[4].c, this.humLab], e, 0.3);
      fade([this.svA, this.hum.el], e, 0.3);
    },
  });

  // 3. screenshot · white. 특허 하네스 장면 영상
  caseFilm({
    id: 'c6-case-pat-film', title: '문헌과 견주고, 거절 이유를 쓰고, 일정표를 냅니다',
    src: 'assets/cases/pat_result.mp4', poster: 'assets/cases/pat_result_poster.jpg', loop: true,
    sub: `${strong('특허 하네스')} · 저장소에 있는 소개 장면 여섯 개`, addr: 'github.com/revfactory/patent-harness',
    notes: '저장소에 있는 소개 장면 여섯 개를 이었습니다. 처음 셋은 판단 단계입니다. 앞선 문헌이 없는 영역에서 발명 후보를 찾고, 발명을 구성 요소로 나눠 앞선 문헌과 견주고, 남의 특허와 겹치는지 따집니다. 넷째는 방금 본 거절 이유입니다. 청구항에 거절 이유가 붙고, 고친 청구항에는 이유마다 판정이 붙습니다. 끝의 둘은 형식 검사와 출원 일정표입니다. 영상 속 청구항과 문헌은 형식을 보여 주려고 만든 예시입니다.\n[출처] patent-harness README 「작동 방식」 · 하이라이트 표 아래 주석 · 「청구항을 쓰는 에이전트와 거절하는 에이전트가 따로 있다」 · docs/media 장면 GIF(직접 측정), ' + CHK,
  });

  // 4. node-graph · paper. 왼쪽 위 두 줄 제목과 보조 한 줄. 왼쪽에 사람 네모 → 가운데 리더 원(이름표는 위).
  //    오른쪽 흰 판 하나에 앱을 만든 넷(감독 · 엔지니어 · 이미지 · 검수)을 세로로, 감독과 검수의 이름 옆에 회색 칩 「코드를 고치지 않음」.
  //    아래쪽에 원고와 발표 자료를 따로 둔다. 선은 사람 → 리더, 리더 → 에이전트 여섯에만 긋는다(에이전트끼리는 잇지 않는다)
  DECK.slide({
    id: 'c6-case-xr-team', title: '한옥 섬 팀에서는 지시를 모두 리더가 전합니다', chapter: CH, layout: 'node-graph', theme: 'paper',
    notes: '둘째는 사계절 한옥 섬입니다. 브라우저에서 계절과 시간을 바꿔 가며 둘러보는 3D 한옥 마을입니다. 사람은 시작할 때 주제, 계절과 시간, 화면 스타일 같은 요청 여섯 가지를 정했습니다. 그 뒤에는 리더 역할을 하는 메인 대화가 에이전트 여섯에게 지시를 전했고, 에이전트끼리는 직접 지시하지 않았습니다. 앱은 감독, 엔지니어, 이미지, 검수 넷이 만들었고, 나머지 둘은 발표 원고와 발표 자료를 맡았습니다. 감독과 검수는 화면을 보고 판정만 하고, 코드는 엔지니어가 고쳤습니다.\n[출처] xr-studio-harness README · harness-film/research/research.md 1.2 · 1.4 · 1.6 · 1.7 · 9절, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '한옥 섬 팀에서는<br>지시를 모두 리더가 전합니다', { x: 120, y: 76, size: 76, lh: 1.16 });
      this.sub = K.text(el, `에이전트 ${strong('6')}개 · 앱은 이 가운데 넷이 만듦`, { x: 122, y: 282, size: 36, weight: 600, ls: -0.03, cls: 'num', color: 'var(--fg2)' });
      // 앱을 만든 넷을 묶는 흰 판
      const PX = 1060, PY = 350, PW = 740, RS = 118, PH = 74 * 2 + RS * 3;
      this.panel = K.card(el, { x: PX, y: PY, w: PW, h: PH, pad: 0, r: 40, shadow: 1, bg: '#FFFFFF' });
      const sv = K.svg(el);
      const HX = 250, LX = 720, LY = 640, LR = 85;
      this.hum = K.node(el, { x: HX, y: LY, size: 120, kind: 'human', icon: K.icon('user', { size: 60, color: '#fff', stroke: 2.2 }), label: '사람', labelSize: 38, sub: '처음에 요청<br>여섯 가지를 정함', subSize: 28 });
      this.lead = K.node(el, { x: LX, y: LY, size: LR * 2, kind: 'agent', icon: K.icon('team', { size: 80, color: '#fff', stroke: 2.2 }), label: '리더', labelSize: 42, sub: '메인 대화', subSize: 28, side: 'top' });
      const R = [['감독', 'search', '콘셉트를 고르고 화면을 판정', 1], ['엔지니어', 'code', '앱 코드를 쓰고 고침', 0], ['이미지', 'image', '그림을 만듦', 0], ['검수', 'play', '앱을 실행해 확인', 1]];
      const RX = PX + 92, RY0 = PY + 74;
      this.rows = R.map(([nm, ic, s, noedit], i) => {
        const y = RY0 + i * RS;
        const n = K.node(el, { x: RX, y, size: 84, kind: 'agent', icon: K.icon(ic, { size: 40, color: '#fff', stroke: 2.3 }) });
        if (noedit) ringNode(n);   // 감독 · 검수: 따로 확인하는 에이전트
        const tx = K.text(el, `<div style="display:flex;align-items:center;gap:16px"><span style="font-size:38px;font-weight:800;letter-spacing:-0.04em">${nm}</span>` +
          (noedit ? '<span class="ne pill" style="font-size:26px;font-weight:700;color:var(--fg2);background:rgba(26,29,36,.07);padding:.22em .75em">코드를 고치지 않음</span>' : '') +
          `</div><div style="margin-top:4px;font-size:28px;font-weight:600;color:var(--fg2);letter-spacing:-0.025em">${s}</div>`, { x: RX + 66, y: 0, style: { whiteSpace: 'nowrap' } });
        middle(tx, y);
        return { n, tx, chip: tx.querySelector('.ne') };
      });
      const B = [['원고', 'edit', '조사와 발표 원고', 470], ['발표 자료', 'app', '모션 덱', 880]], BY = 920;
      this.others = B.map(([nm, ic, s, x]) => K.node(el, { x, y: BY, size: 84, kind: 'agent', icon: K.icon(ic, { size: 40, color: '#fff', stroke: 2.3 }), label: nm, labelSize: 36, sub: s, subSize: 28, side: 'right' }));
      this.l0 = K.link(sv, [HX + 60 + 16, LY], [LX - LR - 16, LY], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      this.lr = this.rows.map(r => K.link(sv, [LX + LR + 12, LY], [RX - 42 - (r.chip ? 20 : 14), r.n.y], { stroke: 'var(--fg3)', width: 5, arrow: true }));   // 테두리 원 앞에서는 6px 더 일찍 멈춘다
      this.lb = this.others.map(n => K.link(sv, [LX, LY + LR + 12], [n.x, BY - 42 - 14], { vertical: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sub, t, 0.5, { y: 18 });
      this.hum.render(t, 0.75);
      this.lead.render(t, 1.0);
      this.l0.render(t, 1.15, 0.35);
      K.rise(this.panel, t, 1.3, { from: 0.97, blur: 0, y: 30 });
      this.rows.forEach((r, i) => { r.n.render(t, 1.45 + i * 0.1); K.rise(r.tx, t, 1.55 + i * 0.1, { x: -16, y: 0, dur: 0.45 }); });
      this.lr.forEach((l, i) => l.render(t, 1.6 + i * 0.1, 0.4));
      this.others.forEach((n, i) => n.render(t, 2.05 + i * 0.12));
      this.lb.forEach((l, i) => l.render(t, 2.15 + i * 0.12, 0.35));
      this.rows.forEach(r => { if (r.chip) K.pop(r.chip, t, 2.4); });
    },
  });

  // 5. screenshot · white. 사계절 한옥 섬 영상
  caseFilm({
    id: 'c6-case-xr-film', title: '봄부터 겨울까지 바뀌는 한옥 섬이 나왔습니다',
    src: 'assets/cases/xr_result.mp4', poster: 'assets/cases/xr_result_poster.jpg', loop: true,
    sub: `${strong('사계절 한옥 섬')} · 계절 넷, 시간대 셋`, addr: 'xr-studio-harness.netlify.app',
    notes: '앱의 코드로 그린 32초 영상입니다. 비스듬히 위에서 본 봄 섬에서 시작해, 여름에는 시점이 섬 안으로 들어갑니다. 가을에는 안채 처마 밑에서 낙엽이 날리는 섬을 보고, 눈 내리는 겨울 밤으로 끝납니다. 섬 안을 걷는 사람과 처마 밑 시점은 이 영상을 만들면서 더한 것이고, 앱에는 정해진 순서로 섬을 도는 투어가 있습니다. 화면의 주소를 열면 지금 바로 둘러보실 수 있습니다.\n[출처] xr-studio-harness README · 사계절 한옥 섬 배포 페이지(Netlify) · harness-film/제작노트.md 4절 · research.md 3.2절, ' + CHK,
  });

  // 6. timeline · paper. 왼쪽 4할에 세 줄 제목(「사람」에 사람 색)과 보조 한 줄을 세로 가운데에.
  //    오른쪽 6할에 위에서 아래로 내려가는 세로 축. 단계 다섯(굵은 이름과 수, 에이전트 수만큼의 원 6·1·5·2·1, 한 줄).
  //    기획–명세, 명세–제작 사이에서 축이 끊기고 그 자리에 사람 네모와 한 줄. 검사를 맡는 원(제작의 검사, 개발의 QA)에 글자색 테두리.
  //    축이 위에서부터 그어지고, 축이 닿는 순서로 단계와 사람 표식이 나타난다
  DECK.slide({
    id: 'c6-case-var-team', title: '게임 팀은 두 번 멈추고 사람에게 묻습니다', chapter: CH, layout: 'timeline', theme: 'paper',
    notes: '셋째는 게임입니다. 게임 아이디어 한 줄을 받아, 기획부터 출시 판정까지 다섯 단계를 에이전트 15개가 나눠 맡도록 설계했습니다. 효과음과 음성, 3D 모델은 NC AI의 VARCO API로 만들고, 만들 때마다 이용 크레딧이 듭니다. 이 팀은 두 번 멈추고 사람에게 묻습니다. 기획이 끝나면 콘셉트를 승인받고, 돈이 드는 제작에 들어가기 전에는 크레딧 견적을 보여 주고 승인받습니다. 제작과 개발 단계에는 검사만 맡는 에이전트가 있고, 출시 여부는 기준 여섯 가지로 판정합니다. NC AI의 공식 저장소는 아니고, 실제 서버를 부르지 않고 요청 명세와 견적만 만드는 방식으로 시험해 완성한 게임은 아직 없습니다.\n[출처] varco-platform README 「VARCO Game Studio 하네스」 · 「진행 흐름」 · 「알아 두실 점」 · 「권리 안내」 · 「VARCO API 플랫폼 소개」 · varco-game-studio SKILL.md · contracts.md 9절 · _workspace/harness-build/e2e 실행 기록, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, `게임 팀은<br>두 번 멈추고<br><b class="t-human">사람</b>에게 묻습니다`, { x: 120, y: 0, w: 700, size: 84, lh: 1.16 });
      this.sub = K.text(el, `에이전트 ${strong('15')}개 · 다섯 단계`, { x: 124, y: 0, size: 36, weight: 600, ls: -0.03, cls: 'num', color: 'var(--fg2)' });
      const hh = this.hd.el.offsetHeight, sh = this.sub.offsetHeight, G = 40;
      const y0 = Math.round(540 - (hh + G + sh) / 2);
      this.hd.el.style.top = y0 + 'px'; this.sub.style.top = y0 + hh + G + 'px';
      // 세로 축과 항목(단계 s, 사람 h)
      const AX = 960, TX = 1024, A0 = 140, A1 = 940;
      const IT = [
        { k: 's', nm: '기획', n: 6, s: '콘셉트와 기획 문서' },
        { k: 'h', s: '콘셉트 승인' },
        { k: 's', nm: '명세', n: 1, s: '만들 것 목록과 크레딧 견적' },
        { k: 'h', s: '크레딧 승인' },
        { k: 's', nm: '제작', n: 5, s: '효과음, 음성, 3D 모델, 번역, 검사', ring: [4] },
        { k: 's', nm: '개발', n: 2, s: '엔지니어와 QA 한 쌍', ring: [1] },
        { k: 's', nm: '출시', n: 1, s: '스토어 이미지 · 기준 여섯 가지로 판정' },
      ];
      let cy = 112;
      IT.forEach(it => { const hgt = it.k === 's' ? 132 : 100; it.y = cy + hgt / 2; cy += hgt; });
      const at = (y) => 0.5 + Math.max(0, y - A0) / (A1 - A0) * 1.8;
      // 축: 사람 표식 자리에서 끊는다
      const cuts = IT.filter(it => it.k === 'h').map(it => it.y);
      const sv = K.svg(el);
      const segs = []; let a = A0;
      cuts.forEach(c => { segs.push([a, c - 42]); a = c + 42; });
      segs.push([a, A1]);
      this.segs = segs.map(([p, q]) => ({ p: K.path(sv, `M${AX},${p} L${AX},${q}`, { stroke: 'var(--fg3)', width: 6 }), st: at(p), dur: (q - p) / (A1 - A0) * 1.8 }));
      this.items = IT.map(it => {
        if (it.k === 'h') {
          const node = K.node(el, { x: AX, y: it.y, size: 54, kind: 'human', icon: K.icon('user', { size: 30, color: '#fff', stroke: 2.4 }) });
          const tx = middle(K.text(el, `<b class="t-human" style="font-weight:800">사람</b> · ${it.s}`, { x: TX, y: 0, size: 36, weight: 700, ls: -0.035, style: { whiteSpace: 'nowrap' } }), it.y);
          return { k: 'h', node, tx, at: at(it.y) };
        }
        const mk = h('div', 'a', el);
        css(mk, { left: AX - 15 + 'px', top: it.y - 15 + 'px', width: '30px', height: '30px', borderRadius: '50%', background: '#FFFFFF', border: '6px solid var(--fg)', boxSizing: 'border-box' });
        const tx = middle(K.text(el, `<div style="display:flex;align-items:center;gap:24px"><span style="font-size:50px;font-weight:800;letter-spacing:-0.045em;line-height:1.12">${it.nm} <span class="num">${it.n}</span></span>` +
          `<span style="display:flex;gap:13px">${agentDots(it.n, 32, it.ring || [])}</span></div>` +
          `<div style="margin-top:6px;font-size:32px;font-weight:600;letter-spacing:-0.03em;color:var(--fg2)">${it.s}</div>`, { x: TX, y: 0, style: { whiteSpace: 'nowrap' } }), it.y);
        return { k: 's', mk, tx, dots: [...tx.querySelectorAll('.ad')], at: at(it.y) };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sub, t, 0.6, { y: 18 });
      this.segs.forEach(sg => sg.p.render(t, sg.st, sg.dur, ease.linear));
      this.items.forEach(it => {
        if (it.k === 'h') { it.node.render(t, it.at); K.rise(it.tx, t, it.at + 0.08, { x: -18, y: 0, dur: 0.45 }); return; }
        K.pop(it.mk, t, it.at);
        K.rise(it.tx, t, it.at + 0.05, { x: -18, y: 0, dur: 0.45 });
        popAll(it.dots, t, it.at + 0.22, 0.05);
      });
    },
  });

  // 7. screenshot · white. 저장소의 60초 소개 영상 전체(빠르게 번쩍이는 구간이 있어 한 번만 재생하고 마지막 장면에서 멈춘다)
  caseFilm({
    id: 'c6-case-var-film', title: '아이디어 한 줄이 다섯 단계를 거치도록 설계했습니다',
    src: 'assets/cases/var_result.mp4', poster: 'assets/cases/var_result_poster.jpg', loop: false,
    sub: `${strong('게임 하네스')} · 저장소에 있는 60초 소개 영상`, addr: 'github.com/revfactory/varco-platform',
    notes: '저장소에 있는 60초 소개 영상입니다. 게임 아이디어 한 줄을 입력하면 에이전트 15개의 연결도가 나오고, 기획, 명세, 에셋 제작, 개발, 출시 순서로 화면이 넘어갑니다. 영상 속 수치와 게임 화면은 코드로 그린 것이라 실행 결과가 아니니, 일이 넘어가는 순서만 봐 주세요.\n[출처] varco-platform README 「알아 두실 점」 · 「쇼릴 제작기」 · _workspace/harness-build/e2e 실행 기록, ' + CHK,
  });

  // 8. layers · paper. 왼쪽 위 두 줄 제목과 보조 한 줄. 아래에 같은 너비의 세 층을 쌓는다.
  //    위층: 왼쪽 끝에 사람 네모(아이콘)와 한 줄, 이어서 「메인 대화」 흰 띠.
  //    가운데층(옅은 회색 판): 역할 카드 셋(설계 → 집필 → 검토). 검토 카드 안에는 원 둘을 위아래로 두고, 집필에서 오는 선이 둘로 갈라져 두 원에 닿는다(같은 원고를 동시에 읽음).
  //    검토의 원 둘에 테두리. 검토 카드에 흰 바탕 · 글자색 테두리 칩 「읽기 전용 · 같은 원고를 동시에 읽음」. 카드 아래로 검토 → 집필로 돌아가는 화살표와 한 줄.
  //    아래층: 흰 띠 없이 「파일」과 문서 넷(정본 · 플롯 · 원고 · 검토 기록)을 작은 글자로. 아래층 → 가운데층 → 위층 순서로 나타난다
  DECK.slide({
    id: 'c6-case-sfn-team', title: '소설 팀의 검토자 둘은 원고를 고칠 수 없습니다', chapter: CH, layout: 'layers', theme: 'paper',
    notes: '넷째는 SF 소설입니다. 이 하네스는 클로드 코드가 아니라 OpenAI의 Codex에서 돌아갑니다. 저장소에는 4장에서 본 하네스 플러그인을 Codex용으로 옮긴 스킬도 함께 들어 있습니다. 메인 대화가 계획하고, 역할 다섯이 설계, 집필, 검토를 나눠 맡습니다. 세계관, 인물, 시간선 같은 설정을 모은 정본 파일은 메인 대화만 고칩니다. 검토자 둘은 같은 원고를 동시에 읽는데, 권한이 읽기 전용이라 원고를 고칠 수 없습니다. 지적을 받으면 집필자가 새 버전 파일로 고치고, 이것을 두 번까지 합니다. 단계마다 사람의 승인을 받지는 않습니다. 처음 구상할 때 소재, 규모, 분위기 가운데 결과를 바꾸는 것만 짧게 묻습니다. 그리고 제목이나 결말처럼 사람이 정한 것만 「사용자 확정」으로 적고, 에이전트가 임시로 정한 것은 따로 표시합니다.\n[출처] sf-novel README · 「작업 흐름」 · .codex/agents/sf_editor.toml, sf_continuity.toml · sf-novel-orchestrator SKILL.md(13·14·29·41·59행 포함) · .agents/skills/harness/SKILL.md, NOTICE, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '소설 팀의 검토자 둘은<br>원고를 고칠 수 없습니다', { x: 120, y: 70, size: 72, lh: 1.16 });
      this.sub = K.text(el, `역할 ${strong('5')}개 · OpenAI Codex에서 돌아가는 하네스`, { x: 122, y: 256, size: 34, weight: 600, ls: -0.03, cls: 'num', color: 'var(--fg2)' });
      // 위층(y 340~440)
      const TY = 340, TH = 100, TC = TY + TH / 2;
      this.humNode = K.node(el, { x: 152, y: TC, size: 64, kind: 'human', icon: K.icon('user', { size: 34, color: '#fff', stroke: 2.3 }) });
      this.humTx = middle(K.text(el, '사람이 정한 것만 「사용자 확정」으로 적음', { x: 206, y: 0, size: 30, weight: 700, ls: -0.035, style: { whiteSpace: 'nowrap' } }), TC);
      const bandX = 770;
      this.band = K.card(el, { x: bandX, y: TY, w: 1800 - bandX, h: TH, pad: 0, r: 50, shadow: 1, bg: '#FFFFFF', html:
        `<div style="height:100%;display:flex;align-items:center;gap:22px;padding-left:24px;white-space:nowrap">` +
        `<span style="flex:none;width:58px;height:58px;border-radius:50%;background:var(--agent);display:flex;align-items:center;justify-content:center">${K.icon('chat', { size: 30, color: '#fff', stroke: 2.3 })}</span>` +
        `<span style="font-size:40px;font-weight:800;letter-spacing:-0.04em">메인 대화</span>` +
        `<span style="font-size:30px;font-weight:600;letter-spacing:-0.03em;color:var(--fg2)">계획, 배정, 정본 통합</span></div>` });
      // 가운데층(옅은 판, y 470~870)과 역할 카드 셋
      const MY0 = 470, MH = 400;
      this.mid = h('div', 'a', el);
      css(this.mid, { left: '120px', top: MY0 + 'px', width: '1680px', height: MH + 'px', borderRadius: '40px', background: 'rgba(26,29,36,.045)' });
      const CY0 = MY0 + 30, CHh = 244, CM = CY0 + CHh / 2, D = 72;
      const CW = [340, 230, 740], GAPc = Math.round((1600 - CW[0] - CW[1] - CW[2]) / 2);
      const CXs = [160, 160 + CW[0] + GAPc, 160 + CW[0] + CW[1] + 2 * GAPc];
      this.cards = CW.map((w, i) => K.card(el, { x: CXs[i], y: CY0, w, h: CHh, pad: 0, r: 32, shadow: 1, bg: '#FFFFFF' }));
      const sv = K.svg(el);   // 카드 위에 선을 그린다
      const node = (x, y, ic) => K.node(el, { x, y, size: D, kind: 'agent', icon: K.icon(ic, { size: 36, color: '#fff', stroke: 2.3 }) });
      const nameH = (s, n) => `<div style="font-size:42px;font-weight:800;letter-spacing:-0.04em;line-height:1.15">${s} <span class="num">${n}</span></div>`;
      const descH = (s) => `<div style="margin-top:4px;font-size:28px;font-weight:600;letter-spacing:-0.025em;color:var(--fg2)">${s}</div>`;
      // 설계 · 집필: 원 줄을 위에, 이름을 아래에(두 카드의 원과 이름 높이를 맞춘다)
      const RY = CY0 + 31 + D / 2, LY = CY0 + 31 + D + 20;
      this.design = [node(CXs[0] + 30 + D / 2, RY, 'globe'), node(CXs[0] + 30 + D / 2 + D + 14, RY, 'list')];
      this.dLab = K.text(el, nameH('설계', 2) + descH('세계관, 플롯'), { x: CXs[0] + 30, y: LY, style: { whiteSpace: 'nowrap' } });
      this.writer = node(CXs[1] + 30 + D / 2, RY, 'edit');
      this.wLab = K.text(el, nameH('집필', 1), { x: CXs[1] + 30, y: LY, style: { whiteSpace: 'nowrap' } });
      // 검토: 원 둘을 위아래로, 오른쪽에 이름 · 한 줄 · 칩
      const QX = CXs[2] + 30 + D / 2, QY = [CM - 46, CM + 46];
      this.review = QY.map(y => ringNode(node(QX, y, 'search')));   // 검토 둘: 따로 확인하는 에이전트
      this.rLab = K.text(el, nameH('검토', 2) + descH('문장과 흐름, 설정과 시간선'), { x: QX + D / 2 + 28, y: 0, style: { whiteSpace: 'nowrap' } });
      // 제목의 근거가 되는 칩: 이 장에서 가장 눈에 띄는 보조 요소로 둔다(흰 바탕, 글자색 2px 테두리, 30px)
      this.rChip = K.chip(el, `<span style="display:inline-flex;margin-right:12px">${K.icon('lock', { size: 30, stroke: 2.4 })}</span>읽기 전용 · 같은 원고를 동시에 읽음`,
        { x: QX + D / 2 + 24, y: 0, size: 30, bg: '#FFFFFF', shadow: false, color: 'var(--fg)', style: { display: 'inline-flex', alignItems: 'center', fontWeight: 750, padding: '.28em .8em .28em .62em', border: '2px solid var(--fg)' } });
      const rh = this.rLab.offsetHeight, chh = this.rChip.offsetHeight, top = Math.round(CM - (rh + 16 + chh) / 2);
      this.rLab.style.top = top + 'px'; this.rChip.style.top = top + rh + 16 + 'px';
      // 선: 설계 → 집필, 집필 → 검토 원 둘(갈라짐), 검토 → 집필(카드 아래로 돌아감)
      this.l1 = K.link(sv, [CXs[0] + CW[0] + 12, CM], [CXs[1] - 12, CM], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      this.l2 = QY.map(y => K.link(sv, [CXs[1] + CW[1] + 12, CM], [QX - D / 2 - 18, y], { stroke: 'var(--fg3)', width: 5, arrow: true }));   // 테두리(6px) 바깥에서 멈춘다
      const B0 = CY0 + CHh + 10, wx = CXs[1] + CW[1] / 2;
      this.back = K.path(sv, `M${QX},${B0} C${QX},${B0 + 66} ${wx},${B0 + 66} ${wx},${B0}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      this.backLab = K.text(el, '지적 → 집필자가 새 버전으로 고침 · 최대 2회', { x: (QX + wx) / 2 - 360, y: B0 + 58, w: 720, align: 'center', size: 28, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 아래층(y 약 950): 흰 띠 없이 종이 바탕 위에 「파일」과 문서 넷(다음 장 영상의 canon/ · outline/ · manuscript/ · reviews/ 순서)
      const FC = 951;
      this.fName = middle(K.text(el, '파일', { x: 124, y: 0, size: 28, weight: 500, ls: -0.02, color: 'var(--fg2)' }), FC);
      this.docs = ['정본', '플롯', '원고', '검토 기록'].map((s, i) => middle(K.text(el, `<span style="display:flex;color:var(--fg3)">${K.icon('file', { size: 34, stroke: 2 })}</span><span>${s}</span>`,
        { x: 300 + i * 300, y: 0, size: 26, weight: 500, ls: -0.02, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '12px', whiteSpace: 'nowrap' } }), FC));
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.sub, t, 0.45, { y: 18 });
      // 아래층
      K.rise(this.fName, t, 0.65, { y: 12, blur: 0, dur: 0.4 });
      this.docs.forEach((d, i) => K.pop(d, t, 0.72 + i * 0.08));
      // 가운데층
      K.wipe(this.mid, t, 0.95, { dir: 'up', dur: 0.5, r: 40 });
      K.rise(this.cards[0], t, 1.1, { from: 0.97, blur: 0, y: 20, dur: 0.45 });
      this.design.forEach((n, i) => n.render(t, 1.2 + i * 0.07));
      K.rise(this.dLab, t, 1.25, { y: 12, dur: 0.4 });
      this.l1.render(t, 1.4, 0.3);
      K.rise(this.cards[1], t, 1.5, { from: 0.97, blur: 0, y: 20, dur: 0.45 });
      this.writer.render(t, 1.6);
      K.rise(this.wLab, t, 1.62, { y: 12, dur: 0.4 });
      this.l2.forEach(l => l.render(t, 1.78, 0.35));
      K.rise(this.cards[2], t, 1.85, { from: 0.97, blur: 0, y: 20, dur: 0.45 });
      this.review.forEach((n, i) => n.render(t, 1.98 + i * 0.06));
      K.rise(this.rLab, t, 2.02, { x: -16, y: 0, dur: 0.45 });
      K.pop(this.rChip, t, 2.18);
      this.back.render(t, 2.22, 0.5);
      K.rise(this.backLab, t, 2.42, { y: 12, dur: 0.45 });
      // 위층
      K.rise(this.band, t, 2.5, { from: 0.98, blur: 0, y: 24, dur: 0.5 });
      this.humNode.render(t, 2.6);
      K.rise(this.humTx, t, 2.66, { x: -18, y: 0, dur: 0.45 });
    },
  });

  // 9. screenshot · white. SF 소설 하네스 과정 영상
  caseFilm({
    id: 'c6-case-sfn-film', title: '요청 두 문장이 설계, 집필, 검토로 이어집니다',
    src: 'assets/cases/sfn_result.mp4', poster: 'assets/cases/sfn_result_poster.jpg', loop: true,
    sub: `${strong('SF 소설 하네스')} · 일이 넘어가는 과정`, addr: 'github.com/revfactory/sf-novel',
    notes: '이 영상은 저장소 안내문에 있는 예시 요청 가운데 두 문장을 따라갑니다. 도시와 주인공을 설계해 달라고 하면 설계자 둘이 제안을 쓰고, 메인 대화가 그것을 정본으로 합칩니다. 이어서 첫 장면을 써 달라고 하면 집필자가 첫 버전을 쓰고, 검토자 둘이 같은 원고를 동시에 읽어 지적을 돌려보냅니다. 집필자가 둘째 버전을 쓰고 다시 검토를 통과하면, 원고 두 버전과 검토 기록이 폴더에 남습니다. 저장소에는 정의 파일만 있고 완성한 소설은 없어서, 영상에는 원고 대신 일이 넘어가는 과정을 그렸습니다.\n[출처] sf-novel README · .codex/agents/sf_worldbuilder.toml, sf_plotter.toml, sf_writer.toml · sf-novel-orchestrator SKILL.md · novel/ 양식 파일, ' + CHK,
  });

  // 10. diagram · paper. 가운데 맞춤 두 줄 제목. 아래에 이어진 흰 띠 하나를 네 칸(조사 · 시나리오 · 그림 · 조립·검수)으로 나누고 에이전트 원 27개(5 · 9 · 9 · 4)를 찍는다.
  //     칸마다 위에 굵은 팀 이름과 수, 가운데 원 격자, 아래 한 줄. 칸 사이는 가는 세로선과 작은 화살표로만 나눈다(팀과 팀 사이에 사람이 없다).
  //     확인을 맡는 원 셋(그림의 컷 검사, 조립·검수의 회차 검수와 마지막 승인)에 글자색 테두리. 그림 칸 안에는 테두리 원에서 같은 줄 첫 원으로 돌아가는 작은 굽은 화살표와 한 줄.
  //     띠의 양 끝 바깥에만 사람 네모. 맨 아래 보조 한 줄. 띠가 놓인 뒤 칸이 왼쪽부터 차례로 채워진다
  DECK.slide({
    id: 'c6-case-wtn-team', title: '웹툰 팀은 에이전트 27개를 네 팀으로 나눴습니다', chapter: CH, layout: 'diagram', theme: 'paper',
    notes: '다섯째는 5장에서 본 웹툰 하네스입니다. 에이전트 27개가 조사, 시나리오, 그림, 조립과 검수의 네 팀으로 나뉘어 차례로 일합니다. 앞 팀이 결과를 파일로 남기면 다음 팀이 그 파일을 읽고 시작합니다. 사람은 처음에 요청하고, 끝난 뒤 결과 요약을 보고 고칠 곳을 말합니다. 팀 사이에서 사람이 승인하는 단계는 없습니다. 그 확인은 테두리를 두른 에이전트 셋이 맡습니다. 컷을 검사하는 에이전트, 회차 전체를 검수하는 에이전트, 마지막에 내보낼지 정하는 에이전트입니다.\n[출처] webtoon-harness README · .claude/agents 직접 확인 · webtoon-orchestrator SKILL.md(Phase 2~6) · webtoon-panel-render SKILL.md, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '웹툰 팀은 에이전트 27개를<br>네 팀으로 나눴습니다', { x: 160, y: 62, w: 1600, size: 76, lh: 1.16, align: 'center' });
      const T = [
        { nm: '조사', n: 5, cols: 3, w: 300, s: '넷이 나눠 조사하고<br>하나가 모음' },
        { nm: '시나리오', n: 9, cols: 3, w: 310, s: '아이디어에서<br>최종 대본까지' },
        { nm: '그림', n: 9, cols: 3, w: 410, s: '기준 그림을 먼저,<br>컷은 그다음', ring: [8] },
        { nm: '조립·검수', n: 4, cols: 2, w: 300, s: '세로로 이어 붙이고<br>검수', ring: [2, 3] },
      ];
      const BW = T.reduce((a, b) => a + b.w, 0), BX = Math.round((1920 - BW) / 2), BY = 288, BH = 596;
      const D = 58, DG = 20, PAD = 30, GC = BY + 230;   // GC: 원 격자의 세로 가운데
      this.band = K.card(el, { x: BX, y: BY, w: BW, h: BH, pad: 0, r: 40, shadow: 1, bg: '#FFFFFF' });
      const sv = K.svg(el);   // 띠 위에 선을 그린다
      let x = BX;
      this.teams = T.map((tm) => {
        const sx = x; x += tm.w;
        const head = K.text(el, `${tm.nm} <span class="num">${tm.n}</span>`, { x: sx + PAD, y: BY + 34, size: 44, weight: 800, ls: -0.04, lh: 1.15, style: { whiteSpace: 'nowrap' } });
        const desc = K.text(el, tm.s, { x: sx + PAD, y: 0, size: 28, weight: 600, ls: -0.025, lh: 1.36, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
        desc.style.top = BY + BH - 32 - desc.offsetHeight + 'px';
        const rows = Math.ceil(tm.n / tm.cols), gw = tm.cols * D + (tm.cols - 1) * DG, gh = rows * D + (rows - 1) * DG;
        const gx = sx + (tm.w - gw) / 2, gy = GC - gh / 2;
        const pos = [];
        const dots = Array.from({ length: tm.n }, (_, i) => {
          const r = Math.floor(i / tm.cols), inRow = Math.min(tm.cols, tm.n - r * tm.cols), c = i % tm.cols;
          const cx = gx + (tm.cols - inRow) * (D + DG) / 2 + c * (D + DG) + D / 2, cy = gy + r * (D + DG) + D / 2;
          pos.push([cx, cy]);
          const d = h('div', 'a', el);
          css(d, { left: cx - D / 2 + 'px', top: cy - D / 2 + 'px', width: D + 'px', height: D + 'px', borderRadius: '50%', background: 'var(--agent)', transform: 'scale(0)' });
          if ((tm.ring || []).includes(i)) css(d, { outline: '3px solid var(--fg)', outlineOffset: '3px' });
          return d;
        });
        return { head, desc, dots, pos, sx, w: tm.w };
      });
      // 칸 사이: 세로선을 화살표 자리에서 끊고, 그 자리에 작은 화살표
      this.divs = [1, 2, 3].map(k => {
        const dx = this.teams[k].sx;
        return {
          a: K.path(sv, `M${dx},${BY + 30} L${dx},${GC - 30}`, { stroke: 'var(--line)', width: 2 }),
          b: K.path(sv, `M${dx},${GC + 30} L${dx},${BY + BH - 30}`, { stroke: 'var(--line)', width: 2 }),
          ar: K.link(sv, [dx - 17, GC], [dx + 17, GC], { straight: true, stroke: 'var(--fg3)', width: 4, arrow: 13 }),
        };
      });
      // 그림 칸 안: 테두리 원(마지막 원)에서 같은 줄 첫 원으로 돌아가는 굽은 화살표와 한 줄
      const g = this.teams[2], a0 = g.pos[8], a1 = g.pos[6], ay = a0[1] + D / 2 + 10;
      this.redo = K.path(sv, `M${a0[0]},${ay} C${a0[0]},${ay + 44} ${a1[0]},${ay + 44} ${a1[0]},${ay}`, { stroke: 'var(--fg2)', width: 4, arrow: true });
      this.redoLab = K.text(el, '검사 → 못 미친 컷만 다시<br>최대 3회', { x: g.sx, y: ay + 50, w: g.w, align: 'center', size: 26, weight: 700, ls: -0.03, lh: 1.32, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 띠 양 끝 바깥의 사람 표식
      const HL = BX - 104, HR = BX + BW + 104;
      const hum = (cx, s) => K.node(el, { x: cx, y: GC, size: 72, kind: 'human', icon: K.icon('user', { size: 38, color: '#fff', stroke: 2.3 }), label: '<span class="t-human">사람</span>', labelSize: 32, sub: s, subSize: 28 });
      this.hL = hum(HL, '처음 요청');
      this.hR = hum(HR, '끝난 뒤<br>고칠 곳을 말함');
      this.aL = K.link(sv, [HL + 36 + 12, GC], [BX - 12, GC], { straight: true, stroke: 'var(--fg3)', width: 4, arrow: 13 });
      this.aR = K.link(sv, [BX + BW + 12, GC], [HR - 36 - 12, GC], { straight: true, stroke: 'var(--fg3)', width: 4, arrow: 13 });
      this.foot = K.text(el, `<span style="flex:none;display:inline-block;width:30px;height:30px;border-radius:50%;background:var(--agent);${RING}"></span><span>팀 사이의 확인은 에이전트가 맡음</span>`,
        { x: 160, y: 944, w: 1600, size: 34, weight: 700, ls: -0.035, style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.hL.render(t, 0.45);
      this.aL.render(t, 0.55, 0.25);
      K.rise(this.band, t, 0.55, { from: 0.98, blur: 0, y: 24, dur: 0.5 });
      const TK = [0.8, 1.2, 1.6, 2.0];
      this.divs.forEach((d, i) => { d.a.render(t, 0.75, 0.4); d.b.render(t, 0.75, 0.4); d.ar.render(t, TK[i + 1] - 0.14, 0.2); });
      this.teams.forEach((tm, k) => {
        K.rise(tm.head, t, TK[k], { y: 14, dur: 0.4 });
        popAll(tm.dots, t, TK[k] + 0.08, 0.035);
        K.rise(tm.desc, t, TK[k] + 0.2, { y: 12, dur: 0.4 });
      });
      this.redo.render(t, 2.02, 0.45);
      K.rise(this.redoLab, t, 2.18, { y: 10, blur: 0, dur: 0.4 });
      this.aR.render(t, 2.35, 0.25);
      this.hR.render(t, 2.45);
      K.rise(this.foot, t, 2.65, { y: 14 });
    },
  });

  // 11. screenshot · white. 웹툰 하네스 과정 영상
  caseFilm({
    id: 'c6-case-wtn-film', title: '요청 한 줄을 네 팀이 차례로 이어받습니다',
    src: 'assets/cases/wtn_result.mp4', poster: 'assets/cases/wtn_result_poster.jpg', loop: true,
    sub: `${strong('웹툰 하네스')} · 일이 넘어가는 과정`, addr: 'github.com/revfactory/webtoon-harness',
    notes: '이 영상은 「트렌드 반영해서 웹툰 1화 만들어줘」라는 요청 한 줄에서 시작합니다. 조사 팀 넷이 동시에 조사하고 하나가 기획 브리프로 모으면, 시나리오 팀 아홉이 그 파일을 이어받아 최종 대본까지 씁니다. 그림 팀에서는 세 에이전트가 컷을 나눠 그리고, 컷 검사에 걸린 컷만 다시 그립니다. 마지막 팀이 컷을 세로로 이어 붙여 검수하면, 에이전트가 고치고 싶은 부분이 있는지 묻습니다. 공개 저장소에는 정의 파일만 있고 컷 그림은 없어서, 영상에는 그림 대신 일이 넘어가는 과정을 그렸습니다.\n[출처] webtoon-harness README · webtoon-orchestrator SKILL.md(Phase 3~5) · .gitignore, ' + CHK,
  });

  // 12. table · paper. 왼쪽 위 두 줄 제목, 아래 흰 카드 안 네 열 표(다섯 행), 가로 구분선만.
  //     셋째 열은 행마다 사람 네모, 넷째 열은 행마다 테두리 두른 에이전트 원으로 시작한다(앞 사례 장들에서 확인을 맡은 원에 두른 테두리와 같은 표시).
  //     둘째 열은 숫자만 크게. 행이 위에서부터 사례 순서대로 하나씩(구분선이 왼쪽에서 그어진 뒤 칸이 올라온다).
  //     강조: 넷째 열 전체(머리부터 마지막 행까지)에 둥근 테두리, 나머지 세 열을 흐리게
  DECK.slide({
    id: 'c6-cases-common', title: '다섯 팀 모두 만든 쪽이 아닌 에이전트가 확인합니다', chapter: CH, layout: 'table', theme: 'paper', steps: 1,
    notes: '다섯 사례를 한 표에 놓았습니다. 에이전트 수는 다섯에서 스물일곱까지 다르고, 사람이 정하는 곳도 팀마다 다릅니다. 사업 판단이 필요한 곳, 돈이 드는 곳처럼 사람이 정해야 하는 자리를 먼저 정해 둔 것입니다.\n[강조] 다섯 팀이 같은 곳은 마지막 열입니다. 만든 에이전트가 아닌 다른 에이전트가 결과를 확인합니다. 2장의 지침 파일, 3장의 확인, 4장의 일 나누기가 분야만 바뀌어 그대로 들어 있습니다.\n[출처] patent-harness README · patent-orchestrator SKILL.md · xr-studio-harness research.md 1.2 · 1.6 · 1.7 · 9절 · varco-platform README · varco-game-studio SKILL.md · sf-novel README · .codex/agents/sf_editor.toml, sf_continuity.toml · sf-novel-orchestrator SKILL.md(13·14·29·41·59행 포함) · webtoon-harness .claude/agents 직접 확인 · webtoon-orchestrator SKILL.md, webtoon-panel-render SKILL.md, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '다섯 팀 모두 만든 쪽이 아닌<br>에이전트가 확인합니다', { x: 120, y: 70, size: 72, lh: 1.16 });
      const X = 120, Y = 288, W = 1680, HH = 80, RH = 122, H = HH + RH * 5 + 8;
      const CX = [X + 52, X + 300, X + 530, X + 1120];
      const ringMark = (sz) => `<span class="mk" style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent);${RING}"></span>`;
      const sqM = (sz) => sqMark(sz).replace('<span ', '<span class="mk" ');
      this.card = K.card(el, { x: X, y: Y, w: W, h: H, pad: 0, r: 40, shadow: 1, bg: '#FFFFFF' });
      const flexS = { display: 'flex', alignItems: 'center', gap: '18px', whiteSpace: 'nowrap' };
      const head = (html, x) => middle(K.text(el, html, { x, y: 0, size: 27, weight: 750, ls: -0.02, color: 'var(--fg2)', style: flexS }), Y + HH / 2 + 4);
      this.heads = [head('사례', CX[0]), head('에이전트', CX[1]), head(`${sqMark(22)}<span>사람이 정하는 곳</span>`, CX[2]), head(`${ringMark(20)}<span>따로 확인하는 에이전트</span>`, CX[3] + 3)];
      const D = [
        ['특허', '', '15', '출원할 후보 고르기 등 세 군데', '거절 이유 쓰기, 형식 검사'],
        ['한옥 섬', '', '6', '시작할 때 요청 여섯 가지', '검수, 감독'],
        ['게임', '', '15', '콘셉트 승인, 크레딧 승인', '에셋 검사, 게임 QA'],
        ['SF 소설', '역할 ', '5', '첫 구상 때 소재, 규모, 분위기', '검토자 둘 · 읽기 전용'],
        ['웹툰', '', '27', '처음 요청, 끝난 뒤 고칠 곳', '컷 검사, 회차 검수'],
      ];
      const small = (s) => `<span style="font-size:28px;font-weight:650;color:var(--fg2);letter-spacing:-0.02em">${s}</span>`;
      this.rows = D.map((r, i) => {
        const y = Y + HH + i * RH, cy = y + RH / 2;
        const rule = h('div', 'rule', el);
        css(rule, { left: X + 36 + 'px', top: y - 1 + 'px', width: W - 72 + 'px', transformOrigin: '0 50%' });
        const c = [
          middle(K.text(el, r[0], { x: CX[0], y: 0, size: 42, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } }), cy),
          middle(K.text(el, `${r[1] ? small(r[1]) : ''}<span class="num" style="font-size:44px;font-weight:800;letter-spacing:-0.03em">${r[2]}</span>${small('개')}`, { x: CX[1], y: 0, style: { display: 'flex', alignItems: 'baseline', gap: '4px', whiteSpace: 'nowrap' } }), cy),
          middle(K.text(el, `${sqM(20)}<span>${r[3]}</span>`, { x: CX[2], y: 0, size: 34, weight: 600, ls: -0.03, style: flexS }), cy),
          middle(K.text(el, `${ringMark(20)}<span>${r[4]}</span>`, { x: CX[3] + 3, y: 0, size: 34, weight: 700, ls: -0.03, style: flexS }), cy),
        ];
        return { rule, c };
      });
      this.fc = K.focus(el, { x: CX[3] - 36, y: Y + 12, w: X + W - 16 - (CX[3] - 36), h: H - 24, pad: 0, r: 30, width: 5 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.98, blur: 0, y: 30 });
      this.heads.forEach((n, i) => K.rise(n, t, 0.55 + i * 0.06, { y: 12, blur: 0, dur: 0.4 }));
      this.rows.forEach((r, i) => {
        const st = 0.8 + i * 0.24;
        const q = prog(t, st - 0.08, 0.4, ease.swift);
        r.rule.style.opacity = q > 0 ? '1' : '0';
        r.rule.style.transform = `scaleX(${q.toFixed(3)})`;
        r.c.forEach((n, j) => K.rise(n, t, st + j * 0.06, { y: 18, dur: 0.45 }));
      });
      // 강조
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.fc.render(S(1), 0.05);
      K.dim([...this.heads.slice(0, 3), ...this.rows.flatMap(r => r.c.slice(0, 3))], e, 0.38);
    },
  });

  // 13. statement · paper. 앞 줄(보조 글자색, 작게) → 0.65초 뒤 결론을 크게. 「지침」에만 사람 색(사람이 고치는 것). 이미지와 카드는 두지 않는다
  DECK.slide({
    id: 'c6-answer', title: '결과가 마음에 들지 않으면 결과보다 지침을 고칩니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '6장의 질문에 답하면 이렇습니다. 결과가 마음에 들지 않으면 결과물을 손으로 고치기보다, 그 결과를 만든 지침을 고칩니다. 이 강의 자료는 첫 버전을 버리고 지침을 고쳐 다시 만들었습니다. 5장에서 본 웹툰 팀도 검사를 통과해 버린 컷 13장을 보고, 컷마다 판정을 적어 남기는 검사 규칙을 정의 파일에 더했습니다. 이제 마무리에서 오늘의 순서를 한 번에 정리하겠습니다.\n[출처] 이 강의 제작 세션 기록(리더 확인) · webtoon-harness .claude/agents/panel-validator.md, ' + CHK,
    setup(el) {
      this.h1 = K.headline(el, '결과가 마음에 들지 않으면', { x: 120, y: 0, w: 1700, size: 100, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '결과보다<br><b class="t-human">지침</b>을 고칩니다', { x: 112, y: 0, w: 1700, size: 190, lh: 1.1 });
      const a = this.h1.el.offsetHeight, b = this.h2.el.offsetHeight, G = 40;
      const y = Math.round(540 - (a + G + b) / 2);
      this.h1.el.style.top = y + 'px';
      this.h2.el.style.top = y + a + G + 'px';
    },
    render(t) { this.h1.render(t, 0.1); this.h2.render(t, 0.75); },
  });
})();
