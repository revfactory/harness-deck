/* 4장 파트 1 · 한 대화로는 벅찰 때 (deck/storyboard/ch04.md 「## 파트 ch04_p1」)
 * c4-explore 의 터미널은 _workspace/02_design/captures/c4_09_explore.txt 의 실제 실행 출력에서 옮겼다(표 아래 설명과 끝난 시간 줄은 생략).
 * 촬영: node deck/tools/shoot.mjs --unit ch04_p1 --steps all
 *       node deck/tools/shoot.mjs --unit ch04_p1 --match 'c4-subagent|c4-explore|c4-description|c4-one-vs-eight' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, clamp, css, h, rand } = DECK;
  const CH = '4장 일을 나눠 맡기다';
  const PARTS = ['처음으로 맡기기', '설명을 파일로', '확인 방법 붙이기', '나눠 맡기기', '팀 키우기', '이 강의 자료'];
  const SUB = 'Claude Code 공식 문서 「Create custom subagents」, 2026-11-29 확인';
  const HARNESS = 'Anthropic 「Harness design for long-running application development」(2026-03-24), 2026-11-29 확인';
  const ABTEST = 'revfactory/harness-abtest 공개 저장소 README, 2026-11-29 확인';
  const TEAMS = 'Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」, 2026-11-29 확인';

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
  // 화면 속 글자 자리를 나타내는 둥근 막대
  const bar = (w, o = {}) => `<span style="display:block;width:${w}px;height:${o.h ?? 16}px;border-radius:${(o.h ?? 16) / 2}px;background:${o.c || 'var(--fg3)'};opacity:${o.op ?? 0.55};${o.mt != null ? `margin-top:${o.mt}px;` : ''}"></span>`;
  // 아이콘을 넣은 둥근 배지(round: 원)
  const badge = (ico, bg, color, sz = 64, round = false) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${sz}px;height:${sz}px;border-radius:${round ? '50%' : Math.round(sz * 0.28) + 'px'};background:${bg};color:${color}">${K.icon(ico, { size: Math.round(sz * 0.55), color })}</span>`;
  const dotMark = (sz = 26) => `<span style="flex:none;display:inline-block;width:${sz}px;height:${sz}px;border-radius:50%;background:var(--agent)"></span>`;
  // 작은 종이 한 장. kind: 'plain'(막대만) | 'tip'(제목 막대·주소 줄·코드 상자) | 'index'(목차 줄)
  const paper = (el, x, y, w, kind) => {
    const hh = Math.round(w * 1.36), p = Math.round(w * 0.13);
    let inner = '';
    if (kind === 'tip') inner = bar(w * 0.62, { h: 9, c: 'var(--fg)', op: 0.7 }) + bar(w * 0.44, { h: 6, c: 'var(--fg2)', op: 0.6, mt: 7 }) +
      `<span style="display:block;margin-top:9px;height:${Math.round(w * 0.42)}px;border-radius:7px;background:var(--code-bg);padding:7px 8px;box-sizing:border-box">${bar(w * 0.36, { h: 5, c: '#E9EBF0', op: 0.6 })}${bar(w * 0.5, { h: 5, c: '#E9EBF0', op: 0.45, mt: 6 })}</span>`;
    else if (kind === 'index') inner = bar(w * 0.6, { h: 9, c: 'var(--fg)', op: 0.7 }) + [0.5, 0.42, 0.56, 0.38].map(f => `<span style="display:flex;align-items:center;gap:6px;margin-top:9px"><span style="flex:none;width:7px;height:7px;border-radius:50%;background:var(--fg2);opacity:.6"></span>${bar(w * f, { h: 6 })}</span>`).join('');
    else inner = bar(w * 0.6, { h: 9, op: 0.75 }) + [0.7, 0.66, 0.72, 0.5].map(f => bar(w * f, { h: 6, op: 0.5, mt: 9 })).join('');
    const d = h('div', 'a', el, inner);
    css(d, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', padding: p + 'px', boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '10px',
      boxShadow: '0 0 0 2px rgba(26,29,36,.07), 0 6px 16px rgba(26,29,36,.08)' });
    return d;
  };

  // 1. film · 4장 영상(마지막 화면은 peach 단색)
  K.film({
    id: 'c4-film', title: '4장 영상', chapter: CH, theme: 'peach',
    src: 'films/ch04.mp4', first: 'assets/films/ch04_first.jpg', poster: 'assets/films/ch04_poster.jpg',
    notes: '[영상 24초. 들어오면 바로 재생됩니다.]\n한 대화창에 조사 기록, 초안, 검토 요청이 계속 쌓이고, 맨 위에 있던 첫 지시가 화면 밖으로 밀려납니다. 영상은 「한 대화로 감당이 안 된다면요?」라는 질문으로 끝나고, 마지막 화면은 살구색 단색이라 장 표지로 그대로 이어집니다.\n끝나면 →를 눌러 장 표지로 넘어갑니다.',
  });

  // 2. chapter-cover · 장 표지(모든 장이 같은 구성). 판에는 이미지 가로의 57%만 보이므로 카드와 손이 판 가운데에 오게 맞춘다
  DECK.slide({
    id: 'c4-cover', title: '4장 일을 나눠 맡기다', chapter: CH, layout: 'chapter-cover', theme: 'peach',
    notes: '4장의 질문은 이것입니다. 한 대화로 감당이 안 될 만큼 일이 커지면 어떻게 할까요? 사람이 하던 방식과 같습니다. 일을 나눠서 맡깁니다. 다만 나누면 비용이 늘고, 나누면 안 되는 일도 있습니다. 그것까지 함께 보겠습니다.',
    setup(el) {
      this.c = K.chapter(el, { no: '4장', title: '일을<br>나눠 맡기다', q: '한 대화로 감당이 안 되면<br>어떻게 하죠?', parts: PARTS, cur: 3, img: 'assets/gen/c4_cover.webp', pos: '52% 50%' });
    },
    render(t) { this.c.render(t); },
  });

  // 3. scene · 앞 장 표지가 오른쪽 전체 높이 판이므로, 판을 화면 위쪽 가장자리에 붙이고(왼쪽 아래 모서리만 둥글게) 문장은 왼쪽 아래에 둔다.
  //    잘린 첫 말풍선이 화면 위 끝에 닿게 하고, 드러나는 동안 대화가 위로 밀려 올라간다
  DECK.slide({
    id: 'c4-piled', title: '조사 기록, 초안, 검토가 한 대화에 쌓였습니다', chapter: CH, layout: 'scene', theme: 'paper',
    notes: '3장까지 오면 한 대화에서 많은 일을 합니다. 메모를 읽고, 초안을 쓰고, 확인 스크립트를 돌리고, 검토까지 부탁합니다. 그러다 보면 파일 내용과 실행 기록이 대화를 채우고, 맨 처음 적은 지시는 한참 위에 남습니다. 2장에서 본 것처럼 대화가 길어질수록 앞에서 한 지시를 놓치기 쉽습니다. 공식 문서도 다시 보지 않을 검색 결과, 기록, 파일 내용이 대화를 채울 것 같으면 일을 따로 맡기라고 권합니다.\n[출처] ' + SUB,
    setup(el) {
      this.pl = plate(el, 'assets/gen/c4_piled.webp', { x: 700, y: 0, w: 1220, h: 920, r: '0 0 0 56px', crop: { x: 360, y: 58, w: 1120 }, origin: '50% 0%' });
      this.hd = K.headline(el, '조사 기록, 초안,<br>검토가 한 대화에<br>쌓였습니다', { x: 120, y: 470, w: 580, size: 72, lh: 1.2 });
      this.sub = K.text(el, `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:var(--card);box-shadow:var(--shadow-1);color:var(--fg)">${K.icon('arrow', { size: 30, stroke: 2.6 }).replace('<svg', '<svg style="transform:rotate(-90deg)"')}</span><span>맨 처음 적은 지시는<br>화면 위로 한참 올라가 있습니다</span>`,
        { x: 122, y: 800, w: 580, size: 34, weight: 600, lh: 1.45, ls: -0.025, color: 'var(--fg2)', style: { display: 'flex', alignItems: 'flex-start', gap: '20px' } });
    },
    render(t) {
      this.pl.render(t, 0, { dir: 'down', dur: 0.9, zoom: 1.05, dy: 50, settle: 2.4 });
      this.hd.render(t, 0.5);
      K.rise(this.sub, t, 1.0, { y: 24 });
    },
  });

  // 4. split · 앞 두 장이 모두 오른쪽 판이므로 판을 왼쪽 4할(768px)로 옮기고 왼쪽 가장자리에 붙인다.
  //    오른쪽 6할에 세 묶음을 세로 가운데로: 이끄는 줄(--fg2, 작게) → 제목 두 줄 → (간격) → 결론. 회색 상자는 두지 않는다.
  //    결론은 비교 대상 앞 절(--fg2)과 본문 두 줄로 나누고, 「따로 두고」에 본문이 다 나온 뒤 형광펜 한 번(강조 클릭 없는 슬라이드).
  //    판은 처음에 왼쪽 창(체크 다섯 개, 자기 평가) 쪽을 당겨 보이다가, 결론이 나올 때 주황 표시가 붙은 오른쪽 창까지 물러난다(제목 → 결론의 순서와 같다)
  DECK.slide({
    id: 'c4-self-praise', title: '에이전트는 자기 결과를 평가할 때 칭찬부터 했습니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '나누는 이유가 하나 더 있습니다. Anthropic은 2026년 3월 글에서, 에이전트에게 자기가 만든 결과를 평가하게 하면 자신 있게 칭찬하곤 한다고 적었습니다. 그리고 일하는 에이전트와 판단하는 에이전트를 나누는 것이 이 문제에 큰 도움이 됐다고 했습니다. 다만 나누기만 해서 끝나지는 않았습니다. 판단하는 쪽도 모델이라 후하게 평가하기 쉬워서 엄격하게 평가하도록 지시를 다듬어야 했고, 그래도 만든 쪽에게 자기 결과를 엄격하게 평가하게 하는 것보다는 훨씬 쉬웠다고 적었습니다. 이 글의 평가 담당은 실행 중인 앱의 화면을 직접 눌러 보며 확인했습니다.\n[출처] ' + HARNESS,
    setup(el) {
      // 판 768×1080. 원본 x 455~1183(높이 전체)을 판에 맞춘다(k = 1080/1024). 두 창과 가리키는 손끝이 모두 들어온다
      const PW = 768, k = 1080 / 1024, CX = 455;
      this.pl = plate(el, 'assets/gen/c4_self_praise.webp', { x: 0, y: 0, w: PW, h: 1080, r: '0 56px 56px 0', crop: { x: CX, y: 0, w: PW / k }, origin: '0 0' });
      // 처음 구도: 1.22배, 원본 (640, 470)(체크 다섯 개가 있는 왼쪽 창의 가운데)을 판 가운데(384, 520)에 둔다. 끝 구도는 변환 없음
      const S0 = 1.22, fx = 640, fy = 470;
      this.cam0 = { s: S0, tx: 384 + CX * k - S0 * fx * k, ty: 520 - S0 * fy * k };
      const X = 880, W = 940;
      this.lead = K.text(el, 'Anthropic이 해 보니', { x: X + 2, y: 0, size: 38, weight: 650, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.hd = K.headline(el, '에이전트는 자기 결과를<br>평가할 때 칭찬부터 했습니다', { x: X, y: 0, w: W, size: 72, lh: 1.2 });
      this.pre = K.text(el, '만든 쪽이 자기 결과를 엄격하게 보게 하기보다,', { x: X + 2, y: 0, w: W, size: 36, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.end = K.text(el, '판단하는 에이전트를 <b class="tk" style="font-weight:850">따로 두고</b><br>엄격하게 보도록 다듬는 편이 훨씬 쉬웠습니다', { x: X, y: 0, w: W, size: 46, weight: 700, lh: 1.38, ls: -0.04, style: { whiteSpace: 'nowrap' } });
      // 세로 배치: 이끄는 줄 → 16 → 제목 → 84 → 앞 절 → 14 → 결론 두 줄. 묶음 전체를 화면 세로 가운데에 둔다
      const els = [this.lead, this.hd.el, this.pre, this.end], gs = [16, 84, 14];
      const hs = els.map(e => e.offsetHeight);
      let y = Math.round(540 - (hs.reduce((a, b) => a + b, 0) + gs.reduce((a, b) => a + b, 0)) / 2);
      els.forEach((e, i) => { e.style.top = y + 'px'; y += hs[i] + (gs[i] || 0); });
      this.mk = K.marker(this.end.querySelector('.tk'), { h: 0.44 });
    },
    render(t) {
      K.wipe(this.pl.el, t, 0, { dir: 'left', dur: 0.9 });
      // 카메라: 들어오는 동안 1.25 → 1.22 로 조금 줄고(왼쪽 창), 결론이 나올 때(1.55~2.75초) 끝 구도로 물러나 오른쪽 창이 보인다
      const c = prog(t, 1.55, 1.2, ease.swift), z = ease.outCubic(clamp(t / 1.5));
      const { s: s0, tx: tx0, ty: ty0 } = this.cam0;
      const s = lerp(lerp(s0 + 0.03, s0, z), 1, c);
      css(this.pl.im, { transform: `translate(${lerp(tx0, 0, c).toFixed(1)}px, ${lerp(ty0, 0, c).toFixed(1)}px) scale(${s.toFixed(4)})` });
      K.rise(this.lead, t, 0.35, { y: 18, blur: 0 });
      this.hd.render(t, 0.45);
      K.rise(this.pre, t, 1.55, { y: 20 });
      K.rise(this.end, t, 1.67, { y: 24 });
      this.mk.render(t, 2.35);
    },
  });

  // 5. diagram · 왼쪽 큰 흰 카드 「지금 대화」, 오른쪽 작은 에이전트 카드. 위 화살표 「맡김」 → 오른쪽 카드에 기록 막대가 쌓임(왼쪽 카드는 그대로)
  //    → 아래 화살표 「요약만 돌아옴」 → 왼쪽 카드에 요약 말풍선 하나가 들어온다
  DECK.slide({
    id: 'c4-subagent', title: '따로 일하고 요약만 돌려받습니다', chapter: CH, layout: 'diagram', theme: 'paper',
    notes: '클로드 코드에는 일을 따로 맡기는 기능이 있습니다. 지금 대화가 일 하나를 다른 에이전트에게 맡기면, 그 에이전트는 자기 컨텍스트에서 자기 지시와 정해 준 도구로 일합니다. 파일을 읽고 검색한 기록은 그쪽에 쌓이고, 지금 대화에는 요약만 돌아옵니다. 이런 에이전트를 서브에이전트라고 부릅니다.\n[출처] ' + SUB,
    setup(el) {
      this.hd = K.headline(el, '따로 일하고 요약만 돌려받습니다', { x: 120, y: 84, size: 76 });
      // 왼쪽: 지금 대화(크게)
      const LX = 120, LY = 236, LW = 820, LH = 640;
      this.L = K.card(el, { x: LX, y: LY, w: LW, h: LH, r: 40, shadow: 2, bg: '#FFFFFF' });
      this.Lh = K.text(el, `${badge('chat', 'var(--bubble)', 'var(--fg)', 72)}<span>지금 대화</span>`, { x: LX + 48, y: LY + 40, size: 48, weight: 800, ls: -0.04, style: { display: 'flex', alignItems: 'center', gap: '22px', whiteSpace: 'nowrap' } });
      this.Lr = h('div', 'a', el); css(this.Lr, { left: LX + 48 + 'px', top: LY + 146 + 'px', width: LW - 96 + 'px', height: '2px', background: 'var(--line)' });
      const bub = (x, y, w, hh, bg, rad, inner) => { const b = h('div', 'a', el, inner); css(b, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', background: bg, borderRadius: rad, padding: '26px 30px', boxSizing: 'border-box' }); return b; };
      this.b1 = bub(LX + LW - 48 - 400, LY + 186, 400, 76, 'var(--human)', '38px 38px 12px 38px', bar(260, { h: 16, c: '#fff', op: 0.6 }));
      this.b2 = bub(LX + 48, LY + 292, 560, 124, 'var(--bubble)', '38px 38px 38px 12px', bar(470) + bar(330, { mt: 20 }));
      this.b3 = bub(LX + 48, LY + 446, 520, 124, 'var(--agent-soft)', '38px 38px 38px 12px',
        `<span style="display:flex;align-items:center;gap:16px">${dotMark(24)}${bar(300, { c: 'var(--agent)', op: 0.4 })}</span>${bar(400, { c: 'var(--agent)', op: 0.3, mt: 20 })}`);
      // 오른쪽: 따로 일하는 에이전트(작게)
      const RX = 1300, RY = 306, RW = 500, RH = 500;
      this.R = K.card(el, { x: RX, y: RY, w: RW, h: RH, r: 36, shadow: 1, bg: 'var(--agent-soft)' });
      this.Rdot = h('div', 'a', el); css(this.Rdot, { left: RX + 40 + 'px', top: RY + 44 + 'px', width: '34px', height: '34px', borderRadius: '50%', background: 'var(--agent)' });
      this.Rh = K.text(el, '따로 일하는 에이전트', { x: RX + 92, y: RY + 36, size: 38, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } });
      this.Rs = K.text(el, '자기 컨텍스트, 자기 지시,<br>정해 준 도구와 권한', { x: RX + 92, y: RY + 94, size: 28, weight: 600, lh: 1.4, ls: -0.02, color: 'var(--fg2)' });
      this.logs = [0.82, 0.6, 0.74, 0.5, 0.88, 0.66, 0.78].map((f, i) => {
        const r = h('div', 'a', el, `<span style="flex:none;width:12px;height:12px;border-radius:50%;background:var(--fg2);opacity:.45"></span>${bar(Math.round(300 * f * (0.9 + rand(i, 4) * 0.1)), { h: 12, c: 'var(--fg2)', op: 0.32 })}`);
        css(r, { left: RX + 44 + 'px', top: RY + 212 + i * 26 + 'px', display: 'flex', alignItems: 'center', gap: '14px' });
        return r;
      });
      this.Rc = K.text(el, '파일 읽기, 검색, 실행 기록은<br>여기에 쌓임', { x: RX + 44, y: RY + 400, size: 28, weight: 650, lh: 1.4, ls: -0.025, color: 'var(--fg2)' });
      // 화살표 두 개와 이름표
      const sv = K.svg(el);
      this.aGo = K.path(sv, `M${LX + LW + 26},430 L${RX - 26},430`, { stroke: 'var(--fg2)', width: 5, arrow: true });
      this.aBack = K.path(sv, `M${RX - 26},${LY + 500} L${LX + LW + 26},${LY + 500}`, { stroke: 'var(--fg2)', width: 5, arrow: true });
      this.lGo = K.text(el, '맡김', { x: 0, y: 360, size: 34, weight: 800, ls: -0.03 });
      this.lBack = K.text(el, '요약만 돌아옴', { x: 0, y: LY + 524, size: 34, weight: 800, ls: -0.03, style: { whiteSpace: 'nowrap' } });
      const mid = (LX + LW + RX) / 2;
      this.lGo.style.left = Math.round(mid - this.lGo.offsetWidth / 2) + 'px';
      this.lBack.style.left = Math.round(mid - this.lBack.offsetWidth / 2) + 'px';
      this.foot = K.text(el, '이런 에이전트를 <b class="t-agent" style="font-weight:800">서브에이전트</b>라고 부릅니다', { x: 120, y: 930, size: 42, weight: 700, ls: -0.035 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      K.rise(this.L, t, 0.4, { from: 0.97, blur: 0, y: 36 });
      K.rise(this.Lh, t, 0.55, { y: 16, blur: 0 });
      this.Lr.style.opacity = prog(t, 0.6, 0.3).toFixed(3);
      K.rise(this.b1, t, 0.7, { y: 20, blur: 0, dur: 0.45, from: 0.96 });
      K.rise(this.b2, t, 0.78, { y: 20, blur: 0, dur: 0.45, from: 0.96 });
      K.rise(this.R, t, 0.62, { from: 0.96, blur: 0, y: 36 });
      K.pop(this.Rdot, t, 0.8);
      K.rise(this.Rh, t, 0.78, { y: 16, blur: 0 });
      K.rise(this.Rs, t, 0.86, { y: 16, blur: 0 });
      this.aGo.render(t, 1.05, 0.45);
      K.pop(this.lGo, t, 1.2);
      // 맡긴 뒤 오른쪽에서만 기록이 쌓인다(일하는 동안 점 둘레에 고리)
      this.logs.forEach((r, i) => K.wipe(r, t, 1.5 + i * 0.1, { dir: 'left', dur: 0.35 }));
      const busy = t > 1.45 && t < 2.55;
      this.Rdot.style.boxShadow = busy ? `0 0 0 ${(6 + 4 * Math.sin(t * 6)).toFixed(1)}px rgba(242,92,42,.22)` : 'none';
      K.rise(this.Rc, t, 2.25, { y: 14, blur: 0, dur: 0.45 });
      this.aBack.render(t, 2.55, 0.45);
      K.pop(this.lBack, t, 2.7);
      K.rise(this.b3, t, 2.9, { x: 40, y: 0, blur: 0, dur: 0.5, from: 0.96 });
      K.rise(this.foot, t, 3.15, { y: 20 });
    },
  });

  // 6. terminal · ink 전면. 요청 → Explore 호출 두 줄(뒤에서 일하는 동안 ⏺ 가 깜박임) → 돌아온 답 첫 문장과 상자 선 표 세 줄.
  //    표의 한글 칸은 고정폭 글자 폭과 맞지 않아 상자 문자 대신 선을 그은 칸으로 그린다. 맨 아래 흰 보조 한 줄
  DECK.slide({
    id: 'c4-explore', title: '요청 한 줄로 맡길 수 있습니다', chapter: CH, layout: 'terminal', theme: 'ink',
    notes: '서브에이전트는 따로 만들지 않아도 몇 가지가 처음부터 들어 있습니다. 폴더를 읽기만 하는 Explore에게 메모들의 한계 항목을 모아 오게 했더니, Explore는 뒤에서 따로 일했고, 끝나자 메모 세 개의 한계를 줄 번호와 함께 표로 돌려줬습니다. 그동안 지금 대화에는 다른 일을 시킬 수도 있습니다. 메모를 하나하나 연 기록은 지금 대화에 남지 않습니다.\n[출처] ' + SUB + ' · 실습 4 실행 캡처 c4_09_explore.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '요청 한 줄로 맡길 수 있습니다', { x: 120, y: 70, size: 68 });
      // 답 첫 문장은 원문(110칸 창)에서 「하나씩 있어요.」 뒤에 이어지지만 첫 문장까지만 한 줄로 옮긴다
      this.cd = K.code(el, { x: 120, y: 192, w: 1680, h: 'auto', title: 'lab4 — claude', size: 36, bg: 'var(--card)', blank: 0.5, lines: [
        '❯ Explore 에이전트에게 notes 메모들의 한계 항목만 모아 오게 해 줘', '',
        '⏺ Explore(Collect limitations from notes)',
        '  ⎿  Backgrounded agent (↓ to manage · ctrl+o to expand)', '',
        '⏺ notes 폴더에는 메모가 세 개 있고, 셋 다 9번째 줄에 "- 한계:" 항목이 하나씩 있어요.', '',
        { t: '' },
      ] });
      const R = this.cd.rows;
      // 표(상자 선): 칸마다 왼쪽 1칸 여백. 원문 화면에는 머리 행이 있으나 스토리보드 문구대로 세 줄만 둔다
      const tr = R[7].r;
      tr.innerHTML = ''; css(tr, { height: 'auto', overflow: 'visible', paddingTop: '4px' });
      const ln = '2px solid rgba(166,173,187,.55)';
      const grid = h('div', '', tr);
      css(grid, { marginLeft: '2ch', display: 'inline-grid', gridTemplateColumns: 'auto auto', border: ln });
      const data = [['notes/memo1.md:9', '반마다 강사가 달랐다. 발언의 질은 재지 않았다'], ['notes/memo2.md:9', '연구실이 스스로 참여를 신청했다. 비교군이 없다'], ['notes/memo3.md:9', '한 학기, 한 학교의 결과다']];
      this.cells = data.map(([a, b], i) => [a, b].map((txt, j) => {
        const c = h('div', '', grid);
        c.textContent = txt;
        css(c, { padding: '6px 1.2ch', borderTop: i ? ln : 'none', borderRight: j === 0 ? ln : 'none', whiteSpace: 'nowrap', lineHeight: 1.5 });
        return c;
      }));
      this.pre2 = R[2].r.firstChild;   // Explore 호출 줄의 ⏺
      this.chips = K.text(el, '<span style="margin-right:6px">처음부터 들어 있는 서브에이전트</span>' +
        [['Explore', '읽기 전용 탐색'], ['Plan'], ['general-purpose']].map(([n, d]) => `<span style="display:inline-flex;align-items:center;gap:12px;background:rgba(242,243,245,.10);border-radius:999px;padding:8px 22px"><span class="mono" style="font-weight:700">${n}</span>${d ? `<span style="color:var(--fg2);font-weight:600">${d}</span>` : ''}</span>`).join('') +
        '<span style="color:var(--fg2)">등</span>',
        { x: 120, y: 928, size: 32, weight: 700, ls: -0.025, style: { display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap' } });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.35, { each: 0.08 });
      // 줄 시각을 실제 흐름에 맞춰 다시 정한다: 호출 두 줄 → (뒤에서 일하는 동안) → 답과 표
      const R = this.cd.rows;
      const at = { 1: 1.65, 2: 1.7, 3: 1.85, 4: 2.6, 5: 2.65, 6: 2.75, 7: 2.8 };
      for (const i in at) R[i].r.style.opacity = prog(t, at[i], 0.3).toFixed(3);
      this.cells.forEach((row, i) => row.forEach(c => (c.style.opacity = prog(t, 2.85 + i * 0.1, 0.3).toFixed(3))));
      const working = t > 1.95 && t < 2.6;
      this.pre2.style.opacity = working ? (0.25 + 0.75 * (0.5 + 0.5 * Math.cos((t - 1.95) * 9))).toFixed(3) : 1;
      K.rise(this.chips, t, 3.2, { y: 20, blur: 0 });
    },
  });

  // 7. doc · 실습 4의 1단계에서 만든 실제 writer.md(captures/c4_02b_writer.md)를 흰 문서 카드 하나에 옮긴다.
  //    앞 두 장(c4-subagent, c4-explore)과 뒤 장(c4-description)이 모두 「왼쪽 위 제목 + 아래 본문」이라, 이 장은 제목을 왼쪽 열에 세 줄로 크게 두고
  //    문서 카드를 오른쪽에 세로로 길게 세운다(같은 틀이 네 장 이어지지 않게).
  //    머리말 세 줄을 --- 로 감싸고, 본문은 두 줄만 남기고 사이와 끝을 흐린 … 로 줄인다(터미널 글꼴 34px).
  //    name·description 두 줄의 키에만 사람 색 밑줄이 그어진다(사람이 꼭 적는 것). 카드 아래 보조 한 줄의 같은 두 낱말에도 같은 밑줄.
  //    설명 칩, 지시선, 회색 막대 견본은 두지 않는다
  DECK.slide({
    id: 'c4-agent-file', title: '역할은 파일 한 장으로 정합니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '내 일에 맞는 서브에이전트는 파일 한 장으로 만듭니다. 실습 4에서 만들 writer 역할 파일입니다. 맨 위 머리말에 이름과, 언제 이 역할에게 맡길지를 적는 설명이 필수입니다. 쓸 도구와 모델은 골라서 적는데, 이 파일은 도구만 적었습니다. 그 아래에 이 역할이 따를 지시를 씁니다. 이 폴더에서만 쓰려면 폴더 안의 .claude/agents에, 모든 폴더에서 쓰려면 내 홈 폴더의 .claude/agents에 둡니다.\n[출처] ' + SUB + ' · 실습 4에서 만든 역할 파일 c4_02b_writer.md, 2026-11-29',
    setup(el) {
      const CX = 640, CW = 1160;
      // 사람 색 밑줄을 붙일 낱말(밑줄은 render 에서 왼쪽부터 그어진다)
      const ul = (w, th = 6, off = 2) => `<span class="ulw" style="position:relative;display:inline-block;text-indent:0">${w}<i class="ul" style="position:absolute;left:-2px;right:-2px;bottom:${off}px;height:${th}px;border-radius:${th / 2}px;background:var(--human);transform:scaleX(0);transform-origin:0 50%"></i></span>`;
      const dim = s => `<span style="color:var(--fg2);font-weight:500">${s}</span>`;
      const key = (k, mark) => `<span style="font-weight:700">${mark ? ul(k) : k}</span>${dim(':')} `;
      this.doc = K.doc(el, { x: CX, y: 0, w: CW, h: 600, name: '.claude/agents/writer.md', nameSize: 34, size: 34, bg: '#FFFFFF', lines: [
        dim('---'),
        key('name', true) + 'writer',
        key('description', true) + 'notes/ 의 메모 세 개(memo1~3.md)를 바탕으로 연구 동향 한 단락을 써서 draft.md에 저장한다. 초안 작성이나 리뷰 반영 후 다시 쓸 때 사용.',
        key('tools') + 'Read, Glob, Write',
        dim('---'),
        '',
        '너는 연구 동향 단락을 쓰는 작성자다.',
        dim('…'),
        '수치는 메모에 적힌 그대로 옮긴다.',
        dim('…'),
      ] });
      css(this.doc.body, { padding: '24px 48px 30px', lineHeight: 1.52, color: 'var(--fg)', fontFamily: 'var(--mono)', fontVariantLigatures: 'none', fontWeight: 500 });
      css(this.doc.el.firstChild, { padding: '24px 48px' });
      // description 은 실제 편집기처럼 키 뒤 칸에 맞춰 이어지는 줄을 들여 쓴다(13칸)
      css(this.doc.rows[2], { paddingLeft: '13ch', textIndent: '-13ch' });
      this.doc.rows[5].style.height = '14px';
      [0, 4, 7, 9].forEach(i => { this.doc.rows[i].style.lineHeight = 1.25; });   // --- 와 … 줄은 낮게
      this.doc.el.style.height = 'auto';
      this.uls = [...this.doc.el.querySelectorAll('.ul')];
      // 카드 아래 보조 한 줄. name·description 에 같은 밑줄
      this.foot = K.text(el, `${ul('<span class="mono" style="color:var(--fg)">name</span>', 5, -2)}과 ${ul('<span class="mono" style="color:var(--fg)">description</span>', 5, -2)}은 꼭 적고, <span class="mono" style="color:var(--fg)">tools</span>와 <span class="mono" style="color:var(--fg)">model</span>은 골라서 적습니다`,
        { x: CX + 2, y: 0, size: 36, weight: 650, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      this.fuls = [...this.foot.querySelectorAll('.ul')];
      // 카드와 보조 줄을 한 묶음으로 화면 세로 가운데에 둔다
      const dh = this.doc.el.offsetHeight, fh = this.foot.offsetHeight, GAP = 40;
      const top = Math.round((1080 - dh - GAP - fh) / 2);
      this.doc.el.style.top = top + 'px';
      this.foot.style.top = top + dh + GAP + 'px';
      // 왼쪽 열 제목 세 줄: 카드의 첫 줄(머리말) 높이에 맞춘다
      this.hd = K.headline(el, '역할은<br>파일 한 장으로<br>정합니다', { x: 120, y: 0, w: CX - 160, size: 84, lh: 1.18 });
      this.hd.el.style.top = Math.round(top + dh / 2 - this.hd.el.offsetHeight / 2 - 40) + 'px';
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.doc.render(t, 0.4, { each: 0.07, y: 50 });
      this.uls.forEach((u, i) => { u.style.transform = `scaleX(${prog(t, 1.55 + i * 0.14, 0.45, ease.swift).toFixed(4)})`; });
      K.rise(this.foot, t, 1.95, { y: 20 });
      this.fuls.forEach((u, i) => { u.style.transform = `scaleX(${prog(t, 2.4 + i * 0.12, 0.4, ease.swift).toFixed(4)})`; });
    },
  });

  // 8. flow · 사람 노드에서 시작하는 가로 흐름(노드 넷, 이름표는 노드 위). 둘째 노드 아래에 역할 카드 세 장이 머리만 보이게 겹쳐 있고,
  //    설명 막대를 차례로 읽은 뒤 writer 가 더미에서 위로 빠져나와 셋째 노드(맞는 역할에게 맡김) 아래에 선다. 오른쪽 아래 흰 카드에 이름을 불러 맡기는 방법.
  //    카드는 넷째 노드가 아니라 셋째 노드로 가는 다른 길이므로, 카드 위쪽 가운데의 사람 표식(둥근 네모)에서 셋째 노드 오른쪽 아래로 점선 화살표를 긋고
  //    점선 옆에 「또는」을 둔다. 내가 역할을 고르는 길이라 점선은 사람 색(writer 의 에이전트 점선과 같은 굵기·간격)
  DECK.slide({
    id: 'c4-description', title: '클로드가 설명을 보고 맡길 역할을 고릅니다', chapter: CH, layout: 'flow', theme: 'paper',
    notes: '클로드는 역할 파일마다 적힌 설명을 보고 누구에게 맡길지 정합니다. 2장의 스킬과 같습니다. 설명이 흐리면 맡겨야 할 때 맡기지 않습니다. 「writer로 초안 써 줘」처럼 이름을 불러 요청하면 대개 그 역할에게 맡깁니다. 꼭 그 역할에게 맡기려면 @를 치고 목록에서 writer를 고릅니다.\n[출처] ' + SUB,
    setup(el) {
      this.hd = K.headline(el, '<b class="t-agent">클로드가</b> 설명을 보고 맡길 역할을 고릅니다', { x: 120, y: 80, size: 76 });
      const Y = 430, xs = [230, 640, 1080, 1560];
      const st = [['human', 'chat', '요청'], ['agent', 'search', '역할 파일의<br><span class="mono" style="font-size:.9em">description</span>을 읽음'], ['agent', 'arrow', '맞는 역할에게<br>맡김'], ['agent', 'chat', '요약을 받아<br>답함']];
      this.nodes = st.map(([kind, ico, lab], i) => K.node(el, { x: xs[i], y: Y, size: 124, kind, side: 'top', icon: K.icon(ico, { size: 58, color: '#fff' }), label: lab, labelSize: 34, wrap: 400 }));
      const sv = K.svg(el);
      this.links = [0, 1, 2].map(i => K.link(sv, [xs[i] + 82, Y], [xs[i + 1] - 82, Y], { straight: true, stroke: 'var(--fg3)', width: 5, arrow: true }));
      // 역할 카드 세 장: 뒤 카드일수록 위에 있어 머리(이름)만 보인다. 가운데 writer 가 빠져나온다
      const CW = 360, CHh = 168, CX = xs[1] - CW / 2;
      const card = (name, x, y) => {
        const c = K.card(el, { x, y, w: CW, h: CHh, pad: 0, r: 26, shadow: 2, bg: '#FFFFFF',
          html: `<div style="display:flex;align-items:center;gap:14px;height:76px;padding:0 28px"><span style="display:inline-flex;color:var(--fg2)">${K.icon('file', { size: 34 })}</span><span class="mono" style="font-size:32px;font-weight:700">${name}</span><span class="pk" style="margin-left:auto;opacity:0">${dotMark(24)}</span></div>` +
            `<div class="ds" style="padding:6px 28px 0">${bar(250, { h: 14 })}${bar(180, { h: 14, mt: 14 })}</div>` });
        return { c, ds: c.querySelector('.ds'), pk: c.querySelector('.pk') };
      };
      this.cards = [['Explore', CX - 36, 552], ['writer', CX, 628], ['reviewer', CX + 36, 704]].map(([n, x, y]) => card(n, x, y));
      this.pick = this.cards[1];
      // writer 가 설 자리: 셋째 노드 바로 아래(짧은 점선으로 노드와 잇는다)
      this.moveTo = { dx: xs[2] - CW / 2 - CX, dy: 560 - 628 };
      this.hand = K.path(sv, `M${xs[2]},${Y + 74} L${xs[2]},${560 - 12}`, { stroke: 'var(--agent)', width: 4, dash: '3 10' });
      // 이름을 불러 맡기는 방법(카드 자리·크기는 이전과 같다: x 1300, y 600, 폭 500)
      const TX = 1300, TY = 600, TW = 500;
      this.tip = K.card(el, { x: TX, y: TY, w: TW, pad: 40, r: 32, shadow: 1, bg: '#FFFFFF',
        html: '<div style="font-size:34px;font-weight:800;letter-spacing:-0.04em;line-height:1.3"><b class="t-human" style="font-weight:850">내가</b> 이름을 불러<br>맡길 수도 있습니다</div>' +
          '<div class="mono" style="display:inline-block;margin-top:22px;background:var(--code-bg);color:var(--code-fg);border-radius:16px;padding:12px 22px;font-size:30px;font-weight:600;white-space:nowrap"><span style="color:var(--code-human);font-weight:700">❯</span> writer로 초안 써 줘</div>' +
          `<div style="margin-top:22px;font-size:30px;font-weight:650;letter-spacing:-0.03em;line-height:1.4;color:var(--fg2)">꼭 그 역할에게 맡기려면</div>` +
          `<div style="display:flex;align-items:center;gap:10px;margin-top:8px;font-size:30px;font-weight:650;letter-spacing:-0.03em;color:var(--fg2)">${K.keycap('@', { size: 26 })}<span>로 골라 부릅니다</span></div>` });
      // 다른 길: 카드 위쪽 가운데(사람 표식) → 셋째 노드 오른쪽 아래. writer 카드(오른쪽 위 모서리 1260, 560) 위로 지나가고,
      // 셋째→넷째 연결선(y 430)과는 방향이 달라 되돌아가는 선으로 읽히지 않는다
      const ox = TX + TW / 2, oy = TY, a = 42 * Math.PI / 180, ex = xs[2] + 78 * Math.cos(a), ey = Y + 78 * Math.sin(a);
      this.orMark = h('div', 'a', el);
      css(this.orMark, { left: ox - 13 + 'px', top: oy - 13 + 'px', width: '26px', height: '26px', borderRadius: '8px', background: 'var(--human)', boxShadow: '0 0 0 5px var(--paper)', zIndex: 2 });
      this.orLine = K.path(sv, `M${ox},${oy - 20} L${ex.toFixed(1)},${ey.toFixed(1)}`, { stroke: 'var(--human)', width: 4, dash: '3 10', arrow: true });
      // 「또는」: 점선 가운데 위쪽
      const mx = (ox + ex) / 2, my = (oy - 20 + ey) / 2;
      this.orLab = K.text(el, '또는', { x: 0, y: 0, size: 28, weight: 700, ls: -0.02, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      css(this.orLab, { left: Math.round(mx - this.orLab.offsetWidth / 2 - 6) + 'px', top: Math.round(my - this.orLab.offsetHeight - 22) + 'px' });
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = [0.45, 0.9, 2.2, 2.65];
      this.nodes.forEach((n, i) => { n.render(t, T[i]); n.busy(t, i > 0 && t > T[i] + 0.2 && t < (T[i + 1] ?? 3.1) + 0.05); });
      this.links.forEach((l, i) => l.render(t, T[i] + 0.25, 0.4));
      // 둘째 노드가 켜지면 카드 세 장이 놓이고, 설명 막대가 차례로 짙어지며 읽힌다
      this.cards.forEach((k, i) => {
        K.rise(k.c, t, 1.05 + i * 0.07, { from: 0.96, blur: 0, y: 30, dur: 0.5 });
        const rd = DECK.win(t, 1.4 + i * 0.16, 1.4 + i * 0.16 + 0.22, 0.08, 0.12);
        k.ds.style.filter = rd > 0 ? `brightness(${(1 - 0.45 * rd).toFixed(3)})` : '';
      });
      // writer 가 더미에서 빠져나와 셋째 노드 아래로 간다. 나머지 두 장은 옅어진다
      const mv = prog(t, 1.95, 0.55, ease.swift);
      const { dx, dy } = this.moveTo;
      this.pick.c.style.transform += ` translate(${(dx * mv).toFixed(1)}px, ${(dy * mv).toFixed(1)}px)`;
      this.pick.c.style.zIndex = mv > 0 ? 3 : '';
      this.pick.c.style.boxShadow = mv > 0.4 ? 'var(--shadow-3)' : '';
      this.pick.pk.style.opacity = prog(t, 2.3, 0.3).toFixed(3);
      this.hand.render(t, 2.35, 0.3);
      [this.cards[0], this.cards[2]].forEach(k => { k.c.style.opacity = (parseFloat(k.c.style.opacity) * lerp(1, 0.5, mv)).toFixed(3); });
      K.rise(this.tip, t, 2.95, { from: 0.97, blur: 0, y: 30 });
      // 카드가 들어오면 사람 표식이 붙고, 점선이 카드 쪽에서 셋째 노드 쪽으로 그어진다(3.65초에 끝)
      K.pop(this.orMark, t, 3.15);
      const q = this.orLine.render(t, 3.25, 0.4);
      if (q > 0) this.orLine.el.style.clipPath = `inset(0 0 0 ${((1 - q) * 100).toFixed(2)}%)`;   // 오른쪽(카드)부터 드러나게
      K.rise(this.orLab, t, 3.4, { y: 12, blur: 0, dur: 0.4 });
    },
  });

  // 9. compare · 위쪽 가운데 요청 한 줄, 그 아래 같은 머리띠의 같은 폭 카드 두 장.
  //    흰 바탕이므로 카드 본문은 var(--card)(#F4F2EE), 머리띠는 그보다 한 단계 진한 #E6E2DA 로 두어 그림자 없이도 두 카드의 경계가 보이게 한다.
  //    문서 아이콘 대신 장면 일러스트(책상 위 종이) 한 장을 같은 배율로 잘라 두 카드에 나눠 넣는다: 왼쪽은 종이 한 장, 오른쪽은 목차와 여덟 장.
  //    오른쪽은 왼쪽부터 드러나 종이가 차례로 보인다. 강조 클릭 없음
  DECK.slide({
    id: 'c4-one-vs-eight', title: '같은 한 줄 요청이 한 편과 여덟 편으로 갈렸습니다', chapter: CH, layout: 'compare', theme: 'white',
    notes: '나누면 무엇이 달라지는지 보여 주는 실험입니다. 제가 공개한 저장소에 있는 비교인데, 같은 한 줄 요청을 두 번 돌렸습니다. 팀 없이 돌리면 출처 없는 요약 문서가 한 편 나왔습니다. 역할 셋과 스킬 셋을 먼저 구성한 뒤 돌리면 정해진 형식의 여덟 편과 목차가 나왔고, 편마다 공식 문서 주소와 설정 예시가 붙었습니다.\n[출처] ' + ABTEST,
    setup(el) {
      this.hd = K.headline(el, '같은 한 줄 요청이 한 편과 여덟 편으로 갈렸습니다', { x: 120, y: 58, size: 64 });
      this.req = K.text(el, '「claude code 사용 팁 정리해주세요」', { x: 0, y: 160, size: 42, weight: 700, ls: -0.03,
        style: { background: 'var(--card)', borderRadius: '999px', padding: '12px 40px', whiteSpace: 'nowrap' } });
      this.req.style.left = Math.round(960 - this.req.offsetWidth / 2) + 'px';
      const Y = 264, HB = 84, CW = 820, XL = 120, XR = 980, k = 0.62;
      const mk = (x, head) => K.card(el, { x, y: Y, w: CW, h: 646, pad: 0, r: 36, shadow: 2, bg: 'var(--card)', style: { overflow: 'hidden' },
        html: `<div style="height:${HB}px;background:#E6E2DA;display:flex;align-items:center;padding:0 40px;font-size:36px;font-weight:800;letter-spacing:-0.035em">${head}</div>` });
      this.L = mk(XL, '팀 없이');
      this.R = mk(XR, '역할 셋과 스킬 셋을 먼저 구성');
      // 같은 그림·같은 배율: 왼쪽은 종이 한 장(원본 x 10~340), 오른쪽은 목차와 여덟 장(원본 x 335~1525)
      const IMG = 'assets/gen/c4_one_vs_eight.webp', IY = Y + HB + 24, IH = Math.round(630 * k);
      const wl = Math.round(330 * k), wr = Math.round(1190 * k);
      this.iL = plate(el, IMG, { x: XL + CW / 2 - wl / 2, y: IY, w: wl, h: IH, r: '20px', crop: { x: 10, y: 316, w: 330 } });
      this.iR = plate(el, IMG, { x: XR + CW / 2 - wr / 2, y: IY, w: wr, h: IH, r: '20px', crop: { x: 335, y: 316, w: 1190 } });
      const TY = IY + IH + 26;
      this.tL = K.text(el, '출처 없는 요약 문서 1편', { x: 0, y: TY, size: 38, weight: 750, ls: -0.035, style: { whiteSpace: 'nowrap' } });
      this.tL.style.left = Math.round(XL + CW / 2 - this.tL.offsetWidth / 2) + 'px';
      this.tR1 = K.text(el, '상황·방법·예시·주의점 형식의 8편과 목차', { x: XR + 41, y: TY, size: 38, weight: 750, ls: -0.035, style: { whiteSpace: 'nowrap' } });
      this.tR2 = K.text(el, '각 편에 공식 문서 주소와 설정 예시', { x: XR + 41, y: TY + 58, size: 32, weight: 600, ls: -0.025, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.req, t, 0.45, { y: 20, blur: 0, from: 0.96 });
      K.rise(this.L, t, 0.75, { from: 0.97, blur: 0, y: 36 });
      K.rise(this.R, t, 0.87, { from: 0.97, blur: 0, y: 36 });
      this.iL.render(t, 1.05, { dir: 'up', dur: 0.7, zoom: 1.06, settle: 1.6 });
      this.iR.render(t, 1.2, { dir: 'left', dur: 1.1, zoom: 1.04, settle: 1.8 });   // 왼쪽부터 드러나 종이가 차례로 보인다
      K.rise(this.tL, t, 1.6, { y: 18 });
      K.rise(this.tR1, t, 2.05, { y: 18 });
      K.rise(this.tR2, t, 2.15, { y: 18 });
    },
  });

  // 10. node-graph · 제목을 왼쪽 열에 세로로 크게 두고, 오른쪽에 큰 에이전트 원 셋(모으기 → 쓰기 → 정리하기)을 계단처럼 내려 놓는다.
  //     원마다 이름표는 오른쪽, 스킬 칩(회색 테두리)은 원 아래에 짧은 선으로 붙인다. 한 원이 일을 마치면 결과 종이가 화살표를 따라 다음 원으로 넘어간다
  DECK.slide({
    id: 'c4-tip-team', title: '그 팀은 셋이 나눠 맡았습니다', chapter: CH, layout: 'node-graph', theme: 'paper',
    notes: '여덟 편을 만든 팀의 구성입니다. 팁을 모으는 역할, 형식에 맞춰 쓰는 역할, 목차를 만들고 정리하는 역할이 있고, 각자 쓰는 스킬이 하나씩 있습니다. 2장의 스킬과 오늘 본 서브에이전트를 묶은 것입니다.\n[출처] ' + ABTEST,
    setup(el) {
      this.hd = K.headline(el, '그 팀은<br>셋이 나눠<br>맡았습니다', { x: 120, y: 360, w: 540, size: 104, lh: 1.14 });
      const SZ = 176, P = [[720, 240], [1020, 535], [1320, 830]];
      const D = [['search', '모으기', 'tip-researcher', 'tip-collect'], ['edit', '쓰기', 'tip-writer', 'tip-format'], ['list', '정리하기', 'tip-curator', 'tip-publish']];
      this.nodes = D.map(([ico, role, name], i) => K.node(el, { x: P[i][0], y: P[i][1], size: SZ, kind: 'agent', icon: K.icon(ico, { size: 82, color: '#fff' }), side: 'right',
        label: role, labelSize: 52, sub: `<span class="mono" style="font-weight:600">${name}</span>`, subSize: 30 }));
      const sv = K.svg(el);
      // 원과 원 사이: 아래로 내려갔다가 오른쪽으로 꺾이는 화살표(다음 원의 왼쪽으로 들어간다)
      this.routes = [0, 1].map(i => {
        const [x0, y0] = P[i], [x1, y1] = P[i + 1];
        const d = `M${x0},${y0 + SZ / 2 + 18} L${x0},${y1 - 28} Q${x0},${y1} ${x0 + 28},${y1} L${x1 - SZ / 2 - 22},${y1}`;
        return { pth: K.path(sv, d, { stroke: 'var(--fg3)', width: 6, arrow: true }), a: [x0, y0 + SZ / 2 + 18], b: [x0, y1], c: [x1 - SZ / 2 - 22, y1] };
      });
      // 스킬 칩: 이름표 아래(원 오른쪽 아래)에 둔다
      this.skills = D.map(([, , , sk], i) => {
        const [x, y] = P[i];
        const c = K.card(el, { x: x + SZ / 2 + 26, y: y + 30, w: 0, pad: 0, r: 20, shadow: 0, bg: '#FFFFFF',
          style: { width: 'auto', border: '3px solid var(--fg3)', padding: '12px 22px', display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' },
          html: `<span style="display:inline-flex;color:var(--fg2)">${K.icon('book', { size: 34 })}</span><span style="font-size:26px;font-weight:700;color:var(--fg2)">스킬</span><span class="mono" style="font-size:30px;font-weight:700">${sk}</span>` });
        return c;
      });
      // 이름표를 원 위쪽으로 조금 올려 칩과 겹치지 않게 한다
      this.nodes.forEach(n => { n.lab.style.top = 'calc(50% - 62px)'; });
      // 넘겨지는 결과 종이(한 원에서 다음 원으로)
      this.papers = [0, 1].map(() => paper(el, 0, 0, 58, 'plain'));
      this.T = [0.55, 1.35, 2.15];
    },
    render(t) {
      this.hd.render(t, 0.1, { each: 0.03 });
      const T = this.T;
      this.nodes.forEach((n, i) => { n.render(t, T[i]); n.busy(t, t > T[i] + 0.2 && t < T[i] + 0.7); });
      this.skills.forEach((c, i) => K.rise(c, t, T[i] + 0.3, { x: -20, y: 0, blur: 0, dur: 0.45 }));
      this.routes.forEach((r, i) => {
        const st = T[i] + 0.4;
        r.pth.render(t, st, 0.45);
        // 종이가 꺾인 길을 따라 이동한다(세로 구간 → 가로 구간). 도착하면 사라진다
        const q = prog(t, st + 0.05, 0.5, ease.inOutCubic);
        const L1 = r.b[1] - r.a[1], L2 = r.c[0] - r.b[0], u = q * (L1 + L2);
        const x = u < L1 ? r.a[0] : r.b[0] + (u - L1), y = u < L1 ? r.a[1] + u : r.b[1];
        const pp = this.papers[i];
        css(pp, { left: (x - 29).toFixed(1) + 'px', top: (y - 40).toFixed(1) + 'px', opacity: (q > 0 && q < 1 ? Math.min(1, q * 6, (1 - q) * 6) : 0).toFixed(3) });
      });
    },
  });

  // 11. statement · 앞 줄(--fg2)이 먼저, 0.6초 뒤 결론 두 줄(「에이전트 팀」 한 곳에만 에이전트 색). 그 아래 회색 보조 한 줄.
  //     세 묶음을 화면 세로 가운데에 모으고, 보조 줄의 「에이전트 팀 기능」은 기본 글자색 굵게 두어 큰 낱말과 다른 이름임이 보이게 한다
  DECK.slide({
    id: 'c4-team-term', title: '역할을 나눈 에이전트 묶음을 에이전트 팀이라고 부릅니다', chapter: CH, layout: 'statement', theme: 'peach',
    notes: '이 강의에서는 이렇게 역할을 나눈 여러 에이전트와 그 절차를 에이전트 팀이라고 부르겠습니다. 강의 제목의 에이전트팀도 이 뜻입니다. 한 가지 주의할 것이 있습니다. 클로드 코드에는 같은 이름의 실험 기능이 있고, 2026년 11월 기준으로 기본은 꺼져 있습니다. 이 강의에서는 그 기능을 「에이전트 팀 기능」이라고 구분해 부르고, 잠시 뒤에 따로 보겠습니다.\n[출처] ' + TEAMS,
    setup(el) {
      this.h1 = K.headline(el, '역할을 나눈 에이전트와 그 절차를', { x: 120, y: 0, w: 1700, size: 84, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-agent">에이전트 팀</b>이라고<br>부르겠습니다', { x: 116, y: 0, w: 1720, size: 188, lh: 1.12 });
      this.note = K.text(el, '클로드 코드의 실험 기능인 <b style="color:var(--fg);font-weight:750">「에이전트 팀 기능」</b>과는 다른 뜻입니다', { x: 124, y: 0, size: 42, weight: 600, ls: -0.03, color: 'var(--fg2)', style: { whiteSpace: 'nowrap' } });
      // 세로 배치: 앞 줄 → 34 → 결론 두 줄 → 70 → 보조 줄. 묶음 전체를 화면 세로 가운데에 둔다
      const els = [this.h1.el, this.h2.el, this.note], gs = [34, 70];
      const hs = els.map(e => e.offsetHeight);
      let y = Math.round(540 - (hs.reduce((a, b) => a + b, 0) + gs.reduce((a, b) => a + b, 0)) / 2);
      els.forEach((e, i) => { e.style.top = y + 'px'; y += hs[i] + (gs[i] || 0); });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7);
      K.rise(this.note, t, 1.5, { y: 20 });
    },
  });
})();
