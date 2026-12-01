/* 5장 파트 1 · 팀이 커지면 생기는 일 (deck/storyboard/ch05.md 「## 파트 ch05_p1」)
 * 웹툰 컷 이미지(assets/shots/c5_webtoon_strip.jpg, 600×3049)의 컷 경계는 이미지에서 검은 띠의 위치를 재서 정했다(STRIP_CY).
 * 촬영: node deck/tools/shoot.mjs --unit ch05_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch05_p1 --match 'c5-webtoon|c5-game|c5-paper-team|c5-book-log|c5-plugin-history' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h, win } = DECK;
  const CH = '5장 팀을 늘리며 고쳐 가다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const WEBTOON = 'revfactory/webtoon-harness 공개 저장소 README와 에이전트 정의(ref-sheet-artist, panel-validator), 2026-11-29 확인';
  const TOWER = 'revfactory/tower-defense·tower-defense-3d 공개 저장소 README, 2026-11-29 확인 · 발표자의 이전 발표 자료(북토크)';
  const PAPER = 'revfactory/harness-paper 공개 저장소 README, 2026-11-29 확인';
  const BOOK = '『하네스 엔지니어링 with 클로드 코드』 10장(2026-06-11) · 발표자의 이전 발표 자료, 2026-11-29 확인';
  const PLUGIN = 'revfactory/harness CHANGELOG·README_KO(2.1.0, 2026-09-26), 『하네스 엔지니어링 with 클로드 코드』 7장, Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」, 2026-11-29 확인';
  const RECORDS = '『하네스 엔지니어링 with 클로드 코드』 10장, revfactory/webtoon-harness 공개 저장소, 2026-11-29 확인';

  const STRIP = 'assets/shots/c5_webtoon_strip.jpg';
  const STRIP_CY = [202, 602, 983, 1351, 1719, 2075, 2467, 2880];   // 원본 3049px 기준 컷 여덟 개의 가운데 높이

  // ───── 지역 부품 ─────
  // 원본 이미지의 한 영역을 판에 맞춰 잘라 넣는다. crop: 원본 px 기준 { x, y, w } — 판 폭에 영역 폭을 맞춘다(iw·ih 원본 크기)
  const plate = (el, src, o) => {
    const box = h('div', 'a', el);
    css(box, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px', overflow: 'hidden', borderRadius: o.r || '0', boxShadow: o.shadow || 'none', background: o.bg || 'transparent' });
    const im = DECK.img(src);
    box.appendChild(im);
    const k = o.w / o.crop.w, iw = o.iw ?? 1536, ih = o.ih ?? 1024;
    css(im, { position: 'absolute', left: (-o.crop.x * k).toFixed(1) + 'px', top: (-(o.crop.y || 0) * k).toFixed(1) + 'px',
      width: (iw * k).toFixed(1) + 'px', height: (ih * k).toFixed(1) + 'px', maxWidth: 'none', display: 'block', transformOrigin: o.origin || '50% 50%' });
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
  // 웹툰 컷 하나를 흰 테두리 카드에 넣는다(idx: STRIP_CY 의 순번). 카드는 left/top 을 render 에서 정한다
  const cutCard = (el, idx, w, hh) => {
    const c = h('div', 'a', el);
    css(c, { left: 0, top: 0, width: w + 'px', height: hh + 'px', padding: '6px', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '16px', boxShadow: 'var(--shadow-1)' });
    const wv = h('div', '', c);
    css(wv, { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: '10px' });
    const im = DECK.img(STRIP);
    wv.appendChild(im);
    const iw = w - 12, k = iw / 600;
    css(im, { position: 'absolute', left: 0, top: (-(STRIP_CY[idx] * k - (hh - 12) / 2)).toFixed(1) + 'px', width: iw + 'px', height: (3049 * k).toFixed(1) + 'px', maxWidth: 'none' });
    return c;
  };
  // 아이콘을 넣은 둥근 배지
  const badge = (ico, sz = 64, bg = 'var(--bubble)', color = 'var(--fg)') => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:${Math.round(sz * 0.28)}px;background:${bg};color:${color}">${K.icon(ico, { size: Math.round(sz * 0.54), color })}</span>`;
  // 둥근 점(시간축의 지점). inner: 안에 넣을 아이콘, ring: 바탕색과 같은 바깥 띠
  const dotEl = (el, x, y, sz, bg, inner = '', ring = 'var(--paper)', border = '') => {
    const d = h('div', 'a', el, inner);
    css(d, { left: x - sz / 2 + 'px', top: y - sz / 2 + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: bg, boxSizing: 'border-box',
      border: border || 'none', boxShadow: `0 0 0 7px ${ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center' });
    return d;
  };
  // 경고 색 원 안의 흰 가위표(「막힌 곳」, 7월 같은 실패 지점)
  const warnDot = (el, x, y, sz) => {
    const d = h('div', 'a', el, K.icon('x', { size: Math.round(sz * 0.52), color: '#fff', stroke: 3.2 }));
    css(d, { left: x - sz / 2 + 'px', top: y - sz / 2 + 'px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: 'var(--warn)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    return d;
  };
  const B = (x) => `<b style="font-weight:800;color:var(--fg)">${x}</b>`;

  // 1. film · 5장 영상(마지막 화면은 sky 단색)
  K.film({
    id: 'c5-film', title: '5장 영상', chapter: CH, theme: 'sky',
    src: 'films/ch05.mp4', first: 'assets/films/ch05_first.jpg', poster: 'assets/films/ch05_poster.jpg',
    notes: '[영상 26초. 들어오면 바로 재생됩니다.]\n작업 창이 둘에서 열둘, 스물일곱으로 늘어나며 같은 인물을 그린 컷이 하나씩 놓입니다. 영상은 「에이전트를 늘리면 계속 좋아질까요?」라는 질문으로 끝나고, 마지막 화면은 하늘색 단색이라 장 표지로 그대로 이어집니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.',
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성). 판에는 이미지 가로의 57%만 보이므로 모니터의 노란 줄과 가리키는 손이 판 가운데에 오게 맞춘다
  DECK.slide({
    id: 'c5-cover', title: '5장 팀을 늘리며 고쳐 가다', chapter: CH, layout: 'chapter-cover', theme: 'sky',
    notes: '5장의 질문은 이것입니다. 에이전트를 늘리면 계속 좋아질까요? 4장에서 본 것처럼 늘 그렇지는 않습니다. 팀이 커지면 새로 확인할 것이 생깁니다. 오늘 볼 팀들은 실패가 나올 때마다 확인 단계와 규칙을 하나씩 더해 왔습니다. 그 과정을 실제 사례로 보겠습니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '5장', title: '팀을 늘리며<br>고쳐 가다', q: '에이전트를 늘리면<br>계속 좋아지나요?', parts: PARTS, cur: 4, img: 'assets/gen/c5_cover.webp', pos: '30% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. scene · 오른쪽 3분의 2(x 640~1920)를 가장자리에 닿는 둥근 판이 채우고(안쪽 두 모서리만 둥글게), 왼쪽 열에 제목 네 줄과 보조 두 줄.
  //    판 바탕은 이미지 바탕색과 같은 #F6E5D7. 이미지를 1.0547배로 놓아 모니터를 판 가운데에 두고, 이미지 왼쪽 끝의 둥근 색 면과 오른쪽 끝은 마스크로 지워 판 바탕에 섞는다.
  //    판 오른쪽 아래(외투 색이 다른 가운데 줄 두 창의 아래)에 실제 웹툰 컷을 세로로 긴 카드로 겹치고, 카드 안의 컷이 아래로 넘어가 인물 얼굴이 나온 컷에서 멈춘다
  DECK.slide({
    id: 'c5-webtoon', title: '에이전트 27개, 컷 50개 이상, 인물은 같아야 합니다', chapter: CH, layout: 'scene', theme: 'paper',
    notes: '제가 공개한 웹툰 하네스입니다. 자료 조사, 시나리오, 그림, 조립과 검수를 맡은 네 팀에 에이전트 27개가 있고, 한 회차에 컷을 50개 넘게 그립니다. 컷은 그림 담당 에이전트 셋이 나눠 그립니다. 팀이 이만큼 커지면 풀어야 할 문제가 생깁니다. 여러 에이전트가 따로 그린 컷에서 같은 인물이 같은 모습으로 나와야 합니다.\n[출처] ' + WEBTOON,
    setup(el) {
      // 이미지 1536×1024 → 1620×1080. 왼쪽으로 367px 옮기면 모니터(원본 x 409~1502)가 판 x 64~1217(화면 x 704~1857)에 온다
      const PX = 640, PW = 1280, k = 1080 / 1024;
      this.pl = plate(el, 'assets/gen/c5_webtoon.webp', { x: PX, y: 0, w: PW, h: 1080, r: '52px 0 0 52px', bg: '#F6E5D7', crop: { x: 367 / k, y: 0, w: PW / k }, origin: '60% 45%' });
      // 둥근 색 면은 원본 x 397까지, 모니터는 x 409부터다(1.0547배로 419·431px). 그 사이에서 지운다. 오른쪽 끝 30px도 판 바탕으로 넘긴다
      const mk = 'linear-gradient(to right, transparent 419px, #000 429px, #000 1590px, transparent 1620px)';
      css(this.pl.im, { maskImage: mk, webkitMaskImage: mk });
      this.hd = K.headline(el, '에이전트 27개,<br>컷 50개 이상,<br>인물은<br>같아야 합니다', { x: 120, y: 292, w: 500, size: 68, lh: 1.17 });
      this.sub = K.text(el, `<b style="font-weight:750;color:var(--fg)">웹툰 한 회차</b> · 컷은 그림 담당<br>에이전트 ${B('셋')}이 나눠 그림`,
        { x: 122, y: 662, w: 500, size: 34, weight: 500, lh: 1.5, ls: -0.025, color: 'var(--fg2)' });
      // 실제 웹툰 컷(세로로 이어 붙인 8컷). 가운데 줄 오른쪽 창(화면 y 601까지)은 가리지 않는다
      this.strip = h('div', 'a', el);
      css(this.strip, { left: '1588px', top: '636px', width: '262px', height: '392px', padding: '10px', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '26px', boxShadow: 'var(--shadow-3)' });
      const sw = h('div', '', this.strip);
      css(sw, { position: 'relative', width: '100%', height: '100%', overflow: 'hidden', borderRadius: '16px' });
      this.stripIm = DECK.img(STRIP);
      sw.appendChild(this.stripIm);
      this.sk = 242 / 600;
      css(this.stripIm, { position: 'absolute', left: 0, top: 0, width: '242px', height: (3049 * this.sk).toFixed(1) + 'px', maxWidth: 'none' });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.06, dx: -50, settle: 2.4 });
      this.hd.render(t, 0.5);
      K.rise(this.sub, t, 1.0, { y: 20 });
      K.rise(this.strip, t, 1.3, { from: 0.96, blur: 0, y: 40 });
      // 컷이 아래로 넘어가 넷째·다섯째 컷(인물 얼굴)에서 멈춘다(원본 y 1172)
      const q = prog(t, 1.75, 1.15, ease.inOutCubic);
      this.stripIm.style.transform = `translateY(${(-1172 * this.sk * q).toFixed(1)}px)`;
    },
  });

  // 4. screenshot · 앞 장의 이미지가 오른쪽이므로 인물 그림을 왼쪽 판에 세운다(판은 왼쪽 끝에 닿고 안쪽 모서리만 둥글게).
  //    오른쪽 열: 제목 → refs/ 폴더 카드(파일 두 개와 각 내용) → 「컷 요청문에 넣음」 → 결론 두 줄(에이전트 표식).
  //    이미지는 전신 한 장뿐이므로 이미지 속 부분을 가리키는 선은 긋지 않는다. 강조: 결론 두 줄에 테두리, 오른쪽 나머지를 흐리게(인물 그림은 그대로)
  DECK.slide({
    id: 'c5-char-sheet', title: '인물마다 기준 그림을 먼저 그려 둡니다', chapter: CH, layout: 'screenshot', theme: 'white', steps: 1,
    notes: '그래서 인물마다 기준 그림을 먼저 그려 둡니다. 컷을 그리기 전에 인물을 앞, 비스듬히, 옆, 뒤에서 본 전신과 표정 서너 가지를 그려 고정합니다. 컷 요청문을 만드는 에이전트는 이 그림을 함께 넣습니다.\n[강조] 그리고 검증 담당은 모든 컷을 이 그림과 대조합니다. 3장의 확인 스크립트처럼, 맞는지 아닌지를 따질 기준이 파일로 있는 것입니다.\n[출처] ' + WEBTOON,
    setup(el) {
      this.pn = h('div', 'a', el);
      css(this.pn, { left: 0, top: 0, width: '860px', height: '1080px', background: 'var(--card)', borderRadius: '0 56px 56px 0', overflow: 'hidden' });
      this.ch = DECK.img('assets/shots/c5_webtoon_char1.jpg');
      this.pn.appendChild(this.ch);
      css(this.ch, { position: 'absolute', left: '173px', top: '50px', width: '514px', height: '980px', maxWidth: 'none', mixBlendMode: 'multiply', transformOrigin: '50% 40%' });
      const X = 960, W = 840;
      this.hd = K.headline(el, '인물마다 기준 그림을<br>먼저 그려 둡니다', { x: X, y: 92, w: W, size: 66, lh: 1.18 });
      const fileRow = (name, desc, top) => `<div class="fr" style="display:flex;gap:24px;align-items:flex-start;padding:22px 36px 24px;${top ? 'border-top:2px solid var(--line);' : ''}">` +
        `${badge('image', 60, '#FFFFFF', 'var(--fg2)')}<div><div class="mono" style="font-size:32px;font-weight:700;color:var(--fg);line-height:1.3">${name}</div>` +
        `<div style="font-size:34px;font-weight:600;letter-spacing:-0.03em;color:var(--fg2);margin-top:6px;line-height:1.35">${desc}</div></div></div>`;
      this.box = K.card(el, { x: X, y: 300, w: W, pad: 0, r: 32, shadow: 0, bg: 'var(--card)',
        html: `<div style="display:flex;align-items:center;gap:14px;padding:26px 36px 8px;font-size:30px;color:var(--fg2)">${K.icon('folder', { size: 34 })}<span class="mono" style="font-weight:700">refs/</span></div>` +
          fileRow('{인물}_turnaround.png', '앞·비스듬히·옆·뒤에서 본 전신', false) + fileRow('{인물}_expressions.png', '표정 서너 가지', true) });
      this.rows = [...this.box.querySelectorAll('.fr')];
      const Y1 = 300 + this.box.offsetHeight + 54;
      this.l1 = K.text(el, `${K.mark('agent', 26)}컷 요청문에 이 그림을 함께 넣음`, { x: X + 4, y: Y1, size: 36, weight: 650, ls: -0.03, style: { whiteSpace: 'nowrap' } });
      this.l2 = K.text(el, `<span style="display:flex;align-items:flex-start;gap:18px">${K.mark('agent', 34).replace('vertical-align:-0.12em;margin-right:0.35em;', 'flex:none;margin-top:0.32em;')}<span>검증 담당이 모든 컷을<br>이 그림과 대조합니다</span></span>`,
        { x: X + 4, y: Y1 + 96, w: W, size: 48, weight: 800, lh: 1.3, ls: -0.04 });
      this.fc = K.focus(el, { target: this.l2, pad: 24, r: 30 });
    },
    render(t, S) {
      K.wipe(this.pn, t, 0, { dir: 'left', dur: 0.9 });
      const q = ease.outCubic(clamp(t / 2.2));
      this.ch.style.transform = `translateX(${((1 - q) * 40).toFixed(1)}px) scale(${lerp(1.06, 1, q).toFixed(4)})`;
      this.hd.render(t, 0.45);
      K.rise(this.box, t, 0.95, { from: 0.97, blur: 0, y: 30 });
      this.rows.forEach((r, i) => K.rise(r, t, 1.15 + i * 0.18, { y: 16, blur: 0, dur: 0.45 }));
      K.rise(this.l1, t, 1.7, { y: 20 });
      K.rise(this.l2, t, 1.95, { y: 20 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.hd.el.style.opacity = '1';
      K.dim([this.hd.el, this.box, this.l1], e, 0.3);
      this.fc.render(S(1), 0.05);
    },
  });

  // 5. flow · 노드 셋(그림 → 검증 → 다시 그림), 이름표는 노드 위. 첫 노드 아래에 실제 웹툰 컷 다섯 장이 겹쳐 놓였다가 둘째 노드 아래로 펼쳐지고,
  //    넷은 통과 표식, 한 장만 경고 색 테두리와 가위표. 그 한 장이 셋째 노드로 갔다가 돌아가는 화살표를 타고 첫 노드 아래로 돌아간다(빈자리는 점선)
  DECK.slide({
    id: 'c5-panel-check', title: '기준에 못 미친 컷만 다시 그립니다', chapter: CH, layout: 'flow', theme: 'paper',
    notes: '컷은 다섯 장씩 동시에 그리고, 검증을 맡은 에이전트가 여섯 가지 기준으로 봅니다. 기준에 못 미친 컷만 다시 그리고, 통과한 컷은 그대로 둡니다. 사람이 특정 컷을 고치고 싶으면 「패널 23번 다시 그려」처럼 번호로 요청합니다. 이 검증도 처음부터 이랬던 것은 아닙니다. 1화에서는 글자는 맞지만 그림 위에 얹은 것처럼 보이는 컷 13장이 검증을 통과해 다시 손봐야 했습니다. 그 뒤로 검증 담당은 이 항목을 따로 보고, 글자가 있는 컷끼리 나란히 놓고 한 번 더 비교합니다.\n[출처] ' + WEBTOON,
    setup(el) {
      this.hd = K.headline(el, '기준에 못 미친 컷만 다시 그립니다', { x: 120, y: 80, size: 76 });
      const Y = 440, SZ = 150, CY = (this.CY = 668), xs = (this.xs = [300, 960, 1620]);
      this.CW = 190; this.CHh = 120; this.FAIL = 3; this.GAP = 204;
      const sv = K.svg(el);
      this.links = [0, 1].map(i => K.link(sv, [xs[i] + SZ / 2 + 22, Y], [xs[i + 1] - SZ / 2 - 22, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
      // 돌아가는 화살표: 셋째 노드 아래 → 컷 줄 아래를 지나 → 첫 노드 아래
      const RY = 856;
      this.route = [[xs[2], CY], [xs[2], RY], [xs[0], RY], [xs[0], CY]];
      this.back = K.path(sv, `M${xs[2]},${CY + 74} L${xs[2]},${RY - 30} Q${xs[2]},${RY} ${xs[2] - 30},${RY} L${xs[0] + 30},${RY} Q${xs[0]},${RY} ${xs[0]},${RY - 30} L${xs[0]},${CY + 82}`, { stroke: 'var(--fg2)', width: 5, arrow: true });
      const D = [['image', '컷을 5장씩<br>동시에 그림'], ['search', '검증 담당이 여섯 가지<br>기준으로 봄'], ['loop', '못 미친 컷만<br>다시 그림']];
      this.nodes = D.map(([ico, lab], i) => K.node(el, { x: xs[i], y: Y, size: SZ, kind: 'agent', side: 'top', icon: K.icon(ico, { size: 68, color: '#fff' }), label: lab, labelSize: 38 }));
      this.nodes.forEach(n => { n.lab.firstChild.style.lineHeight = '1.25'; });
      // 컷 다섯 장(실제 웹툰 컷 1·4·5·6·8번)
      this.ghost = h('div', 'a', el);
      css(this.ghost, { left: xs[1] + this.GAP - this.CW / 2 + 'px', top: CY - this.CHh / 2 + 'px', width: this.CW + 'px', height: this.CHh + 'px', border: '3px dashed var(--fg3)', borderRadius: '16px', boxSizing: 'border-box', opacity: 0 });
      this.cards = [0, 3, 4, 5, 7].map(pi => cutCard(el, pi, this.CW, this.CHh));
      this.badges = this.cards.map((c, i) => {
        const b = h('div', '', c, K.mark(i === this.FAIL ? 'warn' : 'ok', 50).replace('margin-right:0.35em;', ''));
        css(b, { position: 'absolute', right: '-16px', top: '-18px', lineHeight: 0, opacity: 0 });
        return b;
      });
      this.foot = K.text(el, `<span style="color:var(--fg2);font-weight:650">고쳐 달라고 할 때</span><span class="pill" style="display:inline-flex;align-items:center;background:var(--card);box-shadow:var(--shadow-1);font-weight:700;padding:.4em 1em">${K.mark('human', 24)}「<span class="mono" style="font-weight:600;word-spacing:-0.4em">패널 23번 다시 그려</span>」</span>`,
        { x: 120, y: 930, size: 34, ls: -0.02, style: { display: 'flex', alignItems: 'center', gap: '22px', whiteSpace: 'nowrap' } });
    },
    // 돌아가는 길 위의 점(u: 0→1)
    along(u) {
      const P = this.route;
      const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1]));
      let d = u * L.reduce((a, b) => a + b, 0);
      for (let i = 0; i < L.length; i++) {
        if (d <= L[i] || i === L.length - 1) { const f = clamp(d / L[i]); return { x: lerp(P[i][0], P[i + 1][0], f), y: lerp(P[i][1], P[i + 1][1], f) }; }
        d -= L[i];
      }
      return { x: P[3][0], y: P[3][1] };
    },
    render(t) {
      this.hd.render(t, 0.1);
      const xs = this.xs, T = [0.4, 1.05, 2.0];
      this.nodes.forEach((n, i) => n.render(t, T[i]));
      this.nodes[0].busy(t, (t > 0.55 && t < 1.1) || t > 3.5);   // 그리는 중(돌아온 컷을 다시 그린다)
      this.nodes[1].busy(t, t > 1.3 && t < 2.1);
      this.nodes[2].busy(t, t > 2.15 && t < 2.75);
      this.links[0].render(t, 0.85, 0.35);
      this.links[1].render(t, 1.8, 0.35);
      const { CW, CHh, FAIL, CY, GAP } = this;
      this.cards.forEach((c, i) => {
        const ap = prog(t, 0.6 + i * 0.06, 0.45);
        const mv = prog(t, 1.2 + i * 0.05, 0.55, ease.swift);
        let x = lerp(xs[0] + (i - 2) * 34, xs[1] + (i - 2) * GAP, mv);
        let y = lerp(CY - i * 5, CY, mv);
        const r = lerp((i - 2) * 4, 0, mv);
        if (i === FAIL) {
          x = lerp(x, xs[2], prog(t, 2.25, 0.4, ease.swift));
          const u = prog(t, 2.75, 0.8, ease.inOutCubic);
          if (u > 0) { const p = this.along(u); x = p.x; y = p.y; }
          const f = prog(t, 2.05, 0.3);
          c.style.boxShadow = f > 0 ? `0 0 0 ${(6 * f).toFixed(1)}px var(--warn), var(--shadow-1)` : 'var(--shadow-1)';
        }
        css(c, { left: (x - CW / 2).toFixed(1) + 'px', top: (y - CHh / 2).toFixed(1) + 'px', zIndex: i === FAIL ? 3 : 1,
          opacity: clamp(ap * 1.4).toFixed(3), transform: `translateY(${((1 - ap) * 24).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${lerp(0.94, 1, ap).toFixed(4)})` });
      });
      let k = 0;
      this.badges.forEach((b, i) => { K.pop(b, t, i === FAIL ? 2.05 : 1.8 + (k++) * 0.07, { f: 2.6, z: 0.55 }); });
      this.ghost.style.opacity = prog(t, 2.35, 0.3).toFixed(3);
      this.back.render(t, 2.6, 0.5);
      K.rise(this.foot, t, 3.0, { y: 20 });
    },
  });

  // 6. gallery · 실제 게임 화면 세 장이 왼쪽부터 하나씩 놓인다. 다시 만든 3D 개편을 오른쪽에 가장 크게(가로 840) 두고, 버전 1·2는 왼쪽에 작게(가로 370).
  //    세 화면의 아래 끝을 맞추고 이름표는 장마다 아래에. 둘째와 셋째 화면 사이에 굵은 화살표. 그 위, 버전 1·2 위의 빈자리에 경고 색 가위표와 「막힌 곳」 한 줄을
  //    오른쪽 끝이 화살표 위에 오도록 오른쪽 맞춤으로 두고, 화살표까지 점선을 내린다. 맨 아래 한 줄(숫자는 굵게)
  DECK.slide({
    id: 'c5-game', title: '사람이 코드를 한 줄도 쓰지 않은 게임입니다', chapter: CH, layout: 'gallery', theme: 'white',
    notes: '두 번째는 타워 디펜스 게임입니다. 사람이 코드를 한 줄도 쓰지 않았습니다. 첫 버전은 에이전트 12개가 설계, 동시 제작, 통합, 실제 브라우저에서 해 보는 시험, 승인 판정의 다섯 단계로 만들었고, 마지막 단계에서 승인 기준 22개로 판정했습니다. 처음에는 2D였고, 두 번째 버전에서 그림을 이어 붙여 움직임을 입혔는데, 그림만으로는 움직임이 일정하게 나오지 않았습니다. 그래서 3D 프로그램인 Blender를 2장에서 본 MCP로 연결해 전체를 다시 만들었습니다. 시험을 맡은 에이전트는 게임을 직접 해 보며 난이도를 맞췄습니다.\n[출처] ' + TOWER,
    setup(el) {
      this.hd = K.headline(el, '사람이 코드를 한 줄도 쓰지 않은 게임입니다', { x: 120, y: 72, size: 72 });
      const BY = 736;   // 세 화면의 아래 끝
      // 3D 개편은 원본(1130×569)보다 조금 세로로 길게 잘라(양옆을 약 15px씩 덜어 냄) 가로 840으로 둔다
      const S = [
        { src: 'assets/shots/c5_game_v1.jpg', x: 120, w: 370, hh: 207, name: '버전 1', desc: '2D' },
        { src: 'assets/shots/c5_game_v2.jpg', x: 510, w: 370, hh: 207, name: '버전 2', desc: '그림을 이어 붙여 움직임을 입힘' },
        { src: 'assets/shots/c5_game_3d.jpg', x: 1000, w: 840, hh: 440, name: '3D 개편', desc: 'Blender를 MCP로 연결해 다시 만듦' },
      ];
      this.shots = S.map((d, i) => K.photo(el, d.src, { x: d.x, y: BY - d.hh, w: d.w, h: d.hh, r: i === 2 ? 30 : 20, shadow: true }));
      this.labs = S.map((d, i) => K.text(el, `<div style="font-size:${i === 2 ? 40 : 36}px;font-weight:800;letter-spacing:-0.035em;color:var(--fg)">${d.name}</div>` +
        `<div style="margin-top:6px;font-size:30px;font-weight:600;letter-spacing:-0.025em;color:var(--fg2);white-space:nowrap">${d.desc}</div>`, { x: d.x + 4, y: BY + 26 }));
      // 화살표(버전 2 화면의 세로 가운데, 두 화면 사이)
      const AY = BY - 104, SX = 932;
      const sv = K.svg(el);
      this.arrow = K.path(sv, `M898,${AY} L984,${AY}`, { stroke: 'var(--fg)', width: 11, arrow: true });
      // 「막힌 곳」: 오른쪽 끝(x 958)을 화살표 위에 맞추고 버전 1·2 위의 빈자리에 둔다
      this.blk = K.text(el, `<div style="display:flex;align-items:center;justify-content:flex-end;gap:16px"><span class="wx" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:60px;height:60px;border-radius:50%;background:var(--warn)">${K.icon('x', { size: 32, color: '#fff', stroke: 3.4 })}</span>` +
        `<span class="t-warn" style="font-size:46px;font-weight:800;letter-spacing:-0.04em">막힌 곳</span></div>` +
        `<div style="margin-top:12px;font-size:34px;font-weight:650;letter-spacing:-0.03em;color:var(--fg);white-space:nowrap">그림만으로는 움직임이 일정하게 나오지 않음</div>`, { x: 958 - 760, y: 330, w: 760, align: 'right' });
      this.wx = this.blk.querySelector('.wx');
      const by = 330 + this.blk.offsetHeight + 18;
      this.stem = K.path(sv, `M${SX},${by} L${SX},${AY - 28}`, { stroke: 'var(--fg3)', width: 5, dash: '2 13' });
      this.foot = K.text(el, `첫 버전 · 에이전트 ${B('12')}개 · 승인 기준 ${B('22')}개로 판정`, { x: 122, y: 920, size: 42, weight: 650, ls: -0.035, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = [0.4, 0.62, 1.55];
      this.shots.forEach((p, i) => p.render(t, T[i], { dir: i === 2 ? 'left' : 'up', dur: i === 2 ? 0.75 : 0.6, zoom: 1.06, settle: 1.2 }));
      this.labs.forEach((l, i) => K.rise(l, t, T[i] + 0.35, { y: 18 }));
      K.rise(this.blk, t, 1.0, { y: 16, blur: 0 });
      K.pop(this.wx, t, 1.05, { f: 2.4, z: 0.5 });
      this.stem.render(t, 1.2, 0.3);
      this.arrow.render(t, 1.35, 0.35);
      K.rise(this.foot, t, 2.2, { y: 20 });
    },
  });

  // 7. node-graph · sky 바탕. 제목은 가운데 맞춤 두 줄(앞의 두 장은 왼쪽 위 제목이라 여기서 바꾼다). 「인용 확인」(가장 크게, 같은 에이전트 원 + --fg 둥근 테두리)을
  //    화면 한가운데(x 960)에 두고, 왼쪽에 찾기 셋(세로로 겹친 원)과 분석, 오른쪽에 쓰기와 그 결과인 흰 문서 카드. 흰 논문 종이가 분석에서 나와 인용 확인 앞에 줄을 서고,
  //    인용 확인을 지난 종이에만 통과 표식이 붙어 쓰기로 간다. 그 선 위에 체크 표식이 붙은 흰 칩 「확인된 논문만」. 문서 카드의 두 줄에도 같은 통과 표식. 맨 아래 가운데 보조 한 줄
  DECK.slide({
    id: 'c5-paper-team', title: '논문 서베이는 찾기, 분석, 인용 확인, 쓰기로 나눴습니다', chapter: CH, layout: 'node-graph', theme: 'sky',
    notes: '세 번째는 3장에서 본 논문 서베이 저장소입니다. 논문 찾기를 셋이 동시에 하고, 분석하고, 인용을 확인하고, 씁니다. 3장에서 본 「인용마다 실제로 있는지 확인」은 이 팀에서 따로 맡은 단계였고, 그 확인을 통과한 논문만 본문에 들어갔습니다. 팀을 나눌 때 확인만 맡는 단계를 따로 둔 것입니다.\n[출처] ' + PAPER,
    setup(el) {
      this.hd = K.headline(el, '논문 서베이는 찾기, 분석,<br>인용 확인, 쓰기로 나눴습니다', { x: 160, y: 80, w: 1600, size: 72, lh: 1.18, align: 'center' });
      const Y = 584, FX = 214, fy = [Y - 84, Y, Y + 84];
      const AX = 524, GX = 960, WX = 1396, MS = 156, GS = 280, RR = GS / 2 + 22, LABY = 776, DX = 1612;
      const sv = K.svg(el);
      this.flinks = fy.map((y, i) => K.link(sv, [FX + 62, y], [AX - MS / 2 - 20, Y], { stroke: 'var(--fg3)', width: 5, arrow: i === 1 }));
      // 찾기 셋: 아래 원이 위 원을 조금 덮도록 겹친다(바탕색 테두리로 원 사이를 가른다)
      this.finds = fy.map(y => {
        const n = K.node(el, { x: FX, y, size: 104, kind: 'agent', icon: K.icon('search', { size: 50, color: '#fff' }) });
        n.mark.style.boxShadow = '0 0 0 6px var(--sky), var(--shadow-1)';
        return n;
      });
      this.l2 = K.link(sv, [AX + MS / 2 + 16, Y], [GX - RR - 16, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      this.l3 = K.link(sv, [GX + RR + 16, Y], [WX - MS / 2 - 20, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      this.l4 = K.link(sv, [WX + MS / 2 + 16, Y], [DX - 16, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true });
      this.ring = h('div', 'a', el);
      css(this.ring, { left: GX - RR + 'px', top: Y - RR + 'px', width: RR * 2 + 'px', height: RR * 2 + 'px', borderRadius: '50%', border: '6px solid var(--fg)', boxSizing: 'border-box' });
      const M = [[AX, MS, 'list', '분석', 46], [GX, GS, 'shield', '인용 확인', 56], [WX, MS, 'edit', '쓰기', 46]];
      this.mains = M.map(([x, sz, ico, lab, ls]) => K.node(el, { x, y: Y, size: sz, kind: 'agent', icon: K.icon(ico, { size: Math.round(sz * 0.42), color: '#fff' }), label: lab, labelSize: ls }));
      this.mains.forEach((n, i) => { n.lab.style.top = LABY - (Y - M[i][1] / 2) + 'px'; });   // 세 이름표의 윗선을 맞춘다
      this.fl = K.text(el, '<div style="font-size:46px;font-weight:750;letter-spacing:-0.03em;line-height:1.2">찾기</div><div style="font-size:32px;font-weight:600;color:var(--fg2);margin-top:4px;letter-spacing:-0.025em">셋이 동시에</div>', { x: FX - 120, y: LABY, w: 240, align: 'center' });
      // 논문 종이: 인용 확인 앞에 둘(아직 확인 전), 지난 뒤에 둘(통과 표식)
      const sheet = () => {
        const d = h('div', 'a', el, [0.62, 0.8, 0.7, 0.5].map((f, i) => `<span style="display:block;width:${Math.round(42 * f)}px;height:${i ? 5 : 7}px;border-radius:3px;background:${i ? 'var(--fg3)' : 'var(--fg2)'};margin-top:${i ? 7 : 0}px"></span>`).join(''));
        css(d, { left: 0, top: 0, width: '66px', height: '86px', padding: '13px 12px', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '10px', boxShadow: '0 1px 2px rgba(26,29,36,.08), 0 10px 22px rgba(40,60,120,.14)' });
        return d;
      };
      const okBadge = (parent, sz, pos) => { const b = h('div', '', parent, K.mark('ok', sz).replace('margin-right:0.35em;', '')); css(b, { position: 'absolute', lineHeight: 0, opacity: 0, ...pos }); return b; };
      this.qIn = [664, 736].map(x => ({ d: sheet(), x }));
      this.qOut = [1190, 1264].map(x => { const d = sheet(); return { d, x, b: okBadge(d, 38, { right: '-15px', top: '-15px' }) }; });
      this.PY = Y - 43;
      this.chip = K.chip(el, '확인된 논문만', { x: 0, y: Y - 150, size: 32, dot: 'ok', bg: '#FFFFFF', style: { fontWeight: 750, transformOrigin: '50% 100%' } });
      this.chip.style.left = Math.round((1190 + 1264) / 2 - this.chip.offsetWidth / 2) + 'px';
      // 쓰기의 결과: 흰 문서 카드. 통과한 두 편이 들어간 줄에 통과 표식
      const doc = (this.doc = h('div', 'a', el));
      css(doc, { left: DX + 'px', top: Y - 122 + 'px', width: '188px', height: '244px', padding: '26px 22px', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '22px', boxShadow: 'var(--shadow-2)' });
      const R = [{ w: 0.66, head: true }, { w: 0.9, ok: true }, { w: 0.74 }, { w: 0.84, ok: true }, { w: 0.56 }];
      this.docOk = [];
      R.forEach((r, i) => {
        const row = h('div', '', doc);
        css(row, { position: 'relative', display: 'flex', alignItems: 'center', height: r.head ? '30px' : '34px', marginTop: i ? '6px' : 0, paddingLeft: r.head ? 0 : '36px' });
        const bar = h('span', '', row);
        css(bar, { display: 'block', width: Math.round(108 * r.w) + 'px', height: r.head ? '12px' : '8px', borderRadius: '4px', background: r.head ? 'var(--fg2)' : 'var(--fg3)' });
        if (r.ok) this.docOk.push(okBadge(row, 26, { left: 0, top: '4px' }));
      });
      this.foot = K.text(el, `<span style="color:var(--fg);font-weight:750">3장에서 본 인용 확인을 따로 맡은 단계</span> · 통과한 논문만 본문에 들어감`, { x: 160, y: 924, w: 1600, size: 36, weight: 600, ls: -0.03, color: 'var(--fg2)', align: 'center', style: { whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.finds.forEach((n, i) => n.render(t, 0.4 + i * 0.07));
      K.rise(this.fl, t, 0.62, { y: 16 });
      this.flinks.forEach((l, i) => l.render(t, 0.75 + i * 0.05, 0.4));
      this.mains[0].render(t, 0.95);
      this.mains[0].busy(t, t > 1.05 && t < 1.4);
      this.l2.render(t, 1.15, 0.35);
      // 분석에서 나온 종이가 인용 확인 앞에 줄을 선다
      this.qIn.forEach((q, i) => {
        const p = prog(t, 1.25 + i * 0.1, 0.5);
        css(q.d, { left: (lerp(610, q.x, p) - 33).toFixed(1) + 'px', top: this.PY + 'px', opacity: clamp(p * 2).toFixed(3) });
      });
      this.mains[1].render(t, 1.45);
      K.pop(this.ring, t, 1.6, { f: 2.4, z: 0.55 });
      this.mains[1].busy(t, t > 1.6 && t < 2.1);
      this.l3.render(t, 1.8, 0.35);
      // 인용 확인을 지난 종이: 통과 표식을 달고 쓰기 쪽으로
      this.qOut.forEach((q, i) => {
        const p = prog(t, 1.9 + i * 0.1, 0.5);
        css(q.d, { left: (lerp(1130, q.x, p) - 33).toFixed(1) + 'px', top: this.PY + 'px', opacity: clamp(p * 2).toFixed(3) });
        K.pop(q.b, t, 2.2 + i * 0.07);
      });
      K.pop(this.chip, t, 2.15);
      this.mains[2].render(t, 2.2);
      this.l4.render(t, 2.35, 0.3);
      K.rise(this.doc, t, 2.45, { from: 0.94, y: 24, blur: 0 });
      this.docOk.forEach((b, i) => K.pop(b, t, 2.65 + i * 0.08));
      K.rise(this.foot, t, 2.5, { y: 18 });
    },
  });

  // 8. doc · 제목을 왼쪽 열에 크게, 오른쪽에 흰 문서 카드. 카드 머리줄은 「책 쓰기 팀」(굵게) 뒤에 저장소 이름과 파일 이름을 작게.
  //    변경 이력 다섯 줄이 위에서부터 하나씩 더해질 때마다 카드가 그만큼 길어지고, 새 줄은 잠깐 옅은 회색 면이 깔렸다가 사라진다.
  //    1번 줄은 출발점이라 번호 자리에 회색 「처음」 칩을 두고 글자를 보조 글자색으로 낮춘다(2~5번 줄은 번호와 진한 글자). 카드 아래 회색 보조 한 줄
  DECK.slide({
    id: 'c5-book-log', title: '실패할 때마다 이력에 한 줄이 늘었습니다', chapter: CH, layout: 'doc', theme: 'paper',
    notes: '네 번째는 제가 책을 쓸 때 만든 팀입니다. 처음에는 에이전트 8개로 시작했습니다. 그 뒤 편집 에이전트를 아홉 번째로 더했고, 표본을 뽑아 다시 확인하는 절차를 넣었고, 편집 에이전트가 찾는 문제의 기준을 늘렸습니다. 표본 확인에서 반드시 고칠 것으로 나온 10건도 반영했습니다. 책은 처음 구성 뒤에 더한 줄마다 직전 실행에서 찾은 결함을 고친 것이라고 적었습니다. 2장에서 본 CLAUDE.md의 변경 이력이 이렇게 쌓입니다.\n[출처] ' + BOOK,
    setup(el) {
      const X = 740, W = 1080;
      const card = (this.card = h('div', 'a', el));
      css(card, { left: X + 'px', top: 0, width: W + 'px', background: 'var(--card)', borderRadius: '34px', boxShadow: 'var(--shadow-2)', overflow: 'hidden' });
      const tab = h('div', '', card, `<span style="font-size:40px;font-weight:800;letter-spacing:-0.04em;color:var(--fg)">책 쓰기 팀</span>` +
        `<span style="font-size:28px;font-weight:600;letter-spacing:-0.02em;color:var(--fg2)"><span class="mono" style="font-weight:600">book-writer</span> 하네스의 <span class="mono" style="font-weight:700;color:var(--fg)">CLAUDE.md</span> 변경 이력</span>`);
      css(tab, { display: 'flex', alignItems: 'baseline', gap: '22px', padding: '30px 40px 26px', borderBottom: '2px solid var(--line)', whiteSpace: 'nowrap' });
      const D = ['에이전트 8개, 작업 방식 세 가지를 담은 스킬', '원고의 문제를 찾는 편집 에이전트를 9번째로 더함', '표본을 뽑아 다시 확인하는 절차를 넣음', '편집 에이전트가 찾는 문제를 8가지 기준으로 늘림', '표본 확인에서 반드시 고칠 것으로 나온 10건을 반영'];
      const num = (i) => `<span class="num" style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:17px;background:var(--bubble);font-size:30px;font-weight:800;color:var(--fg)">${i + 1}</span>`;
      const first = `<span style="display:inline-flex;align-items:center;justify-content:center;height:50px;padding:0 20px;border-radius:999px;background:rgba(26,29,36,.07);font-size:28px;font-weight:700;letter-spacing:-0.02em;color:var(--fg2);white-space:nowrap">처음</span>`;
      this.rows = D.map((txt, i) => {
        const r = h('div', '', card, `<span style="flex:none;display:inline-flex;justify-content:center;width:100px">${i ? num(i) : first}</span><span style="color:${i ? 'var(--fg)' : 'var(--fg2)'}">${txt}</span>`);
        css(r, { display: 'flex', alignItems: 'center', gap: '22px', padding: '18px 40px 18px 30px', fontSize: '35px', fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.4, whiteSpace: 'nowrap', borderTop: i ? '2px solid var(--line)' : 'none' });
        return r;
      });
      this.padH = 22;
      this.headH = tab.offsetHeight;
      this.rowH = this.rows.map(r => r.offsetHeight);
      const full = this.headH + this.rowH.reduce((a, b) => a + b, 0) + this.padH;
      // 카드와 보조 줄 묶음을 화면 세로 가운데에 둔다
      const Y = Math.round((1080 - (full + 90)) / 2);
      card.style.top = Y + 'px';
      this.foot = K.text(el, '처음 구성 뒤의 줄은 모두 직전 실행에서 찾은 결함을 고친 것', { x: X + 6, y: Y + full + 40, size: 33, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.hd = K.headline(el, '실패할 때마다<br>이력에 한 줄이<br>늘었습니다', { x: 120, y: Math.round(Y + full / 2 - 160), w: 600, size: 86, lh: 1.17 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.97, blur: 0, y: 40 });
      let H = this.headH + this.padH;
      this.rows.forEach((r, i) => {
        const st = 0.85 + i * 0.3;
        const p = prog(t, st, 0.42);
        H += this.rowH[i] * p;
        css(r, { opacity: clamp(p * 1.3).toFixed(3), transform: `translateY(${((1 - p) * -14).toFixed(1)}px)`, background: `rgba(26,29,36,${(0.06 * win(t, st, st + 0.7, 0.2, 0.45)).toFixed(3)})` });
      });
      this.card.style.height = H.toFixed(1) + 'px';
      K.rise(this.foot, t, 2.5, { y: 18 });
    },
  });

  // 9. timeline · 왼쪽 위에 흰 칩 「하네스 플러그인」, 그 아래 제목. 7월 한 줄은 큰 문장(64px)을 담은 옅은 판(앞에 큰 경고 색 가위표). 판의 가로 가운데를 시간축의 7월 자리(x 1100)에 맞추고
  //    판 아래 꼬리에서 선이 7월 점(경고 색 가위표 원)까지 내려온다. 굵은 가로 시간축은 7월 점 앞뒤에서 끊긴다(쓰던 것이 멈추고 다시 만든 자리).
  //    3월·4월 자리는 점 대신 단계 수만큼의 작은 네모(6개, 8개. 4월은 새로 더한 맨 앞·맨 뒤 네모만 진하게), 9월은 둥근 점. 3월·4월·9월은 축 아래 28px 한 줄씩. 날짜는 월만, 버전 번호는 노트에만
  DECK.slide({
    id: 'c5-plugin-history', title: '팀을 만드는 도구도 고쳐 왔습니다', chapter: CH, layout: 'timeline', theme: 'white',
    notes: '4장에서 설치한 하네스 플러그인도 같은 방식으로 바뀌었습니다. 2026년 3월의 1.0.0은 6단계였고, 4월의 1.1.0에서 맨 앞에 지금 상태를 점검하는 단계, 맨 뒤에 운영하며 고치는 단계를 더해 8단계가 되었습니다. 1.x는 클로드 코드 실험 기능의 팀 만들기 명령을 불렀는데, 클로드 코드가 바뀌면서 그 명령이 없어졌습니다. 실험 기능은 지금도 있지만, 팀을 만드는 방식이 달라진 것입니다. 그러자 팀을 만들지 못하고 에이전트 하나로만 일하게 되었는데, 겉으로는 드러나지 않았습니다. 그래서 7월의 2.0.0에서 그 기능을 쓰지 않게 바꾸고 전부 다시 만들었습니다. 9월의 2.1.0에서는 사용량 한도나 권한 거부처럼 다시 시도해도 소용없는 실패를 구분하게 했습니다.\n[출처] ' + PLUGIN,
    setup(el) {
      this.chip = K.chip(el, '하네스 플러그인', { x: 120, y: 84, size: 32, bg: '#FFFFFF', style: { fontWeight: 750, transformOrigin: '0 50%' } });
      this.hd = K.headline(el, '팀을 만드는 도구도 고쳐 왔습니다', { x: 120, y: 166, size: 68 });
      // 7월 판: 문장 폭을 잰 뒤 판 폭을 정하고, 판 가운데를 7월 자리에 맞춘다
      const AY = 846, X7 = (this.X7 = 1100), PY = 392, PH = 300, XS = 128, G = (this.G = 58);
      this.panel = K.card(el, { x: 0, y: PY, w: 100, h: PH, pad: 0, r: 44, shadow: 0, bg: 'var(--card)' });
      this.tail = h('div', 'a', el);
      css(this.tail, { left: X7 - 26 + 'px', top: PY + PH - 1 + 'px', width: 0, height: 0, borderLeft: '26px solid transparent', borderRight: '26px solid transparent', borderTop: '28px solid var(--card)' });
      this.m7 = K.text(el, '7월', { x: 0, y: PY + 48, size: 42, weight: 800, ls: -0.03 });
      this.s7 = K.text(el, '쓰던 실험 기능의 명령이 없어져<br>팀을 만들지 못하게 되자, 전부 다시 만듦', { x: 0, y: PY + 110, size: 64, weight: 800, lh: 1.24, ls: -0.045, style: { whiteSpace: 'nowrap' } });
      const W = 56 + XS + 48 + this.s7.offsetWidth + 64;
      const L = Math.max(120, Math.min(1800 - W, Math.round(X7 - W / 2)));
      css(this.panel, { left: L + 'px', width: W + 'px' });
      this.m7.style.left = this.s7.style.left = L + 56 + XS + 48 + 'px';
      this.bx = warnDot(el, L + 56 + XS / 2, PY + PH / 2, XS);
      // 시간축: 7월 점 앞뒤로 끊긴 두 토막
      this.axA = K.bar(el, { x: 120, y: AY - 7, w: X7 - G - 120, h: 14, r: 7, color: 'rgba(26,29,36,.16)' });
      this.axB = K.bar(el, { x: X7 + G, y: AY - 7, w: 1800 - X7 - G, h: 14, r: 7, color: 'rgba(26,29,36,.16)' });
      // 단계 네모 묶음(흰 바탕이 축을 가려 축 위에 얹힌 것처럼 보인다)
      const steps = (x, n, dark) => {
        const g = h('div', 'a', el, Array.from({ length: n }, (_, i) => `<span style="display:block;width:24px;height:24px;border-radius:7px;background:${dark(i) ? 'var(--fg)' : 'var(--fg3)'}"></span>`).join(''));
        css(g, { left: x - 10 + 'px', top: AY - 22 + 'px', display: 'flex', gap: '7px', padding: '10px', background: '#FFFFFF', borderRadius: '14px', transformOrigin: '30px 50%' });
        return g;
      };
      const lab = (html, x, right) => {
        const l = K.text(el, html, { x: x ?? 0, y: AY + 44, size: 28, weight: 600, ls: -0.02, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
        if (right) l.style.left = right - l.offsetWidth + 'px';
        return l;
      };
      this.X4 = 480;
      this.g3 = steps(130, 6, () => false);
      this.l3 = lab(`${B('3월')} · 처음 버전은 6단계`, 130);
      this.g4 = steps(this.X4, 8, i => i === 0 || i === 7);
      this.l4 = lab(`${B('4월')} · 맨 앞과 맨 뒤에 단계를 더해 8단계`, this.X4);
      this.d7 = warnDot(el, X7, AY, 76);
      this.d7.style.boxShadow = '0 0 0 9px #FFFFFF';
      this.d9 = dotEl(el, 1772, AY, 36, 'var(--fg)', '', '#FFFFFF');
      this.l9 = lab(`${B('9월')} · 다시 시도해도 소용없는 실패를 구분`, null, 1800);
      const sv = K.svg(el);
      this.up = K.path(sv, `M${X7},${AY - 38 - 16} L${X7},${PY + PH + 34}`, { stroke: 'var(--fg3)', width: 5 });
    },
    render(t) {
      K.pop(this.chip, t, 0.1);
      this.hd.render(t, 0.2);
      K.rise(this.panel, t, 0.5, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.tail, t, 0.5, { y: 30, blur: 0 });
      K.pop(this.bx, t, 0.75, { f: 2.4, z: 0.5 });
      K.rise(this.m7, t, 0.8, { y: 18 });
      K.rise(this.s7, t, 0.9, { y: 22 });
      // 축은 3월부터 7월 앞까지 일정한 속도로 자라고(1.1~1.8초), 7월 점이 켜진 뒤 9월까지 다시 자란다(1.92~2.3초). 축 끝이 닿는 순간 그 자리 표식이 켜진다
      const A0 = 1.1, A1 = 1.8, B0 = 1.92, B1 = 2.3;
      this.axA.el.style.transform = `scaleX(${prog(t, A0, A1 - A0, ease.linear).toFixed(4)})`;
      this.axB.el.style.transform = `scaleX(${prog(t, B0, B1 - B0, ease.linear).toFixed(4)})`;
      const at = (x) => A0 + (A1 - A0) * (x - 120) / (this.X7 - this.G - 120);
      K.pop(this.g3, t, A0, { f: 2.6, z: 0.6 });
      K.rise(this.l3, t, A0 + 0.1, { y: 14, dur: 0.5 });
      K.pop(this.g4, t, at(this.X4), { f: 2.6, z: 0.6 });
      K.rise(this.l4, t, at(this.X4) + 0.1, { y: 14, dur: 0.5 });
      K.pop(this.d7, t, A1, { f: 2.4, z: 0.5 });
      this.up.render(t, A1 + 0.08, 0.3);
      K.pop(this.d9, t, B1);
      K.rise(this.l9, t, B1 + 0.05, { y: 14, dur: 0.5 });
    },
  });

  // 10. statement · ink. 앞 줄(--fg2)이 먼저, 0.6초 뒤 결론 줄. 결론 줄이 다 솟은 뒤 「고친 기록」에 노란 형광펜이 그어진다(들어오면 바로, 클릭 없음)
  DECK.slide({
    id: 'c5-records', title: '팀이 커질수록 고친 기록이 쌓입니다', chapter: CH, layout: 'statement', theme: 'ink',
    notes: '팀이 커지면 실패할 곳도 늘어납니다. 앞의 팀들은 실패가 나오면 기준이나 확인 단계를 더했고, 책을 쓴 팀은 그때마다 변경 이력에 한 줄을 남겼습니다. 이것이 제 저장소에만 있는 일인지, 공개된 회사 사례에서도 보이는지 확인해 보겠습니다.\n[출처] ' + RECORDS,
    setup(el) {
      this.h1 = K.headline(el, '팀이 커질수록', { x: 120, y: 318, w: 1700, size: 150, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b>고친 기록</b>이 쌓입니다', { x: 120, y: 510, w: 1720, size: 184, lh: 1.15 });
      this.mk = K.marker(this.h2.el.querySelector('b'), { h: 0.5, bottom: 0.06 });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7);
      this.mk.render(t, 1.5);
    },
  });
})();
