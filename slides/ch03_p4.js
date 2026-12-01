/* 3장 파트 4 · 실습 3 표를 만들기 전에 확인 방법부터 (deck/storyboard/ch03.md 「## 파트 ch03_p4」)
 * 터미널 화면은 _workspace/02_design/captures/ 의 실제 실행 출력에서 옮겼다
 *   (c3_01_check_first.txt, c3_02_wrong_table.txt, c3_05_rule_applied.txt, c3_10_stop_hook_fired.txt, c3_11_make_hook_settings.txt).
 * 실습 슬라이드(c3-lab3-*)는 바탕과 무관하게 왼쪽 위에 K.practice 표지를 둔다(concept.md 8절).
 * 실습 단계 세 장(exercise)은 「순서 → 입력 → 확인할 결과」를 모두 위에서 아래로 읽게 두되, 장마다 구성을 다르게 했다
 *   1단계: 제목 옆 오른쪽에 순서 네 개, 아래 줄에 입력 카드와 결과 카드
 *   2단계: 순서 세 개를 가로로 잇고, 그 아래 입력 한 줄을 크게, 결과 카드는 입력 줄 끝에서 화살표로
 *   3단계: 입력 카드를 세로 구분선으로 둘로 나누고, 각 칸 위에 그 칸을 쓰는 순서를 둔다. 결과는 맨 아래 가로 띠
 * 촬영: node deck/tools/shoot.mjs --unit ch03_p4 --steps all
 *       node deck/tools/shoot.mjs --unit ch03_p4 --match 'c3-lab3-intro|c3-lab3-step3-result|c3-answer' --times 0.2,0.6,1.2,1.8,2.5,3,4,30
 * 저장소 주소가 정해지면 아래 REPO_URL·REPO_QR 두 값만 채운다(c3-lab3-intro 의 폴더 카드 맨 위에 주소 줄, 카드 오른쪽 끝 위에 QR 카드가 나타난다). */
(function () {
  // ───── 실습 저장소(c3-lab3-intro) ─────
  // 덱 전체에서 같은 구성: 그 주소로 만든 QR 코드를 넣은 흰 카드 하나 + 주소 한 줄(터미널 글꼴, 대괄호 없이).
  // 주소가 정해지기 전에는 둘 다 빈 문자열로 둔다. 그동안은 폴더 카드에 practice/lab3 와 파일 두 개만 나온다(자리 표시를 그리지 않는다).
  //   REPO_URL: 화면에 적을 주소(예: 'github.com/계정/저장소'). 채우면 폴더 카드 안 practice/lab3 줄 위에 주소 줄이 나온다
  //   REPO_QR : 그 주소로 만든 QR 이미지 경로(deck 폴더 기준, 예: 'assets/img/repo_qr.png'). 채우면 폴더 카드 오른쪽 끝 바로 위에 한 변 160px의 흰 QR 카드가 나온다
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { prog, ease, clamp, lerp, css, h } = DECK;
  const CH = '3장 결과를 확인할 방법을 붙이다';
  const LAB3 = { no: 3, label: '표를 만들기 전에 확인 방법부터' };

  // ───── 지역 부품 ─────
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // 글 안의 명령·파일 이름(고정폭)
  const mono = (t, w = 700) => `<span class="mono" style="font-weight:${w};white-space:nowrap">${esc(t)}</span>`;
  // 글 안의 작은 키 칩
  const key = (label, size = 26, w) => K.keycap(label, { size, w });
  // 제목 위의 단계 표지(흰 표지, 글자색 --practice). 결과 화면에서는 본문색
  const stepPill = (el, text, o = {}) => K.text(el, text, { x: o.x ?? 120, y: o.y ?? 190, size: 30, weight: 800, cls: 'pill',
    style: { background: o.bg || 'var(--card)', color: o.color || 'var(--practice)', boxShadow: 'var(--shadow-1)' } });
  // 「확인할 결과」 카드 안쪽
  const resultHTML = (txt, size = 34) => `<div class="kick" style="display:flex;align-items:center;gap:10px;color:var(--ok-text);margin-bottom:14px">${K.icon('check', { size: 30 })} 확인할 결과</div>` +
    `<div style="font-size:${size}px;font-weight:700;letter-spacing:-0.035em;line-height:1.42">${txt}</div>`;
  // 번호 원
  const numDot = (n, size = 40, o = {}) => `<span class="num" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:50%;` +
    `background:${o.bg || 'var(--fg)'};color:${o.color || '#FFFFFF'};font-size:${Math.round(size * 0.56)}px;font-weight:800;letter-spacing:0">${n}</span>`;

  // 터미널 카드. K.code 와 같은 모양에 세 가지를 더했다
  //   표 행 { cells: [...], cols: [px…] }  한글이 섞인 실제 출력 표를 열을 맞춰 보인다(고정폭 글꼴에서 한글 폭이 두 칸과 맞지 않으므로 격자로 옮긴다)
  //   { t, wrap: true }                    긴 요청을 어절 단위로 줄바꿈하고 둘째 줄부터 두 칸 들여 쓴다(클로드 코드 입력창과 같은 모양)
  //   { blank: 0.5 }                       빈 줄 높이 비율
  // 줄 머리 '$ '·'❯ '(사람 색, 타자 효과), '⏺ '(에이전트 색), '⎿'·'…'(흐린 줄). 카드 높이는 setup 에서 마지막 글자 기준으로 고정한다(타자 중에 높이가 변하지 않게)
  const TC = {
    dark: { bg: 'var(--code-bg)', fg: 'var(--code-fg)', dim: 'var(--code-dim)', hu: 'var(--code-human)', ag: 'var(--code-agent)', ok: '#4FD39A', warn: '#FF7A8A', dot: 'var(--code-dot)', line: 'rgba(255,255,255,.10)' },
    light: { bg: '#FFFFFF', fg: 'var(--fg)', dim: 'var(--fg2)', hu: 'var(--human-text)', ag: 'var(--agent)', ok: 'var(--ok-text)', warn: 'var(--warn-text)', dot: 'var(--fg3)', line: 'var(--line)' },
  };
  const term = (el, o = {}) => {
    const C = o.light ? TC.light : TC.dark;
    const size = o.size ?? 34, lh = o.lh ?? 1.5, LH = size * lh;
    const box = h('div', 'a', el);
    css(box, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', background: o.bg || C.bg, color: C.fg, borderRadius: (o.r ?? 28) + 'px',
      boxShadow: o.shadow ?? 'var(--shadow-2)', overflow: 'hidden', boxSizing: 'border-box' });
    let bar = null;
    if (o.title != null) {
      bar = h('div', '', box);
      css(bar, { height: '58px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 26px', borderBottom: `2px solid ${C.line}` });
      for (let i = 0; i < 3; i++) { const d = h('span', '', bar); css(d, { width: '14px', height: '14px', borderRadius: '50%', background: C.dot }); }
      const ttl = h('span', '', bar, o.title);
      css(ttl, { marginLeft: '14px', fontSize: '26px', fontWeight: 600, fontFamily: 'var(--mono)', color: C.dim });
    }
    const body = h('div', 'mono', box);
    css(body, { position: 'relative', padding: o.pad || '24px 34px', fontSize: size + 'px', lineHeight: lh, whiteSpace: 'pre', fontVariantLigatures: 'none' });
    const rows = (o.rows || []).map(item => {
      const it = typeof item === 'string' ? { t: item } : item;
      const r = h('div', '', body);
      if (it.rule) { css(r, { height: '2px', background: C.line, margin: `${Math.round(size * 0.36)}px 0`, borderRadius: '1px' }); return { r, kind: 'gap' }; }
      if (it.blank != null) { css(r, { height: (LH * it.blank).toFixed(1) + 'px' }); return { r, kind: 'gap' }; }
      if (it.cells) {
        css(r, { display: 'grid', gridTemplateColumns: it.cols.map(c => c + 'px').join(' ') });
        const cells = it.cells.map((c, i) => {
          const cc = typeof c === 'string' ? { t: c } : c;
          const e = h('span', '', r);
          e.textContent = cc.t;
          css(e, { textAlign: cc.align || (i && /^[\d.]+$/.test(cc.t) ? 'right' : 'left'), paddingLeft: i ? '0.6em' : 0, gridColumn: cc.span ? `span ${cc.span}` : 'auto',
            color: cc.color ? (C[cc.color] || cc.color) : (it.dim ? C.dim : 'inherit'), fontWeight: cc.bold || it.bold ? 700 : 400 });
          return e;
        });
        return { r, kind: 'line', cells };
      }
      const T = String(it.t ?? '');
      const pfx = /^(\$|❯|⏺) /.test(T) ? T[0] : null;
      const typed = pfx === '$' || pfx === '❯';
      let pre = null;
      if (pfx) { pre = h('span', '', r, pfx + ' '); css(pre, { color: typed ? C.hu : C.ag, fontWeight: 700 }); }
      const sp = h('span', '', r);
      const txt = pfx ? T.slice(2) : T;
      sp.textContent = txt;
      if (it.dim || /^\s*⎿/.test(T) || /^\s*…\s*$/.test(T)) css(sp, { color: C.dim });
      if (it.color) css(sp, { color: C[it.color] || it.color });
      if (it.bold || typed) css(sp, { fontWeight: it.bold ? 700 : 600 });
      if (it.wrap) css(r, { whiteSpace: 'pre-wrap', wordBreak: 'keep-all', overflowWrap: 'anywhere', paddingLeft: '2ch', textIndent: '-2ch' });
      return { r, kind: typed ? 'type' : 'line', sp, pre, txt };
    });
    box.style.height = (o.h ?? box.offsetHeight) + 'px';
    return {
      el: box, body, bar, rows,
      // 명령·요청 줄은 글자가 쳐지고, 나머지 줄은 한 줄씩 나타난다. 줄마다 나타난 시각을 row.at 에 둔다(다른 요소를 맞출 때 쓴다)
      render(t, start, r = {}) {
        const p = K.rise(box, t, start, { y: r.y ?? 40, dur: 0.55, blur: 0, from: 0.98 });
        let at = start + (r.lead ?? 0.3);
        for (const row of rows) {
          row.at = at;
          if (row.kind === 'type') {
            const n = [...row.txt].length;
            const dur = Math.min(r.maxType ?? 0.9, 0.022 * n + 0.15);
            const q = clamp((t - at) / dur);
            row.r.style.opacity = t >= at ? 1 : 0;
            row.sp.textContent = q >= 1 ? row.txt : [...row.txt].slice(0, Math.floor(q * n)).join('');
            at += dur + (r.pause ?? 0.12);
          } else {
            row.r.style.opacity = prog(t, at, 0.25).toFixed(3);
            if (row.kind !== 'gap') at += r.each ?? 0.07;
          }
        }
        return p;
      },
    };
  };

  // 1. photo-full · 두 사람이 나란히 앉아 같은 표를 보는 장면이 화면 전체(사람은 오른쪽 55%, 왼쪽 45%는 빈 벽과 책상 면).
  //    다른 실습 표지(c1·c2·c4-lab*-intro)와 같은 구성: 벽과 같은 색의 옅은 가림막만 깔고(사람·노트북은 흐리지 않는다)
  //    왼쪽 빈 자리(x 120~900)에 제목 두 줄 → 만드는 것 → 해 볼 것 → 폴더 카드를 위에서부터 높이를 재며 쌓는다.
  //    해 볼 것 세 가지는 뒤의 1·2·3단계와 같은 번호를 단다. 폴더 카드는 practice/lab3 → 파일 두 개를 꺾인 선으로 잇는 작은 파일 구조.
  //    저장소 주소(REPO_URL)는 폴더 카드 맨 위 줄(폴더 줄 바로 위), QR(REPO_QR)은 폴더 카드 오른쪽 끝 바로 위(해 볼 것 목록 오른쪽 빈 벽)에 둔다.
  //    값이 있을 때만 그린다(스토리보드 대체 규칙). 폴더 카드와 QR 의 오른쪽 끝은 이미지 속 노트북 왼쪽 끝(x 935 안팎)에 닿지 않게 둔다
  DECK.slide({
    id: 'c3-lab3-intro', title: '실습 3 · 표를 만들기 전에 확인 방법부터 만듭니다', chapter: CH, layout: 'photo-full', theme: 'mint',
    notes: '세 번째 실습입니다. practice/lab3에는 세미나 만족도 원자료와, 다른 사람이 만들어 둔 요약표가 있습니다. 원자료에는 만족도를 적지 않은 사람이 세 명 있습니다. 표를 만들기 전에 확인 스크립트부터 만들게 하고, 그 스크립트가 틀린 표를 잡는지 보고, 확인 규칙을 CLAUDE.md에 넣어 보겠습니다.\n[출처] 실습 3 실행 캡처 c3_01, c3_03(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      const hasURL = !!REPO_URL, hasQR = !!REPO_QR, tight = hasURL || hasQR;
      const X = 120, XMAX = 900;   // 글자 영역 오른쪽 끝(노트북 왼쪽 끝 x 935 안팎에서 띄운다)
      const HS = tight ? 80 : 88, HY = tight ? 136 : 146;
      this.sc = K.scene(el, { src: 'assets/gen/c3_lab3.webp', side: 'full', pos: '50% 40%', scrimSide: 'left', scrimSize: 0.46, scrimColor: 'rgba(253,228,197,.55)',
        head: '표를 만들기 전에<br>확인 방법부터 만듭니다', headSize: HS, y: HY, textW: 900 });
      this.pr = K.practice(el, LAB3);
      const lab = (txt, y) => K.text(el, txt, { x: X + 2, y, size: 28, weight: 750, color: 'var(--fg2)', ls: -0.02 });
      let y = HY + this.sc.head.el.offsetHeight + (tight ? 22 : 34);
      // 만드는 것
      this.l1 = lab('만드는 것', y);
      y += this.l1.offsetHeight + 6;
      this.c1 = K.text(el, `원본에서 다시 계산해 대조하는<br>${mono('check.py')}와 학과별 요약표`, { x: X, y, w: XMAX - X, size: tight ? 36 : 38, weight: 700, lh: 1.36, ls: -0.035 });
      y += this.c1.offsetHeight + (tight ? 18 : 28);
      // 해 볼 것(번호는 뒤의 1·2·3단계와 같다)
      this.l2 = lab('해 볼 것', y);
      y += this.l2.offsetHeight + 8;
      const PITCH = tight ? 52 : 56;
      this.todo = ['통과 출력 받기', '틀린 표에서 실패 보기', `${mono('CLAUDE.md')}에 확인 규칙 넣기`].map((txt, i) =>
        K.text(el, `${numDot(i + 1, 42)}<span>${txt}</span>`, { x: X, y: y + i * PITCH, size: 32, weight: 650, ls: -0.03, style: { display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap' } }));
      y += 2 * PITCH + this.todo[2].offsetHeight + (tight ? 22 : 30);

      // 폴더 카드: (주소가 있으면) 맨 위에 주소 줄, 그 아래 practice/lab3 와 파일 두 개
      const PADL = 30, PADR = 30, CWMAX = XMAX - X;
      this.card = K.card(el, { x: X, y, w: CWMAX, pad: 0, r: 30, shadow: 2, bg: '#FFFFFF' });
      const inner = h('div', '', this.card);
      css(inner, { position: 'relative', padding: `20px ${PADR}px 22px ${PADL}px` });
      const IND = 44;
      const ico = (name, size, color = 'var(--fg2)') => `<span class="ti" style="flex:none;display:inline-flex;color:${color}">${K.icon(name, { size })}</span>`;
      const row = (parentEl, html, lvl, hh) => {
        const r = h('div', '', parentEl, html);
        css(r, { display: 'flex', alignItems: 'center', gap: '14px', paddingLeft: lvl * IND + 'px', minHeight: hh + 'px', whiteSpace: 'nowrap' });
        return r;
      };
      this.rowsT = [];
      const parent = [];   // 자식 줄 번호 → 부모 줄 번호
      let lv = 0;
      if (hasURL) {
        // 주소 줄: 카드 안 폭에 맞춰 30px 에서 26px 까지 줄인다. 그래도 길면 「/」 뒤에서 줄을 바꾼다
        const segs = REPO_URL.split('/');
        const urlHTML = segs.map((sg, i) => `<span style="white-space:nowrap">${esc(sg)}${i < segs.length - 1 ? '/' : ''}</span>`).join('<wbr>');
        const r = row(inner, `${ico('globe', 32, 'var(--fg)')}<span class="mono uu" style="font-size:30px;font-weight:600;letter-spacing:0;white-space:normal">${urlHTML}</span>`, 0, 48);
        const uu = r.querySelector('.uu');
        for (let fs = 30; r.scrollWidth > CWMAX - PADL - PADR + 1 && fs > 26; fs--) uu.style.fontSize = (fs - 1) + 'px';
        this.rowsT.push(r); parent.push(-1);
        lv = 1;
      }
      const tree = h('div', '', inner);
      const fi = this.rowsT.length;
      this.rowsT.push(row(tree, `${ico('folder', 36, 'var(--fg)')}<span class="mono" style="font-size:32px;font-weight:700">practice/lab3</span>`, lv, 52));
      parent.push(hasURL ? 0 : -1);
      const files = [['raw.csv', '응답 48행, 빈칸 3행'], ['wrong_table.csv', '다른 사람이 만든 요약표']];
      const fileRows = files.map(([name, d]) => {
        const r = row(tree, `${ico('file', 30)}<span class="fx" style="display:flex;align-items:baseline;gap:14px"><span class="mono fn" style="flex:none;width:15.6ch;font-weight:600">${name}</span>` +
          `<span class="fd" style="font-weight:600;color:var(--fg2);letter-spacing:-0.02em">${d}</span></span>`, lv + 1, 46);
        this.rowsT.push(r); parent.push(fi);
        return r;
      });
      // 파일 이름·설명 크기: 칸 폭을 넘으면 줄인다. 26px 에서도 넘으면 설명을 이름 아래 줄로 내린다
      const fits = () => fileRows.every(r => r.scrollWidth <= tree.clientWidth + 1);
      for (const [ns, ds] of [[30, 28], [28, 28], [28, 26], [26, 26]]) {
        fileRows.forEach(r => { r.querySelector('.fn').style.fontSize = ns + 'px'; r.querySelector('.fd').style.fontSize = ds + 'px'; });
        if (fits()) break;
      }
      if (!fits()) fileRows.forEach(r => { css(r.querySelector('.fx'), { flexDirection: 'column', gap: '0px', lineHeight: 1.3 }); css(r, { paddingTop: '4px', paddingBottom: '4px' }); });
      // 카드 폭을 내용에 맞춘다(오른쪽이 비지 않게). 줄의 오른쪽 끝은 카드 안쪽(inner) 기준으로 잰다
      const right = r => { const c = r.lastElementChild, q = K.pos(c, inner); return q.x + q.w; };
      const wTree = Math.max(...this.rowsT.slice(fi).map(right));
      const wUrl = hasURL ? right(this.rowsT[0]) : 0;
      this.card.style.width = Math.min(CWMAX, Math.ceil(Math.max(wTree, wUrl)) + PADR + 6) + 'px';
      // 꺾인 연결선: 부모 아이콘 아래에서 내려와 자식 아이콘 앞에서 멈춘다(그은 순서대로 위에서 아래로 드러난다)
      const box = n => K.pos(n.querySelector('.ti'), inner);
      this.elbows = [];
      this.rowsT.forEach((r, i) => {
        if (parent[i] < 0) return;
        const p = box(this.rowsT[parent[i]]), c = box(r);
        const x0 = p.x + p.w / 2 - 1.5, y0 = p.y + p.h + 4, x1 = c.x - 8, y1 = c.y + c.h / 2;
        const e = h('div', '', inner);
        css(e, { position: 'absolute', left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', boxSizing: 'border-box',
          borderLeft: '3px solid var(--fg3)', borderBottom: '3px solid var(--fg3)', borderBottomLeftRadius: '12px' });
        this.elbows.push([e, i]);
      });
      // QR 카드(한 변 160px): 폴더 카드 오른쪽 끝 바로 위, 해 볼 것 목록 오른쪽 빈 벽에 둔다(주소 줄과 한 묶음으로 보이게)
      this.qr = null;
      if (hasQR) {
        const QS = 160, cw = this.card.offsetWidth;
        const listR = Math.max(...this.todo.map(e => e.offsetLeft + e.offsetWidth));
        const qx = Math.min(XMAX - QS, Math.max(listR + 36, X + cw - QS)), qy = y - 18 - QS;
        this.qr = K.card(el, { x: qx, y: qy, w: QS, h: QS, pad: 12, r: 24, shadow: 2, bg: '#FFFFFF' });
        const im = DECK.img(REPO_QR);
        css(im, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
        this.qr.appendChild(im);
      }
    },
    render(t) {
      this.sc.render(t, 0);
      this.pr.render(t, 0.35);
      K.rise(this.l1, t, 1.0, { y: 14, blur: 0 });
      K.rise(this.c1, t, 1.06, { y: 22 });
      K.rise(this.l2, t, 1.3, { y: 14, blur: 0 });
      this.todo.forEach((e, i) => { K.rise(e, t, 1.36 + i * 0.07, { y: 0, x: -20, blur: 0, dur: 0.45 }); });
      K.rise(this.card, t, 1.66, { from: 0.96, blur: 0, y: 30 });
      this.rowsT.forEach((r, i) => { r.style.opacity = prog(t, 1.86 + i * 0.09, 0.3).toFixed(3); });
      this.elbows.forEach(([e, i]) => K.wipe(e, t, 1.78 + i * 0.09, { dir: 'down', dur: 0.32 }));
      if (this.qr) K.pop(this.qr, t, 2.0);
    },
  });

  // 2. exercise · 제목 오른쪽에 순서 네 개, 아래 줄에 입력 카드(명령 두 줄 + 긴 요청)와 확인할 결과
  DECK.slide({
    id: 'c3-lab3-step1', title: '1단계 · 확인 스크립트부터 만들게 합니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: 'practice/lab3로 들어가 클로드를 실행하고, 신뢰 확인 창에서 아래 화살표로 Yes에 옮겨 Enter를 누른 뒤 이 문장을 입력해 주세요. 저장소 README에서 복사하시면 됩니다. 요청의 핵심은 두 가지입니다. 표보다 확인 스크립트를 먼저 만들 것, 그리고 끝났다고 하기 전에 돌려서 출력을 보여 줄 것.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인 · 실행 캡처 c3_01_check_first.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '1단계');
      this.hd = K.headline(el, '확인 스크립트부터<br>만들게 합니다', { x: 120, y: 270, w: 720, size: 76 });
      this.ck = K.checks(el, [
        `실습 폴더로 들어가 ${mono('claude')} 를 실행합니다`,
        // 고를 항목 이름과 조사가 갈라지지 않게 둘째 줄을 항목 이름에서 시작한다
        `신뢰 확인 창이 뜨면 ${key('↓', 26, 56)} 키로<br><span style="white-space:nowrap"><b>Yes, I trust this folder</b> 에 옮기고 ${key('Enter', 26)}</span>`,
        '아래 문장을 입력합니다',
        `답 끝에 ${mono('check.py')} 실행 출력이 붙었는지 봅니다`,
      ], { x: 900, y: 196, w: 900, size: 34, gap: 26, color: 'var(--practice)' });
      css(this.ck.rows[1].tx, { lineHeight: 1.72 });
      this.ck.rows[1].box.style.marginTop = '14px';
      const Y = 196 + this.ck.el.offsetHeight + 34;
      this.cd = term(el, { light: true, x: 120, y: Y, w: 1080, size: 34, lh: 1.42, pad: '26px 36px', rows: [
        '$ cd practice/lab3',
        '$ claude',
        { rule: true },
        { t: '❯ raw.csv로 학과별 응답 수와 평균 만족도 표를 summary.csv로 만들어 줘. 표를 만들기 전에 원본에서 다시 계산해 표와 대조하는 check.py부터 만들고(검사할 표 파일 이름을 받게), 끝났다고 하기 전에 돌려서 출력을 보여 줘.', wrap: true },
      ] });
      this.res = K.card(el, { x: 1240, y: Y, w: 560, h: this.cd.el.offsetHeight, pad: 42,
        html: resultHTML(`${mono('summary.csv')}와<br>${mono('check.py')}가 생기고,<br>답에 「PASS」가 든<br>검사 출력이 붙습니다`, 34) });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.ck.render(t, 0.55, 0.13);
      this.cd.render(t, 0.4, { maxType: 1.1 });
      K.rise(this.res, t, 2.4, { from: 0.96, blur: 0 });
    },
  });

  // 3. terminal · 가운데 구성. 단계 표지와 제목을 가운데에 두고, 폭을 표에 맞춘 어두운 터미널 카드를 가운데에서 화면 아래로 재단한다
  //    검사 표는 열을 맞추고, 표·계산 두 열을 묶는 옅은 띠로 비교하는 짝을 보인다. OK 는 그 행이 나온 뒤 찍힌다
  DECK.slide({
    id: 'c3-lab3-step1-result', title: '1단계 결과 · 네 행 모두 원본과 맞았습니다', chapter: CH, layout: 'terminal', theme: 'white',
    notes: '이런 출력이 답에 붙어 있으면 성공입니다. 학과마다 표의 숫자와 원본에서 다시 센 숫자를 나란히 놓고, 모두 맞으면 PASS가 나옵니다. 무응답 세 명은 응답 수와 평균에서 뺐습니다. check.py는 사람마다 조금씩 다르게 만들어지지만, 원본과 표를 나란히 놓고 비교한다는 점은 같습니다.\n[출처] 실행 캡처 c3_01_check_first.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '1단계 결과', { y: 150, color: 'var(--fg)', bg: '#F4F2EE' });
      this.stepNo.style.left = (960 - this.stepNo.offsetWidth / 2) + 'px';
      this.hd = K.headline(el, '네 행 모두 원본과 맞았습니다', { x: 120, y: 218, w: 1680, size: 72, align: 'center' });
      const COLS = [230, 230, 190, 230, 190, 140];
      const W = 1320, X = (1920 - W) / 2;
      const row = (a) => ({ cells: [a[0], a[1], a[2], a[3], a[4], { t: 'OK', color: 'ok', bold: true }], cols: COLS });
      const R_ = v => ({ t: v, align: 'right' });
      this.cd = term(el, { x: X, y: 336, w: W, h: 800, title: 'lab3 — claude', size: 38, lh: 1.42, pad: '24px 46px', rows: [
        '$ python3 check.py summary.csv',
        '원자료: raw.csv  전체 48행, 무응답(빈칸) 3행',
        '검사 대상: summary.csv',
        { blank: 0.5 },
        { cells: ['학과', R_('표 응답수'), R_('계산'), R_('표 평균'), R_('계산'), '결과'], cols: COLS, dim: true },
        row(['사회학', '13', '13', '3.54', '3.54']),
        row(['심리학', '19', '19', '2.84', '2.84']),
        row(['교육학', '13', '13', '3.92', '3.92']),
        row(['전체', '45', '45', '3.36', '3.36']),
        { blank: 0.5 },
        { t: '결과: 모두 일치 (PASS)', bold: true },
        { t: 'exit=0', dim: true },
      ] });
      // 표·계산 두 열을 묶는 띠(응답 수 한 쌍, 평균 한 쌍). 머리 행부터 마지막 행까지. 칸의 offsetLeft 는 body 기준이다(body 가 position: relative)
      const R = this.cd.rows, top = R[4], bot = R[8];
      const b0 = top.r.offsetTop - 6, b1 = bot.r.offsetTop + bot.r.offsetHeight + 6;
      this.bands = [[1, 2], [3, 4]].map(([a, b]) => {
        const ca = top.cells[a], cb = top.cells[b];
        const x0 = ca.offsetLeft + 6, x1 = cb.offsetLeft + cb.offsetWidth + 20;
        const d = h('div', '', this.cd.body);
        css(d, { position: 'absolute', left: x0 + 'px', top: b0 + 'px', width: x1 - x0 + 'px', height: b1 - b0 + 'px', borderRadius: '18px', background: 'rgba(255,255,255,.07)', transformOrigin: '50% 0' });
        this.cd.body.insertBefore(d, this.cd.body.firstChild);
        return d;
      });
      this.oks = R.slice(5, 9).map(r => r.cells[5]);
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.cd.render(t, 0.5, { each: 0.11 });
      const T0 = this.cd.rows[4].at;
      this.bands.forEach((b, i) => { const p = prog(t, T0 + 0.1 + i * 0.08, 0.6, ease.swift); css(b, { opacity: p.toFixed(3), transform: `scaleY(${p.toFixed(4)})` }); });
      // OK 는 그 행이 나온 뒤 조금 늦게 찍힌다(표와 계산을 견준 결과)
      this.oks.forEach((c, i) => { c.style.opacity = prog(t, this.cd.rows[5 + i].at + 0.18, 0.2).toFixed(3); });
    },
  });

  // 4. exercise · 순서와 그 순서에서 쓰는 것을 위에서 아래로 엮는다: 1·2번 순서 → 그 아래 입력할 한 줄(크게) → 3번 순서 → 그 아래 확인할 결과
  //    체크 칸을 잇는 세로선이 위에서부터 그어져 순서를 보인다
  DECK.slide({
    id: 'c3-lab3-step2', title: '2단계 · 틀린 표에서 확인이 실패하는지 봅니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '확인 스크립트가 늘 통과만 한다면 쓸모가 없습니다. 그래서 틀린 표를 넣어 실패하는지 봅니다. 새 대화를 열고, 다른 사람이 만들어 둔 wrong_table.csv를 검사해 달라고 하세요.\n[출처] 실행 캡처 c3_02_wrong_table.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '2단계');
      this.hd = K.headline(el, '틀린 표에서 확인이 실패하는지 봅니다', { x: 120, y: 270, size: 76 });
      const X = 124, SZ = 36, BOX = SZ * 1.1, TX = X + BOX + SZ * 0.6;
      const opt = { x: X, w: 1500, size: SZ, gap: 0, color: 'var(--practice)' };
      this.sv = K.svg(el);   // 세로선은 체크 칸 뒤에 그린다(먼저 만든다)
      this.c1 = K.checks(el, [`${mono('/clear')} 로 새 대화를 엽니다`], { ...opt, y: 414 });
      this.c2 = K.checks(el, ['아래 문장을 입력합니다'], { ...opt, y: 486 });
      const CMD = 'check.py로 wrong_table.csv를 검사해 줘';
      const CY = 486 + this.c2.el.offsetHeight + 30;
      this.cmd = K.cmd(el, CMD, { x: TX, y: CY, size: 58, prefix: '❯', light: true });
      // K.cmd 는 render 에서 글자를 치므로 setup 에서는 다 친 폭을 잠시 넣어 잰다(결과 카드 폭을 입력 줄에 맞춘다)
      const csp = this.cmd.el.children[1];
      csp.textContent = CMD;
      const cw = this.cmd.el.offsetWidth, chh = this.cmd.el.offsetHeight;
      csp.textContent = '';
      const Y3 = CY + chh + 44;
      this.c3 = K.checks(el, ['어느 칸이 왜 틀렸는지 설명하는지 봅니다'], { ...opt, y: Y3 });
      const RY = Y3 + this.c3.el.offsetHeight + 26;
      this.res = K.card(el, { x: TX, y: RY, w: cw, pad: 0, r: 30, shadow: 1,
        html: `<div style="display:flex;align-items:center;gap:30px;padding:28px 42px"><span class="kick" style="flex:none;display:flex;align-items:center;gap:10px;color:var(--ok-text)">${K.icon('check', { size: 30 })} 확인할 결과</span>` +
          `<span style="font-size:36px;font-weight:700;letter-spacing:-0.035em">FAIL과 함께 틀린 칸과 그 이유가 나옵니다</span></div>` });
      // 체크 칸 가운데를 잇는 세로선(1→2, 2→3). 2→3 은 입력 줄 왼쪽을 지난다
      const cy = (c) => c.el.offsetTop + SZ * 0.1 + BOX / 2;
      const lx = X + BOX / 2;
      this.rails = [[this.c1, this.c2], [this.c2, this.c3]].map(([a, b]) => K.path(this.sv, `M${lx},${cy(a) + BOX / 2 + 4} V${cy(b) - BOX / 2 - 4}`, { stroke: 'var(--fg3)', width: 4 }));
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.c1.render(t, 0.6);
      this.rails[0].render(t, 0.8, 0.25);
      this.c2.render(t, 0.9);
      this.cmd.render(t, 1.1);
      this.rails[1].render(t, 1.25, 0.6);
      this.c3.render(t, 1.85);
      K.rise(this.res, t, 2.15, { from: 0.97, blur: 0, y: 24 });
    },
  });

  // 5. compare · 위쪽 어두운 띠에 클로드의 첫 문장. 아래 두 카드는 머리 줄과 행 높이를 맞춘다(왼쪽 틀린 표, 오른쪽 원본에서 다시 계산). 이미지는 두지 않는다
  //    같은 학과 행이 양쪽에서 함께 나오고, 왼쪽 값 앞의 가위표는 오른쪽 값이 나온 뒤에 찍힌다(두 값을 견준 결과)
  //    틀린 이유는 두 카드의 아래 끝에 걸친 흰 띠. 본문이 다 나온 뒤 「무응답 칸을 0점으로 쳐서」에 형광펜을 한 번 긋는다(concept 5절, steps: 0)
  //    오른쪽 숫자를 에이전트 글자색(#AD3D12)으로 두면 왼쪽 경고 색(#B92F25)과 거의 같아 보여, 숫자는 본문색으로 두고
  //    에이전트 쪽임은 카드 면(--agent-soft)과 머리의 원 표식으로 나타낸다
  DECK.slide({
    id: 'c3-lab3-step2-result', title: '2단계 결과 · 빈칸을 0점으로 센 표였습니다', chapter: CH, layout: 'compare', theme: 'white',
    notes: '네 행 모두 틀렸다고 나왔고, 이유까지 찾았습니다. 이 표는 만족도를 적지 않은 세 사람을 0점으로 세어 응답 수와 평균에 넣었습니다. 3장 처음에 본 「합계가 맞지 않는 표」가 바로 이런 경우입니다. 사람이 눈으로 보면 놓치기 쉬운 실수를 스크립트가 잡았습니다.\n[출처] 실행 캡처 c3_02_wrong_table.txt, c3_02b_check_raw_fail.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '2단계 결과', { y: 150, color: 'var(--fg)', bg: '#F4F2EE' });
      this.hd = K.headline(el, '빈칸을 0점으로 센 표였습니다', { x: 120, y: 212, size: 68 });
      const BY = 314;
      this.band = term(el, { x: 120, y: BY, w: 1680, size: 31, lh: 1.5, pad: '20px 44px', rows: [
        '⏺ 검사 결과 FAIL입니다(종료 코드 1). wrong_table.csv의 네 행 모두',
        '  응답 수와 평균이 원자료와 맞지 않습니다.',
      ] });
      const Y = BY + this.band.el.offsetHeight + 34, CW = 820, LX = 120, RX = 980, HH = 98, RH = 66, PADB = 62;
      const data = [['사회학', 14, '3.29', 13, '3.54'], ['심리학', 20, '2.70', 19, '2.84'], ['교육학', 14, '3.64', 13, '3.92'], ['전체', 48, '3.15', 45, '3.36']];
      const CHt = HH + 14 + data.length * RH + PADB;
      const mk = (x, headHtml, bg, vals, cls, xmark) => {
        const card = K.card(el, { x, y: Y, w: CW, h: CHt, pad: 0, r: 32, shadow: 0, bg });
        // 머리 줄: 두 카드에서 같은 높이(60px 칸의 가운데)
        const hd = K.text(el, headHtml, { x: x + 44, y: Y + 22, size: 40, weight: 800, ls: -0.035, style: { display: 'flex', alignItems: 'center', gap: '16px', whiteSpace: 'nowrap', height: '60px' } });
        const rule = h('div', 'rule', el);
        css(rule, { left: x + 40 + 'px', top: Y + HH - 4 + 'px', width: CW - 80 + 'px', transformOrigin: '0 50%' });
        const rows = data.map((d, i) => {
          const v = vals(d);
          const r = K.text(el, `<span style="font-size:36px;font-weight:700;letter-spacing:-0.03em">${d[0]}</span>` +
            `<span style="display:flex;align-items:center">${xmark ? `<span class="xm" style="display:inline-flex;margin-right:18px">${K.mark('warn', 30)}</span>` : ''}` +
            `<span class="num ${cls}" style="font-weight:800">${v[0]}</span><span class="${cls}" style="font-weight:700">명</span>` +
            `<span style="color:var(--fg2);margin:0 .45em;font-weight:700">·</span><span class="num ${cls}" style="font-weight:800">${v[1]}</span></span>`,
            { x: x + 44, y: Y + HH + 14 + i * RH, w: CW - 88, size: 42, ls: -0.02, style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: RH + 'px', whiteSpace: 'nowrap' } });
          return { r, xm: r.querySelector('.xm') };
        });
        return { card, hd, rule, rows };
      };
      this.L = mk(LX, `<span style="color:var(--fg2);display:inline-flex">${K.icon('table', { size: 40 })}</span><span class="mono" style="font-size:38px;font-weight:700;letter-spacing:-0.01em">wrong_table.csv</span>`,
        'var(--card)', d => [d[1], d[2]], 't-warn', true);
      this.R = mk(RX, `${K.mark('agent', 30)}<span>원본에서 다시 계산</span>`, 'var(--agent-soft)', d => [d[3], d[4]], '', false);
      // 틀린 이유: 두 카드 아래 끝에 걸친 흰 띠(가운데 정렬). 띠 위쪽은 카드의 아래 여백에만 겹쳐 마지막 행을 가리지 않는다
      this.why = K.text(el, `<b style="font-weight:800">틀린 이유:</b> 이 표는 <span class="hl">무응답 칸을 0점으로 쳐서</span> 응답 수와 평균에 넣은 것으로 보입니다.`,
        { x: 0, y: 0, size: 36, weight: 600, ls: -0.03, style: { background: '#FFFFFF', borderRadius: '30px', padding: '22px 46px', boxShadow: 'var(--shadow-2)', whiteSpace: 'nowrap' } });
      css(this.why, { left: Math.round((1920 - this.why.offsetWidth) / 2) + 'px', top: Math.round(Y + CHt - this.why.offsetHeight / 2) + 'px' });
      this.mk = K.marker(this.why.querySelector('.hl'));
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.band.render(t, 0.45, { lead: 0.25, each: 0.1 });
      [this.L, this.R].forEach((g, k) => {
        const st = 0.95 + k * 0.15;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 30 });
        K.rise(g.hd, t, st + 0.12, { y: 14, blur: 0 });
        g.rule.style.transform = `scaleX(${prog(t, st + 0.15, 0.5, ease.swift).toFixed(4)})`;
      });
      // 같은 학과 행을 양쪽에서 함께 드러내고, 오른쪽 값이 나온 뒤 왼쪽에 가위표를 찍는다
      for (let i = 0; i < 4; i++) {
        const st = 1.35 + i * 0.1;
        K.rise(this.L.rows[i].r, t, st, { y: 12, blur: 0 });
        K.rise(this.R.rows[i].r, t, st + 0.06, { y: 12, blur: 0 });
        K.pop(this.L.rows[i].xm, t, st + 0.42);
      }
      K.rise(this.why, t, 2.05, { from: 0.97, blur: 0, y: 24 });
      this.mk.render(t, 2.5);
    },
  });

  // 6. exercise · 입력 카드를 세로 구분선으로 둘로 나누고(왼쪽 규칙 문장, 오른쪽 명령 두 줄), 각 칸 위에 그 칸을 쓰는 순서. 결과는 맨 아래 가로 띠
  DECK.slide({
    id: 'c3-lab3-step3', title: '3단계 · CLAUDE.md에 확인 규칙을 한 줄 넣습니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '매번 「출력을 보여 줘」라고 쓰지 않아도 되게 규칙으로 적어 두겠습니다. 첫 문장으로 CLAUDE.md를 만들고, 새 대화를 연 뒤 과정별 행을 더해 달라고 해 보세요. 이번에는 확인하라는 말을 하지 않았는데도 검사를 돌리는지 보시면 됩니다.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인 · 실행 캡처 c3_04_add_rule.txt, c3_05_rule_applied.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '3단계');
      this.hd = K.headline(el, 'CLAUDE.md에 확인 규칙을 한 줄 넣습니다', { x: 120, y: 270, size: 76 });
      const X = 120, W = 1680, SPLIT = 1010, Y0 = 410;
      const opt = { size: 34, gap: 18, color: 'var(--practice)' };
      this.c1 = K.checks(el, ['아래 첫 문장을 입력합니다'], { ...opt, x: X + 4, y: Y0, w: SPLIT - 40 });
      this.c23 = K.checks(el, [`${mono('/clear')} 로 새 대화를 엽니다`, '표를 고치는 요청을 해 봅니다'], { ...opt, x: X + SPLIT + 44, y: Y0, w: W - SPLIT - 44 });
      const CY = Y0 + Math.max(this.c1.el.offsetHeight, this.c23.el.offsetHeight) + 30;
      // 입력 카드(흰 판). 왼쪽 칸과 오른쪽 칸을 세로 구분선으로 나눈다
      this.card = K.card(el, { x: X, y: CY, w: W, pad: 0, r: 28, shadow: 2, bg: '#FFFFFF' });
      const bar = h('div', '', this.card);
      css(bar, { height: '58px', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 26px', borderBottom: '2px solid var(--line)' });
      for (let i = 0; i < 3; i++) { const d = h('span', '', bar); css(d, { width: '14px', height: '14px', borderRadius: '50%', background: 'var(--fg3)' }); }
      css(h('span', '', bar, 'claude'), { marginLeft: '14px', fontSize: '26px', fontWeight: 600, fontFamily: 'var(--mono)', color: 'var(--fg2)' });
      const grid = h('div', 'mono', this.card);
      css(grid, { display: 'grid', gridTemplateColumns: `${SPLIT}px ${W - SPLIT}px`, fontSize: '34px', lineHeight: 1.45, fontVariantLigatures: 'none' });
      const seg = (cls) => { const s0 = h('div', '', grid); css(s0, { padding: '26px 36px 30px', ...(cls || {}) }); return s0; };
      const left = seg(), right = seg({ borderLeft: '2px solid var(--line)' });
      const line = (parent, txt, extra) => {
        const r = h('div', '', parent);
        css(r, { whiteSpace: 'pre', ...(extra || {}) });   // 줄은 직접 끊고 둘째 줄부터 두 칸 들여 쓴다(클로드 코드 입력창과 같은 모양)
        const pre = h('span', '', r, '❯ '); css(pre, { color: 'var(--human-text)', fontWeight: 700 });
        const sp = h('span', '', r); sp.textContent = txt; css(sp, { fontWeight: 600 });
        return { r, sp, txt };
      };
      this.lines = [
        line(left, 'CLAUDE.md를 만들고 이 한 줄을 넣어 줘: 표를 만들거나\n  고친 뒤에는 끝났다고 하기 전에 python3 check.py\n  <표 파일>을 돌리고 출력을 답에 붙인다.'),
        line(right, '/clear'),
        line(right, 'summary.csv에 과정별\n  (석사, 박사) 행도 더해 줘', { marginTop: '22px' }),
      ];
      this.card.style.height = this.card.offsetHeight + 'px';
      // 확인할 결과: 맨 아래 가로 띠(라벨과 문장을 한 줄에)
      const RY = CY + this.card.offsetHeight + 34;
      this.res = K.card(el, { x: X, y: RY, w: W, pad: 0, r: 28, shadow: 1, bg: '#FFFFFF',
        html: `<div style="display:flex;align-items:center;gap:34px;padding:26px 44px"><span class="kick" style="flex:none;display:flex;align-items:center;gap:10px;color:var(--ok-text)">${K.icon('check', { size: 30 })} 확인할 결과</span>` +
          `<span style="font-size:36px;font-weight:700;letter-spacing:-0.035em">시키지 않아도 ${mono('check.py')}를 돌리고 출력을 붙입니다</span></div>` });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.c1.render(t, 0.6);
      this.c23.render(t, 0.78, 0.16);
      K.rise(this.card, t, 0.4, { from: 0.98, blur: 0, y: 40 });
      // 세 줄을 순서대로 친다(규칙 문장 → /clear → 요청). 3초 안에 끝나게 긴 문장도 1초 안에 친다
      let at = 0.75;
      this.lines.forEach((L, i) => {
        const n = [...L.txt].length, dur = Math.min(i ? 0.6 : 1.0, 0.022 * n + 0.15);
        const q = clamp((t - at) / dur);
        L.r.style.opacity = t >= at ? 1 : 0;
        L.sp.textContent = q >= 1 ? L.txt : [...L.txt].slice(0, Math.floor(q * n)).join('');
        at += dur + 0.12;
      });
      K.rise(this.res, t, 2.55, { from: 0.98, blur: 0, y: 24 });
    },
  });

  // 7. split · 오른쪽 4할은 위·오른쪽·아래 가장자리에 닿는 세로 판(손과 노트북 화면: 노랑 표시가 있는 규칙 문서 창, 체크 넷·가위표 둘인 검사 표).
  //    왼쪽 6할은 위에서부터 단계 표지 → 두 줄 제목 → 어두운 터미널 카드(화면 아래로 재단). 터미널은 원문(c3_05_rule_applied.txt) 순서대로
  //    검사 출력의 마지막 네 줄(학과 세 줄은 흐린 …) → 클로드의 설명 두 문장 → 가는 구분선 → 이어서 입력할 요청 한 줄(원문 158행, ❯ 는 사람 글자색).
  //    요청 줄은 설명이 다 나온 뒤 타자로 쳐지고, 마지막 글자 줄은 화면 아래 끝에서 40px 넘게 띄운다
  DECK.slide({
    id: 'c3-lab3-step3-result', title: '3단계 결과 · 검사가 새 행을 확인하지 못한다고 알려 왔습니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '새 대화에서 확인하라는 말을 하지 않았는데도 check.py를 돌려 출력을 붙였습니다. 그런데 결과가 FAIL입니다. 숫자가 틀려서가 아니라, 검사 스크립트가 학과 행만 확인하게 만들어져 새로 더한 석사·박사 행을 확인하지 못했기 때문입니다. 화면 맨 아래 줄처럼 「check.py에 과정별 검사도 추가해 줘」라고 이어서 입력하면 검사를 넓히고 PASS가 나옵니다. 다음 훅 실습은 이 상태에서 시작합니다. 표가 바뀌면 확인 스크립트도 함께 넓혀야 합니다.\n[출처] 실습 3 실행 캡처 c3_04, c3_05, c3_06(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      // 판(810×1080)에 원본의 가로 47%가 보인다. 규칙 문서 창(원본 x 150~410)부터 검사 표·손가락(x 900 안팎)까지 들어오게 맞춘다
      this.ph = K.photo(el, 'assets/gen/c3_rule.webp', { x: 1110, y: 0, w: 810, h: 1080, r: '56px 0 0 56px', pos: '17% 50%' });
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '3단계 결과', { y: 150, color: 'var(--fg)', bg: '#F4F2EE' });
      this.hd = K.headline(el, '검사가 새 행을 확인하지<br>못한다고 알려 왔습니다', { x: 120, y: 212, w: 940, size: 66 });
      const TY = 212 + this.hd.el.offsetHeight + 30;
      const COLS = [150, 90, 90, 140, 140, 90];
      this.cd = term(el, { x: 120, y: TY, w: 940, h: 1080 - TY + 40, size: 30, lh: 1.42, pad: '30px 36px', rows: [
        '  python3 check.py summary.csv 출력:',
        { t: '  …', dim: true },
        { cells: ['  전체', '45', '45', '3.36', '3.36', { t: 'OK', color: 'ok' }], cols: COLS },
        { cells: ['  석사', { t: '표에만 있는 행', span: 4 }, { t: '✗', color: 'warn', bold: true }], cols: COLS },
        { cells: ['  박사', { t: '표에만 있는 행', span: 4 }, { t: '✗', color: 'warn', bold: true }], cols: COLS },
        { blank: 0.4 },
        { t: '  결과: 불일치 있음 (FAIL)', bold: true },
        { blank: 0.5 },
        '  FAIL이 난 건 숫자가 틀려서가 아니에요.',
        '  check.py는 학과별로만 다시 계산하기 때문에',
        '  석사·박사 행을 "표에만 있는 행"으로 처리합니다.',
        { blank: 0.4 },
        '  check.py에 과정별 검사를 추가해서 PASS가 나오게',
        '  할 수도 있는데, 원하시면 말씀해 주세요.',
        { rule: true },
        '❯ check.py에 과정별 검사도 추가해 줘',
      ] });
      // 석사·박사 행의 「표에만 있는 행」은 가운데 네 칸에 걸쳐 왼쪽부터 쓴다
      [3, 4].forEach(i => { css(this.cd.rows[i].cells[1], { textAlign: 'left' }); });
      // 구분선은 카드 안쪽 폭 전체(좌우 여백까지)로 긋는다. 입력창 위의 가로줄과 같은 모양
      const rl = this.cd.rows[this.cd.rows.length - 2].r;
      css(rl, { marginLeft: '-36px', marginRight: '-36px' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.pr.render(t, 0.3);
      K.pop(this.stepNo, t, 0.4);
      this.hd.render(t, 0.45);
      this.cd.render(t, 0.7, { each: 0.08, lead: 0.3, maxType: 0.7 });
    },
  });

  // 8. doc · 단계 표지를 제목 앞에 붙여 한 줄로 올리고, 흰 문서 카드에 따라 칠 두 요청(34px)과 설정 파일 내용(안쪽 카드),
  //    그 아래에 카드 안쪽으로 들여 겹친 어두운 띠(30px)에 훅이 실행된 줄과 클로드의 설명을 둔다
  DECK.slide({
    id: 'c3-lab3-hook', title: '더 해 보기 · 끝내기 전에 반드시 검사하게 합니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '시간이 남는 분은 훅까지 해 보세요. 클로드에게 설정 파일을 만들어 달라고 하면 바로 적용됩니다. 그다음 원자료에 응답 한 줄을 더해 달라고 하면, 요약표가 원자료와 어긋나 검사가 실패하고 훅이 끝내지 못하게 막습니다. 클로드는 검사 출력을 보고 표를 고친 뒤 끝냈습니다. 같은 실행에서 CLAUDE.md의 규칙만으로는 검사를 돌려 실패를 알리고 「말씀하시면 고치겠다」며 끝내려 했습니다. 요청으로 적은 것과 설정으로 건 것의 차이가 이 화면에서 보입니다. 요청하지 않은 파일까지 고칠 수 있으니, 훅에 어떤 검사를 걸지는 신중히 정합니다.\n[출처] Claude Code 공식 문서 「Automate actions with hooks」·「Hooks reference」, 2026-11-29 확인 · 실행 캡처 c3_10_stop_hook_fired.txt, c3_11_make_hook_settings.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.stepNo = stepPill(el, '더 해 보기', { y: 170, color: 'var(--fg)', bg: '#F4F2EE' });
      this.hd = K.headline(el, '끝내기 전에 반드시 검사하게 합니다', { x: 120 + this.stepNo.offsetWidth + 26, y: 160, size: 66 });
      const X = 120, W = 1680, Y = 270;
      this.card = K.card(el, { x: X, y: Y, w: W, pad: 0, r: 32, shadow: 2 });
      const wrap = h('div', '', this.card);
      css(wrap, { padding: '26px 44px 30px' });
      const req = (n, html) => {
        const r = h('div', '', wrap, `${numDot(n, 46)}<span class="mono" style="color:var(--human-text);font-weight:700">❯</span><span class="mono" style="font-weight:600">${html}</span>`);
        css(r, { display: 'flex', alignItems: 'center', gap: '18px', fontSize: '34px', letterSpacing: 0, whiteSpace: 'nowrap', fontVariantLigatures: 'none' });
        return r;
      };
      this.r1 = req(1, `아래 내용으로 ${esc('.claude/settings.json')}을 만들어 줘.`);
      // 설정 파일 내용: 안쪽 흰 카드(파일 이름 탭 + JSON 두 줄)
      const js = (this.js = h('div', '', wrap));
      css(js, { margin: '14px 0 18px 64px', background: '#FFFFFF', borderRadius: '22px', boxShadow: 'var(--shadow-1)', overflow: 'hidden' });
      const tab = h('div', '', js, `<span style="color:var(--fg2);display:inline-flex;margin-right:12px">${K.icon('file', { size: 28 })}</span><span class="mono" style="font-weight:700">.claude/settings.json</span>`);
      css(tab, { display: 'flex', alignItems: 'center', padding: '12px 28px', fontSize: '26px', borderBottom: '2px solid var(--line)' });
      const code = h('div', 'mono', js);
      css(code, { padding: '14px 28px 16px', fontSize: '32px', lineHeight: 1.45, whiteSpace: 'pre', fontVariantLigatures: 'none', color: 'var(--fg)' });
      const G = v => `<span style="color:var(--fg2)">${esc(v)}</span>`;
      code.innerHTML = `${G('{"hooks": {"Stop": [{"hooks": [{"type": "command",')}\n${G('  "command": "')}<b style="font-weight:700">${esc('python3 check.py summary.csv >&2 || exit 2')}</b>${G('"}]}]}}')}`;
      this.r2 = req(2, esc('raw.csv 맨 끝에 응답 한 줄을 더해 줘: R049,심리학,석사,5'));
      this.card.style.height = this.card.offsetHeight + 'px';
      // 터미널 띠: 문서 카드 아래에 카드 안쪽으로 들여 붙인다(요청 줄은 가리지 않는다)
      const TY = Y + this.card.offsetHeight - 12;
      this.tm = term(el, { x: X + 56, y: TY, w: W - 112, size: 30, lh: 1.45, pad: '22px 40px 24px', rows: [
        '⏺ Ran 1 stop hook',
        '  ⎿  Stop hook reported a problem',
        { t: '     …', dim: true },
        { t: '     결과: 불일치 있음 (FAIL)', bold: true },
        { blank: 0.3 },
        '⏺ 이 환경의 종료 훅이 summary.csv가 검사를 통과해야 작업을 끝낼 수 있게 되어 있습니다.',
        '  그래서 따로 요청하지 않으셨지만, 새 응답 때문에 값이 달라진 summary.csv 세 행을',
        '  원자료에서 다시 계산한 값으로 고쳤습니다.',
      ] });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      K.rise(this.card, t, 0.45, { from: 0.98, blur: 0, y: 40 });
      K.rise(this.r1, t, 0.7, { y: 14, blur: 0 });
      K.rise(this.js, t, 0.85, { y: 18, blur: 0, from: 0.98 });
      K.rise(this.r2, t, 1.05, { y: 14, blur: 0 });
      K.wipe(this.tm.el, t, 1.45, { dir: 'up', dur: 0.55 });
      this.tm.render(t, 1.45, { y: 0, lead: 0.25, each: 0.1 });
    },
  });

  // 9. table · 흰 카드 안에 두 열 표(증상 / 해 볼 것), 네 행. 가로 구분선만. 증상 열은 카드 왼쪽의 옅은 면, 해 볼 것 열은 흰 면
  //    해 볼 것 열을 넓게 잡아(1000px 안팎) 넷째 행의 두 문장이 두 줄에 들어가게 했다. 줄은 「바꾼 파일에는」 뒤에서 바꾼다
  //    두 열의 경계에 행마다 화살표 원을 얹어 「이 증상이면 → 이렇게」로 읽히게 한다
  //    행마다 구분선이 먼저 그어지고, 증상 → 화살표 → 해 볼 것 순서로 나타난다
  DECK.slide({
    id: 'c3-lab3-trouble', title: '검사가 이상하면 검사 스크립트와 훅부터 봅니다', chapter: CH, layout: 'table', theme: 'paper',
    notes: '이 실습에서 막히기 쉬운 곳입니다. 컴퓨터에 python3이 없으면 클로드에게 다른 방법으로 검사해 달라고 하면 됩니다. 확인이 늘 통과한다면 틀린 표로 실패하는지부터 보세요. 그리고 훅을 「파일을 고친 뒤」에 걸면, 클로드가 명령으로 파일을 바꿨을 때는 돌지 않았습니다. 이 강의를 준비하며 실제로 겪은 일이라 끝낼 때 검사하는 Stop 훅으로 바꿨습니다.\n[출처] Claude Code 공식 문서 「Automate actions with hooks」·「Hooks reference」, 2026-11-29 확인 · 실행 캡처 c3_07_hook_settings.json, c3_08_posttooluse_missed.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB3);
      this.hd = K.headline(el, '검사가 이상하면 검사 스크립트와 훅부터 봅니다', { x: 120, y: 158, size: 72 });
      const X = 120, Y = 292, W = 1680, C1 = 620, PL = 50, PR = 50;
      this.card = K.card(el, { x: X, y: Y, w: W, h: 700, pad: 0, r: 40, shadow: 2, bg: '#FFFFFF' });
      // 증상 열의 옅은 면(카드 왼쪽 모서리를 따라 둥글게)
      this.side = h('div', 'a', el);
      css(this.side, { left: X + 'px', top: Y + 'px', width: C1 + 'px', height: '700px', borderRadius: '40px 0 0 40px', background: '#F4F2EE' });
      const HX = [X + PL, X + C1 + PL];
      this.head = [K.text(el, '증상', { x: HX[0], y: Y + 32, size: 26, weight: 700, color: 'var(--fg2)' }), K.text(el, '해 볼 것', { x: HX[1], y: Y + 32, size: 26, weight: 700, color: 'var(--fg2)' })];
      const chipCss = 'display:inline-block;background:var(--code-bg);color:var(--code-fg);border-radius:14px;padding:.16em .55em .2em;font-weight:500;white-space:nowrap;line-height:1.3';
      const code = (t2, size) => `<span class="mono" style="${chipCss};font-size:${size}px">${esc(t2)}</span>`;
      const rows = [
        [code('python3: command not found', 30), '「python3이 없으니 다른 방법으로 검사해 줘」라고 말합니다'],
        ['확인이 늘 통과한다', `틀린 표(${mono('wrong_table.csv', 600)})로 검사가 실패하는지 먼저 봅니다`],
        ['새 행을 더했더니 FAIL이 난다', '검사 스크립트가 새 행을 확인하도록 함께 고쳐 달라고 합니다'],
        ['도구를 쓴 뒤 실행되는<br>훅이 돌지 않는다', '파일 쓰기 도구에만 건 훅은 클로드가 터미널 명령으로 바꾼 파일에는<br>돌지 않습니다. 끝낼 때 검사하려면 <b style="font-weight:750">Stop 훅</b>을 씁니다'],
      ];
      let y = Y + 88;
      this.rules = []; this.cells = [];
      rows.forEach(([a, b]) => {
        const rl = h('div', 'rule', el);
        css(rl, { left: X + 'px', top: y + 'px', width: W + 'px', transformOrigin: '0 50%' });
        this.rules.push(rl);
        const ca = K.text(el, a, { x: HX[0], y: y + 32, w: C1 - PL - 40, size: 36, weight: 750, lh: 1.36, ls: -0.03, style: { wordBreak: 'keep-all' } });
        const cbx = K.text(el, b, { x: HX[1], y: y + 32, w: W - C1 - PL - PR, size: 34, weight: 550, lh: 1.46, ls: -0.025, style: { wordBreak: 'keep-all' } });
        const rh = Math.max(ca.offsetHeight, cbx.offsetHeight) + 70;
        // 한 줄짜리 칸은 행 높이의 가운데에 둔다(넷째 행처럼 두 줄인 칸과 나란할 때 위로 붙지 않게)
        [ca, cbx].forEach(c => { c.style.top = Math.round(y + (rh - c.offsetHeight) / 2) + 'px'; });
        const ar = K.text(el, K.icon('arrow', { size: 26 }), { x: X + C1 - 27, y: Math.round(y + rh / 2 - 27), style: { width: '54px', height: '54px', borderRadius: '50%', background: '#FFFFFF',
          boxShadow: 'var(--shadow-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--fg2)' } });
        this.cells.push([ca, cbx, ar]);
        y += rh;
      });
      const ch = y - Y + 6;
      this.card.style.height = ch + 'px';
      this.side.style.height = ch + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.45, { from: 0.97, blur: 0, y: 40 });
      K.rise(this.side, t, 0.45, { from: 0.97, blur: 0, y: 40 });
      this.head.forEach((e, i) => K.rise(e, t, 0.7 + i * 0.05, { y: 12, blur: 0 }));
      this.rules.forEach((r, i) => { r.style.transform = `scaleX(${prog(t, 0.78 + i * 0.16, 0.5, ease.swift).toFixed(4)})`; });
      this.cells.forEach(([a, b, ar], i) => { K.rise(a, t, 0.85 + i * 0.16, { y: 18 }); K.pop(ar, t, 0.95 + i * 0.16); K.rise(b, t, 1.01 + i * 0.16, { y: 0, x: -18, blur: 0 }); });
    },
  });

  // 10. statement · 두 줄 문장. 앞 줄 「믿으려면」(보조 글자색, 작게)이 먼저, 0.6초 뒤 결론 「확인할 방법을 먼저 정합니다」를 200px 두 줄로.
  //     「확인할 방법」에만 사람 색(확인할 방법은 사람이 정하는 것이다). 이미지와 카드는 두지 않고, 묶음 전체를 화면 세로 가운데에 둔다
  DECK.slide({
    id: 'c3-answer', title: '믿으려면 확인할 방법을 먼저 정합니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '3장의 질문에 답하면 이렇습니다. 「다 했습니다」라는 말은 그대로 믿지 말고, 확인할 방법을 먼저 정해 두고 그 출력을 함께 받습니다. 반드시 지켜야 하는 것은 설정으로 옮깁니다. 그런데 일이 커지면 한 대화 안에서 모든 것을 하기가 어려워집니다. 일을 나눠 맡기는 방법을 4장에서 보겠습니다.\n[출처] Claude Code 공식 문서 「Best practices for Claude Code」, 2026-11-29 확인',
    setup(el) {
      this.h1 = K.headline(el, '믿으려면', { x: 124, y: 0, w: 1700, size: 108, lh: 1.15, color: 'var(--fg2)' });
      this.h2 = K.headline(el, '<b class="t-human">확인할 방법</b>을<br>먼저 정합니다', { x: 110, y: 0, w: 1740, size: 200, lh: 1.1 });
      const a = this.h1.el.offsetHeight, b = this.h2.el.offsetHeight, G = 36;
      const y = Math.round(540 - (a + G + b) / 2);
      this.h1.el.style.top = y + 'px';
      this.h2.el.style.top = y + a + G + 'px';
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.7);
    },
  });
})();
