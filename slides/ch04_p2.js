/* 4장 파트 2 · 어떻게 나누고, 언제 나누지 않나 (deck/storyboard/ch04.md 「## 파트 ch04_p2」)
 * c4-panel 의 터미널은 _workspace/02_design/captures/c4_03c_agent_panel.txt 의 실제 실행 화면에서 옮겼다(에이전트 목록 줄 끝의 경과 시간과 토큰 수는 지움).
 * 촬영: node deck/tools/shoot.mjs --unit ch04_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch04_p2 --match 'c4-eight-steps|c4-sessions|c4-teams-flag|c4-split-or-not' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h, s } = DECK;
  const CH = '4장 일을 나눠 맡기다';
  const TEAMS = 'Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」';
  const PARALLEL = 'Claude Code 공식 문서 「Run agents in parallel」';
  const HARNESS = 'Anthropic 「Harness design for long-running application development」(2026-03-24)';
  const RESEARCH = 'Anthropic 「How we built our multi-agent research system」(2025-06-13)';
  const CHK = '2026-11-29 확인';

  // ───── 지역 부품 ─────
  // 원본 이미지(1536×1024)의 한 영역을 판에 맞춰 잘라 넣는다. crop: 원본 기준 { x, y, w } — 판 폭에 그 영역 폭을 맞춘다.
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
  // 둥근 원판(노드처럼 쓰는 작은 표식). round=false 면 둥근 네모(사람 표식)
  const disc = (el, x, y, d, bg, inner = '', round = true, shadow = true) => {
    const e = h('div', 'a', el, inner);
    css(e, { left: x - d / 2 + 'px', top: y - d / 2 + 'px', width: d + 'px', height: d + 'px', borderRadius: round ? '50%' : Math.round(d * 0.28) + 'px', background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: shadow ? 'var(--shadow-1)' : 'none', boxSizing: 'border-box' });
    return e;
  };
  // 눈 모양(읽기만). K.icon 목록에 없어 직접 그린다
  const eye = (sz, col, sw = 2.2) => `<svg class="ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>`;
  // 켜고 끄는 스위치 모양(on=false 면 꺼짐)
  const toggle = (on, col, w = 46) => { const hh = Math.round(w * 0.56), r = hh / 2, cx = on ? w - r : r;
    return `<svg width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" style="flex:none"><rect x="1.5" y="1.5" width="${w - 3}" height="${hh - 3}" rx="${r - 1.5}" fill="${on ? col : 'none'}" stroke="${col}" stroke-width="3"/><circle cx="${cx}" cy="${r}" r="${r - 6}" fill="${on ? '#fff' : col}"/></svg>`; };
  // 화면 속 글자 자리를 나타내는 둥근 막대
  const bar = (w, o = {}) => `<span style="display:block;width:${w}px;height:${o.h ?? 12}px;border-radius:${(o.h ?? 12) / 2}px;background:${o.c || 'var(--fg3)'};opacity:${o.op ?? 0.55};${o.mt != null ? `margin-top:${o.mt}px;` : ''}"></span>`;

  // 1. scene · 하늘색 바탕, 장면 판은 오른쪽 가장자리(전체 높이). 왼쪽 열에 문장 두 줄과 숫자 두 개를 흰 카드 하나에 묶는다
  DECK.slide({
    id: 'c4-plugin', title: '팀 만드는 일을 맡기는 플러그인이 있습니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '역할 파일과 스킬을 매번 손으로 만들 필요는 없습니다. 제가 공개한 하네스 플러그인은 「하네스 구성해줘」라는 요청을 받으면 내 일에 맞는 에이전트와 스킬을 만들어 줍니다. 2026년 11월 29일 기준으로 버전은 2.1.0이고, GitHub에서 별 9.4천 개를 받았습니다. 실습 4에서 설치해 봅니다.\n[출처] revfactory/harness 공개 저장소 README·CHANGELOG(2.1.0)와 GitHub 저장소 정보, ' + CHK + ' · 실습 4 실행 캡처, 2026-11-29',
    setup(el) {
      // 이미지 왼쪽은 빈 벽이므로 오른쪽 끝에 맞춰(pos 100%) 노트북과 손이 판 안에 다 들어오게 한다
      this.ph = K.photo(el, 'assets/gen/c4_plugin.webp', { x: 780, y: 0, w: 1140, h: 1080, r: '56px 0 0 56px', pos: '100% 50%' });
      this.hd = K.headline(el, '팀 만드는 일을<br>맡기는 플러그인이<br>있습니다', { x: 120, y: 244, w: 640, size: 70, lh: 1.2 });
      this.who = K.text(el, '<b style="color:var(--fg);font-weight:800">하네스 플러그인</b><span style="margin:0 .35em;color:var(--fg3)">·</span>발표자가 공개', { x: 122, y: 528, size: 38, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.st = K.card(el, { x: 120, y: 634, w: 600, h: 200, pad: 0, r: 32, shadow: 1, bg: '#FFFFFF' });
      const col = (x, lab, val) => K.text(el, `<div style="font-size:28px;font-weight:700;color:var(--fg2);letter-spacing:-0.02em">${lab}</div><div class="num" style="font-size:72px;font-weight:800;letter-spacing:-0.045em;line-height:1.1;margin-top:8px;color:var(--fg);white-space:nowrap">${val}</div>`, { x, y: 670 });
      this.c1 = col(166, '버전', '2.1.0');
      this.c2 = col(452, 'GitHub 별', '<span class="v">9.4</span>천<span style="font-size:40px;font-weight:750;margin-left:.18em">개</span>');
      this.v2 = this.c2.querySelector('.v');
      this.sep = h('div', 'a', el); css(this.sep, { left: '420px', top: '670px', width: '2px', height: '128px', background: 'var(--line)' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.hd.render(t, 0.5);
      K.rise(this.who, t, 0.95, { y: 20 });
      K.rise(this.st, t, 1.15, { from: 0.96, blur: 0, y: 30 });
      this.sep.style.opacity = prog(t, 1.35, 0.3).toFixed(3);
      K.rise(this.c1, t, 1.3, { y: 16, blur: 0 });
      K.rise(this.c2, t, 1.38, { y: 16, blur: 0 });
      K.counter(this.v2, t, 1.38, 0.9, 9.4, { decimals: 1 });
    },
  });

  // 2. flow · 흰 바탕. 여덟 단계를 세 묶음으로 보인다. 에이전트 쪽 옅은 색(--agent-soft) 화살표 띠(꺾쇠 모양) 셋이 왼쪽부터 차례로 드러나며 이어진다.
  //    플러그인(에이전트)이 하는 일이므로 띠 안 왼쪽에 에이전트 색 원과 흰 아이콘(돋보기·문서·재생)을 두고, 그 오른쪽에 단계 범위(보조 글자색)와 묶음 이름(64px).
  //    그 아래 카드에 그 묶음에서 하는 일 한 줄(36px), 맨 아래 단계 이름(보조 글자색). 세 묶음은 같은 색
  DECK.slide({
    id: 'c4-eight-steps', title: '플러그인은 일을 보고, 파일을 만들고, 돌려 보며 고칩니다', chapter: CH, layout: 'flow', theme: 'white',
    notes: '플러그인은 여덟 단계를 거치는데, 크게 셋으로 묶으면 이렇습니다. 먼저 폴더에 이미 무엇이 있는지 보고 내 일을 분석해 팀 구조를 정합니다. 이때 처리 순서와 확인 기준을 미리 정해 둘 수 있는지, 에이전트끼리 주고받아야 하는지, 결과만 한 번 받으면 되는지를 봅니다. 그다음 역할 파일과 스킬을 쓰고 실행 순서를 정합니다. 마지막으로 실제로 돌려 검증하고, 쓰면서 나온 문제를 반영해 고칩니다. 이 마지막 단계는 6장에서 다시 봅니다.\n[출처] revfactory/harness 「skills/harness/SKILL.md」·「README_KO.md」(2.1.0), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '플러그인은 일을 보고, 파일을 만들고, 돌려 보며 고칩니다', { x: 120, y: 92, size: 72 });
      const G = [
        ['0~2단계', '일 보기', '지금 폴더와 내 일을 보고<br>팀 구조를 정함', [['0', '현재 상태 점검'], ['1', '분야와 작업 분석'], ['2', '팀 구조 설계']], 'search'],
        ['3~5단계', '파일 만들기', '역할 파일과 스킬을 쓰고<br>실행 순서를 정함', [['3', '역할 파일 작성'], ['4', '스킬 작성'], ['5', '실행 순서 정하기']], 'file'],
        ['6~7단계', '돌려 보고 고치기', '실제로 돌려 확인하고,<br>쓰면서 나온 문제를 반영함', [['6', '검증과 테스트'], ['7', '운영하며 고치기']], 'play'],
      ];
      // 띠: 폭 W, 끝의 뾰족한 부분 D. 둘째 띠부터 왼쪽이 앞 띠의 끝 모양대로 파여 있어 셋이 이어져 보인다. 모서리는 같은 색 굵은 선(둥근 이음)으로 둥글린다.
      // 띠 안: 왼쪽 CL 에서 지름 CD 의 원, 그 오른쪽 TX 에 글자. 띠 폭(WS)은 이름 길이에 맞춰 조금씩 다르게 해, 가장 긴 이름(돌려 보고 고치기)도 끝의 뾰족한 부분에 닿지 않게 한다
      const WS = [550, 565, 610], D = 50, HH = 190, Y0 = 316, GAP = 30, SW = 20, CHH = 200, CL = 54, CD = 84, TX = CL + CD + 22;
      let nx = 120;
      this.groups = G.map(([rng, name, line, steps, ico], i) => {
        const W = WS[i], x = nx;
        nx += W - D + GAP;
        const band = h('div', 'a', el);
        css(band, { left: x + 'px', top: Y0 + 'px', width: W + 'px', height: HH + 'px' });
        const sv = s('svg', { width: W, height: HH, viewBox: `0 0 ${W} ${HH}` }, band);
        css(sv, { position: 'absolute', left: 0, top: 0, overflow: 'visible' });
        const k = SW / 2, m = HH / 2;
        const pts = [[k, k], [W - D, k], [W - k, m], [W - D, HH - k], [k, HH - k]];
        if (i) pts.push([D, m]);
        s('path', { d: 'M' + pts.map(p => p.join(',')).join(' L') + ' Z', fill: 'var(--agent-soft)', stroke: 'var(--agent-soft)', 'stroke-width': SW, 'stroke-linejoin': 'round' }, sv);
        // 단계 범위는 이름 위에 두고, 이름 줄을 띠의 세로 가운데(뾰족한 끝이 가장 넓은 높이)에 맞춘다
        const rngEl = K.text(band, rng, { x: TX, y: 0, size: 28, weight: 700, ls: -0.01, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
        const nameEl = K.text(band, name, { x: TX, y: 0, size: 64, weight: 800, ls: -0.045, lh: 1.15, color: 'var(--fg)', style: { whiteSpace: 'nowrap' } });
        const ny = Math.round(m - nameEl.offsetHeight / 2 + 14);
        nameEl.style.top = ny + 'px';
        rngEl.style.top = Math.round(ny - rngEl.offsetHeight + 4) + 'px';
        const dot = disc(el, x + CL + CD / 2, Y0 + m, CD, 'var(--agent)', K.icon(ico, { size: 42, color: '#fff', stroke: 2.6 }));
        // 카드는 띠의 곧은 부분과 같은 폭. 카드 글자와 단계 이름을 원의 왼쪽 끝과 같은 세로줄에 맞춘다
        const cx = x, cy = Y0 + HH + 44, CW = W - D;
        const card = K.card(el, { x: cx, y: cy, w: CW, h: CHH, pad: 0, r: 30, shadow: 0,
          html: `<div style="display:flex;align-items:center;height:100%;padding:0 ${CL}px;font-size:36px;font-weight:700;letter-spacing:-0.035em;line-height:1.38">${line}</div>` });
        const st = K.text(el, steps.map(([n, nm]) => `<div><span class="num" style="display:inline-block;width:1.2em;color:var(--fg);font-weight:800">${n}</span>${nm}</div>`).join(''),
          { x: cx + CL, y: cy + CHH + 34, size: 30, weight: 600, lh: 1.5, ls: -0.02, color: 'var(--fg2)' });
        return { band, dot, card, st };
      });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.groups.forEach((g, i) => {
        const st = 0.5 + i * 0.42;
        K.wipe(g.band, t, st, { dir: 'left', dur: 0.55 });
        K.pop(g.dot, t, st + 0.12);
        K.rise(g.card, t, st + 0.25, { from: 0.97, blur: 0, y: 30 });
        K.rise(g.st, t, st + 0.4, { y: 18 });
      });
    },
  });

  // 3. scene · 살구색. 판을 오른쪽 위 모서리에 붙여(전체 높이가 아님) 그 아래에 평가 담당이 찾은 결함을 흰 카드로 두고, 화면 속 오른쪽 창과 짧은 점선으로 잇는다.
  //    왼쪽 열은 제목, 사례 칩(아이콘 없음. 출처 배지로 읽히지 않게), 혼자·셋이서 비교(숫자 크게), 그 바로 아래 글쓴이가 적은 결과 한 줄.
  //    강조 클릭 없음
  DECK.slide({
    id: 'c4-pge', title: '계획하고, 만들고, 평가하는 셋을 뒀습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: 'Anthropic은 2026년 3월에 계획, 생성, 평가를 맡는 세 에이전트로 2D 게임 제작 도구를 만든 기록을 공개했습니다. 혼자 하면 20분에 9달러가 들었고, 셋이 하면 6시간에 200달러가 들었습니다. 두 실행 모두 같은 모델을 썼습니다. 글쓴이는 비용이 20배 넘게 들었지만 결과물의 차이는 바로 보였다고 썼습니다. 평가 담당은 영역을 채워야 할 도구가 드래그한 시작점과 끝점에만 칠하는 결함을 찾아냈습니다.\n[출처] ' + HARNESS + ', ' + CHK,
    setup(el) {
      // 원본에서 세 창이 있는 오른쪽 영역(x 400~1536)만 판 폭에 맞춘다
      this.pl = plate(el, 'assets/gen/c4_pge.webp', { x: 820, y: 0, w: 1100, h: 760, r: '0 0 0 56px', crop: { x: 400, y: 100, w: 1136 } });
      this.hd = K.headline(el, '계획하고, 만들고,<br>평가하는 셋을 뒀습니다', { x: 120, y: 110, w: 680, size: 66, lh: 1.2 });
      this.src = K.chip(el, 'Anthropic · 2D 게임 제작 도구 만들기', { x: 120, y: 300, size: 30, bg: 'var(--card)', color: 'var(--fg2)', shadow: false, style: { fontWeight: 650, display: 'inline-flex', alignItems: 'center', padding: '.42em 1em' } });
      const dots = n => `<span style="display:inline-flex;gap:6px;width:72px">${Array.from({ length: n }, () => '<span style="width:20px;height:20px;border-radius:50%;background:var(--agent)"></span>').join('')}</span>`;
      const row = (y, n, lab, a, b) => K.text(el, `<span style="display:flex;align-items:center;gap:14px;width:230px;font-size:36px;font-weight:750;color:var(--fg2)">${dots(n)}${lab}</span><span class="num" style="width:200px">${a}</span><span class="num">${b}</span>`,
        { x: 120, y, size: 68, weight: 800, ls: -0.045, lh: 1.1, style: { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' } });
      const u = s => `<span style="font-size:.56em;font-weight:750;margin-left:.06em">${s}</span>`;
      this.r1 = row(420, 1, '혼자', '20' + u('분'), '9' + u('달러'));
      this.rl = h('div', 'rule', el); css(this.rl, { left: '120px', top: '532px', width: '660px', transformOrigin: '0 50%' });
      this.r2 = row(560, 3, '셋이서', '6' + u('시간'), '200' + u('달러'));
      // 글쓴이가 적은 결과: 셋이서 행 바로 아래에 붙여 비용과 결과를 한 묶음으로 읽히게 한다
      this.res = K.text(el, '비용은 <b style="font-weight:800">20배</b> 넘게 들었지만<br>결과물의 품질 차이가 바로 보였음', { x: 122, y: 672, w: 680, size: 36, weight: 600, lh: 1.4, ls: -0.03, color: 'var(--fg)' });
      // 결함 카드: 판 아래, 화면 속 오른쪽 창(평가 칸) 쪽에 둔다
      this.find = K.card(el, { x: 900, y: 806, w: 900, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF',
        html: `<div style="display:flex;align-items:center;gap:28px;padding:30px 40px">${`<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;background:var(--warn)">${K.icon('x', { size: 38, color: '#fff', stroke: 3 })}</span>`}<span style="font-size:36px;font-weight:750;letter-spacing:-0.035em;line-height:1.4">채우기 도구가 드래그한 시작점과 끝점에만<br>칠하는 결함을 평가 담당이 찾아냄</span></div>` });
      const sv = K.svg(el);
      this.conn = K.path(sv, 'M1702,800 L1702,650', { stroke: 'var(--fg2)', width: 4, dash: '2 12' });
      this.cdot = disc(el, 1702, 642, 18, 'var(--fg2)', '', true, false);
    },
    render(t, S) {
      this.pl.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.07, dx: -40, settle: 2.4 });
      this.hd.render(t, 0.45);
      K.pop(this.src, t, 0.9);
      K.rise(this.r1, t, 1.1, { y: 20 });
      this.rl.style.transform = `scaleX(${prog(t, 1.2, 0.5, ease.swift).toFixed(4)})`;
      K.rise(this.r2, t, 1.28, { y: 20 });
      K.rise(this.res, t, 1.48, { y: 16 });
      K.rise(this.find, t, 1.6, { from: 0.97, blur: 0, y: 30 });
      this.conn.render(t, 1.95, 0.35);
      K.pop(this.cdot, t, 2.2);
      this.conn.el.style.opacity = prog(t, 1.95, 0.01).toFixed(3);
    },
  });

  // 4. grid-cards · 2×2 카드(너비를 엇갈리게: 위 줄 넓은 카드-좁은 카드, 아래 줄 좁은 카드-넓은 카드). 카드마다 번호와 제목의 네 낱말(역할·권한·횟수·파일),
  //    굵은 한 줄, 뜻을 그린 그림(갈라진 화살표, 눈 모양, 3이 든 고리와 사람, 겹친 문서에 가위표)
  DECK.slide({
    id: 'c4-four-rules', title: '나눌 때는 역할, 권한, 횟수, 파일을 정해 둡니다', chapter: CH, layout: 'grid-cards', theme: 'white',
    notes: '나눌 때 지키는 규칙은 네 가지입니다. 만드는 쪽과 판단하는 쪽을 나누고, 판단하는 쪽에는 파일을 고칠 권한을 주지 않습니다. 고치는 순간 판단하는 쪽도 만드는 쪽이 되기 때문입니다. 고치고 다시 검토하는 횟수에는 상한을 두고, 넘으면 사람이 봅니다. 그리고 같은 파일을 두 에이전트가 동시에 고치면 한쪽이 다른 쪽을 덮어씁니다.\n[출처] ' + HARNESS + ' · ' + TEAMS + ', ' + CHK + ' · 『하네스 엔지니어링 with 클로드 코드』 11~14장(발표자의 기존 강의 자료 요약, 2026-10-28)',
    setup(el) {
      this.hd = K.headline(el, '나눌 때는 역할, 권한, 횟수, 파일을 정해 둡니다', { x: 120, y: 92, size: 72 });
      const Y1 = 236, Y2 = 616, HH = 350;
      const box = [[120, Y1, 960], [1110, Y1, 690], [120, Y2, 690], [840, Y2, 960]];
      const kw = ['역할', '권한', '횟수', '파일'];
      const txt = ['만드는 쪽과<br>판단하는 쪽을 나눕니다', '판단하는 쪽에는<br>고칠 권한을 주지 않습니다', '다시 시도할 횟수를 정하고,<br>넘으면 사람에게 넘깁니다', '같은 파일을 둘이<br>동시에 고치지 않습니다'];
      this.cards4 = box.map(([x, y, w], i) => {
        const wide = w > 800;
        const card = K.card(el, { x, y, w, h: HH, pad: 0, r: 36, shadow: 0 });
        const kick = K.text(el, `<span style="display:inline-flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:50%;background:var(--fg);color:#fff;font-size:28px;font-weight:800">${i + 1}</span><span>${kw[i]}</span>`,
          { x: x + 44, y: y + 44, size: 32, weight: 750, ls: -0.03, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'center', gap: '16px' } });
        const line = K.text(el, txt[i], { x: x + 44, y: y + (wide ? 150 : 196), w: wide ? 560 : w - 88, size: 44, weight: 800, lh: 1.3, ls: -0.04 });
        return { card, kick, line, art: [] };
      });
      const A = this.cards4;
      const sv = K.svg(el);   // 카드 뒤에 깔리지 않게 카드를 만든 뒤에 만든다
      // 1 역할: 한 점에서 갈라진 화살표 → 만드는 쪽(연필)과 판단하는 쪽(눈) 두 에이전트
      A[0].art.push(disc(el, 730, 415, 22, 'var(--fg2)', '', true, false));
      A[0].lines = [K.path(sv, 'M742,415 L800,415 C852,415 858,335 914,335', { stroke: 'var(--fg2)', width: 5, arrow: 18 }), K.path(sv, 'M800,415 C852,415 858,495 914,495', { stroke: 'var(--fg2)', width: 5, arrow: 18 })];
      A[0].art.push(disc(el, 975, 335, 96, 'var(--agent)', K.icon('edit', { size: 46, color: '#fff' })), disc(el, 975, 495, 96, 'var(--agent)', eye(48, '#fff')));
      // 2 권한: 눈 모양(읽기만)
      A[1].art.push(disc(el, 1690, 330, 124, '#FFFFFF', eye(70, 'var(--fg)', 2)));
      // 3 횟수: 3이 든 고리 → 사람(둥근 네모)
      A[2].art.push(disc(el, 590, 704, 104, '#FFFFFF', '<span class="num" style="font-size:52px;font-weight:800;letter-spacing:-0.04em">3</span>'));
      A[2].lines = [K.path(sv, 'M590,640 A64,64 0 1 1 534,672', { stroke: 'var(--fg2)', width: 5, arrow: 16 }), K.path(sv, 'M666,704 L708,704', { stroke: 'var(--fg2)', width: 5, arrow: 16 })];
      A[2].art.push(disc(el, 752, 704, 68, 'var(--human)', K.icon('user', { size: 36, color: '#fff' }), false));
      // 4 파일: 겹친 문서 두 장에 가위표
      const doc = (x, y) => { const d = h('div', 'a', el, bar(84, { h: 12, c: 'var(--fg2)', op: 0.6 }) + bar(110, { mt: 14 }) + bar(96, { mt: 12 }) + bar(104, { mt: 12 })); css(d, { left: x + 'px', top: y + 'px', width: '150px', height: '190px', background: '#FFFFFF', borderRadius: '18px', padding: '26px 22px', boxSizing: 'border-box', boxShadow: 'var(--shadow-1)' }); return d; };
      A[3].art.push(doc(1470, 676), doc(1560, 720), disc(el, 1712, 712, 76, 'var(--warn)', K.icon('x', { size: 40, color: '#fff', stroke: 3 })));
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cards4.forEach((c, i) => {
        const st = 0.45 + i * 0.16;
        K.rise(c.card, t, st, { from: 0.96, blur: 0, y: 40 });
        K.rise(c.kick, t, st + 0.12, { y: 16, blur: 0 });
        K.rise(c.line, t, st + 0.2, { y: 18 });
        c.art.forEach((a, j) => K.pop(a, t, st + 0.3 + j * 0.08));
        (c.lines || []).forEach((l, j) => l.render(t, st + 0.35 + j * 0.06, 0.45));
      });
    },
  });

  // 5. node-graph · 앞 장(위쪽 제목 + 카드 격자)과 다르게 제목을 왼쪽 열에 세 줄로 세우고, 오른쪽에 리더 → 보안·성능·테스트 나무를 크게 둔다.
  //    아래 셋은 흰 카드로 키워 굵은 선으로 잇고, 카드 안에 에이전트 원·이름·찾는 것 한 줄. 도식 아래에 보조 한 줄
  DECK.slide({
    id: 'c4-three-views', title: '검토는 보안, 성능, 테스트로 나눠 맡길 수 있습니다', chapter: CH, layout: 'node-graph', theme: 'paper',
    notes: '검토도 나눠 맡길 수 있습니다. 클로드 코드 공식 문서는 코드 검토를 예로 듭니다. 검토하는 에이전트가 하나면 한 가지 종류의 문제만 보기 쉬워서, 보안, 성능, 테스트를 각각 맡는 셋으로 나눕니다. 셋에게 일을 나눠 주는 쪽을 리더라고 부르겠습니다. 논문 검토라면 방법, 통계, 문헌을 나눠 볼 수 있습니다.\n[출처] ' + TEAMS + ', ' + CHK,
    setup(el) {
      const RX = 800, CW = 300, CG = 50, CY = 540, CHH = 320, LX = RX + (3 * CW + 2 * CG) / 2, LY = 300, LD = 160;
      const sv = K.svg(el);   // 선은 카드 뒤에 깔린다
      this.links = [0, 1, 2].map(i => K.link(sv, [LX, LY + LD / 2 + 8], [RX + i * (CW + CG) + CW / 2, CY - 2], { vertical: true, stroke: 'var(--fg3)', width: 7 }));
      const kids = [['shield', '보안', '보안에<br>미치는 영향'], ['clock', '성능', '성능에<br>미치는 영향'], ['check', '테스트', '테스트가<br>충분한지']];
      this.cards = kids.map(([ico, nm, ln], i) => {
        const x = RX + i * (CW + CG);
        const card = K.card(el, { x, y: CY, w: CW, h: CHH, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF' });
        const dot = disc(el, x + 36 + 46, CY + 36 + 46, 92, 'var(--agent)', K.icon(ico, { size: 46, color: '#fff' }));
        const tx = K.text(el, `<div style="font-size:52px;font-weight:800;letter-spacing:-0.04em;line-height:1.15">${nm}</div><div style="font-size:32px;font-weight:600;color:var(--fg2);letter-spacing:-0.025em;line-height:1.4;margin-top:12px">${ln}</div>`, { x: x + 36, y: CY + 150 });
        return { card, dot, tx };
      });
      this.lead = K.node(el, { x: LX, y: LY, size: LD, kind: 'agent', icon: K.icon('team', { size: 76, color: '#fff' }), label: '리더', labelSize: 52, sub: '일을 나눠 주는 에이전트', subSize: 30, side: 'right' });
      this.note = K.text(el, '검토를 에이전트 하나가 하면 한 종류의 문제만 보기 쉽습니다', { x: RX, y: CY + CHH + 44, size: 32, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 왼쪽 제목은 오른쪽 도식(리더 위 끝 ~ 보조 줄 아래 끝)과 같은 세로 가운데에 둔다
      this.hd = K.headline(el, '검토는 보안, 성능,<br>테스트로 나눠<br>맡길 수 있습니다', { x: 120, y: 0, w: 640, size: 76, lh: 1.18 });
      const top = LY - LD / 2, bot = CY + CHH + 44 + this.note.offsetHeight;
      this.hd.el.style.top = Math.round((top + bot) / 2 - this.hd.el.offsetHeight / 2) + 'px';
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.lead.render(t, 0.5);
      this.links.forEach((l, i) => l.render(t, 0.8 + i * 0.06, 0.45));
      this.cards.forEach((c, i) => {
        const st = 1.0 + i * 0.1;
        K.rise(c.card, t, st, { from: 0.96, blur: 0, y: 30 });
        K.pop(c.dot, t, st + 0.15);
        K.rise(c.tx, t, st + 0.2, { y: 16 });
      });
      K.rise(this.note, t, 1.65, { y: 14 });
    },
  });

  // 6. timeline · 흰 바탕. 위쪽 가장자리에 닿는 가로로 긴 장면 판(화면 폭 전체, 아래 두 모서리만 둥글게). 판 아래에 제목 한 줄.
  //    시간축은 대화마다 끊긴 옅은 띠 두 개다: 짧은 띠 「첫 대화」(점 하나), 긴 띠 「다음 대화」(점 셋, 사이에 작은 화살표). 대화가 바뀌면 띠가 끊겨 앞 대화의 내용이 이어지지 않음을 모양으로 보인다.
  //    점 넷은 모두 에이전트 색이고 왼쪽부터 켜진다. 긴 띠 위의 낮은 호는 넷째 점에서 둘째 점으로 돌아간다(다음 대화마다 되풀이). 맨 아래 회색 한 줄.
  //    화면의 새 낱말은 진행 기록과 기능 목록 둘뿐이다(실행 스크립트와 저장 기록은 노트에만). 점 아래 설명은 32px
  DECK.slide({
    id: 'c4-sessions', title: '새 대화는 진행 기록 파일을 읽고 시작했습니다', chapter: CH, layout: 'timeline', theme: 'white',
    notes: '여러 대화에 걸쳐 일을 나누는 방법도 있습니다. 새 대화에는 앞 대화의 내용이 들어 있지 않습니다. Anthropic은 2025년 11월 글에서, 첫 대화의 준비 담당이 실행 스크립트, 진행 기록, 기능 목록, 첫 저장 기록을 만들게 했다고 적었습니다. 저장 기록은 git이라는 도구에 남기는 변경 기록입니다. 그다음 대화부터는 진행 기록과 저장 기록을 읽고 기능 하나만 만들고, 시험을 통과해야 목록에 통과로 표시하게 했습니다. 기능 목록은 처음에 모두 통과 못 함으로 적어 두었습니다. 이렇게 하기 전에는 일이 끝나지 않았는데 끝났다고 선언하는 실패가 있었다고 적었습니다.\n[출처] Anthropic 「Effective harnesses for long-running agents」(2025-11-26), ' + CHK,
    setup(el) {
      // 원본의 가로 전체(y 318~638: 노트북 화면의 두 창, 화분, 창문)를 판 폭에 맞춘다
      this.pl = plate(el, 'assets/gen/c4_sessions.webp', { x: 0, y: 0, w: 1920, h: 400, r: '0 0 56px 56px', crop: { x: 0, y: 318, w: 1536 } });
      this.hd = K.headline(el, '새 대화는 진행 기록 파일을 읽고 시작했습니다', { x: 120, y: 446, size: 72 });
      const BY = 712, BH = 104, A = [120, 600], B = [680, 1800], XS = [436, 1010, 1340, 1670], DD = 80;
      // 대화마다 끊긴 띠 두 개(옅은 회색). 띠 왼쪽 안에 대화 이름
      this.bands = [A, B].map(([x0, x1]) => { const b = h('div', 'a', el); css(b, { left: x0 + 'px', top: BY - BH / 2 + 'px', width: x1 - x0 + 'px', height: BH + 'px', borderRadius: BH / 2 + 'px', background: 'var(--card)' }); return b; });
      this.names = [['첫 대화', A[0]], ['다음 대화', B[0]]].map(([t2, x]) => { const e = K.text(el, t2, { x: x + 44, y: 0, size: 38, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } }); e.style.top = Math.round(BY - e.offsetHeight / 2) + 'px'; return e; });
      const sv = K.svg(el);
      // 다음 대화 띠 안의 순서(둘째 → 셋째 → 넷째 점)
      this.seq = [[1, 2], [2, 3]].map(([a, b]) => K.path(sv, `M${XS[a] + DD / 2 + 26},${BY} L${XS[b] - DD / 2 - 26},${BY}`, { stroke: 'var(--fg3)', width: 5, arrow: 14 }));
      const D = [['file', '진행 기록과<br>기능 목록을 만듦'], ['book', '진행 기록을<br>읽고 시작'], ['edit', '기능 하나만<br>골라 만듦'], ['check', '시험해 통과하면<br>목록에 표시하고<br>기록을 남김']];
      this.pts = D.map(([ico, txt], i) => {
        const x = XS[i];
        const n = disc(el, x, BY, DD, 'var(--agent)', K.icon(ico, { size: 40, color: '#fff' }));
        const tx = K.text(el, txt, { x: 0, y: BY + BH / 2 + 30, size: 32, weight: 600, lh: 1.42, ls: -0.025, color: 'var(--fg2)', style: { textAlign: 'center', whiteSpace: 'nowrap' } });
        tx.style.left = Math.round(x - tx.offsetWidth / 2) + 'px';
        return { n, tx };
      });
      // 넷째 점에서 둘째 점으로 돌아가는 낮은 호(띠 위)
      this.loop = K.path(sv, `M${XS[3]},${BY - DD / 2 - 12} C${XS[3]},${BY - 112} ${XS[1]},${BY - 112} ${XS[1]},${BY - DD / 2 - 14}`, { stroke: 'var(--agent)', width: 5, arrow: 18 });
      this.foot = K.text(el, 'Anthropic이 claude.ai를 본뜬 앱을 만들 때 기능 목록은 200개가 넘었고, 처음에는 모두 「통과 못 함」으로 적어 두었습니다', { x: 122, y: 966, size: 30, weight: 600, ls: -0.02, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'down', dur: 0.9, zoom: 1.06, dy: -30, settle: 2.4 });
      this.hd.render(t, 0.4);
      // 첫 대화 띠와 점 → 다음 대화 띠와 점 셋이 차례로
      K.wipe(this.bands[0], t, 0.85, { dir: 'left', dur: 0.5, r: 52 });
      K.rise(this.names[0], t, 0.95, { y: 12 });
      K.pop(this.pts[0].n, t, 1.05);
      K.rise(this.pts[0].tx, t, 1.15, { y: 16 });
      K.wipe(this.bands[1], t, 1.3, { dir: 'left', dur: 0.7, r: 52 });
      K.rise(this.names[1], t, 1.4, { y: 12 });
      [1, 2, 3].forEach((i, j) => {
        const st = 1.55 + j * 0.28;
        K.pop(this.pts[i].n, t, st);
        K.rise(this.pts[i].tx, t, st + 0.1, { y: 16 });
        if (j) this.seq[j - 1].render(t, st - 0.16, 0.22);
      });
      this.loop.render(t, 2.45, 0.6);
      K.rise(this.foot, t, 2.7, { y: 14 });
    },
  });

  // 7. table · 위쪽 제목 + 화면 세로 가운데의 흰 카드에 세 열 표, 두 행(서브에이전트, 에이전트 팀 기능). 방법 이름 44px 굵게, 설명 36px.
  //    이름 앞에 누가 조율하는지 보이는 작은 그림(지금 대화가 하나에게 맡기고 돌려받음 / 리더와 서로 이어진 팀원). 상태는 회색 칩과 경고 색 칩(꺼진 스위치).
  //    강조: 「에이전트 팀 기능」 행에 테두리, 첫 행은 흐리게
  DECK.slide({
    id: 'c4-ways', title: '나눠 맡기는 방법에 따라 조율하는 쪽이 다릅니다', chapter: CH, layout: 'table', theme: 'paper', steps: 1,
    notes: '2026년 11월 문서 기준으로, 클로드 코드 안에서 나눠 맡기는 방법은 여러 가지입니다. 공식 문서는 고를 때 누가 조율하는지, 일하는 쪽끼리 말해야 하는지, 같은 파일을 건드리는지를 보라고 합니다. 가장 기본은 오늘 본 서브에이전트입니다. 지금 대화가 일을 맡기고 요약을 받습니다. 하네스 플러그인이 만드는 팀도 역할 파일로 만든 서브에이전트입니다.\n[강조] 에이전트 팀 기능은 리더가 작업 목록과 메시지로 팀원을 조율하고 팀원끼리도 직접 대화하는데, 실험 기능이라 기본으로 꺼져 있습니다. 팀원들의 작업 폴더를 따로 나누지 않으므로, 같은 파일을 건드리지 않게 파일을 나눠 맡겨야 합니다. 동적 워크플로는 클로드가 쓴 스크립트가 많은 서브에이전트를 한꺼번에 돌리고, /batch는 큰 변경을 여러 서브에이전트에게 나눠 줍니다. 공식 문서는 이 밖에도 백그라운드 세션을 한 화면에서 보는 방법과 웹의 프로젝트까지 다섯 가지를 비교합니다.\n[출처] ' + PARALLEL + '·「Orchestrate teams of Claude Code sessions」·「Orchestrate subagents at scale with dynamic workflows」, ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '나눠 맡기는 방법에 따라 조율하는 쪽이 다릅니다', { x: 120, y: 92, size: 72 });
      const X = 120, W = 1680, C1 = 56, CN = 216, C2 = 640, C3 = 1240, HEAD = 96;
      this.card = K.card(el, { x: X, y: 0, w: W, h: 400, pad: 0, r: 40, shadow: 2, bg: '#FFFFFF' });
      const chip = (html, bg, col) => `<span style="display:inline-flex;align-items:center;gap:14px;background:${bg};color:${col};border-radius:999px;padding:12px 28px;font-size:32px;font-weight:750;letter-spacing:-0.02em;white-space:nowrap">${html}</span>`;
      const rows = [
        ['서브에이전트', '지금 대화가 맡기고 요약을 받음', chip('기본 기능', '#F0EEE9', 'var(--fg2)')],
        ['에이전트 팀 기능', '리더가 작업 목록과 메시지로 조율,<br>팀원끼리도 대화', chip(toggle(false, 'var(--warn-text)', 50) + '실험 기능, 기본 꺼짐', 'rgba(224,54,76,.10)', 'var(--warn-text)')],
      ];
      // 칸의 높이를 먼저 재서 카드를 제목 아래 영역의 세로 가운데에 둔다
      const made = rows.map(([a, b, c]) => ({
        ca: K.text(el, a, { x: X + CN, y: 0, size: 44, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } }),
        cb: K.text(el, b, { x: X + C2, y: 0, w: C3 - C2 - 40, size: 36, weight: 600, lh: 1.42, ls: -0.03 }),
        cc: K.text(el, c, { x: X + C3, y: 0 }),
      }));
      const RH = made.map(m => Math.max(m.ca.offsetHeight, m.cb.offsetHeight, m.cc.offsetHeight, 112) + 92);
      const CHh = HEAD + RH[0] + RH[1] + 8, Y = Math.round(600 - CHh / 2);
      css(this.card, { top: Y + 'px', height: CHh + 'px' });
      this.head = [['방법', C1], ['누가 조율하나', C2], ['상태', C3]].map(([s2, c]) => K.text(el, s2, { x: X + c, y: Y + 38, size: 26, weight: 700, color: 'var(--fg2)' }));
      const sv = K.svg(el);
      const L = { stroke: 'var(--fg3)', width: 4 };
      let y = Y + HEAD;
      this.rows2 = made.map((m, i) => {
        const rh = RH[i], cy = y + rh / 2;
        const rl = h('div', 'rule', el);
        css(rl, { left: X + 40 + 'px', top: y + 'px', width: W - 80 + 'px', transformOrigin: '0 50%' });
        [m.ca, m.cb, m.cc].forEach(e => { e.style.top = Math.round(cy - e.offsetHeight / 2) + 'px'; });
        // 누가 조율하는지 보이는 작은 그림. 원은 모두 에이전트
        const px = X + C1;
        let parts;
        if (i === 0) {
          parts = [disc(el, px + 28, cy, 56, 'var(--agent)', '', true, false), K.path(sv, `M${px + 66},${cy - 13} L${px + 112},${cy - 13}`, { ...L, arrow: 12 }), disc(el, px + 132, cy, 30, 'var(--agent)', '', true, false), K.path(sv, `M${px + 112},${cy + 13} L${px + 66},${cy + 13}`, { ...L, arrow: 12 })];
        } else {
          const A = [px + 72, cy - 34], B = [px + 22, cy + 32], C = [px + 122, cy + 32];
          const seg = (p, q, r0, r1) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return K.path(sv, `M${p[0] + dx * r0 / l},${p[1] + dy * r0 / l} L${q[0] - dx * r1 / l},${q[1] - dy * r1 / l}`, L); };
          parts = [disc(el, A[0], A[1], 46, 'var(--agent)', '', true, false), disc(el, B[0], B[1], 34, 'var(--agent)', '', true, false), disc(el, C[0], C[1], 34, 'var(--agent)', '', true, false), seg(A, B, 27, 21), seg(A, C, 27, 21), seg(B, C, 21, 21)];
        }
        const top = y;
        y += rh;
        return { rl, ...m, parts, top, rh };
      });
      const r = this.rows2[1];
      this.fc = K.focus(el, { x: X + 22, y: r.top + 12, w: W - 44, h: r.rh - 22, pad: 0, r: 28 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.45, { from: 0.97, blur: 0, y: 40 });
      this.head.forEach((e, i) => K.rise(e, t, 0.7 + i * 0.05, { y: 12, blur: 0 }));
      this.rows2.forEach((r, i) => {
        const st = 0.9 + i * 0.3;
        r.rl.style.transform = `scaleX(${prog(t, st - 0.06, 0.5, ease.swift).toFixed(4)})`;
        r.parts.forEach((p, j) => { const at = st + j * 0.06; if (p.render) p.render(t, at + 0.1, 0.3); else K.pop(p, t, at, { f: 2.8, z: 0.6 }); });
        K.rise(r.ca, t, st + 0.05, { y: 18 });
        K.rise(r.cb, t, st + 0.12, { y: 18 });
        K.rise(r.cc, t, st + 0.2, { y: 18 });
      });
      const e = prog(S(1), 0, 0.45, ease.swift);
      const r0 = this.rows2[0];
      K.dim([r0.ca, r0.cb, r0.cc, ...r0.parts.filter(p => !p.render)], e, 0.3);
      r0.parts.filter(p => p.render).forEach(p => { p.el.style.opacity = lerp(1, 0.3, e).toFixed(3); if (p.head) p.head.style.opacity = (parseFloat(p.head.style.opacity) * lerp(1, 0.3, e)).toFixed(3); });
      this.fc.render(S(1), 0.05);
    },
  });

  // 8. doc · 흰 바탕. 앞 장(위쪽 제목 + 가운데 표)과 다르게 제목을 왼쪽 열에 세 줄로 세우고, 오른쪽에 설정 파일 카드를 크게 둔다.
  //    설정 한 줄은 같은 글자를 세 줄로 나눠 38px로 키우고, 카드가 올라온 뒤 값 "1"이 쳐진다. 머리 줄 오른쪽 끝에 경고 색 칩(꺼진 스위치).
  //    카드 아래 화면 폭의 옅은 판에, 왼쪽은 이름표 붙은 서브에이전트 하나 → 서로 이어진 셋(팀) 그림, 오른쪽은 그 설명 두 줄.
  //    맨 아래 「하네스 플러그인」 회색 라벨과 한 줄
  DECK.slide({
    id: 'c4-teams-flag', title: '클로드 코드의 에이전트 팀 기능은 설정 한 줄로 켭니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '클로드 코드의 에이전트 팀 기능을 써 보고 싶다면 설정 파일에 이 한 줄을 넣어 켭니다. 다만 2026년 11월 기준으로 실험 기능이고, 켜면 클로드가 서브에이전트를 부르면서 이름을 붙인 경우 그 서브에이전트가 팀원으로 실행되어 요청하지 않아도 팀이 만들어질 수 있다고 문서에 적혀 있습니다. 값을 0으로 바꾸면 다시 서브에이전트로 돕니다. 앞에서 본 하네스 플러그인은 이 설정 없이 동작합니다. 오늘 실습도 이 기능을 켜지 않습니다.\n[출처] ' + TEAMS + ', ' + CHK + ' · revfactory/harness 「README_KO.md」(2.1.0)',
    setup(el) {
      const TOP = 150, DX = 680, DW = 1120;
      // 설정 파일 카드: 스토리보드의 설정 한 줄을 같은 글자 그대로 세 줄에 나눈다(JetBrains Mono 38px, 가장 긴 줄 45자 ≈ 1030px)
      const k = w => `<span style="color:var(--fg)">${w}</span>`;
      this.doc = K.doc(el, { x: DX, y: TOP, w: DW, h: 300, name: '.claude/settings.json', nameSize: 30, size: 38, bg: '#FFFFFF', lines: [
        `${k('"env"')}: {`,
        `  ${k('"CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS"')}: <span class="v" style="display:inline-block;width:3ch;color:var(--human-text);font-weight:700;border-radius:6px"></span>`,
        `}`,
      ] });
      css(this.doc.body, { fontFamily: 'var(--mono)', whiteSpace: 'pre', padding: '30px 32px 36px', lineHeight: 1.55, fontVariantLigatures: 'none', letterSpacing: 0 });
      css(this.doc.el.firstChild, { padding: '22px 32px' });
      this.doc.el.style.height = 'auto';
      this.val = this.doc.body.querySelector('.v');
      const docH = this.doc.el.offsetHeight;
      // 경고 색 칩: 설정 카드 머리 줄의 오른쪽 끝
      const tabH = this.doc.el.firstChild.offsetHeight;
      this.chip = K.text(el, `<span style="display:inline-flex;align-items:center;gap:12px;background:rgba(224,54,76,.10);color:var(--warn-text);border-radius:999px;padding:8px 24px 8px 16px">${toggle(false, 'var(--warn-text)', 42)}실험 기능 · 기본 꺼짐</span>`, { x: 0, y: 0, size: 28, weight: 750, style: { whiteSpace: 'nowrap' } });
      css(this.chip, { left: DX + DW - 28 - this.chip.offsetWidth + 'px', top: Math.round(TOP + tabH / 2 - this.chip.offsetHeight / 2) + 'px' });
      // 제목은 설정 카드와 같은 세로 가운데
      this.hd = K.headline(el, '클로드 코드의<br>에이전트 팀 기능은<br>설정 한 줄로 켭니다', { x: 120, y: 0, w: 540, size: 66, lh: 1.2 });
      this.hd.el.style.top = Math.round(TOP + docH / 2 - this.hd.el.offsetHeight / 2) + 'px';
      // 카드 아래 화면 폭의 옅은 판: 왼쪽 그림, 오른쪽 설명 두 줄
      const PY = TOP + docH + 72, PH = 260, MY = PY + PH / 2;
      this.panel = K.card(el, { x: 120, y: PY, w: 1680, h: PH, pad: 0, r: 40, shadow: 0 });
      this.sub = disc(el, 270, MY + 6, 120, 'var(--agent)');
      this.tag = disc(el, 334, MY - 56, 64, '#FFFFFF', `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--fg)" stroke-width="2.2" stroke-linejoin="round"><path d="M3.5 12.2 11.8 3.9H20v8.2l-8.3 8.3z"/><circle cx="15.6" cy="8.4" r="1.6"/></svg>`);
      const sv = K.svg(el);
      this.arr = K.path(sv, `M376,${MY + 6} L486,${MY + 6}`, { stroke: 'var(--fg2)', width: 5, arrow: 18 });
      const T = [[574, MY + 54], [722, MY + 54], [648, MY - 62]];
      this.tl = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => K.path(sv, `M${T[a][0]},${T[a][1]} L${T[b][0]},${T[b][1]}`, { stroke: 'var(--fg2)', width: 4 }));
      this.team = T.map(([x, y]) => disc(el, x, y, 90, 'var(--agent)'));
      this.cons = K.text(el, '켜 두면 클로드가 이름을 붙여 부른 서브에이전트가<br>팀원이 되어, 요청하지 않아도 팀이 생길 수 있습니다', { x: 860, y: 0, w: 900, size: 40, weight: 650, lh: 1.45, ls: -0.035 });
      this.cons.style.top = Math.round(MY - this.cons.offsetHeight / 2) + 'px';
      // 맨 아래: 하네스 플러그인(다른 것임을 회색 라벨로 밝힌다)
      this.l2 = K.text(el, '<span style="flex:none;display:inline-flex;align-items:center;background:#ECEAE5;color:var(--fg2);border-radius:14px;padding:8px 20px;font-size:30px;font-weight:750">하네스 플러그인</span><span>v2는 이 설정 없이 동작합니다</span>',
        { x: 120, y: PY + PH + 58, size: 40, weight: 700, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '22px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.doc.render(t, 0.4, { each: 0.08, y: 50 });
      K.pop(this.chip, t, 0.8);
      // 값 "1"이 쳐진다(칸 폭은 3글자로 고정)
      this.val.textContent = t >= 1.4 ? '"1"' : t >= 1.28 ? '"1' : t >= 1.16 ? '"' : '';
      const hl = prog(t, 1.4, 0.3);
      this.val.style.background = `rgba(220,230,255,${hl.toFixed(3)})`;
      this.val.style.boxShadow = `0 0 0 5px rgba(220,230,255,${hl.toFixed(3)})`;
      K.rise(this.panel, t, 1.5, { from: 0.98, blur: 0, y: 30 });
      K.pop(this.sub, t, 1.7);
      K.pop(this.tag, t, 1.82);
      this.arr.render(t, 1.9, 0.35);
      this.team.forEach((d, i) => K.pop(d, t, 2.05 + i * 0.08));
      this.tl.forEach((l, i) => l.render(t, 2.2 + i * 0.05, 0.3));
      K.rise(this.cons, t, 1.85, { y: 20 });
      K.rise(this.l2, t, 2.5, { y: 16 });
    },
  });

  // 9. terminal · ink. 위 7할은 실습 4의 2단계 터미널(서브에이전트 호출 두 줄, 입력창, 상태 줄, 에이전트 목록 두 줄). 에이전트 목록 두 줄에 옅은 판을 깐다.
  //     제목의 두 낱말을 화면에서 짚을 수 있게 터미널 오른쪽 빈 자리에 라벨 칩 「입력창」「일하는 에이전트」를 두고 점선으로 그 줄과 판에 잇는다(sf-terminal 의 라벨 칩).
  //     아래 3할은 흰 띠: 조작 키 한 줄과 작업 목록 상태 세 칩(문서의 글 설명을 옮긴 것, 화면 모양은 그리지 않는다)
  DECK.slide({
    id: 'c4-panel', title: '일하는 에이전트는 입력창 아래에 한 줄씩 나옵니다', chapter: CH, layout: 'terminal', theme: 'ink',
    notes: '실습 4에서 서브에이전트를 부른 화면입니다. 맡긴 서브에이전트가 일하는 동안 입력창 아래에 줄이 하나 생깁니다. 화살표로 골라 Enter를 누르면 그 에이전트의 대화를 열어 볼 수 있습니다. 문서에 따르면 에이전트 팀 기능을 켜면 팀원도 이 자리에 나옵니다. 서브에이전트와 같은 자리에 나오기 때문에 이 줄만 보고 팀이 만들어졌는지는 알 수 없습니다. Ctrl+T로 작업 목록을 열면 할 일이 대기, 진행 중, 완료로 나뉘어 보입니다.\n[출처] ' + TEAMS + '·「Interactive mode」·「Create custom subagents」, ' + CHK + ' · 실습 4 실행 캡처 c4_03c_agent_panel.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '일하는 에이전트는 입력창 아래에 한 줄씩 나옵니다', { x: 120, y: 62, size: 62 });
      this.cd = K.code(el, { x: 120, y: 168, w: 1680, h: 'auto', title: 'lab4 — claude', size: 32, bg: 'var(--card)', blank: 0.5, lines: [
        '⏺ writer(Write draft from notes)',
        '  ⎿  Backgrounded agent (↓ to manage · ctrl+o to expand)', '',
        { rule: true }, '❯ ', { rule: true },
        { t: '  ⏵⏵ auto mode on (shift+tab to cycle) · ↓ to manage', dim: true }, '',
        '  ⏺ main',
        '  ◯ writer  Write draft from notes',
      ] });
      const R = this.cd.rows;
      R[9].sp.innerHTML = '  <span class="ring" style="display:inline-block">◯</span> <b style="font-weight:700">writer</b>  <span style="color:var(--code-dim)">Write draft from notes</span>';
      this.ring = R[9].sp.querySelector('.ring');
      const a = K.pos(R[8].r, el), b = K.pos(R[9].r, el);
      this.hi = h('div', 'a', el);
      css(this.hi, { left: a.x - 14 + 'px', top: a.y - 8 + 'px', width: '900px', height: (b.y + b.h - a.y + 16) + 'px', borderRadius: '18px', background: 'rgba(255,255,255,.06)', border: '2px dashed rgba(242,243,245,.32)', boxSizing: 'border-box' });
      // 라벨 칩 둘: 같은 세로줄(LX)에 두고, 입력창 줄은 ❯ 바로 뒤에서, 에이전트 목록은 옅은 판의 오른쪽 끝에서 점선을 긋는다
      const LX = 1180, sv = K.svg(el);
      const inpRow = K.pos(R[4].r, el), inp = K.pos(R[4].sp, el), iy = inpRow.y + inpRow.h / 2;   // ❯ 뒤의 빈 글자 칸은 높이가 없을 수 있어 세로 가운데는 줄 전체로 잰다
      const hiR = a.x - 14 + 900, hy = (a.y - 8) + (b.y + b.h - a.y + 16) / 2;
      const lab = (txt, x0, cy) => {
        const chip = K.chip(el, txt, { x: LX, y: 0, size: 32, bg: 'rgba(255,255,255,.12)', color: 'var(--fg)', shadow: false, style: { fontWeight: 700 } });
        chip.style.top = Math.round(cy - chip.offsetHeight / 2) + 'px';
        const ln = K.path(sv, `M${x0},${cy} L${LX - 20},${cy}`, { stroke: 'rgba(242,243,245,.35)', width: 3, dash: '2 10' });
        return { chip, ln };
      };
      this.labs = [lab('입력창', inp.x + inp.w + 24, iy), lab('일하는 에이전트', hiR + 14, hy)];
      // 아래 흰 띠(밝은 바탕의 색 변수를 쓰도록 theme-white 클래스를 단다)
      this.band = h('div', 'a theme-white', el);
      css(this.band, { left: 0, top: '772px', width: '1920px', height: '308px', background: '#FFFFFF', borderRadius: '48px 48px 0 0', color: 'var(--fg)' });
      const key = (k, lab) => `<span style="display:inline-flex;align-items:center;gap:16px">${K.keycap(k, { size: 30 })}<span>${lab}</span></span>`;
      this.keys = K.text(this.band, [key('↑↓', '고르기'), key('Enter', '대화 열기'), key('Esc', '선택 풀기'), key('x', '멈추기')].join(''), { x: 120, y: 46, size: 34, weight: 700, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '56px', whiteSpace: 'nowrap' } });
      const st = (ico, lab) => `<span style="display:inline-flex;align-items:center;gap:14px;background:var(--card);border-radius:999px;padding:10px 26px 10px 18px">${ico}<span class="mono" style="font-weight:600">${lab}</span></span>`;
      const ic0 = '<span style="width:24px;height:24px;border-radius:50%;border:3px solid var(--fg3);box-sizing:border-box"></span>';
      const ic1 = '<span style="width:24px;height:24px;border-radius:50%;background:var(--agent)"></span>';
      const ic2 = `<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:var(--fg)">${K.icon('check', { size: 18, color: '#fff', stroke: 3.2 })}</span>`;
      // 괄호 없이 이름 뒤 16px에 키 칩을 붙이고, T 칩과 첫 상태 칩 사이는 48px(오른쪽 여백 28px + 줄의 간격 20px)
      this.tasks = K.text(this.band, `<span style="color:var(--fg2);font-weight:700;margin-right:28px;display:inline-flex;align-items:center">에이전트 팀 기능의 작업 목록<span style="display:inline-flex;align-items:center;margin-left:16px">${K.keycap('Ctrl', { size: 26 })}${K.keyplus(26)}${K.keycap('T', { size: 26 })}</span></span>${st(ic0, 'pending')}${st(ic1, 'in progress')}${st(ic2, 'completed')}`,
        { x: 120, y: 176, size: 30, weight: 600, ls: -0.02, style: { display: 'flex', alignItems: 'center', gap: '20px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.35, { each: 0.08 });
      this.hi.style.opacity = prog(t, 1.5, 0.35).toFixed(3);
      // 일하는 중: writer 줄의 ◯ 만 작게 깜박인다
      this.ring.style.opacity = t > 1.4 ? (0.55 + 0.45 * Math.cos((t - 1.4) * 4)).toFixed(3) : '1';
      // 라벨: 터미널 줄이 다 나온 뒤 위에서부터
      this.labs.forEach((L, i) => { L.ln.render(t, 1.5 + i * 0.1, 0.35); K.pop(L.chip, t, 1.62 + i * 0.1); });
      K.rise(this.band, t, 1.8, { y: 60, blur: 0, dur: 0.6 });
      K.rise(this.keys, t, 2.05, { y: 16, blur: 0 });
      K.rise(this.tasks, t, 2.25, { y: 16, blur: 0 });
    },
  });

  // 10. photo-full · 흰 바탕 전면 이미지(왼쪽 45%가 빈 벽). 왼쪽 열에 제목, 「15배」 260px, 1·4·15 길이 막대, 효과 한 줄, 글 표지
  DECK.slide({
    id: 'c4-15x', title: '여럿이 하면 채팅보다 토큰을 약 15배 썼습니다', chapter: CH, layout: 'photo-full', theme: 'white',
    notes: '나누면 비용이 듭니다. 토큰은 AI가 읽고 쓰는 글의 양을 세는 단위입니다. Anthropic의 조사 시스템에서 에이전트 하나는 채팅보다 약 4배, 여러 에이전트는 약 15배의 토큰을 썼습니다. 대신 리더는 Opus 4, 하위는 Sonnet 4로 둔 구성이 Opus 4 하나로 할 때보다 내부 조사 평가에서 90.2% 높은 점수를 받았습니다. 2025년 6월, 이 회사 조사 시스템에서 나온 수치입니다. 비용만큼 값어치가 있는 일에 나눠야 한다는 뜻입니다.\n[출처] ' + RESEARCH + ', ' + CHK,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c4_15x.webp', { x: 0, y: 0, w: 1920, h: 1080, pos: '50% 30%', scrim: { side: 'left', color: 'rgba(255,255,255,.62)', size: 0.56 } });
      this.hd = K.headline(el, '여럿이 하면 채팅보다<br>토큰을 약 15배 썼습니다', { x: 120, y: 84, w: 900, size: 64, lh: 1.2 });
      this.big = K.bignum(el, { x: 108, y: 268, size: 260, to: 15, unit: '배', unitSize: 110 });
      const D = [['채팅', 1, '1'], ['에이전트 하나', 4, '약 4배'], ['여러 에이전트', 15, '약 15배']];
      this.bars3 = D.map(([lab, v, val], i) => {
        const y = 586 + i * 64;
        const l = K.text(el, lab, { x: 122, y, size: 32, weight: 700, ls: -0.03 });
        const w = Math.max(12, Math.round(430 * v / 15));
        const b = K.bar(el, { x: 360, y: y + 6, w, h: 34, r: 17, color: i === 2 ? 'var(--agent)' : 'var(--fg3)' });
        const n = K.text(el, val, { x: 360 + w + 18, y, size: 32, weight: 800, ls: -0.03 });
        return { l, b, n };
      });
      this.eff = K.text(el, 'Anthropic 조사 시스템의 평가에서는<br>여러 에이전트가 에이전트 하나보다<br>점수가 <b style="font-weight:800">90.2%</b> 높았습니다', { x: 122, y: 812, w: 820, size: 36, weight: 650, lh: 1.4, ls: -0.035 });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'up', dur: 0.9, zoom: 1.06, settle: 2.4 });
      this.hd.render(t, 0.45);
      this.big.render(t, 0.85, 1.1);
      this.bars3.forEach((r, i) => { const st = 1.25 + i * 0.12; K.rise(r.l, t, st, { y: 14 }); r.b.render(t, st + 0.05, 0.7); K.rise(r.n, t, st + 0.4, { y: 10, blur: 0 }); });
      K.rise(this.eff, t, 1.9, { y: 18 });
    },
  });

  // 11. scene · 살구색. 바로 앞 c4-15x(전면 이미지 + 왼쪽 글)와 판의 쪽을 바꿔, 왼쪽 6할을 왼쪽 가장자리에 닿는 장면 판(전체 높이)이 채운다.
  //     오른쪽 4할 글자 열에 위에서부터 이끄는 줄(c4-pge 사례 칩과 같은 모양), 제목, 「고친 방법」 카드(사람 색 칩 + 두 줄)를 세로 가운데로 묶는다.
  //     판은 왼쪽 가장자리에서 드러나며 창들이 아래로 내려와 자리 잡는다
  DECK.slide({
    id: 'c4-fifty', title: '단순한 질문에 서브에이전트 50개를 띄웠습니다', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '같은 조사 시스템의 초기 버전은 단순한 질문 하나에 서브에이전트를 50개나 띄우는 실수를 했습니다. 고친 방법은 질문이 얼마나 복잡한지에 따라 몇 개를 띄울지 지시에 적어 두는 것이었습니다. 나눌 수 있다고 해서 늘 나눠야 하는 것은 아닙니다.\n[출처] ' + RESEARCH + ', ' + CHK,
    setup(el) {
      // 원본 왼쪽 3분의 1은 빈 화면이므로 질문 말풍선과 창들이 있는 오른쪽(x 420~1512)만 판 폭에 맞춘다(높이는 원본 전체)
      const PW = 1152, TX = PW + 96, TW = 1810 - TX;
      this.pl = plate(el, 'assets/gen/c4_fifty.webp', { x: 0, y: 0, w: PW, h: 1080, r: '0 56px 56px 0', crop: { x: 420, y: 0, w: 1092 }, origin: '50% 0%' });
      this.lead = K.chip(el, 'Anthropic 조사 시스템 · 초기 버전', { x: TX, y: 0, size: 30, bg: 'var(--card)', color: 'var(--fg2)', shadow: false, style: { fontWeight: 650, display: 'inline-flex', alignItems: 'center', padding: '.42em 1em' } });
      this.hd = K.headline(el, '단순한 질문에<br>서브에이전트<br><b class="t-agent">50개</b>를 띄웠습니다', { x: TX, y: 0, w: TW, size: 68, lh: 1.2 });
      this.fix = K.card(el, { x: TX, y: 0, w: TW, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF',
        html: `<div style="padding:34px 40px 38px"><span class="fx" style="display:inline-flex;align-items:center;gap:14px;background:var(--human);color:#fff;border-radius:20px;padding:12px 24px;font-size:30px;font-weight:800;letter-spacing:-0.03em;transform-origin:0 50%">${K.icon('edit', { size: 30, color: '#fff' })}고친 방법</span><div class="fl" style="margin-top:22px;font-size:36px;font-weight:750;letter-spacing:-0.035em;line-height:1.42">질문이 얼마나 복잡한지에 따라<br>몇 개를 띄울지 지시에 적음</div></div>` });
      this.fixChip = this.fix.querySelector('.fx');
      this.fixLine = this.fix.querySelector('.fl');
      // 세 묶음을 높이를 재서 세로 가운데에 둔다
      const G1 = 40, G2 = 64, hs = [this.lead.offsetHeight, this.hd.el.offsetHeight, this.fix.offsetHeight];
      let y = Math.round(540 - (hs[0] + G1 + hs[1] + G2 + hs[2]) / 2);
      this.lead.style.top = y + 'px'; y += hs[0] + G1;
      this.hd.el.style.top = y + 'px'; y += hs[1] + G2;
      this.fix.style.top = y + 'px';
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.06, dx: 36, dy: -50, settle: 2.4 });
      K.pop(this.lead, t, 0.5);
      this.hd.render(t, 0.65);
      K.rise(this.fix, t, 1.4, { from: 0.97, blur: 0, y: 36 });
      K.pop(this.fixChip, t, 1.6);
      K.rise(this.fixLine, t, 1.7, { y: 14, blur: 0 });
    },
  });

  // 12. bars · 제목 아래 보조 한 줄, 그 아래 같은 형식의 세 줄(옅은 띠 안에 과제 이름 · 가운데 0선을 둔 가로 막대 · 숫자). 0선은 세 띠를 위아래로 꿴다.
  //     득 막대(+80.8%)는 진한 글자색, 손해 막대(−70.0%와 버그 고치기의 −2.1~−14.9% 구간 막대 하나)는 경고 색이고 그 줄의 과제 이름 앞에 가위표. 에이전트 색은 쓰지 않는다.
  //     강조: 「소프트웨어 버그 고치기」 띠에 테두리, 위 두 띠의 내용은 흐리게
  DECK.slide({
    id: 'c4-gain-loss', title: '과제에 따라 득도 되고 손해도 됩니다', chapter: CH, layout: 'bars', theme: 'white', steps: 1,
    notes: '나누는 것이 늘 이득도 아닙니다. 구성 260가지를 비교한 프리프린트 연구에서, 나눠서 풀 수 있는 금융 추론은 나눈 구성 네 가지가 모두 에이전트 하나보다 나았고 가장 잘된 구성은 80.8% 높았습니다. 순서대로 풀어야 하는 계획 과제는 네 가지가 모두 나빴고 가장 나빠진 구성은 70.0% 낮았습니다.\n[강조] 소프트웨어 버그를 고치는 시험인 SWE-bench Verified에서는 나눈 구성 네 가지가 모두 에이전트 하나보다 낮았습니다.\n[출처] Kim 외 「Towards a Science of Scaling Agent Systems」(arXiv 2512.08296 v3, 프리프린트, 2026-04-08), ' + CHK,
    setup(el) {
      this.hd = K.headline(el, '과제에 따라 득도 되고 손해도 됩니다', { x: 120, y: 92, size: 76 });
      this.sub = K.text(el, '에이전트 하나로 풀 때와 비교한 점수 변화', { x: 122, y: 206, size: 34, weight: 600, ls: -0.025, color: 'var(--fg2)' });
      const BX = 120, BW = 1680, MX = 162, NX = 216, VR = 1748;                 // 띠 왼쪽·폭, 가위표 자리, 이름 열 왼쪽, 값 열 오른쪽 끝
      const B0 = 760, B1 = 1360, SC = (B1 - B0) / (80.8 + 70.0), Z = Math.round(B0 + 70.0 * SC);   // 막대 영역과 0선
      const RY = [296, 486, 676], RH = 168, BH = 80;
      this.bands = RY.map(y => K.card(el, { x: BX, y, w: BW, h: RH, pad: 0, r: 32, shadow: 0 }));
      const pc = '<span style="font-size:.5em;font-weight:750;margin-left:.04em">%</span>';
      const cyOf = i => RY[i] + RH / 2;
      const label = (i, name, sub, warn) => {
        const e = K.text(el, `<div style="font-size:42px;font-weight:800;letter-spacing:-0.04em;line-height:1.25;white-space:nowrap">${name}</div><div style="font-size:30px;font-weight:600;color:var(--fg2);letter-spacing:-0.025em;line-height:1.4;margin-top:6px">${sub}</div>`, { x: NX, y: 0, w: B0 - NX - 40 });
        e.style.top = Math.round(cyOf(i) - e.offsetHeight / 2) + 'px';
        let m = null;
        if (warn) {   // 가위표는 이름 줄 높이에 맞춘다
          m = disc(el, MX + 17, parseFloat(e.style.top) + 26, 34, 'var(--warn)', K.icon('x', { size: 22, color: '#fff', stroke: 3.2 }), true, false);
        }
        return { e, m };
      };
      const value = (html, i) => { const v = K.text(el, html, { x: 0, y: 0, size: 68, weight: 800, cls: 'num', lh: 1.1, ls: -0.04, style: { whiteSpace: 'nowrap', textAlign: 'right', width: '480px' } }); css(v, { left: VR - 480 + 'px', top: Math.round(cyOf(i) - v.offsetHeight / 2) + 'px' }); return v; };
      // 1 금융 추론: 오른쪽으로 자라는 득 막대(진한 글자색)
      this.la = label(0, '금융 추론', '가장 잘된 구성', false);
      const wa = Math.round(80.8 * SC), wb = Math.round(70.0 * SC);
      this.ba = K.bar(el, { x: Z, y: cyOf(0) - BH / 2, w: wa, h: BH, r: 0, color: 'var(--fg)' }); this.ba.el.style.borderRadius = '0 22px 22px 0';
      this.va = value(`<span class="v">+0.0</span>${pc}`, 0);
      // 2 순서대로 푸는 계획: 왼쪽으로 자라는 손해 막대(경고 색)
      this.lb = label(1, '순서대로 푸는 계획', '가장 나빠진 구성', true);
      this.bb = K.bar(el, { x: Z - wb, y: cyOf(1) - BH / 2, w: wb, h: BH, r: 0, color: 'var(--warn)' }); css(this.bb.el, { borderRadius: '22px 0 0 22px', transformOrigin: '100% 50%' });
      this.vb = value(`<span class="v">−0.0</span>${pc}`, 1);
      // 3 소프트웨어 버그 고치기: −2.1에서 −14.9까지의 구간을 막대 하나로(같은 배율)
      this.lc = label(2, '소프트웨어 버그 고치기', '나눈 구성 네 가지 모두', true);
      const x0 = Math.round(Z - 14.9 * SC), x1 = Math.round(Z - 2.1 * SC);
      this.bc = K.bar(el, { x: x0, y: cyOf(2) - BH / 2, w: x1 - x0, h: BH, r: 18, color: 'var(--warn)' }); this.bc.el.style.transformOrigin = '100% 50%';
      this.vc = value(`−2.1<span style="margin:0 .1em;font-weight:700">~</span>−14.9${pc}`, 2);
      // 0선: 세 띠를 위아래로 꿴다(띠 위에 그린다)
      this.zero = h('div', 'a', el); css(this.zero, { left: Z - 2 + 'px', top: RY[0] - 22 + 'px', width: '4px', height: RY[2] + RH - RY[0] + 44 + 'px', borderRadius: '2px', background: 'var(--fg3)', transformOrigin: '50% 0' });
      this.z0 = K.text(el, '0', { x: Z - 40, y: RY[0] - 62, w: 80, align: 'center', size: 28, weight: 700, color: 'var(--fg2)', cls: 'num' });
      this.fc = K.focus(el, { target: this.bands[2], pad: 8, r: 40 });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.sub, t, 0.4, { y: 14 });
      this.bands.forEach((b, i) => K.rise(b, t, 0.45 + i * 0.08, { from: 0.98, blur: 0, y: 30 }));
      this.zero.style.transform = `scaleY(${prog(t, 0.6, 0.6, ease.swift).toFixed(4)})`;
      this.z0.style.opacity = prog(t, 0.65, 0.3).toFixed(3);
      K.rise(this.la.e, t, 0.65, { y: 14 });
      this.ba.render(t, 0.85, 1.0);
      K.rise(this.va, t, 0.9, { y: 12, blur: 0 });
      this.va.querySelector('.v').textContent = '+' + DECK.count(prog(t, 0.9, 1.0, ease.outQuart), 80.8, { decimals: 1 });
      K.rise(this.lb.e, t, 1.0, { y: 14 });
      K.pop(this.lb.m, t, 1.1);
      this.bb.render(t, 1.15, 1.0);
      K.rise(this.vb, t, 1.2, { y: 12, blur: 0 });
      this.vb.querySelector('.v').textContent = '−' + DECK.count(prog(t, 1.2, 1.0, ease.outQuart), 70.0, { decimals: 1 });
      K.rise(this.lc.e, t, 1.5, { y: 14 });
      K.pop(this.lc.m, t, 1.6);
      this.bc.render(t, 1.7, 0.6);
      K.rise(this.vc, t, 1.8, { y: 12, blur: 0 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      // 막대는 등장 부품이 opacity 를 정하지 않으므로 매 프레임 1로 되돌린 뒤 흐리게 한다(K.dim 이 앞 프레임 값에 거듭 곱해지지 않게)
      this.ba.el.style.opacity = '1'; this.bb.el.style.opacity = '1';
      K.dim([this.la.e, this.ba.el, this.va, this.lb.e, this.lb.m, this.bb.el, this.vb], e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 13. compare · 좌우 비교. 왼쪽 「나눠도 되는 일」은 따로 떨어진 흰 카드 세 장(겹쳐 있다가 위아래로 갈라져 자리 잡는다, 글머리 점 없음).
  //     오른쪽 「하나로 하는 편이 나은 일」은 흰 카드 한 장. 카드 왼쪽 세로 가운데에 에이전트 원 하나와 「에이전트 하나」를 두고, 세 항목은 간격으로만 나눈다(괘선·연결선 없음.
  //     한 점에서 갈라지는 선은 이 파트에서 「나눈다」는 뜻으로 쓰여 여기에는 긋지 않는다). 두 묶음 머리는 같은 회색. 오른쪽 위 가장자리에 닿는 가로로 긴 장면 판(떨어진 종이 묶음 셋)
  DECK.slide({
    id: 'c4-split-or-not', title: '모든 일을 나눠 맡길 수는 없습니다', chapter: CH, layout: 'compare', theme: 'paper',
    notes: '정리하면 이렇습니다. 서로 기다리지 않는 조사, 관점을 나눈 검토, 만든 것을 따로 확인하는 일은 나누기 좋습니다. 순서대로 이어지는 일, 같은 파일을 고치는 일, 모두가 같은 맥락을 알아야 하는 일은 하나로 하는 편이 낫습니다. Anthropic도 모두가 같은 맥락을 공유해야 하는 일은 아직 여러 에이전트에 맞지 않는다고 적었습니다. Anthropic이 2024년 말에 정리한 원칙도 같습니다. 가장 단순한 방법을 먼저 찾고, 필요할 때만 복잡하게 만들라는 것입니다.\n[출처] ' + RESEARCH + ' · ' + TEAMS + ' · Anthropic 「Building effective agents」(2024-12-19), ' + CHK,
    setup(el) {
      // 원본 아래쪽의 종이 묶음 셋(x 50~1490, y 488~)을 판 폭에 맞춘다
      this.pl = plate(el, 'assets/gen/c4_split_or_not.webp', { x: 1000, y: 0, w: 920, h: 340, r: '0 0 0 56px', crop: { x: 50, y: 488, w: 1440 } });
      this.hd = K.headline(el, '모든 일을<br>나눠 맡길 수는 없습니다', { x: 120, y: 96, w: 860, size: 80, lh: 1.16 });
      const HY = 404, Y0 = 478, TH = 150, TG = 24, RX = 960, RW = 840;
      const head = (x, txt) => K.text(el, txt, { x, y: HY, size: 40, weight: 800, ls: -0.035, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.la = head(120, '나눠도 되는 일');
      this.tiles = ['서로 기다리지 않는 조사', '관점을 나눈 검토', '만든 것을 따로 확인하기'].map((txt, i) => K.card(el, { x: 120, y: Y0 + i * (TH + TG), w: 760, h: TH, pad: 0, r: 32, shadow: 1, bg: '#FFFFFF',
        html: `<div style="display:flex;align-items:center;height:100%;padding:0 44px;font-size:42px;font-weight:750;letter-spacing:-0.04em">${txt}</div>` }));
      this.tileStep = TH + TG;
      this.lb = head(RX, '하나로 하는 편이 나은 일');
      const RH = TH * 3 + TG * 2;
      this.one = K.card(el, { x: RX, y: Y0, w: RW, h: RH, pad: 0, r: 32, shadow: 1, bg: '#FFFFFF' });
      // 세 항목은 왼쪽 카드 세 장과 같은 높이에 둔다(간격으로만 나눈다)
      const IX = RX + 352, CYS = [0, 1, 2].map(i => Y0 + TH / 2 + i * (TH + TG));
      this.items = ['순서대로 이어지는 일', '같은 파일을 고치는 일', '모두가 같은 맥락을<br>알아야 하는 일'].map((txt, i) => {
        const c = K.text(el, txt, { x: IX, y: 0, w: RX + RW - IX - 36, size: 42, weight: 750, lh: 1.3, ls: -0.04 });
        c.style.top = Math.round(CYS[i] - c.offsetHeight / 2) + 'px';
        return c;
      });
      // 에이전트 하나: 원과 이름을 한 묶음으로 카드의 세로 가운데에 둔다
      const AX = RX + 128, AY = CYS[1] - 18, AD = 128;
      this.agent = disc(el, AX, AY, AD, 'var(--agent)');
      this.agentLb = K.text(el, '에이전트 하나', { x: 0, y: AY + AD / 2 + 16, size: 32, weight: 800, ls: -0.035, style: { whiteSpace: 'nowrap' } });
      this.agentLb.style.left = Math.round(AX - this.agentLb.offsetWidth / 2) + 'px';
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.06, dx: 40, settle: 2.4 });
      this.hd.render(t, 0.35);
      K.rise(this.la, t, 0.75, { y: 16 });
      // 가운데 카드 자리에 겹쳐 있다가 위아래로 갈라진다
      const p = prog(t, 0.9, 0.75, ease.outCubic);
      this.tiles.forEach((c, i) => css(c, { opacity: prog(t, 0.9, 0.25).toFixed(3), transform: `translateY(${((1 - i) * this.tileStep * (1 - p)).toFixed(1)}px) scale(${lerp(0.96, 1, p).toFixed(4)})` }));
      K.rise(this.lb, t, 1.35, { y: 16 });
      K.wipe(this.one, t, 1.5, { dir: 'left', dur: 0.7, r: 32 });
      K.pop(this.agent, t, 1.75);
      K.rise(this.agentLb, t, 1.85, { y: 12 });
      this.items.forEach((c, i) => K.rise(c, t, 1.98 + i * 0.08, { y: 14 }));
    },
  });
})();
