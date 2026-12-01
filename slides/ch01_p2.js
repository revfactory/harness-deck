/* 1장 파트 2 · 멈추고, 되돌리고, 허락합니다 (deck/storyboard/ch01.md 「## 파트 ch01_p2」)
 * 터미널 화면은 _workspace/02_design/captures/ 의 실제 실행 출력에서 옮겼다(경로·요금제 표시는 지움).
 * 촬영: node deck/tools/shoot.mjs --unit ch01_p2 --steps all
 *       node deck/tools/shoot.mjs --unit ch01_p2 --match 'c1-esc|c1-rewind|c1-modes|c1-auto-default' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all */
(function () {
  const { prog, ease, lerp, css, h, pulse } = DECK;
  const CH = '1장 처음으로 일을 맡기다';

  // ───── 지역 부품 ─────
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // K.code 의 가로줄을 실제 확인 창처럼 점선으로 바꾼다
  const dashRule = row => css(row.r, { height: '2px', background: 'repeating-linear-gradient(90deg, rgba(233,235,240,.34) 0 12px, transparent 12px 22px)' });
  // 상태줄의 ⏸ 표시(글꼴에 없어 시스템 글꼴의 그림 문자로 바뀌지 않도록 SVG 로 그린다)
  const pauseIco = (sz = 0.82) => `<svg width="${sz}em" height="${sz}em" viewBox="0 0 24 24" style="vertical-align:-0.1em;margin-right:0.5em"><rect x="5.5" y="4" width="4.5" height="16" rx="1.2" fill="currentColor"/><rect x="14" y="4" width="4.5" height="16" rx="1.2" fill="currentColor"/></svg>`;
  // 키를 누르는 순간: 키가 살짝 눌렸다가 돌아온다(등장 pop 뒤에 부른다)
  const press = (el, t, hits, sp = 1) => {
    const v = pulse(t, hits, 0.16);
    css(el, { transform: `translateY(${(v * 7).toFixed(1)}px) scale(${(sp * (1 - v * 0.05)).toFixed(4)})` });
  };
  // 키 칩 한 개를 감싼 요소(pop·press 를 따로 줄 수 있게)
  const keyEl = (el, label, o = {}) => {
    const k = K.text(el, K.keycap(label, { size: o.size ?? 44, w: o.w, sans: o.sans }), { x: o.x, y: o.y, style: { lineHeight: 1, transformOrigin: '50% 100%' } });
    return k;
  };

  // 1. scene · peach · 이미지 판 오른쪽(바로 앞 c1-where 가 왼쪽 판이므로 판의 쪽을 바꾼다), 왼쪽에 문장 두 줄
  //    그림(1536×1024)은 장면이 오른쪽 3분의 2, 왼쪽이 빈 벽이다. 판이 높이에 맞춰 채우므로 왼쪽 빈 벽을 잘라 손과 문서 창을 판 안에 둔다
  DECK.slide({
    id: 'c1-wrong-file', title: '엉뚱한 파일을 고치기 시작했다면?', chapter: CH, layout: 'scene', theme: 'peach',
    notes: '이제 두 번째 질문입니다. 일을 맡겼는데 클로드가 엉뚱한 파일을 고치기 시작했다면 어떻게 할까요? 예를 들어 요약표를 만들어 달라고 했는데 원본 메모를 고치고 있다면요. 처음 쓰는 분들이 많이 걱정하는 장면입니다. 이럴 때 쓰는 방법이 세 가지 있습니다.',
    setup(el) {
      const RATIO = 0.64, PX = 0.9;   // 판 가로 비율, 그림의 가로 위치(object-position)
      this.sc = K.scene(el, { src: 'assets/gen/c1_wrong_file.webp', side: 'right', ratio: RATIO, pos: `${PX * 100}% 50%`, drift: -50,
        head: '<b style="font-weight:880">엉뚱한 파일</b>을<br>고치기 시작했다면?', headSize: 66, y: 370, textW: 560,
        sub: '요약표를 부탁했는데<br>원본 메모를 고치고 있습니다' });
      this.sc.head.el.style.fontWeight = 600;   // 「엉뚱한 파일」에만 굵기를 더한다
      // 그림 좌표 → 슬라이드 좌표(판이 자리 잡은 뒤. object-fit: cover)
      const pw = Math.round(1920 * RATIO), S = Math.max(pw / 1536, 1080 / 1024);
      const ox = 1920 - pw + (pw - 1536 * S) * PX, oy = (1080 - 1024 * S) / 2;
      const X = ix => ox + ix * S, Y = iy => oy + iy * S;
      // 그림 속 문서 창 제목줄의 주황 점(에이전트가 일하는 중, 그림 좌표 683·167 지름 34): 판이 자리 잡은 뒤 둘레 고리가 커졌다 작아지기를 되풀이한다
      const d = 34 * S;
      this.ring = h('div', 'a', el);
      css(this.ring, { left: (X(683) - d / 2).toFixed(1) + 'px', top: (Y(167) - d / 2).toFixed(1) + 'px', width: d.toFixed(1) + 'px', height: d.toFixed(1) + 'px', borderRadius: '50%', opacity: 0 });
      // 「원본 메모」 표지: 문서 창(그림 좌표 오른쪽 끝 1410, 위 140) 오른쪽 위, 제목줄 오른쪽 끝에 걸쳐 둔다
      this.st = K.sticker(el, '원본 메모', { x: 0, y: 0, rot: -3, icon: 'file', size: 30 });
      css(this.st.el, { left: Math.round(X(1410) - 36 - this.st.el.offsetWidth) + 'px', top: Math.round(Y(140) - 26) + 'px' });
    },
    render(t) {
      this.sc.render(t, 0);
      this.st.render(t, 1.55);
      css(this.ring, { opacity: prog(t, 2.2, 0.4).toFixed(3), boxShadow: `0 0 0 ${(7 + 5 * Math.sin(t * 5)).toFixed(1)}px rgba(242,92,42,.26)` });
    },
  });

  // 2. terminal · paper · 위에 일하는 중의 상태줄 칩과 Esc 키, 아래로 재단한 어두운 터미널(실제 화면 c1_11_esc_interrupt.txt)
  DECK.slide({
    id: 'c1-esc', title: 'Esc 한 번이면 바로 멈춥니다', chapter: CH, layout: 'terminal', theme: 'paper',
    notes: '클로드가 일하는 동안에는 화면 아래 상태줄에 「esc to interrupt」가 보입니다. 이때 Esc를 한 번 누르면 바로 멈춥니다. 이 강의를 준비하며 카드 만들기를 맡기고 몇 초 뒤에 눌러 본 화면입니다. 명령 두 개를 실행한 데서 멈추고, 무엇을 대신 할지 물었습니다. 멈춘 뒤에는 처음부터 다시 말할 필요 없이 바꿀 점만 쓰면 됩니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」, 2026-11-29 확인 · 실행 캡처 c1_11_esc_interrupt.txt, c1_12_working.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, 'Esc 한 번이면 바로 멈춥니다', { x: 120, y: 92, size: 80 });
      // 일하는 중의 상태줄(c1_12_working.txt). 「esc to interrupt」만 밝게
      this.stat = K.text(el, `<span style="color:var(--code-dim)">⏵⏵ auto mode on (shift+tab to cycle) · </span><span style="color:var(--code-fg);font-weight:700">esc to interrupt</span>`,
        { x: 120, y: 262, cls: 'mono', size: 32, style: { background: 'var(--code-bg)', borderRadius: '20px', padding: '20px 30px', whiteSpace: 'pre', lineHeight: 1.4, boxShadow: 'var(--shadow-1)' } });
      const sw = this.stat.offsetWidth, sh = this.stat.offsetHeight, cy = 262 + sh / 2;
      this.key = keyEl(el, 'Esc', { x: 120 + sw + 150, y: cy - 50, size: 48, w: 150 });
      const sv = K.svg(el);
      this.ar = K.path(sv, `M${120 + sw + 26},${cy} L${120 + sw + 122},${cy}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      // 멈춘 뒤의 화면. 입력창(가로줄 사이 ❯)과 상태줄은 실제 화면처럼 마지막 출력 바로 아래에 붙는다
      this.cd = K.code(el, { x: 120, y: 410, w: 1680, h: 760, title: 'claude', size: 40, blank: 0.5, lines: [
        { t: '❯ 메모마다 요약 카드를 cards 폴더에 하나씩 만들어 줘' }, '',
        { t: '  Ran 2 shell commands', dim: true },
        { t: '  ⎿  Interrupted · What should Claude do instead?' }, '',
        { rule: true }, { t: '❯ ' }, { rule: true },
        { t: '  ⏵⏵ auto mode on (shift+tab to cycle)', dim: true },
      ] });
      const R = this.cd.rows;
      R[0].sp.innerHTML = `<span style="color:var(--code-human);font-weight:700">❯</span> <span style="font-weight:600">${esc('메모마다 요약 카드를 cards 폴더에 하나씩 만들어 줘')}</span>`;
      R[3].sp.innerHTML = `  <span style="color:var(--code-dim)">⎿</span>  Interrupted · What should Claude do instead?`;
      R[6].sp.innerHTML = `<span style="color:var(--code-human);font-weight:700">❯</span> `;
      // 제목줄의 주황 점: 일하는 동안만 켠다
      this.dot = h('span', '', this.cd.el.firstChild);
      css(this.dot, { marginLeft: 'auto', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--agent)' });
      // 입력창 옆 안내(다음 지시는 사람이 쓴다)
      const p6 = K.pos(R[6].r, el), cy6 = p6.y + p6.h / 2;
      this.next = K.text(el, `${K.mark('human', 26)}멈춘 뒤 바로 다음 지시를 쓰면 됩니다`, { x: 330, y: cy6 - 34, size: 34, weight: 700, ls: -0.03,
        style: { background: '#FFFFFF', color: 'var(--fg)', borderRadius: '999px', padding: '12px 30px 12px 24px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-2)' } });
      const sv2 = K.svg(el);   // 카드 위에 그리도록 카드 뒤에 만든다
      this.lead = K.path(sv2, `M${p6.x + 64},${cy6} L314,${cy6}`, { stroke: 'rgba(233,235,240,.5)', width: 3, dash: '2 10' });
    },
    render(t) {
      const TE = 1.65;   // Esc 를 누르는 시각
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.35, { each: 0.06 });
      const R = this.cd.rows;
      R[0].r.style.opacity = prog(t, 0.7, 0.3).toFixed(3);
      [2, 3].forEach((i, k) => { R[i].r.style.opacity = prog(t, TE + 0.15 + k * 0.08, 0.3).toFixed(3); });
      [5, 6, 7, 8].forEach((i, k) => { R[i].r.style.opacity = prog(t, TE + 0.35 + k * 0.05, 0.3).toFixed(3); });
      K.rise(this.stat, t, 0.95, { y: 24, blur: 0 });
      const working = t > 1.0 && t < TE + 0.05;
      css(this.dot, { opacity: working ? 1 : 0, boxShadow: working ? `0 0 0 ${(4 + 4 * Math.sin(t * 5)).toFixed(1)}px rgba(242,92,42,.24)` : 'none' });
      this.ar.render(t, 1.15, 0.35);
      const sp = K.pop(this.key, t, 1.25);
      press(this.key, t, [TE], t < 1.25 ? 0 : sp);
      this.lead.render(t, TE + 0.6, 0.35);
      K.rise(this.next, t, TE + 0.7, { y: 0, x: -20, blur: 0 });
    },
  });

  // 3. split · white · 왼쪽 4할(제목, 입력창이 비었을 때 Esc 두 번), 오른쪽 6할 되돌리기 메뉴(실제 화면 c1_09_rewind_options.txt)
  // 강조: 맨 아래 경고 줄 「Bash changes to other files are not undone.」에 노란 테두리, 나머지를 흐리게
  DECK.slide({
    id: 'c1-rewind', title: 'Esc 두 번이면 보내기 전으로 되돌릴 수 있습니다', chapter: CH, layout: 'split', theme: 'white', steps: 1,
    notes: '입력창이 비어 있을 때 Esc를 두 번 누르면 되돌리기 메뉴가 열립니다. 입력창에 글이 있으면 Esc 두 번은 그 글을 지웁니다. 보낸 요청 가운데 하나를 고르면 그 요청을 보내기 전으로 파일과 대화를 되돌리고, 파일만 또는 대화만 되돌릴 수도 있습니다.\n[강조] 다만 맨 아래 경고를 보세요. 명령으로 바꾼 다른 파일은 되돌리지 않는다고 적혀 있습니다.\n[출처] Claude Code 공식 문서 「Checkpointing」·「Best practices for Claude Code」, 2026-11-29 확인 · 실행 캡처 c1_09_rewind_options.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, 'Esc 두 번이면<br>보내기 전으로<br>되돌릴 수 있습니다', { x: 120, y: 176, w: 620, size: 68 });
      this.cond = K.text(el, '입력창이 비었을 때', { x: 122, y: 486, size: 36, weight: 700, ls: -0.03 });
      this.k1 = keyEl(el, 'Esc', { x: 120, y: 556, size: 44, w: 150 });
      this.k2 = keyEl(el, 'Esc', { x: 292, y: 556, size: 44, w: 150 });
      this.alt = K.text(el, '<span class="mono" style="font-weight:700;color:var(--fg)">/rewind</span> 를 쳐도<br>같은 메뉴가 열립니다', { x: 122, y: 730, w: 600, size: 34, weight: 600, lh: 1.45, color: 'var(--fg2)', ls: -0.025 });
      this.cd = K.code(el, { x: 760, y: 184, w: 1080, h: 'auto', title: 'claude', size: 30, blank: 0.5, lines: [
        { t: 'Rewind', bold: true }, '',
        'Restore to the point before you sent this message:', '',
        { t: '│ notes의 메모 세 개를 summary.md 표 하나로 정리해 줘' }, '',
        'The code will be restored -11 in summary.md.', '',
        { t: '❯ 1. Restore code and conversation', bold: true, color: 'var(--code-human)' },
        '  2. Restore conversation',
        '  3. Restore code',
        { t: '  …', dim: true }, '',
        { t: '⚠ Restored files go back whole, losing later changes by', dim: true },
        { t: '  anyone. Bash changes to other files are not undone.', dim: true },
      ] });
      const R = this.cd.rows;
      R[4].sp.innerHTML = `<span style="color:var(--code-dim)">│</span> <span style="font-weight:600">${esc('notes의 메모 세 개를 summary.md 표 하나로 정리해 줘')}</span>`;
      R[14].sp.innerHTML = '  <span class="pre">anyone.</span> <span class="hit">Bash changes to other files are not undone.</span>';
      this.pre = R[14].sp.querySelector('.pre');
      this.hit = R[14].sp.querySelector('.hit');
      // 경고 두 줄 사이를 조금 띄우고 테두리의 위아래 여백을 줄여, 테두리 윗선이 윗줄 글자(g·y)에 붙지 않게 한다
      R[14].r.style.marginTop = '4px';
      const p = K.pos(this.hit, el);
      this.fc = K.focus(el, { x: p.x - 6, y: p.y, w: p.w + 12, h: p.h, pad: 8, r: 16, color: 'var(--mark)' });
      this.others = R.filter((r, i) => i !== 14).map(r => r.r);
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      K.rise(this.cond, t, 0.6, { y: 20 });
      const s1 = K.pop(this.k1, t, 0.78), s2 = K.pop(this.k2, t, 0.86);
      press(this.k1, t, [1.08], t < 0.78 ? 0 : s1);
      press(this.k2, t, [1.26], t < 0.86 ? 0 : s2);
      this.cd.render(t, 1.3, { each: 0.055 });   // 두 번 누른 뒤에 메뉴가 열린다
      K.rise(this.alt, t, 1.7, { y: 20 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      // 제목 바깥 요소는 등장 부품이 opacity 를 다시 쓰지 않으므로, K.dim 의 곱이 프레임마다 쌓이지 않게 먼저 되돌린다
      this.hd.el.style.opacity = '';
      K.dim([this.hd.el, this.cond, this.k1, this.k2, this.alt, ...this.others], e);
      this.pre.style.opacity = lerp(1, 0.3, e).toFixed(3);
      this.hit.style.color = `color-mix(in srgb, var(--code-fg, #E9EBF0) ${(e * 100).toFixed(0)}%, var(--code-dim, #8E96A6))`;
      this.fc.render(S(1), 0.05);
    },
  });

  // 4. compare · paper · 흰 카드 두 장(같은 크기). 카드 머리에 판정 표식(체크·가위표 원)과 판정, 오른쪽 열에 「도구(에이전트 원) → 파일」 그림,
  //    카드 아래쪽에 대상 파일 한 줄(두 줄 안, 두 카드 같은 높이). 카드 아래에 두 카드에 걸친 두 줄(경고 표식, 사람이 할 일 표식)
  //    강조 클릭 없음. 본문이 다 나온 뒤 오른쪽 카드의 「명령으로만」에 형광펜을 한 번 긋는다(concept 5절 「형광펜을 쓰는 때」)
  DECK.slide({
    id: 'c1-not-undone', title: '명령으로만 바꾼 파일은 돌아오지 않습니다', chapter: CH, layout: 'compare', theme: 'paper',
    notes: '되돌리기가 되는 것은 클로드가 파일 편집 도구로 고친 파일입니다. 클로드가 편집 도구로 건드린 적 없는 파일을 명령으로 지우거나 옮겼다면 되돌아오지 않습니다. 또 되돌린 파일은 통째로 예전 상태로 돌아가서, 그 사이 내가 직접 고친 내용도 사라집니다. 공식 문서도 이 기능이 git, 그러니까 파일이 바뀐 내력을 저장해 두는 도구를 대신하지 않는다고 적습니다. 그래서 중요한 폴더는 미리 복사해 두거나 git으로 기록해 두는 것이 좋습니다.\n[출처] Claude Code 공식 문서 「Checkpointing」, 2026-11-29 확인 · 실행 캡처 c1_09_rewind_options.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '명령으로만 바꾼 파일은 돌아오지 않습니다', { x: 120, y: 118, size: 76 });
      // 카드 안은 두 줄 격자: 머리 줄(판정 표식·판정 … 도구 원), 본문 줄(대상 파일 … 파일)
      const Y = 282, W = 820, H = 424;
      const side = (x, ok, head, row, tool) => {
        const card = K.card(el, { x, y: Y, w: W, h: H, r: 40, shadow: 1, bg: '#FFFFFF' });
        // 머리: 판정 표식(통과는 체크, 차단은 가위표) + 판정
        const mk = K.text(el, `<span style="display:flex;align-items:center;justify-content:center;width:84px;height:84px;border-radius:50%;background:var(--${ok ? 'ok' : 'warn'})">${K.icon(ok ? 'check' : 'x', { size: 50, color: '#fff', stroke: 3.4 })}</span>`,
          { x: x + 56, y: Y + 58, style: { lineHeight: 0 } });
        const hd = K.text(el, head, { x: x + 164, y: Y + 62, size: 62, weight: 800, ls: -0.045, lh: 1.2, cls: ok ? 't-ok' : 't-warn', style: { whiteSpace: 'nowrap' } });
        // 대상 파일(두 카드 같은 높이, 두 줄). 아래 끝을 파일 칸 아래 끝에 맞춘다
        const rw = K.text(el, row, { x: x + 60, y: Y + H - 58 - 116, size: 46, weight: 700, ls: -0.035, lh: 1.26, style: { whiteSpace: 'nowrap' } });
        // 오른쪽 열: 어떤 도구로 바꿨는지(에이전트 원 안의 도구, 머리 줄 높이) → 파일(본문 줄 높이)
        const cx = x + W - 140;
        const tl = K.text(el, `<span style="display:flex;align-items:center;justify-content:center;width:100px;height:100px;border-radius:50%;background:var(--agent);box-shadow:var(--shadow-1)">${K.icon(tool, { size: 52, color: '#fff' })}</span>`,
          { x: cx - 50, y: Y + 50, style: { lineHeight: 0 } });
        const s = K.svg(el);
        const ar = K.path(s, `M${cx},${Y + 166} L${cx},${Y + 220}`, { stroke: 'var(--fg3)', width: 5, arrow: 14 });
        const fl = K.text(el, `<span style="display:flex;align-items:center;justify-content:center;width:124px;height:124px;border-radius:30px;background:var(--paper, #F7F5F0);color:var(--fg2)">${K.icon('file', { size: 66 })}</span>`,
          { x: cx - 62, y: Y + H - 58 - 124, style: { lineHeight: 0 } });
        return { card, mk, hd, rw, tl, ar, fl };
      };
      this.L = side(120, true, '되돌릴 수 있다', '클로드가 편집 도구로<br>고친 파일', 'edit');
      this.R = side(980, false, '되돌릴 수 없다', '클로드가 <b class="hl" style="font-weight:800">명령으로만</b><br>바꾼 다른 파일', 'terminal');
      this.hl = K.marker(this.R.rw.querySelector('.hl'));
      this.b1 = K.text(el, `${K.mark('warn', 34)}되돌린 파일은 통째로 돌아가 그 뒤 내가 고친 내용도 사라집니다`, { x: 120, y: 774, size: 40, weight: 700, ls: -0.03 });
      this.b2 = K.text(el, `${K.mark('human', 34)}중요한 폴더는 미리 복사해 둡니다`, { x: 120, y: 860, size: 40, weight: 700, ls: -0.03 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      [this.L, this.R].forEach((g, k) => {
        const st = 0.5 + k * 0.3;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 36 });
        K.pop(g.mk, t, st + 0.14);   // 판정 표식과 판정이 함께 나온다
        K.rise(g.hd, t, st + 0.18, { y: 0, x: -20, blur: 0 });
        K.pop(g.tl, t, st + 0.3);
        g.ar.render(t, st + 0.44, 0.22);
        K.rise(g.fl, t, st + 0.52, { y: 14, blur: 0, from: 0.94 });
        K.rise(g.rw, t, st + 0.36, { y: 18 });
      });
      K.rise(this.b1, t, 1.6, { y: 22 });
      K.rise(this.b2, t, 1.72, { y: 22 });
      this.hl.render(t, 2.3);   // 본문이 다 나온 뒤 한 곳에만
    },
  });

  // 5. scene · sky · 이미지 판 오른쪽(앞 장면 c1-wrong-file 과 판의 쪽을 바꾼다), 왼쪽에 문장과 클로드가 묻는 말
  //    묻는 말은 클로드의 말이므로 AI 말풍선: 흰 면, 부드러운 그림자(꼬리까지 같은 그림자), 기본 글자색, 왼쪽 아래 꼬리, 문장 앞 에이전트 원 표식
  DECK.slide({
    id: 'c1-ask-first', title: '일하기 전에 먼저 물어보게 할 수도 있습니다', chapter: CH, layout: 'scene', theme: 'sky',
    notes: '멈추고 되돌리는 것은 일이 벌어진 뒤의 방법입니다. 처음부터 하나하나 묻게 할 수도 있습니다. 파일을 고치거나 명령을 실행하기 전에 클로드가 먼저 허락을 구하게 하는 방법입니다.\n[출처] Claude Code 공식 문서 「Permission modes」, 2026-11-29 확인',
    setup(el) {
      this.sc = K.scene(el, { src: 'assets/gen/c1_ask_first.webp', side: 'right', ratio: 0.6, pos: '100% 50%', drift: -50,
        head: '일하기 전에<br>먼저 물어보게<br>할 수도 있습니다', headSize: 68, headLines: 3, y: 290 });
      const tail = '<svg width="58" height="40" viewBox="0 0 58 40" style="position:absolute;left:6px;top:calc(100% - 2px);display:block"><path d="M14 0H56C44 14 26 30 2 38C10 28 14 15 14 0Z" fill="#FFFFFF"/></svg>';
      this.bub = K.text(el, `<div style="position:relative;background:#FFFFFF;border-radius:40px 40px 40px 16px;padding:28px 42px 28px 34px;white-space:nowrap">${K.mark('agent', 30)}이 명령을 실행할까요?${tail}</div>`,
        { x: 120, y: 618, size: 42, weight: 700, ls: -0.035, color: 'var(--fg)',
          style: { filter: 'drop-shadow(0 2px 4px rgba(26,29,36,.06)) drop-shadow(0 18px 30px rgba(26,29,36,.12))', transformOrigin: '0% 100%' } });
    },
    render(t) {
      this.sc.render(t, 0);
      K.pop(this.bub, t, 1.3);   // 꼬리 쪽(왼쪽 아래)에서 커진다
    },
  });

  // 6. terminal · white · 제목과 화면 가로 3분의 2의 어두운 확인 창을 왼쪽 여백(120)에 붙이고(실제 화면 c1_05_permission_prompt.txt),
  //    카드 오른쪽 자리에 우리말 라벨 흰 칩을 두어 명령 줄 오른쪽 끝과 점선으로 잇는다. 라벨은 들어올 때 함께 나오고 강조 뒤에도 흐리지 않는다
  // 강조: 실행할 명령 줄에 노란 테두리(위아래 점선과 같은 폭, 점선 자리에 겹친다), 나머지를 흐리게
  DECK.slide({
    id: 'c1-prompt', title: '확인 창은 무엇을 하려는지 보여 줍니다', chapter: CH, layout: 'terminal', theme: 'white', steps: 1,
    notes: '하나하나 묻도록 설정해 두고 요약표를 부탁하자 이 창이 떴습니다. 메모 파일을 열어 보려는 명령을 그대로 보여 주고, 실행해도 되는지 묻습니다.\n[강조] 이 줄을 읽고 괜찮으면 1번, 아니면 3번을 고릅니다. 파일을 만들 때도 같은 방식으로 「summary.md를 만들까요?」라고 묻습니다.\n[출처] Claude Code 공식 문서 「Configure permissions」, 2026-11-29 확인 · 실행 캡처 c1_05_permission_prompt.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '확인 창은 무엇을 하려는지 보여 줍니다', { x: 120, y: 86, size: 72 });
      this.cd = K.code(el, { x: 120, y: 220, w: 1280, h: 'auto', title: 'claude', size: 36, blank: 0.5, lines: [
        { t: 'Bash command', bold: true },
        'List notes and show their contents',
        { rule: true },
        'ls -la . notes && for f in notes/*; do echo "=== $f";',
        '      cat "$f"; done',
        { rule: true }, '',
        { t: 'Do you want to proceed?', bold: true },
        { t: '❯ 1. Yes', bold: true, color: 'var(--code-human)' },
        '  2. Yes, and switch to auto mode',
        '  3. No', '',
        { t: 'Esc to cancel · Tab to amend', dim: true },
      ] });
      const R = this.cd.rows;
      // 명령 줄 위아래 점선: 본문 여백보다 20px 바깥까지 늘여 노란 테두리와 같은 폭으로 둔다
      [R[2], R[5]].forEach(r => { dashRule(r); r.r.style.margin = '14px -20px'; });
      const a = K.pos(R[2].r, el), b = K.pos(R[5].r, el);
      this.fc = K.focus(el, { x: a.x, y: a.y, w: a.w, h: b.y + b.h - a.y, pad: 0, r: 16, color: 'var(--mark)' });
      this.others = R.filter((r, i) => i !== 3 && i !== 4).map(r => r.r);
      // 우리말 라벨(흰 칩, 사람·에이전트 색 없음). 명령 줄 오른쪽 끝에서 점선으로 잇는다
      const p3 = K.pos(R[3].sp, el), cy = p3.y + p3.h / 2;
      // 점선이 칩의 첫 줄(이름표)에 닿도록 칩을 점선 높이에서 아래로 매단다
      this.lab = K.text(el, '<div class="l1" style="font-size:34px;font-weight:800;color:var(--fg)">실행할 명령 그대로</div><div style="margin-top:8px;color:var(--fg2)">메모 목록을 보고<br>내용을 엽니다</div>',
        { x: 1472, y: 0, size: 32, weight: 600, lh: 1.4, ls: -0.03,
          style: { background: '#FFFFFF', borderRadius: '28px', padding: '22px 34px 26px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-2)', transformOrigin: '0% 20%' } });
      const l1 = this.lab.querySelector('.l1');
      this.lab.style.top = Math.round(cy - l1.offsetTop - l1.offsetHeight / 2) + 'px';
      const sv = K.svg(el);   // 카드 위에 그리도록 카드 뒤에 만든다
      this.lead = K.path(sv, `M${p3.x + p3.w + 22},${cy} L1458,${cy}`, { stroke: 'var(--fg3)', width: 4, dash: '2 11' });
      this.pin = h('div', 'a', el);   // 점선이 시작하는 명령 줄 끝의 작은 점
      css(this.pin, { left: (p3.x + p3.w + 12) + 'px', top: (cy - 6) + 'px', width: '12px', height: '12px', borderRadius: '50%', background: 'var(--fg3)' });
    },
    render(t, S) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.065 });
      K.pop(this.pin, t, 1.15);
      this.lead.render(t, 1.2, 0.4);
      K.rise(this.lab, t, 1.45, { y: 0, x: -24, blur: 0, from: 0.96 });
      const e = prog(S(1), 0, 0.45, ease.swift);
      this.hd.el.style.opacity = '';   // K.dim 의 곱이 프레임마다 쌓이지 않게 먼저 되돌린다(c1-rewind 와 같은 이유)
      K.dim([this.hd.el, ...this.others], e);   // 라벨·점선은 흐리게 하지 않는다
      this.fc.render(S(1), 0.05);
    },
  });

  // 7. layers · paper · 같은 크기의 층 네 개가 Shift+Tab 순서대로 위에서부터, 오른쪽 끝에 위에서 아래로 도는 고리와 Shift+Tab 키
  DECK.slide({
    id: 'c1-modes', title: '얼마나 묻고 할지는 권한 모드로 정합니다', chapter: CH, layout: 'layers', theme: 'paper',
    notes: '클로드가 얼마나 묻고 일할지를 정하는 설정을 권한 모드라고 부릅니다. 자주 쓰는 것은 이 네 가지입니다. Shift+Tab을 누를 때마다 auto, manual, accept edits, plan 순서로 바뀝니다. accept edits는 파일을 옮기거나 지우는 명령도 묻지 않으니, 처음 여는 폴더나 중요한 자료에는 manual로 하나하나 확인하는 편이 안심이 됩니다.\n[출처] Claude Code 공식 문서 「Permission modes」, 2026-11-29 확인 · 실행 캡처 c1_04_shift_tab_cycle.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '얼마나 묻고 할지는 권한 모드로 정합니다', { x: 120, y: 96, size: 76 });
      const X = 120, W = 1340, LH = 136, Y0 = 250, G = 22;
      const modes = [
        ['auto', '위험해 보이는 일만 막고 나머지는 알아서 합니다'],
        ['manual', '파일을 고치거나 명령을 실행하기 전에 묻습니다'],
        ['accept edits', '파일 고치기와 자주 쓰는 파일 명령은 묻지 않습니다'],
        ['plan', '고치지 않고 계획만 씁니다'],
      ];
      this.ys = modes.map((m, i) => Y0 + i * (LH + G) + LH / 2);
      // 층: 흰 카드 안 왼쪽에 상태줄과 같은 어두운 이름 칩(터미널 글꼴), 오른쪽에 한 줄 설명. 네 층 모두 같은 색과 크기
      this.layers = modes.map(([name, desc], i) => {
        const y = Y0 + i * (LH + G);
        const card = K.card(el, { x: X, y, w: W, h: LH, pad: 0, r: 34, shadow: 1, bg: '#FFFFFF' });
        const nm = K.text(el, name, { x: X + 26, y: y + 24, w: 350, cls: 'mono', size: 39, weight: 700, color: 'var(--code-fg, #E9EBF0)',
          style: { height: (LH - 48) + 'px', background: 'var(--code-bg)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxSizing: 'border-box' } });
        const ds = K.text(el, desc, { x: X + 412, y: y + LH / 2 - 25, size: 40, weight: 650, lh: 1.26, ls: -0.03, style: { whiteSpace: 'nowrap' } });
        return { card, nm, ds };
      });
      // 오른쪽 끝의 고리: 층마다 정류점, 위에서 아래로 내려가는 실선, 맨 아래에서 다시 맨 위로 돌아가는 점선
      const sv = K.svg(el);
      const LX = 1530, RX = 1806, top = this.ys[0], bot = this.ys[3];
      this.LX = LX;
      this.ticks = this.ys.map(y => K.path(sv, `M${X + W + 8},${y} L${LX},${y}`, { stroke: 'var(--fg3)', width: 5 }));
      this.down = K.path(sv, `M${LX},${top} L${LX},${bot - 26}`, { stroke: 'var(--fg2)', width: 7, arrow: 22 });
      const backD = `M${LX},${bot + 4} C${LX},${bot + 92} ${RX},${bot + 92} ${RX},${bot - 40} L${RX},${top + 40} C${RX},${top - 92} ${LX},${top - 92} ${LX},${top - 26}`;
      this.back = K.path(sv, backD, { stroke: 'var(--fg2)', width: 6, dash: '4 14', arrow: 20 });
      // 돌아가는 길의 점 좌표를 미리 뽑아 둔다(render 에서는 읽기만 한다)
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      probe.setAttribute('d', backD); sv.appendChild(probe);
      const pl = probe.getTotalLength();
      this.backPts = Array.from({ length: 49 }, (_, k) => { const p = probe.getPointAtLength(pl * k / 48); return [p.x, p.y]; });
      probe.remove();
      this.backPts.push([LX, top]);   // 마지막은 맨 위 정류점에 멈춘다
      this.stops = this.ys.map(y => { const d = h('div', 'a', el); css(d, { left: LX - 14 + 'px', top: y - 14 + 'px', width: '28px', height: '28px', borderRadius: '50%', boxSizing: 'border-box', background: '#FFFFFF', border: '5px solid var(--fg3)' }); return d; });
      // 지금 모드를 가리키는 점: Shift+Tab 을 누를 때마다 한 층씩 내려가고, 맨 아래에서 맨 위로 돌아간다
      this.cur = h('div', 'a', el);
      css(this.cur, { left: '0px', top: '0px', width: '40px', height: '40px', marginLeft: '-20px', marginTop: '-20px', borderRadius: '50%', background: 'var(--fg)', boxShadow: '0 0 0 7px var(--paper, #F7F5F0), 0 6px 14px rgba(26,29,36,.25)' });
      this.key = keyEl(el, 'Shift+Tab', { x: 0, y: 0, size: 38, sans: true });
      const kw = this.key.offsetWidth, kh = this.key.offsetHeight;
      css(this.key, { left: Math.round((LX + RX) / 2 - kw / 2 + 4) + 'px', top: Math.round((top + bot) / 2 - kh / 2) + 'px' });
      this.aux = K.text(el, 'Shift+Tab을 누를 때마다 이 순서로 바뀝니다', { x: 122, y: 914, size: 36, weight: 650, color: 'var(--fg2)', ls: -0.025 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      const T = this.layers.map((_, i) => 0.42 + i * 0.14);
      this.layers.forEach((L, i) => {
        K.rise(L.card, t, T[i], { from: 0.98, blur: 0, y: 30 });
        K.rise(L.nm, t, T[i] + 0.08, { y: 0, x: -20, blur: 0 });
        K.rise(L.ds, t, T[i] + 0.16, { y: 0, x: -18, blur: 0 });
        this.ticks[i].render(t, T[i] + 0.2, 0.22);
        K.pop(this.stops[i], t, T[i] + 0.28);
      });
      this.down.render(t, 0.7, 0.55);
      this.back.render(t, 1.15, 0.5);
      const ks = K.pop(this.key, t, 1.3);
      const P = [1.72, 1.96, 2.2, 2.44];   // Shift+Tab 을 누르는 시각
      if (t > 1.6) press(this.key, t, P, ks);
      // 점의 위치: auto → manual → accept edits → plan → (돌아가는 길) → auto
      let x = this.LX, y = this.ys[0];
      for (let i = 0; i < 3; i++) { const q = prog(t, P[i] + 0.05, 0.18, ease.swift); if (q > 0) y = lerp(this.ys[i], this.ys[i + 1], q); }
      const q4 = prog(t, P[3] + 0.05, 0.36, ease.inOutCubic);
      if (q4 > 0) { const p = this.backPts[Math.round(q4 * 49)]; x = p[0]; y = p[1]; }
      K.pop(this.cur, t, 1.45, { base: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` });
      K.rise(this.aux, t, 1.55, { y: 20 });
    },
  });

  // 8. terminal · white · 위에 첫 화면의 안내 문단과 상태줄(c1_02_first_screen_default.txt), 아래에 Shift+Tab 한 번 → ⏸ manual mode on(c1_04_shift_tab_cycle.txt)
  DECK.slide({
    id: 'c1-auto-default', title: '지금 버전은 auto 모드로 시작합니다', chapter: CH, layout: 'terminal', theme: 'white',
    notes: '2026년 11월 기준 클로드 코드는 auto 모드로 시작합니다. 처음 켜면 이 안내가 나옵니다. auto 모드에서는 따로 판단하는 장치가 위험해 보이는 일을 막고 나머지는 묻지 않고 실행합니다. 그래서 앞에서 본 확인 창이 거의 뜨지 않습니다. 공식 문서도 auto 모드가 안전을 보장하지는 않는다고 적습니다. 설정이나 쓰는 모델에 따라 처음부터 manual로 시작하는 분도 있으니, 실습에서는 화면 아래가 manual mode on이 되도록 바꾸고 시작하겠습니다.\n[출처] Claude Code 공식 문서 「Permission modes」, 2026-11-29 확인 · 실행 캡처 c1_02_first_screen_default.txt, c1_04_shift_tab_cycle.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.hd = K.headline(el, '지금 버전은 auto 모드로 시작합니다', { x: 120, y: 84, size: 72 });
      const bar = s => ({ t: '▎ ' + s });
      this.cd = K.code(el, { x: 120, y: 206, w: 1680, h: 'auto', title: 'lab1 — claude', size: 32, blank: 0.5, lines: [
        bar("Auto mode is now Claude Code's default permission mode."),
        bar('Auto mode lets Claude handle permission prompts automatically. Claude checks'),
        bar('each tool call for risky actions and prompt injection before executing, runs'),
        bar('the ones it assesses as lower-risk, and blocks the rest.'),
        '',
        { rule: true }, { t: '❯ Try "how does <filepath> work?"', dim: true }, { rule: true },
        { t: '  ⏵⏵ auto mode on (shift+tab to cycle)', bold: true },
      ] });
      const R = this.cd.rows;
      for (let i = 0; i < 4; i++) R[i].sp.innerHTML = `<span style="color:var(--code-dim)">▎</span> ${esc(R[i].txt.slice(2))}`;
      this.para = R.slice(0, 4).map(r => r.r);
      this.tail = R.slice(4).map(r => r.r);
      // 상태줄 바로 아래에서 시작하는 변화: Shift+Tab 한 번 → manual
      const ps = K.pos(R[8].sp, el), cardBottom = 206 + this.cd.el.offsetHeight;
      const rowY = cardBottom + 70;
      this.keys = K.text(el, `${K.keycap('Shift', { size: 34, w: 150 })}${K.keyplus(34)}${K.keycap('Tab', { size: 34, w: 118 })}<span style="margin-left:22px">한 번</span>`,
        { x: ps.x - 4, y: rowY, size: 38, weight: 750, ls: -0.03, style: { display: 'flex', alignItems: 'center', transformOrigin: '0 50%' } });
      const kw = this.keys.offsetWidth, kh = this.keys.offsetHeight, cy = rowY + kh / 2;
      const sv = K.svg(el);
      this.up = K.path(sv, `M${ps.x + 40},${cardBottom + 10} L${ps.x + 40},${rowY - 10}`, { stroke: 'var(--fg3)', width: 4, dash: '2 10' });
      this.ar = K.path(sv, `M${ps.x + kw + 30},${cy} L${ps.x + kw + 150},${cy}`, { stroke: 'var(--fg3)', width: 5, arrow: true });
      this.man = K.text(el, `${pauseIco()}manual mode on`, { x: ps.x + kw + 180, y: cy - 44, cls: 'mono', size: 40, weight: 700,
        style: { background: 'var(--code-bg)', color: 'var(--code-fg)', borderRadius: '22px', padding: '20px 34px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-2)', lineHeight: 1.2 } });
      this.aux = K.text(el, 'auto 모드도 안전을 보장하지는 않습니다', { x: 120, y: rowY + kh + 64, size: 38, weight: 750, ls: -0.03 });
    },
    render(t) {
      this.hd.render(t, 0.1);
      this.cd.render(t, 0.4, { each: 0.06 });
      K.rise(this.keys, t, 1.45, { y: 18, blur: 0 });
      this.up.render(t, 1.35, 0.3);
      const v = pulse(t, [1.85], 0.16);
      this.keys.style.transform += ` translateY(${(v * 6).toFixed(1)}px)`;
      this.ar.render(t, 1.95, 0.35);
      K.rise(this.man, t, 2.15, { y: 0, x: -26, blur: 0, from: 0.97 });
      K.rise(this.aux, t, 2.4, { y: 20 });
    },
  });

  // 9. split · paper · 왼쪽 6할 가장자리에 닿는 장면 판, 오른쪽 4할에 제목과 두 줄(에이전트가 계획을 쓰고 → 사람이 읽고 고친다)
  DECK.slide({
    id: 'c1-plan', title: '고치기 전에 계획부터 받을 수 있습니다', chapter: CH, layout: 'split', theme: 'paper',
    notes: '일이 크거나 자료가 소중할 때는 plan 모드를 씁니다. 이 모드에서는 파일을 고치지 않고 무엇을 어떤 순서로 할지만 적어 줍니다. 계획을 읽어 보고 빠진 것을 말해 준 뒤에 실행을 맡기면 됩니다.\n[출처] Claude Code 공식 문서 「Permission modes」, 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c1_plan.webp', { x: 0, y: 0, w: 1152, h: 1080, r: '0 52px 52px 0' });
      // 그림의 오른쪽 3분의 1(빈 벽, 책상 끝 선)이 판에 들어오지 않게 1.2배로 키워 왼쪽 62%만 보인다
      css(this.ph.im, { width: '1843px', height: '1229px', marginTop: '-70px' });
      this.hd = K.headline(el, '고치기 전에<br>계획부터<br>받을 수 있습니다', { x: 1240, y: 210, w: 600, size: 72 });
      const step = (kind, html, y) => K.text(el, `<div style="display:flex;gap:6px"><span style="flex:none;padding-top:.22em">${K.mark(kind, 30)}</span><div>${html}</div></div>`,
        { x: 1242, y, w: 580, size: 36, weight: 650, lh: 1.45, ls: -0.03 });
      this.s1 = step('agent', '<span class="mono" style="font-weight:700">plan</span> 모드에서는 파일을 고치지 않고 할 일만 적습니다', 560);
      const y2 = 560 + this.s1.offsetHeight + 70;
      this.s2 = step('human', '계획을 읽고 고친 뒤에<br>실행을 맡깁니다', y2);
      const sv = K.svg(el);
      this.ln = K.path(sv, `M1257,${560 + this.s1.offsetHeight + 12} L1257,${y2 + 4}`, { stroke: 'var(--fg3)', width: 4, dash: '2 10' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.hd.render(t, 0.5);
      K.rise(this.s1, t, 1.0, { y: 22 });
      this.ln.render(t, 1.3, 0.3);
      K.rise(this.s2, t, 1.4, { y: 22 });
    },
  });

  // 10. statement · white · 큰 제목 두 줄을 왼쪽 위부터(앞 줄을 보조 글자색으로 먼저, 「고쳐 말합니다」만 사람 색으로 0.6초 뒤에),
  //     그 아래 보조 한 줄, 그 아래 고쳐 말하는 예 하나(이 파트를 연 c1-wrong-file 의 장면을 바로잡는 말)를 사람 말풍선 칩으로.
  //     말풍선 폭은 문구 길이에 맞춘다(한 줄, nowrap). 따옴표·출처 줄·이미지·카드는 두지 않는다
  DECK.slide({
    id: 'c1-iterate', title: '처음부터 다시 하지 말고 고쳐 말합니다', chapter: CH, layout: 'statement', theme: 'white',
    notes: '결과가 마음에 들지 않을 때 대화를 지우고 처음부터 다시 쓰는 분이 많습니다. 공식 문서는 고쳐 말하라고 권합니다. 앞에서 본 장면처럼 원본 메모를 고치기 시작했다면, 멈춘 뒤 「원본 메모는 그대로 두고, 표는 summary.md에 새로 만들어 줘」처럼 바꿀 점만 이어서 말하면 됩니다. 처음 1분은 지켜보다가 방향이 어긋나면 Esc를 누르라는 조언도 있습니다.\n[출처] Claude Code 공식 문서 「How Claude Code works」·「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      this.h1 = K.headline(el, '처음부터 다시 하지 말고', { x: 120, y: 176, w: 1720, size: 150, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-human">고쳐 말합니다</b>', { x: 120, y: 350, w: 1720, size: 150, lh: 1.15 });
      this.sub = K.text(el, '바꿀 점만 이어서 말합니다', { x: 126, y: 628, size: 48, weight: 700, ls: -0.03 });
      // 사람 말풍선: 사람 색 면에 흰 글자, 왼쪽 아래 꼬리(꼬리까지 같은 면). 파일 이름 summary.md 는 터미널 글꼴
      const tail = '<svg width="54" height="36" viewBox="0 0 54 36" style="position:absolute;left:10px;top:calc(100% - 2px);display:block"><path d="M12 0H52C40 13 24 27 2 34C9 25 12 13 12 0Z" fill="var(--human)"/></svg>';
      this.bub = K.text(el, `<div style="position:relative;background:var(--human);color:#fff;border-radius:44px 44px 44px 16px;padding:30px 48px 32px">원본 메모는 그대로 두고, 표는 <span class="mono" style="font-weight:700;letter-spacing:0">summary.md</span>에 새로 만들어 줘${tail}</div>`,
        { x: 120, y: 736, size: 46, weight: 650, ls: -0.03, style: { whiteSpace: 'nowrap', filter: 'drop-shadow(0 14px 26px rgba(47,91,234,.22))', transformOrigin: '0% 100%' } });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7);
      K.rise(this.sub, t, 1.3, { y: 24 });
      K.rise(this.bub, t, 1.6, { y: 26, blur: 0, from: 0.92 });   // 꼬리 쪽(왼쪽 아래)에서 커진다
    },
  });
})();
