/* 4장 파트 3 · 실습 4 두 역할을 만들고 내 팀 초안 받기 (deck/storyboard/ch04.md 「## 파트 ch04_p3」)
 * 터미널·파일 화면은 _workspace/02_design/captures/c4_* 의 실제 실행 출력에서 옮겼다
 *   (c4_01_make_agents.txt, c4_02_reviewer.md, c4_03b_write_review_detail.txt, c4_04_draft.md, c4_06_plugin_install_dialog.txt,
 *    c4_08_harness_question.txt, c4_10_harness_build.txt, c4_11_harness_files.txt).
 * 실습 슬라이드는 바탕과 무관하게 왼쪽 위에 K.practice 표지를 둔다(concept.md 8절).
 * 같은 배치(exercise)가 세 번 나오므로 단계마다 구성을 바꿨다:
 *   1단계 = 머리 오른쪽 명령 카드 · 순서 2×2 · 가로 가득한 요청 카드 · 결과 띠
 *   2단계 = 왼쪽 세로 단계 줄(순서마다 아래에 입력 칸·출력 모양) · 오른쪽 가장자리에 붙은 세로 결과 판
 *   3단계 = 가로 한 줄 순서 넷(번호 원을 선으로 잇고 둘째 순서 아래에 설치 창 선택지 칩) · 아래 왼쪽 입력 칸 · 아래 오른쪽 결과 카드
 * 같은 배치(file-tree)가 두 번 나온다: 실습 폴더 = 나무(위 왼쪽) + CLAUDE.md 펼친 카드(위 오른쪽) + 생길 파일 점선 칸 둘(아래),
 *   3단계 결과 = 질문 띠 + 왼쪽 고친 파일 나무 + 오른쪽 에이전트 쪽 면 색 판의 새 스킬 나무
 * 촬영: node deck/tools/shoot.mjs --unit ch04_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch04_p3 --match 'c4-lab4-intro|c4-lab4-files|c4-lab4-step2$|c4-lab4-step2-result' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all
 * 저장소 주소가 정해지면 아래 REPO_URL·REPO_QR 두 값만 채운다(c4-lab4-intro 의 안내 카드에 주소 줄과 QR 카드가 나타난다). */
(function () {
  // ───── 실습 저장소(c4-lab4-intro) ─────
  // 덱 전체에서 같은 구성: 그 주소로 만든 QR 코드를 넣은 흰 카드 하나 + 주소 한 줄(터미널 글꼴, 대괄호 없이).
  // 주소가 정해지기 전에는 둘 다 빈 문자열로 둔다. 그동안 화면에는 practice/lab4 두 줄만 나온다(자리 표시를 그리지 않는다).
  //   REPO_URL: 화면에 적을 주소(예: 'github.com/계정/저장소'). 채우면 practice/lab4 두 줄 아래에 주소 줄이 나온다
  //   REPO_QR : 그 주소로 만든 QR 이미지 경로(deck 폴더 기준, 예: 'assets/img/repo_qr.png'). 채우면 주소 줄 왼쪽에 한 변 160px의 흰 QR 카드가 나온다
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { prog, ease, lerp, clamp, css, h, s } = DECK;
  const CH = '4장 일을 나눠 맡기다';
  const LAB = { no: 4, label: '두 역할을 만들고 내 팀 초안 받기' };
  const SUB = 'Claude Code 공식 문서 「Create custom subagents」, 2026-11-29 확인';
  const CAP1 = '실습 4 실행 캡처 c4_01_make_agents.txt, c4_02_reviewer.md, c4_02b_writer.md(Claude Code v2.1.332), 2026-11-29';
  const CAP2 = '실습 4 실행 캡처 c4_03_write_review.txt, c4_03b_write_review_detail.txt, c4_04_draft.md(Claude Code v2.1.332), 2026-11-29';
  const CAP3 = '실습 4 실행 캡처 c4_05~c4_08, c4_10, c4_11(Claude Code v2.1.332, harness 플러그인 2.1.0), 2026-11-29';

  // ───── 지역 부품 ─────
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // 글 안의 명령·파일 이름(고정폭)
  const mono = (t, w = 600) => `<span class="mono" style="font-weight:${w};white-space:nowrap">${esc(t)}</span>`;
  // 글 안의 키 칩
  const key = (label, size = 28, w) => K.keycap(label, { size, w });
  // 제목 위의 단계 표지(흰 표지, 글자색 --practice). 결과 화면에서는 본문색
  const stepPill = (el, text, o = {}) => K.text(el, text, { x: o.x ?? 120, y: o.y ?? 150, size: 30, weight: 800, cls: 'pill',
    style: { background: o.bg || 'var(--card)', color: o.color || 'var(--practice)', boxShadow: 'var(--shadow-1)', whiteSpace: 'nowrap' } });
  // 「확인할 결과」 머리
  const resultHead = (size = 28) => `<div class="kick" style="display:flex;align-items:center;gap:10px;color:var(--ok-text);font-size:${size}px;white-space:nowrap">${K.icon('check', { size: size + 4 })} 확인할 결과</div>`;
  // 둥근 아이콘 칸
  const badge = (ico, o = {}) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${o.size ?? 64}px;height:${o.size ?? 64}px;border-radius:${o.square ? '30%' : '50%'};` +
    `background:${o.bg || '#FFFFFF'};color:${o.color || 'var(--fg)'};box-shadow:${o.shadow === false ? 'none' : 'var(--shadow-1)'}">${K.icon(ico, { size: Math.round((o.size ?? 64) * 0.5), color: o.color })}</span>`;
  // 줄인 자리 표시
  const dots = '<span style="color:var(--fg3);font-weight:800;letter-spacing:.12em">…</span>';
  // 밝은 입력 칸의 「❯」(사람 색)
  const ask = txt => `<span style="color:var(--human-text);font-weight:700">❯</span> ${txt}`;
  // 여러 줄에 걸친 글의 형광펜. 배경 띠를 글 전체 길이로 깔고 폭을 0 → 100% 로 키운다(줄이 바뀌어도 읽는 순서대로 그어진다).
  // K.marker 는 절대 배치 띠라 줄이 바뀌는 인라인 글에서는 첫 줄과 끝 줄 사이 좁은 칸에만 그려진다
  const hilite = (span, o = {}) => {
    const cut = ((1 - (o.h ?? 0.46)) * 100).toFixed(0);
    css(span, { backgroundImage: `linear-gradient(transparent ${cut}%, ${o.color || 'var(--mark)'} ${cut}%)`, backgroundRepeat: 'no-repeat', backgroundSize: '0% 100%' });
    return { render(t, start) { const p = prog(t, start, o.dur ?? 0.6, ease.swift); span.style.backgroundSize = `${(p * 100).toFixed(2)}% 100%`; return p; } };
  };
  // 원본 이미지(1536×1024)의 한 영역을 판에 맞춰 잘라 넣는다. crop: 원본 기준 { x, y, w } — 판 폭에 그 영역 폭을 맞춘다
  const plate = (el, src, o) => {
    const box = h('div', 'a', el);
    css(box, { left: o.x + 'px', top: o.y + 'px', width: o.w + 'px', height: o.h + 'px', overflow: 'hidden', borderRadius: o.r || '0' });
    const im = DECK.img(src);
    box.appendChild(im);
    const k = o.w / o.crop.w;
    css(im, { position: 'absolute', left: (-o.crop.x * k).toFixed(1) + 'px', top: (-(o.crop.y || 0) * k).toFixed(1) + 'px',
      width: (1536 * k).toFixed(1) + 'px', height: (1024 * k).toFixed(1) + 'px', maxWidth: 'none', display: 'block', transformOrigin: o.origin || '50% 50%' });
    return {
      el: box, im,
      render(t, start, r = {}) {
        const p = K.wipe(box, t, start, { dir: r.dir || 'up', dur: r.dur ?? 0.9 });
        const q = ease.outCubic(clamp((t - start) / (r.settle ?? 2.2)));
        css(im, { transform: `translate(${((1 - q) * (r.dx ?? 0)).toFixed(1)}px, ${((1 - q) * (r.dy ?? 0)).toFixed(1)}px) scale(${lerp(r.zoom ?? 1.08, 1, q).toFixed(4)})` });
        return p;
      },
    };
  };
  // 폴더 나무의 한 줄(아이콘 + 이름). 반환 { r, x, y, cx, cy }
  const treeRow = (el, d, name, ico, o = {}) => {
    const X0 = o.x0 ?? 140, IND = o.ind ?? 62, size = o.size ?? 34;
    const x = X0 + d * IND, y = o.y;
    const r = K.text(el, `<span style="display:inline-flex;width:44px;justify-content:center;color:${o.icoColor || (ico === 'folder' ? 'var(--fg)' : 'var(--fg2)')}">${K.icon(ico, { size: 38 })}</span>` +
      `<span class="mono" style="font-weight:${o.bold ? 700 : 500}">${esc(name)}</span>` + (o.after || ''),
      { x, y, size, style: { display: 'flex', alignItems: 'center', gap: '16px', height: '52px', whiteSpace: 'nowrap' } });
    return { r, d, x, y, cx: x + 22, cy: y + 26 };
  };
  // 나무 줄 사이의 꺾인 연결선
  const treeLines = (sv, rows) => {
    const parentOf = i => { for (let j = i - 1; j >= 0; j--) if (rows[j].d < rows[i].d) return j; return -1; };
    return rows.map((r, i) => {
      const pi = parentOf(i);
      if (pi < 0) return null;
      const p = rows[pi];
      let prev = null;
      for (let j = i - 1; j > pi; j--) if (rows[j].d === r.d) { prev = rows[j]; break; }
      const y0 = prev ? prev.cy : p.cy + 26;
      return K.path(sv, `M${p.cx},${y0} V${r.cy - 12} Q${p.cx},${r.cy} ${p.cx + 12},${r.cy} H${r.x - 8}`, { stroke: 'var(--fg3)', width: 3 });
    });
  };

  // 1. photo-full · 세미나실에서 네 사람이 각자 노트북을 편 장면이 화면 전체. 이미지 왼쪽 45%는 빈 벽과 책상 면이라
  //    벽과 같은 색의 옅은 가림막만 깔고(사람·노트북은 흐리지 않는다) 그 위에 위에서부터 높이를 재며 쌓는다:
  //    두 줄 제목 → 「만드는 것」 두 줄(가장 큰 본문) → 흰 안내 카드(practice/lab4 두 줄 · [저장소 묶음] · 인터넷 안내).
  //    저장소 묶음(QR 카드 + 주소 줄)은 파일 맨 위 REPO_URL·REPO_QR 이 채워졌을 때만 그린다(스토리보드 대체 규칙).
  //    들어온 뒤 본문이 다 나오면 「인터넷이 필요합니다」 한 곳에 형광펜을 긋는다(concept.md 5절, steps: 0 이라 한 곳만)
  DECK.slide({
    id: 'c4-lab4-intro', title: '실습 4 · 두 역할을 만들고 내 팀 초안을 받습니다', chapter: CH, layout: 'photo-full', theme: 'mint',
    notes: '마지막 실습입니다. 쓰는 역할과 보는 역할을 직접 만들어 일을 나눠 맡기고, 하네스 플러그인을 설치해 내 일에 맞는 팀 초안을 받아 보겠습니다. practice/lab4에는 2장에서 쓴 메모 세 개와 규칙 두 줄이 든 CLAUDE.md가 있습니다. 플러그인 설치에는 인터넷이 필요합니다.',
    setup(el) {
      const hasURL = !!REPO_URL, hasQR = !!REPO_QR, tight = hasURL || hasQR;
      const HS = tight ? 84 : 96, HY = tight ? 140 : 150;
      this.sc = K.scene(el, { src: 'assets/gen/c4_lab4.webp', side: 'full', pos: '50% 36%', scrimSide: 'left', scrimSize: 0.5, scrimColor: 'rgba(251,227,206,.6)',
        head: '두 역할을 만들고<br>내 팀 초안을 받습니다', headSize: HS, y: HY, textW: 900 });
      this.pr = K.practice(el, LAB);
      let y = HY + this.sc.head.el.offsetHeight + (tight ? 30 : 50);
      // 만드는 것: 작은 머리 + 두 줄. writer·reviewer 는 에이전트라 이름 앞에 에이전트 표식
      this.mkLab = K.text(el, '만드는 것', { x: 122, y, size: 28, weight: 750, color: 'var(--fg2)', ls: -0.02 });
      y += this.mkLab.offsetHeight + 8;
      const MS = tight ? 36 : 40;
      const dot = `<span style="display:inline-block;width:${Math.round(MS * 0.52)}px;height:${Math.round(MS * 0.52)}px;border-radius:50%;background:var(--agent);vertical-align:0.02em;margin:0 0.16em 0 0.04em"></span>`;
      this.mk = K.text(el, `쓰는 역할 ${dot}${mono('writer', 700)}와 보는 역할 ${dot}${mono('reviewer', 700)},<br>하네스 플러그인이 만든 내 일의 팀`,
        { x: 120, y, size: MS, weight: 700, lh: 1.42, ls: -0.035, style: { whiteSpace: 'nowrap' } });
      y += this.mk.offsetHeight + (tight ? 34 : 52);

      // 안내 카드: [폴더 아이콘] practice/lab4 · 설명 · (저장소 묶음) / 가는 선 / [지구 아이콘] 인터넷 안내
      const PADX = 36, ICW = 44, GAP = 20, CMAX = 710;   // CMAX: 카드 오른쪽 끝이 이미지 속 맨 왼쪽 의자(x 840)에 닿지 않는 폭
      this.card = K.card(el, { x: 120, y, w: CMAX, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF' });
      const inner = h('div', '', this.card);
      css(inner, { position: 'relative', padding: `28px ${PADX}px 28px` });
      const ico = name => `<span style="flex:none;display:inline-flex;justify-content:center;width:${ICW}px;color:var(--fg)">${K.icon(name, { size: 38 })}</span>`;
      const line = (parent, html, o = {}) => {
        const r = h('div', '', parent, html);
        css(r, { display: 'flex', alignItems: o.align || 'center', gap: GAP + 'px', whiteSpace: 'nowrap', ...(o.style || {}) });
        return r;
      };
      // practice/lab4 두 줄(설명 줄은 아이콘 칸만큼 들여 쓴다)
      this.fRow = line(inner, `${ico('folder')}<span class="mono" style="font-size:34px;font-weight:700;letter-spacing:0">practice/lab4</span>`);
      this.fDesc = line(inner, `<span style="font-size:30px;font-weight:600;letter-spacing:-0.03em">메모 세 개와 규칙 두 줄이 든 ${mono('CLAUDE.md', 600)}</span>`,
        { style: { paddingLeft: ICW + GAP + 'px', marginTop: '4px' } });
      // 저장소 묶음: QR 카드(한 변 160px) + 주소 줄(터미널 글꼴). 값이 없으면 만들지 않는다
      this.repo = null; this.qr = null; this.url = null;
      if (tight) {
        this.repo = line(inner, '', { style: { paddingLeft: ICW + GAP + 'px', marginTop: '18px', gap: '24px' } });
        if (hasQR) {
          this.qr = h('div', '', this.repo);
          css(this.qr, { flex: 'none', width: '160px', height: '160px', padding: '12px', boxSizing: 'border-box', borderRadius: '22px', background: '#FFFFFF',
            border: '2px solid var(--line)', boxShadow: 'var(--shadow-1)' });
          const im = DECK.img(REPO_QR);
          css(im, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
          this.qr.appendChild(im);
        }
        if (hasURL) {
          // 주소 줄: 남은 폭에 한 줄로 들어가면 30px, 아니면 28px로 두고 「/」 뒤에서만 줄을 바꾼다.
          // 「/」 사이 한 덩이가 남은 폭보다 길 때만 아무 곳에서나 줄을 바꾼다
          const avail = CMAX - 2 * PADX - (ICW + GAP) - (hasQR ? 160 + 24 : 0);
          const segs = REPO_URL.split('/');
          this.url = h('div', 'mono', this.repo, segs.map((g, i) => `<span style="white-space:nowrap">${esc(g)}${i < segs.length - 1 ? '/' : ''}</span>`).join('<wbr>'));
          css(this.url, { flex: '0 1 auto', minWidth: 0, maxWidth: avail + 'px', fontSize: '30px', fontWeight: 600, letterSpacing: 0, lineHeight: 1.4, whiteSpace: 'normal' });
          if (this.url.scrollHeight > 30 * 1.4 * 1.5) this.url.style.fontSize = '28px';
          if (this.url.scrollWidth > this.url.clientWidth + 1) [...this.url.children].forEach(sp => css(sp, { whiteSpace: 'normal', overflowWrap: 'anywhere' }));
        }
      }
      this.rule = h('div', '', inner);
      css(this.rule, { height: '2px', background: 'var(--line)', margin: '24px 0 22px', transformOrigin: '0 50%' });
      this.mHi = h('b', '', null, '인터넷이 필요합니다');
      this.iRow = line(inner, `${ico('globe')}<span style="font-size:30px;font-weight:700;letter-spacing:-0.035em">플러그인 설치에는 </span>`);
      this.iRow.lastElementChild.appendChild(this.mHi);
      css(this.mHi, { fontWeight: 800 });
      this.hl = K.marker(this.mHi);
      // 카드 폭을 내용에 맞춘다(오른쪽이 비지 않게, 최대 CMAX). 줄의 오른쪽 끝은 카드 안쪽 기준으로 잰다
      const right = r => { const c = r.lastElementChild, q = K.pos(c, inner); return q.x + q.w; };
      const rows = [this.fRow, this.fDesc, this.iRow, ...(this.repo ? [this.repo] : [])];
      this.card.style.width = Math.min(CMAX, Math.ceil(Math.max(...rows.map(right))) + PADX) + 'px';
    },
    render(t) {
      this.sc.render(t, 0);
      this.pr.render(t, 0.35);
      K.rise(this.mkLab, t, 0.95, { y: 16 });
      K.rise(this.mk, t, 1.03, { y: 24 });
      K.rise(this.card, t, 1.35, { from: 0.97, blur: 0, y: 30 });
      K.rise(this.fRow, t, 1.45, { y: 14, blur: 0, dur: 0.45 });
      K.rise(this.fDesc, t, 1.51, { y: 14, blur: 0, dur: 0.45 });
      if (this.qr) K.pop(this.qr, t, 1.62);
      if (this.url) K.rise(this.url, t, 1.68, { y: 12, blur: 0, dur: 0.45 });
      this.rule.style.transform = `scaleX(${prog(t, 1.6, 0.5, ease.swift).toFixed(4)})`;
      K.rise(this.iRow, t, 1.74, { y: 14, blur: 0, dur: 0.45 });
      this.hl.render(t, 2.3);
    },
  });

  // 2. file-tree · 위 왼쪽에 지금 있는 폴더 나무(메모마다 회색 설명), 위 오른쪽에 CLAUDE.md 를 펼친 흰 카드(규칙 두 줄, 사람 색 표식)를
  //    나무의 CLAUDE.md 줄에서 선으로 잇는다. 아래에는 단계 뒤에 생길 파일을 점선 칸 두 개로 나란히, 흐리게 두었다가 마지막에 보인다
  DECK.slide({
    id: 'c4-lab4-files', title: '실습 4 폴더에는 메모 세 개와 규칙 두 줄이 있습니다', chapter: CH, layout: 'file-tree', theme: 'white',
    notes: '폴더 구성입니다. CLAUDE.md에는 2장에서 만든 규칙 가운데 두 줄이 들어 있습니다. 메모 세 개는 2장과 같은 가상 예시입니다. 1·2단계가 끝나면 역할 파일 두 개와 초안 파일이, 3단계가 끝나면 스킬 폴더와 설정 파일이 더 생깁니다.\n[출처] ' + CAP1 + ' · ' + CAP3,
    setup(el) {
      this.pr = K.practice(el, LAB);
      this.hd = K.headline(el, '실습 4 폴더에는 메모 세 개와 규칙 두 줄이 있습니다', { x: 120, y: 150, size: 66 });
      this.sv = K.svg(el);
      const Y0 = 290, DY = 68;
      this.rows = [
        treeRow(el, 0, 'lab4/', 'folder', { y: Y0, bold: true }),
        treeRow(el, 1, 'CLAUDE.md', 'file', { y: Y0 + DY, bold: true }),
        treeRow(el, 1, 'notes/', 'folder', { y: Y0 + DY * 2, bold: true }),
        treeRow(el, 2, 'memo1.md', 'file', { y: Y0 + DY * 3 }),
        treeRow(el, 2, 'memo2.md', 'file', { y: Y0 + DY * 4 }),
        treeRow(el, 2, 'memo3.md', 'file', { y: Y0 + DY * 5 }),
      ];
      this.lines = treeLines(this.sv, this.rows);
      // 메모마다 회색 설명
      const descs = ['사전 질문지와 토론 참여', '회의록 공유와 할 일 완료율', '데이터 정리 연습과 보고서 오류'];
      this.descs = descs.map((d, i) => K.text(el, d, { x: 520, y: this.rows[3 + i].y + 6, size: 31, weight: 550, color: 'var(--fg2)', ls: -0.03, style: { whiteSpace: 'nowrap' } }));
      this.foot = K.text(el, '메모는 모두 설명을 위한 가상 예시입니다', { x: 268, y: this.rows[5].y + 72, size: 26, weight: 600, color: 'var(--fg2)', ls: -0.02 });
      // CLAUDE.md 를 펼친 카드(규칙은 사람이 정한 기준이라 사람 색 표식)
      const RX = 1120, RW = 680;
      this.rules = K.card(el, { x: RX, y: 278, w: RW, pad: 0, r: 30, shadow: 2, bg: '#FFFFFF', html:
        `<div style="display:flex;align-items:center;gap:12px;padding:22px 34px;border-bottom:2px solid var(--line);font-size:30px;white-space:nowrap">` +
          `<span style="color:var(--fg2);display:inline-flex">${K.icon('file', { size: 32 })}</span>${mono('CLAUDE.md', 700)}</div>` +
        `<div style="padding:22px 34px 30px">` +
          `<div class="kick" style="font-size:26px;color:var(--fg2)">규칙 두 줄</div>` +
          `<div class="ru" style="margin-top:10px;display:flex;gap:16px;font-size:34px;font-weight:700;letter-spacing:-0.035em;line-height:1.45"><span style="flex:none;height:1.45em;display:inline-flex;align-items:center">${K.mark('human', 26)}</span><span>수치는 메모 그대로</span></div>` +
          `<div class="ru" style="margin-top:10px;display:flex;gap:16px;font-size:34px;font-weight:700;letter-spacing:-0.035em;line-height:1.45"><span style="flex:none;height:1.45em;display:inline-flex;align-items:center">${K.mark('human', 26)}</span><span>비교군이 없거나 한 곳의 결과면<br><b style="white-space:nowrap;font-weight:800">「(인용 주의)」</b></span></div>` +
        `</div>` });
      this.ru = [...this.rules.querySelectorAll('.ru')];
      // 나무의 CLAUDE.md 줄 → 카드 왼쪽 가장자리
      const cl = this.rows[1], clEnd = cl.x + cl.r.offsetWidth + 18;
      this.toCard = K.path(this.sv, `M${clEnd},${cl.cy} H${RX - 10}`, { stroke: 'var(--fg3)', width: 3, arrow: 12 });
      // 아래: 단계 뒤에 생기는 파일(점선 칸, 흐리게)
      const GY = 758, GW = 820, GH = 232;
      const ghost = (x, label, items) => K.card(el, { x, y: GY, w: GW, h: GH, pad: 0, r: 28, shadow: 0, bg: 'transparent',
        style: { border: '3px dashed var(--fg3)' }, html:
        `<div style="padding:22px 32px">` +
          `<div style="font-size:30px;font-weight:800;letter-spacing:-0.03em;line-height:1.25;color:var(--fg2)">${label}</div>` +
          items.map(([ico, html]) => `<div style="display:flex;align-items:center;gap:14px;margin-top:10px;font-size:29px;line-height:1.4;color:var(--fg2);white-space:nowrap">${K.icon(ico, { size: 32 })}<span>${html}</span></div>`).join('') +
        `</div>` });
      this.g1 = ghost(120, '1·2단계 뒤에 생기는 것', [['file', mono('.claude/agents/writer.md', 500)], ['file', mono('.claude/agents/reviewer.md', 500)], ['file', mono('draft.md', 500)]]);
      this.g2 = ghost(980, '3단계 뒤에 생기는 것', [['folder', `${mono('.claude/skills/', 500)} 스킬 폴더 셋`], ['file', mono('.claude/settings.json', 500)]]);
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      const st = [0.5, 0.58, 0.66, 0.74, 0.82, 0.9];
      this.rows.forEach((r, i) => {
        K.rise(r.r, t, st[i], { y: 0, x: -20, blur: 0, dur: 0.45 });
        if (this.lines[i]) this.lines[i].render(t, st[i] - 0.06, 0.3);
      });
      this.descs.forEach((d, i) => K.rise(d, t, st[3 + i] + 0.1, { y: 0, x: -14, blur: 0, dur: 0.45 }));
      K.rise(this.foot, t, 1.15, { y: 10, blur: 0 });
      this.toCard.render(t, 1.0, 0.45);
      K.rise(this.rules, t, 1.25, { from: 0.97, blur: 0, y: 30 });
      this.ru.forEach((r, i) => K.rise(r, t, 1.45 + i * 0.14, { y: 14, blur: 0, dur: 0.45 }));
      // 생길 파일은 마지막에, 흐린 채로 나타난다
      [this.g1, this.g2].forEach((g, i) => { K.rise(g, t, 1.9 + i * 0.2, { from: 0.97, blur: 0, y: 24 }); g.style.opacity = (parseFloat(g.style.opacity) * 0.85).toFixed(3); });
    },
  });

  // 3. exercise · 머리 오른쪽에 셸 명령 카드, 순서 네 개를 2×2로(번호 칸 1~4), 그 아래 가로 가득한 요청 카드(README에서 붙여 넣는 한 문장), 맨 아래 확인할 결과 띠
  DECK.slide({
    id: 'c4-lab4-step1', title: '1단계 · 두 역할을 파일로 만듭니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: 'practice/lab4로 들어가 클로드를 실행하고, 신뢰 확인 창에서 아래 화살표로 Yes에 옮겨 Enter를 누른 뒤 이 문장을 입력해 주세요. 저장소 README에서 복사하시면 됩니다. 핵심은 마지막 부분입니다. 검토하는 쪽에는 읽는 도구만 줘서 파일을 고칠 수 없게 합니다. 앞에서 본 「판단하는 쪽에는 고칠 권한을 주지 않는다」를 파일 한 줄로 정하는 것입니다.\n[출처] ' + SUB + ' · ' + CAP1,
    setup(el) {
      this.pr = K.practice(el, LAB);
      this.stepNo = stepPill(el, '1단계', { y: 150 });
      this.hd = K.headline(el, '두 역할을 파일로 만듭니다', { x: 120, y: 212, size: 76 });
      this.cd = K.code(el, { x: 1250, y: 120, w: 550, h: 'auto', title: '터미널', light: true, size: 38, lines: ['$ cd practice/lab4', '$ claude'] });
      css(this.cd.body, { padding: '20px 32px 24px' });
      // 순서 네 개: 2×2. 행 순서(1 실행 → 2 신뢰 확인 → 3 입력 → 4 확인)를 칸 안 숫자로 밝힌다.
      // 열 단위로 읽어도 순서가 바뀌지 않게, 체크 표시 대신 --practice 색 둥근 칸에 흰 숫자(26px)를 넣는다
      const items = [
        `실습 폴더로 들어가 ${mono('claude')} 를 실행합니다`,
        `신뢰 확인 창이 뜨면 ${key('↓', 28, 58)} 키로<br><span style="white-space:nowrap"><b>Yes, I trust this folder</b> 에 옮기고 ${key('Enter', 28)}</span>`,
        '아래 문장을 입력합니다',
        `${mono('.claude/agents')}에 파일 두 개가 생겼는지 봅니다`,
      ];
      const pos = [[124, 0], [980, 0], [124, 1], [980, 1]];
      this.ck = items.map((html, i) => K.checks(el, [html], { x: pos[i][0], y: 0, w: i % 2 ? 840 : 820, size: 34, gap: 0, color: 'var(--practice)' }));
      this.ck.forEach((c, i) => {
        const row = c.rows[0];
        row.pth.parentNode.style.display = 'none';   // 체크 표시를 숨기고
        css(row.box, { borderRadius: '50%' });
        css(row.fill, { borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' });
        row.fill.innerHTML = `<span style="color:#FFFFFF;font-size:26px;font-weight:800;line-height:1;letter-spacing:0;font-variant-numeric:tabular-nums">${i + 1}</span>`;
      });
      css(this.ck[1].rows[0].tx, { lineHeight: 1.74 }); this.ck[1].rows[0].box.style.marginTop = '14px';
      const Y0 = 372;
      const h0 = Math.max(this.ck[0].el.offsetHeight, this.ck[1].el.offsetHeight);
      this.ck.forEach((c, i) => { c.el.style.top = (i < 2 ? (i === 0 ? Y0 + 14 : Y0) : Y0 + h0 + 26) + 'px'; });
      const yReq = Y0 + h0 + 26 + this.ck[2].el.offsetHeight + 40;
      // 요청 한 문장(붙여 넣으므로 한 번에 나타난다). 문장 단위로 끊고, 「Read, Glob, Grep만」에 노란 형광펜
      this.req = K.code(el, { x: 120, y: yReq, w: 1680, h: 'auto', title: 'claude', light: true, size: 34, lines: [
        { t: ' ' }, { t: ' ' }, { t: ' ' }, { t: ' ' },
      ] });
      css(this.req.body, { padding: '20px 36px 24px', lineHeight: 1.55, whiteSpace: 'pre' });
      const R = this.req.rows;
      R[0].sp.innerHTML = ask(esc('writer와 reviewer 서브에이전트를 .claude/agents에 만들어 줘.'));
      R[1].sp.innerHTML = '  ' + esc('writer는 notes의 메모 세 개로 연구 동향 한 단락을 draft.md에 쓴다.');
      R[2].sp.innerHTML = '  ' + esc('reviewer는 draft.md를 메모와 CLAUDE.md 규칙에 대조해 문제를 목록으로');
      R[3].sp.innerHTML = '  ' + esc('돌려주기만 하고, tools는 ') + '<span class="mk">Read, Glob, Grep만</span> 쓴다.';
      R.forEach(r => css(r.sp, { fontWeight: 600 }));
      this.mk = K.marker(R[3].sp.querySelector('.mk'));
      const yRes = yReq + this.req.el.offsetHeight + 26;
      this.res = K.card(el, { x: 120, y: yRes, w: 1680, pad: 0, r: 28, html:
        `<div style="display:flex;align-items:center;gap:30px;padding:22px 40px">${resultHead(28)}<div style="font-size:33px;font-weight:700;letter-spacing:-0.035em;line-height:1.35">${mono('writer.md', 600)}와 ${mono('reviewer.md', 600)}가 생기고, reviewer의 ${mono('tools', 600)} 줄에는 읽는 도구만 있습니다</div></div>` });
      this.res.firstChild.firstChild.style.flex = 'none';
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.cd.render(t, 0.4, { pause: 0.1 });
      this.ck.forEach((c, i) => c.render(t, 0.65 + i * 0.14));
      this.req.render(t, 1.25, { y: 40, each: 0.08 });
      this.mk.render(t, 2.0);
      K.rise(this.res, t, 2.15, { from: 0.98, blur: 0, y: 24 });
    },
  });

  // 4. doc · reviewer.md 한 장을 왼쪽에 세로로 크게(머리말 다섯 줄은 옅은 면, 본문 세 줄 사이는 흐린 「…」), 오른쪽 열에 결과 표지와 제목
  DECK.slide({
    id: 'c4-lab4-step1-result', title: '1단계 결과 · reviewer는 읽는 도구만 받았습니다', chapter: CH, layout: 'doc', theme: 'white', steps: 1,
    notes: '클로드가 만든 reviewer.md입니다. 이름과 설명, 그리고 쓸 수 있는 도구가 읽기, 파일 찾기, 내용 찾기 세 가지로 정해져 있습니다.\n[강조] 이 줄 때문에 reviewer는 파일을 고치지 못합니다. 본문에는 무엇을 확인할지와, 칭찬이나 요약 없이 문제 목록만 돌려주라는 지시가 들어 있습니다. 파일 내용은 사람마다 조금씩 다르게 만들어집니다.\n[출처] ' + CAP1 + ' · ' + SUB,
    setup(el) {
      this.pr = K.practice(el, LAB);
      const DX = 120, DY = 150, DW = 1200;
      const fm = (k, v) => `<span class="mono" style="font-size:30px;color:var(--fg);line-height:1.5"><b style="font-weight:700">${k}:</b> ${esc(v)}</span>`;
      const fence = '<span class="mono" style="font-size:30px;color:var(--fg2)">---</span>';
      this.doc = K.doc(el, { x: DX, y: DY, w: DW, h: 860, name: '.claude/agents/reviewer.md', nameSize: 32, size: 33, lines: [
        fence,
        fm('name', 'reviewer'),
        fm('description', 'draft.md를 notes/ 메모 세 개와 CLAUDE.md 규칙에 대조해 문제 목록만 돌려준다. 파일을 고치지 않는다. writer가 초안을 쓴 뒤 검토할 때 사용.'),
        `<span class="tl mono" style="font-size:30px;color:var(--fg)"><b style="font-weight:700">tools:</b> Read, Glob, Grep</span>`,
        fence,
        '너는 검토자다. 파일을 수정하지 않고, 문제 목록만 돌려준다.',
        dots,
        '- 수치: 메모의 숫자와 단위가 그대로인가. 메모에 없는 계산(차이, 배율, 증가율 등)이 붙었는가.',
        dots,
        `문제가 없으면 <span class="mono" style="background:var(--line);border-radius:8px;padding:0 .3em;font-size:.9em">문제 없음</span> 한 줄만 돌려준다. 칭찬, 요약, 수정안 전문은 붙이지 않는다.`,
      ] });
      css(this.doc.body, { padding: '22px 46px 30px', color: 'var(--fg)', lineHeight: 1.55, position: 'relative' });
      this.doc.rows.forEach((r, i) => {
        r.style.position = 'relative'; r.style.zIndex = 1;
        if (i <= 4) css(r, { lineHeight: 1.5 });
        if (i === 5) r.style.marginTop = '22px';
        if (i === 6 || i === 8) css(r, { lineHeight: 1.1, height: '40px' });
        if (i === 7) css(r, { paddingLeft: '1.05em', textIndent: '-1.05em' });
      });
      // 머리말(--- 사이) 뒤의 옅은 면
      const a = this.doc.rows[0], b = this.doc.rows[4];
      this.fmBg = h('div', '', this.doc.body);
      css(this.fmBg, { position: 'absolute', left: '22px', right: '22px', top: (a.offsetTop - 10) + 'px', height: (b.offsetTop + b.offsetHeight - a.offsetTop + 20) + 'px',
        borderRadius: '20px', background: 'var(--card)', zIndex: 0 });
      this.doc.el.style.height = 'auto';
      const dh = this.doc.el.offsetHeight;
      this.mk = K.marker(this.doc.rows[3].querySelector('.tl'));
      // 오른쪽 열: 결과 표지 + 세 줄 제목을 문서 높이의 가운데에
      const TX = 1400;
      this.stepNo = stepPill(el, '1단계 결과', { x: TX, y: 0, color: 'var(--fg)' });
      this.hd = K.headline(el, '<span class="mono" style="letter-spacing:-0.02em">reviewer</span>는<br>읽는 도구만<br>받았습니다', { x: TX, y: 0, w: 440, size: 72 });
      const hh = this.hd.el.offsetHeight;
      const top = Math.round(DY + (dh - hh) / 2 + 20);
      this.hd.el.style.top = top + 'px';
      this.stepNo.style.top = (top - 82) + 'px';
    },
    render(t, S) {
      this.pr.render(t, 0.05);
      this.doc.render(t, 0.25, { each: 0.07, y: 50 });
      this.fmBg.style.opacity = prog(t, 0.45, 0.4).toFixed(3);
      K.pop(this.stepNo, t, 0.55);
      this.hd.render(t, 0.65);
      // 강조: tools 줄에 형광펜, 나머지 줄은 흐리게
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim(this.doc.rows.filter((r, i) => i !== 3), e, 0.32);
      this.mk.render(S(1), 0.1);
    },
  });

  // 5. exercise · 왼쪽에 세로 단계 줄: 순서마다 바로 아래에 그 순서에서 보는 것을 붙인다
  //    (① /clear 입력 칸 ② 요청 입력 칸 ③ writer 줄과 reviewer 줄이 차례로 나오는 출력 모양 — 글 내용은 회색 막대로 줄임).
  //    「확인할 결과」는 오른쪽 가장자리에 붙은 세로 흰 판에 크게
  DECK.slide({
    id: 'c4-lab4-step2', title: '2단계 · 쓰게 하고, 검토하게 합니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '새 대화를 열고 이렇게 입력합니다. 이름을 불러 맡기니까 writer가 초안을 쓰고, 끝나면 reviewer가 검토합니다. 화면에 writer 줄과 reviewer 줄이 차례로 나타나는지 보세요.\n[출처] ' + CAP2,
    setup(el) {
      // 오른쪽 가장자리 판(확인할 결과). 내용은 판 높이 가운데
      const PX = 1340;
      this.side = K.card(el, { x: PX, y: 0, w: 1920 - PX, h: 1080, pad: 0, r: 0, shadow: 2, bg: '#FFFFFF', style: { borderRadius: '56px 0 0 56px' }, html:
        `<div style="position:absolute;left:64px;right:40px;top:50%;transform:translateY(-50%)">` +
          resultHead(30) +
          `<div class="rs" style="margin-top:26px;font-size:44px;font-weight:750;letter-spacing:-0.04em;line-height:1.42">${mono('draft.md', 600)}가 생기고,<br>reviewer가 찾은<br>문제 목록이<br>답에 정리됩니다</div>` +
        `</div>` });
      this.rs = this.side.querySelector('.rs');
      this.pr = K.practice(el, LAB);
      this.stepNo = stepPill(el, '2단계', { y: 150 });
      this.hd = K.headline(el, '쓰게 하고, 검토하게 합니다', { x: 120, y: 212, size: 80 });
      // 세로 단계 줄
      const X = 124, S = 36, IND = Math.round(S * 1.1 + S * 0.6);
      const step = (html, y) => K.checks(el, [html], { x: X, y, w: PX - X - 60, size: S, gap: 0, color: 'var(--practice)' });
      const input = (line, y, w, size) => {
        const c = K.code(el, { x: X + IND, y, w, h: 'auto', light: true, size, lines: [line] });
        c.el.firstChild.style.display = 'none';   // 제목줄 없이 입력 칸만
        css(c.el, { borderRadius: '26px' });
        css(c.body, { padding: '16px 34px 18px', whiteSpace: 'pre', lineHeight: 1.5 });
        c.el.style.height = c.el.offsetHeight + 'px';
        return c;
      };
      let y = 352;
      this.c1 = step(`${mono('/clear')} 로 새 대화를 엽니다`, y);
      y += this.c1.el.offsetHeight + 14;
      this.in1 = input('❯ /clear', y, 300, 40);
      y += this.in1.el.offsetHeight + 30;
      this.c2 = step('아래 문장을 입력합니다', y);
      y += this.c2.el.offsetHeight + 14;
      this.in2 = input('❯ writer로 초안을 쓰고, reviewer로 검토해 줘', y, 1050, 38);
      y += this.in2.el.offsetHeight + 30;
      this.c3 = step(`${mono('writer')} 줄과 ${mono('reviewer')} 줄이 차례로 나오는지 봅니다`, y);
      y += this.c3.el.offsetHeight + 14;
      // ③ 출력 모양: ⏺ 이름 + 회색 막대(작업 설명), 사이의 다른 줄은 「…」
      const bar = w => `<span style="display:inline-block;width:${w}px;height:20px;border-radius:10px;background:var(--line);vertical-align:middle;margin-left:18px"></span>`;
      const out = (name, w) => `<div class="ol" style="display:flex;align-items:center;height:52px"><span style="color:var(--agent);margin-right:14px">⏺</span><span style="font-weight:700">${name}</span>${bar(w)}</div>`;
      this.out = K.card(el, { x: X + IND, y, w: 1050, pad: 0, r: 26, shadow: 1, bg: '#FFFFFF', html:
        `<div class="mono" style="padding:16px 34px 18px;font-size:34px;font-variant-ligatures:none">` +
          out('writer', 420) +
          `<div class="ol" style="height:40px;display:flex;align-items:center;gap:9px;padding-left:4px">${'<span style="width:9px;height:9px;border-radius:50%;background:var(--fg3)"></span>'.repeat(3)}</div>` +
          out('reviewer', 360) +
        `</div>` });
      this.ol = [...this.out.querySelectorAll('.ol')];
      // 단계 칸 사이를 잇는 세로선 두 토막(칸 가운데 x, 칸과 겹치지 않게)
      const cx = X + S * 1.1 / 2, sv = K.svg(el);
      const bx = [this.c1, this.c2, this.c3].map(c => K.pos(c.rows[0].box, el));
      this.rail = [0, 1].map(i => K.path(sv, `M${cx},${bx[i].y + bx[i].h + 12} V${bx[i + 1].y - 12}`, { stroke: 'var(--fg3)', width: 3 }));
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      K.rise(this.side, t, 0.3, { x: 90, y: 0, blur: 0, dur: 0.7 });
      K.rise(this.rs, t, 0.6, { y: 18, blur: 0 });
      this.rail.forEach((r, i) => r.render(t, 0.85 + i * 0.6, 0.5, ease.inOutCubic));
      this.c1.render(t, 0.6);
      this.in1.render(t, 0.8, { y: 24 });
      this.c2.render(t, 1.15);
      this.in2.render(t, 1.35, { y: 24 });
      this.c3.render(t, 1.95);
      K.rise(this.out, t, 2.15, { from: 0.98, blur: 0, y: 24 });
      // 출력 줄은 writer → … → reviewer 순서로 나타난다
      this.ol.forEach((r, i) => { r.style.opacity = prog(t, 2.4 + i * 0.35, 0.3).toFixed(3); });
    },
  });

  // 6. compare · 위 오른쪽 가장자리에 닿는 장면 판(문서 창의 한 막대에 주황 동그라미), 아래 흰 카드 두 장(writer의 초안 | reviewer의 목록).
  //    왼쪽 카드의 「작은」을 동그라미로 짚고 오른쪽 카드의 첫 항목으로 선을 잇는다(c4_04_draft.md, c4_03b_write_review_detail.txt)
  DECK.slide({
    id: 'c4-lab4-step2-result', title: '2단계 결과 · 검토 쪽이 한 단어를 짚었습니다', chapter: CH, layout: 'compare', theme: 'white', steps: 1,
    notes: 'writer는 수치를 메모 그대로 옮겼고, 비교군이 없는 연구와 한 학교의 결과에 「(인용 주의)」를 붙였습니다.\n[강조] reviewer는 첫 문장의 「작은」이라는 한 단어를 짚었습니다. 메모 어디에도 절차가 작다는 말은 없습니다. 쓴 쪽은 자연스럽게 넣은 말인데, 보는 쪽은 규칙에 대조해 찾아냈습니다. 메모만으로는 판단할 수 없는 부분은 판단이 바뀔 수 있다고 따로 적었고, 메인 대화가 그 부분을 사람에게 확인해 달라고 전했습니다.\n[출처] ' + CAP2,
    setup(el) {
      // 장면 판: 노트북 화면의 두 창(왼쪽 문서 창의 주황 동그라미, 오른쪽 목록 창)이 보이게 자른다
      this.ph = plate(el, 'assets/gen/c4_review.webp', { x: 1100, y: 0, w: 820, h: 372, r: '0 0 0 48px', crop: { x: 120, y: 226, w: 800 } });
      this.pr = K.practice(el, LAB);
      this.stepNo = stepPill(el, '2단계 결과', { y: 150, color: 'var(--fg)' });
      this.hd = K.headline(el, '검토 쪽이 한 단어를 짚었습니다', { x: 120, y: 212, size: 66 });
      const Y = 412, W = 820;
      const card = (x, name, sub) => {
        const c = K.card(el, { x, y: Y, w: W, pad: 0, r: 32, shadow: 2, bg: '#FFFFFF', style: { overflow: 'hidden' }, html:
          `<div style="height:14px;background:var(--agent)"></div>` +
          `<div style="display:flex;align-items:center;gap:16px;padding:26px 40px 6px;font-size:40px;font-weight:800;letter-spacing:-0.035em;white-space:nowrap">${K.mark('agent', 34)}<span>${name}${sub}</span></div>` +
          `<div class="bd" style="padding:16px 40px 38px;font-size:34px;font-weight:550;letter-spacing:-0.025em;line-height:1.56;color:var(--fg)"></div>` });
        return { c, bd: c.querySelector('.bd') };
      };
      this.L = card(120, mono('writer', 800), `가 쓴 ${mono('draft.md', 700)}`);
      this.R = card(980, mono('reviewer', 800), '가 돌려준 목록');
      const para = (bd, html, mt = 0) => { const d = h('div', '', bd, html); if (mt) d.style.marginTop = mt + 'px'; return d; };
      const ic = '<b style="font-weight:800;white-space:nowrap">(인용 주의)</b>';
      this.Lp = [
        para(this.L.bd, '대학원과 학부의 수업, 연구실 운영에서 <span class="jak" style="display:inline-block;margin-left:.14em">작은</span><br>절차를 바꾸었을 때의 결과를 살핀 연구들이 있다.'),
        para(this.L.bd, `${dots} 이 연구는 연구실이 스스로 참여를 신청했고 비교군이 없다${ic}.`, 18),
        para(this.L.bd, `${dots} 이는 한 학기, 한 학교의 결과다${ic}.`, 18),
      ];
      this.Rp = [
        para(this.R.bd, `<span class="mono" style="font-weight:700">1.</span> [해석/평가] ${mono('draft.md', 500)} 첫 문장의 "작은 절차를 바꾸었을 때의 결과를 살핀 연구들이 있다" — <span class="mk" style="font-weight:750">'작은'은 세 메모 어디에도 없는 평가어다</span>.`),
        para(this.R.bd, '수치: 세 메모의 숫자가 그대로 옮겨졌다.', 18),
        para(this.R.bd, `${mono('memo1', 500)}은 학교가 몇 곳인지 적지 않았으므로, 원 논문이 한 학교 결과라면 이 판단은 바뀔 수 있다.`, 18),
      ];
      // 두 카드 높이를 같게
      const ch = Math.max(this.L.c.offsetHeight, this.R.c.offsetHeight);
      this.L.c.style.height = this.R.c.style.height = ch + 'px';
      this.mk = hilite(this.Rp[0].querySelector('.mk'));
      // 「작은」 둘레의 동그라미(검토 쪽이 짚은 곳, 에이전트 색)와 오른쪽 카드 첫 항목으로 잇는 선
      const jak = K.pos(this.Lp[0].querySelector('.jak'), el);
      const sv = K.svg(el);
      const cx = jak.x + jak.w / 2, cy = jak.y + jak.h / 2 + 2, rx = jak.w / 2 + 12, ry = jak.h / 2 + 6;
      this.ring = K.path(sv, `M${cx + rx * 0.2},${cy - ry} C${cx + rx * 1.08},${cy - ry} ${cx + rx * 1.12},${cy + ry} ${cx},${cy + ry} C${cx - rx * 1.12},${cy + ry} ${cx - rx * 1.1},${cy - ry * 1.05} ${cx - rx * 0.05},${cy - ry * 1.02} C${cx + rx * 0.3},${cy - ry * 1.04} ${cx + rx * 0.5},${cy - ry * 0.98} ${cx + rx * 0.62},${cy - ry * 0.9}`,
        { stroke: 'var(--agent)', width: 4 });
      const r1 = K.pos(this.Rp[0], el);
      this.ln = K.path(sv, `M${cx + rx + 8},${cy} C${cx + rx + 60},${cy} ${980 - 40},${r1.y + 24} ${980 + 22},${r1.y + 24}`, { stroke: 'var(--fg3)', width: 3, arrow: 12 });
    },
    render(t, S) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.2, dx: -30 });
      this.pr.render(t, 0.3);
      K.pop(this.stepNo, t, 0.4);
      this.hd.render(t, 0.45);
      [this.L, this.R].forEach((g, k) => K.rise(g.c, t, 0.75 + k * 0.3, { from: 0.97, blur: 0, y: 36 }));
      this.Lp.forEach((p, i) => { p.style.opacity = prog(t, 1.0 + i * 0.08, 0.35).toFixed(3); });
      this.Rp.forEach((p, i) => { p.style.opacity = prog(t, 1.3 + i * 0.08, 0.35).toFixed(3); });
      this.ring.render(t, 1.75, 0.55, ease.inOutCubic);
      this.ln.render(t, 2.15, 0.45);
      // 강조: 오른쪽 첫 항목의 결론에 형광펜, 나머지 줄은 흐리게
      const e = prog(S(1), 0, 0.45, ease.swift);
      K.dim([this.Lp[1], this.Lp[2], this.Rp[1], this.Rp[2]], e, 0.3);
      this.mk.render(S(1), 0.1);
    },
  });

  // 7. exercise · 맨 위 제목 한 줄. 그 아래 순서 네 개를 가로 한 줄로 두고 번호 원을 선으로 잇는다(1단계 2×2, 2단계 세로 줄과 다르게).
  //    설치 창 선택지 칩은 둘째 순서 바로 아래에 왼쪽을 맞춰 붙인다. 아래쪽은 입력 칸(명령 두 줄 | 구분선 | 요청 한 문장)이 왼쪽 3분의 2,
  //    확인할 결과 카드가 오른쪽(입력 칸과 같은 높이). 확인할 결과에는 할 일을 넣지 않는다
  DECK.slide({
    id: 'c4-lab4-step3', title: '3단계 · 플러그인을 설치하고 내 일의 팀을 요청합니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '이제 하네스 플러그인을 설치합니다. 첫 명령은 플러그인 목록을 등록하고, 둘째 명령이 설치합니다. 설치 범위를 묻는 창이 뜨면 아래 화살표를 한 번 눌러 두 번째 줄을 고릅니다. 그러면 이 실습 폴더에서만 켜집니다. 바로 Enter를 누르면 첫 줄이 골라져 모든 폴더에서 켜집니다. 그다음 「하네스 구성해줘」 뒤에 내 일을 한 문장으로 붙여 요청합니다. 중간에 질문 창이 뜨면 읽고 위아래 화살표로 고른 뒤 Enter를 누르면 됩니다.\n[출처] revfactory/harness README(GitHub), 2026-11-29 확인 · Claude Code 공식 문서 「Install and manage plugins」, 2026-11-29 확인 · ' + CAP3,
    setup(el) {
      this.pr = K.practice(el, LAB);
      this.stepNo = stepPill(el, '3단계', { y: 150 });
      this.hd = K.headline(el, '플러그인을 설치하고 내 일의 팀을 요청합니다', { x: 120, y: 212, size: 72 });
      // 순서 네 개: 번호 원(--practice) + 아래 글. 칸 폭은 글 폭대로 재고 남는 폭을 칸 사이에 나눈다.
      // 둘째 순서만 세 줄로 두어, 그 아래에 붙는 설치 창 칩이 이웃 순서보다 한 줄 낮은 자리에서 둘째 순서에만 매달려 보이게 한다
      const NY = 332, ND = 52, TY = NY + ND + 16, KS = 26;
      const items = [
        '아래 두 명령을<br>차례로 입력합니다',
        `설치 범위 창에서 ${key('↓', KS, 56)} 키를<br>한 번 눌러 <b>project scope</b> 에<br>옮기고 ${key('Enter', KS)}`,
        '내 일을 한 문장으로<br>붙여 요청합니다',
        `질문 창이 뜨면<br>${key('↑↓', KS)} 키로 골라 ${key('Enter', KS)}`,
      ];
      this.stepEls = items.map(html => K.text(el, html, { x: 120, y: TY, size: 34, weight: 650, lh: 1.6, ls: -0.03, style: { whiteSpace: 'nowrap' } }));
      // 설치 창의 선택지(실제 창처럼 어두운 칩, 고를 줄 앞에 ❯). 한 줄이면 ③ 열 아래까지 뻗으므로 두 줄로 끊고,
      // 둘째 줄은 「Install」 아래에 맞춰 들여 쓴다. 칩 폭을 ② 열 폭에 넣어 칸 사이를 나누므로 ③ 열은 칩 오른쪽 끝보다 뒤에서 시작한다
      this.chip = K.termChip(el, ['Install for all collaborators on', '  this repository (project scope)'], { x: 120, y: 0, size: 26, prefix: '❯',
        style: { padding: '15px 24px', lineHeight: 1.45 } });
      const ws = this.stepEls.map(s => s.offsetWidth);
      ws[1] = Math.max(ws[1], this.chip.offsetWidth + 40);
      const gap = (1680 - ws.reduce((a, b) => a + b, 0)) / 3;
      let cx = 120;
      const xs = ws.map(w => { const v = Math.round(cx); cx += w + gap; return v; });
      this.stepEls.forEach((s, i) => { s.style.left = xs[i] + 'px'; });
      this.nums = xs.map((x, i) => {
        const n = h('div', 'a', el, String(i + 1));
        css(n, { left: x + 'px', top: NY + 'px', width: ND + 'px', height: ND + 'px', borderRadius: '50%', background: 'var(--practice)', color: '#FFFFFF',
          fontSize: '28px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontVariantNumeric: 'tabular-nums', letterSpacing: 0 });
        return n;
      });
      const sv = K.svg(el);
      this.rail = xs.slice(0, 3).map((x, i) => K.path(sv, `M${x + ND + 16},${NY + ND / 2} H${xs[i + 1] - 16}`, { stroke: 'var(--fg3)', width: 3 }));
      const stepH = Math.max(...this.stepEls.map(s => s.offsetHeight));
      // 칩은 둘째 순서 글 바로 아래에 왼쪽을 맞춰 붙인다
      css(this.chip, { left: xs[1] + 'px', top: (TY + stepH + 12) + 'px' });
      const chipEnd = TY + stepH + 12 + this.chip.offsetHeight;
      // 입력 칸: 명령 두 줄 | 구분선 | 요청 한 문장(실제 터미널처럼 두 줄로 끊고 둘째 줄은 ❯ 뒤에 맞춰 들여 쓴다)
      // 칩 글자를 26px로 키우며 칩이 약 6px 높아졌다. 입력 칸과 결과 카드의 자리는 그대로 두려고 간격을 32 → 26으로 줄였다
      const IY = chipEnd + 26, IW = 1120;
      this.cd = K.code(el, { x: 120, y: IY, w: IW, h: 'auto', light: true, size: 36, lines: [
        '❯ /plugin marketplace add revfactory/harness',
        '❯ /plugin install harness@harness-marketplace',
        { rule: true },
        { t: ' ' },
        { t: ' ' },
      ] });
      this.cd.el.firstChild.style.display = 'none';
      css(this.cd.el, { borderRadius: '36px' });
      css(this.cd.body, { padding: '22px 44px 26px', whiteSpace: 'pre', lineHeight: 1.5 });
      css(this.cd.rows[2].r, { margin: '14px 0' });
      const REQ = ['하네스 구성해줘. 내 일은 매주 읽은 논문 메모로', '연구 동향 단락을 쓰고 검토하는 거야.'];
      const R = this.cd.rows;
      R[3].sp.innerHTML = ask('<span class="ty"></span>');
      R[4].sp.innerHTML = '  <span class="ty"></span>';
      [R[3].sp, R[4].sp].forEach(sp => css(sp, { fontWeight: 600 }));
      // 높이를 잡을 때만 글을 채웠다가 비운다(타자 효과가 칸 높이를 바꾸지 않게)
      R[3].sp.querySelector('.ty').textContent = REQ[0]; R[4].sp.querySelector('.ty').textContent = REQ[1];
      const IH = this.cd.el.offsetHeight;
      this.cd.el.style.height = IH + 'px';
      // 타자 계획: 명령 두 줄과 요청 두 줄을 0.95초에 시작해 2.45초에 다 친다. 줄마다 글자 수에 비례해 시간을 나눈다
      const ty = [{ r: R[0].r, sp: R[0].sp, txt: R[0].txt }, { r: R[1].r, sp: R[1].sp, txt: R[1].txt },
        { r: R[3].r, sp: R[3].sp.querySelector('.ty'), txt: REQ[0] }, { r: R[4].r, sp: R[4].sp.querySelector('.ty'), txt: REQ[1], glue: true }];
      const T0 = 0.95, T1 = 2.45, PAUSE = 0.08;
      const n = ty.map(x => [...x.txt].length), tot = n.reduce((a, b) => a + b, 0);
      const pauses = ty.filter((x, i) => i > 0 && !x.glue).length;
      let at = T0;
      ty.forEach((x, i) => { if (i > 0 && !x.glue) at += PAUSE; x.n = n[i]; x.at = at; x.dur = (T1 - T0 - PAUSE * pauses) * n[i] / tot; at += x.dur; });
      this.ty = ty;
      this.rule = R[2].r;
      // 확인할 결과 카드(입력 칸 오른쪽, 같은 높이)
      const RX = 120 + IW + 40;
      this.res = K.card(el, { x: RX, y: IY, w: 1800 - RX, h: IH, pad: 0, r: 36, shadow: 2, html:
        `<div style="height:100%;display:flex;flex-direction:column;justify-content:center;padding:0 48px">` + resultHead(30) +
        `<div style="margin-top:20px;font-size:40px;font-weight:750;letter-spacing:-0.04em;line-height:1.42;white-space:nowrap">${mono('.claude/skills', 650)}에<br>스킬 폴더가<br>생깁니다</div></div>` });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      // 순서는 왼쪽부터: 번호 원 → 잇는 선 → 글. 칩은 둘째 순서 글 뒤에 왼쪽에서 드러난다
      this.nums.forEach((n, i) => K.pop(n, t, 0.5 + i * 0.16));
      this.rail.forEach((r, i) => r.render(t, 0.62 + i * 0.16, 0.24, ease.inOutCubic));
      this.stepEls.forEach((s, i) => K.rise(s, t, 0.56 + i * 0.16, { y: 20, blur: 0, dur: 0.5 }));
      K.wipe(this.chip, t, 0.92, { dir: 'left', dur: 0.5, r: 18 });
      // 입력 칸은 타자가 시작되기 전에 자리 잡는다
      K.rise(this.cd.el, t, 0.6, { y: 36, dur: 0.5, blur: 0, from: 0.98 });
      this.ty.forEach(x => {
        const q = clamp((t - x.at) / x.dur);
        x.r.style.opacity = t >= x.at ? 1 : 0;
        x.sp.textContent = q >= 1 ? x.txt : [...x.txt].slice(0, Math.floor(q * x.n)).join('');
      });
      this.rule.style.opacity = prog(t, this.ty[2].at - 0.12, 0.2).toFixed(3);
      // 확인할 결과는 입력이 끝난 뒤(2.5~2.95초)
      K.rise(this.res, t, 2.5, { from: 0.96, blur: 0, dur: 0.45 });
    },
  });

  // 8. file-tree · 위쪽 회색 띠에 플러그인이 물은 질문과 고른 답(흰 표지, 사람 색 ❯).
  //    그 아래를 둘로 나눈다: 왼쪽은 흰 바탕 위의 차분한 나무(고친 파일 셋, 회색 「고침」 칩, 설명은 이름 아래 회색),
  //    오른쪽은 에이전트 쪽 면 색의 큰 판에 새로 생긴 .claude/skills/ 나무(스킬 셋, 에이전트 색 파일 표식, 설명은 이름 아래 본문색).
  //    제목이 말하는 「스킬 셋」이 가장 큰 덩어리가 되게 했다
  DECK.slide({
    id: 'c4-lab4-step3-result', title: '3단계 결과 · 스킬 셋이 더해졌습니다', chapter: CH, layout: 'file-tree', theme: 'white',
    notes: '플러그인은 먼저 폴더에 이미 writer와 reviewer가 있는 것을 확인하고, 매주 메모를 어떻게 넣을지 물었습니다. 답을 고르자 두 역할을 그대로 쓰면서 고치고, 쓰는 방법, 검토하는 방법, 매주 쓰기와 검토와 고치기를 진행하는 스킬 셋을 더했습니다. CLAUDE.md에는 언제 이 절차를 쓸지와 변경 이력이 붙었습니다. 끝으로 reviewer를 한 번 돌려 실제로 읽기만 하는지 시험했습니다. 다음 주부터는 notes의 메모를 바꾸고 「이번 주 연구 동향 써줘」 한 줄이면 됩니다.\n[출처] ' + CAP3,
    setup(el) {
      this.pr = K.practice(el, LAB);
      this.stepNo = stepPill(el, '3단계 결과', { y: 150, color: 'var(--fg)' });
      this.hd = K.headline(el, '스킬 셋이 더해졌습니다', { x: 120, y: 212, size: 76 });
      // 질문 띠(흰 바탕과 갈리도록 회색 면을 한 단계 진하게)
      this.band = K.card(el, { x: 120, y: 330, w: 1680, h: 100, pad: 0, r: 30, shadow: 0, bg: 'rgba(26,29,36,.075)', html:
        `<div style="height:100%;display:flex;align-items:center;gap:22px;padding:0 30px;white-space:nowrap">` +
          `<span class="pill" style="font-size:26px;background:#FFFFFF;color:var(--fg2);padding:.24em .8em">질문</span>` +
          `<span style="font-size:36px;font-weight:750;letter-spacing:-0.035em">매주 메모는 어떻게 넣으실 건가요?</span>` +
          `<span style="color:var(--fg2);display:inline-flex;margin:0 2px">${K.icon('arrow', { size: 40 })}</span>` +
          `<span class="mono" style="font-size:33px;font-weight:700;background:#FFFFFF;border-radius:999px;padding:8px 28px 8px 24px;box-shadow:var(--shadow-1)"><span style="color:var(--human-text)">❯</span> 1. notes/ 교체 (추천)</span>` +
        `</div>` });
      // 오른쪽 판(새로 생긴 스킬). 나무 선이 판 위에 그려지도록 판을 먼저 만든다
      const PX = 960, PY = 470, PW = 1800 - PX;
      this.panel = K.card(el, { x: PX, y: PY, w: PW, h: 480, pad: 0, r: 40, shadow: 0, bg: 'var(--agent-soft)' });
      this.sv = K.svg(el);
      // 왼쪽 나무: 고친 파일 셋. 설명은 이름 아래 회색 줄
      const L = [
        [0, '.claude/agents/', 'folder', null],
        [1, 'writer.md', 'file', '메모 개수 제한을 없애고 고칠 도구를 더함'],
        [1, 'reviewer.md', 'file', '여전히 읽는 도구만'],
        [0, 'CLAUDE.md', 'file', '「하네스: 주간 연구 동향 단락」 절과 변경 이력이 더해짐'],
      ];
      const LY = [492, 568, 690, 822];
      this.lRows = L.map(([d, name, ico], i) => treeRow(el, d, name, ico, { x0: 128, y: LY[i], size: 33, bold: d === 0 }));
      this.lLines = treeLines(this.sv, this.lRows);
      this.lChips = this.lRows.map((r, i) => L[i][3] ? K.chip(el, '고침', { x: r.x + r.r.offsetWidth + 18, y: r.y + 8, size: 26, bg: 'rgba(26,29,36,.08)', color: 'var(--fg2)', shadow: false, style: { padding: '.2em .75em' } }) : null);
      this.lDescs = this.lRows.map((r, i) => L[i][3] ? K.text(el, L[i][3], { x: r.x + 60, y: r.y + 54, w: PX - 50 - (r.x + 60), size: 30, weight: 550, color: 'var(--fg2)', lh: 1.4, ls: -0.03 }) : null);
      // 오른쪽 나무: .claude/skills/ 와 스킬 셋(이름 34px 굵게, 설명 32px 본문색)
      const S = [
        [0, '.claude/skills/', 'folder', null],
        [1, 'trend-writing/SKILL.md', 'file', '쓰는 방법'],
        [1, 'trend-review/SKILL.md', 'file', '검토하는 방법'],
        [1, 'weekly-trend/SKILL.md', 'file', '쓰기 → 검토 → 고치기(최대 2회)를 진행'],
      ];
      const SX = PX + 48, SY0 = PY + 40;
      const SYs = [SY0, SY0 + 84, SY0 + 84 + 120, SY0 + 84 + 240];
      this.sRows = S.map(([d, name, ico], i) => treeRow(el, d, name, ico, { x0: SX, y: SYs[i], size: d ? 34 : 33, bold: true, icoColor: d ? 'var(--agent)' : 'var(--fg)' }));
      this.sLines = treeLines(this.sv, this.sRows);
      this.sDescs = this.sRows.map((r, i) => S[i][3] ? K.text(el, S[i][3], { x: r.x + 60, y: r.y + 56, size: 32, weight: 600, color: 'var(--fg)', ls: -0.03, style: { whiteSpace: 'nowrap' } }) : null);
      const last = this.sRows[3];
      this.panel.style.height = (last.y + 56 + this.sDescs[3].offsetHeight + 40 - PY) + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      K.wipe(this.band, t, 0.5, { dir: 'left', dur: 0.6, r: 30 });
      // 왼쪽 나무(고친 파일) → 오른쪽 판(새 스킬)
      this.lRows.forEach((r, i) => {
        const st = 0.95 + i * 0.1;
        K.rise(r.r, t, st, { y: 0, x: -20, blur: 0, dur: 0.45 });
        if (this.lLines[i]) this.lLines[i].render(t, st - 0.06, 0.3);
        if (this.lChips[i]) K.pop(this.lChips[i], t, st + 0.16);
        if (this.lDescs[i]) K.rise(this.lDescs[i], t, st + 0.1, { y: 12, blur: 0, dur: 0.45 });
      });
      K.rise(this.panel, t, 1.25, { from: 0.97, blur: 0, y: 30 });
      this.sRows.forEach((r, i) => {
        const st = 1.45 + i * 0.12;
        K.rise(r.r, t, st, { y: 0, x: -20, blur: 0, dur: 0.45 });
        if (this.sLines[i]) this.sLines[i].render(t, st - 0.06, 0.3);
        if (this.sDescs[i]) K.rise(this.sDescs[i], t, st + 0.1, { y: 12, blur: 0, dur: 0.45 });
      });
    },
  });

  // 9. table · 왼쪽 열에 세 줄 제목(세로 가운데), 오른쪽에 키가 큰 흰 표 카드(증상 / 해 볼 것, 네 행, 가로 구분선만).
  //    명령·파일 이름은 터미널 글꼴(본문과 글자 높이가 맞게 0.92em). 「해 볼 것」은 뜻 단위로 직접 줄을 바꾼다
  DECK.slide({
    id: 'c4-lab4-trouble', title: '역할 파일과 플러그인 설치에서 막힐 수 있습니다', chapter: CH, layout: 'table', theme: 'paper',
    notes: '막히기 쉬운 곳입니다. 만든 역할에게 맡기지 않으면 이름을 부르거나 @로 골라 부르고, 그래도 안 되면 클로드를 다시 시작합니다. 새로 만든 역할 파일은 다시 시작해야 보이는 경우가 있습니다. reviewer가 파일을 고친다면 도구 줄을 확인하세요. 줄이 아예 없으면 모든 도구를 쓸 수 있게 됩니다. 플러그인이 설치되지 않으면 하네스 저장소의 스킬 폴더를 복사해서 쓸 수 있습니다. 실습 저장소가 아니라 플러그인을 공개한 revfactory/harness 저장소입니다. 이 강의를 준비하며 실행했을 때 플러그인의 설명이 영어로 나온 적이 있습니다. 그때는 한국어로 설명해 달라고 하면 됩니다.\n[출처] revfactory/harness README_KO.md(로컬 사본), 2026-11-29 확인 · ' + CAP3 + ' · ' + SUB,
    setup(el) {
      this.pr = K.practice(el, LAB);
      const X = 720, W = 1800 - X, P = 48, C1W = 270, GAP = 40, C2 = P + C1W + GAP;
      this.card = K.card(el, { x: X, y: 0, w: W, h: 100, pad: 0, r: 40, shadow: 2, bg: '#FFFFFF' });
      const m = (tx, w = 600) => `<span class="mono" style="font-size:.92em;font-weight:${w};white-space:nowrap">${esc(tx)}</span>`;
      const rows = [
        ['만든 역할에게<br>맡기지 않는다', `「${m('writer')}로」처럼 이름을 부르거나,<br>${m('@')}를 치고 목록에서 고릅니다.<br>그래도 안 되면 ${m('claude')}를 다시 시작합니다`],
        [`${m('reviewer', 750)}가<br>파일을 고친다`, `${m('reviewer.md')}에 ${m('tools')} 줄이 있고<br>${m('Read, Glob, Grep')}만 적혀 있는지 봅니다.<br>줄이 없으면 모든 도구를 쓸 수 있습니다`],
        ['플러그인 설치가<br>안 된다', `하네스 저장소(${m('revfactory/harness')})의<br>${m('skills/harness')} 폴더를<br>${m('~/.claude/skills/harness')}로 복사해 씁니다`],
        ['플러그인의 설명이<br>영어로 나온다', '「한국어로 설명해 줘」라고 이어서 요청합니다'],
      ];
      // 먼저 칸을 만들어 높이를 잰 뒤 카드 높이와 세로 위치를 정한다
      this.head = [K.text(el, '증상', { x: X + P, y: 0, size: 26, weight: 700, color: 'var(--fg2)' }), K.text(el, '해 볼 것', { x: X + C2, y: 0, size: 26, weight: 700, color: 'var(--fg2)' })];
      this.rules = []; this.cells = [];
      // 카드는 y 150 ~ 996 에 둔다. 칸 높이의 합이 늘면 행의 위아래 여백(PADY)을 줄여 아래 끝을 지킨다(최대 30, 최소 18)
      const HEAD = 92, CARD_Y = 150, CARD_B = 996;
      const plan = rows.map(([a, b]) => {
        const rl = h('div', 'rule', el);
        css(rl, { left: X + 36 + 'px', width: W - 72 + 'px', transformOrigin: '0 50%' });
        const ca = K.text(el, a, { x: X + P, y: 0, size: 34, weight: 750, lh: 1.45, ls: -0.035, style: { whiteSpace: 'nowrap' } });
        const cb = K.text(el, b, { x: X + C2, y: 0, size: 32, weight: 550, lh: 1.55, ls: -0.025, style: { whiteSpace: 'nowrap' } });
        this.rules.push(rl); this.cells.push([ca, cb]);
        return { rl, ca, cb, hh: Math.max(ca.offsetHeight, cb.offsetHeight) };
      });
      const sumH = plan.reduce((a, r) => a + r.hh, 0);
      const PADY = clamp((CARD_B - CARD_Y - 6 - HEAD - sumH) / (plan.length * 2), 18, 30);
      let y = HEAD;
      plan.forEach(r => { r.y = y; y += r.hh + PADY * 2; });
      const H = Math.round(y + 6);
      const Y = Math.max(CARD_Y, Math.round((1080 - H) / 2) + 24);
      this.card.style.top = Y + 'px';
      this.card.style.height = H + 'px';
      this.head.forEach(e => { e.style.top = (Y + 34) + 'px'; });
      plan.forEach(r => { r.rl.style.top = (Y + r.y) + 'px'; r.ca.style.top = r.cb.style.top = (Y + r.y + PADY) + 'px'; });
      // 왼쪽 제목: 카드 높이의 가운데에
      this.hd = K.headline(el, '역할 파일과<br>플러그인 설치에서<br>막힐 수 있습니다', { x: 120, y: 0, size: 76 });
      this.hd.el.style.top = Math.round(Y + H / 2 - this.hd.el.offsetHeight / 2) + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.4, { from: 0.97, blur: 0, y: 40 });
      this.head.forEach((e, i) => K.rise(e, t, 0.62 + i * 0.05, { y: 12, blur: 0 }));
      this.rules.forEach((r, i) => { r.style.transform = `scaleX(${prog(t, 0.7 + i * 0.15, 0.5, ease.swift).toFixed(4)})`; });
      this.cells.forEach(([a, b], i) => { K.rise(a, t, 0.78 + i * 0.15, { y: 18 }); K.rise(b, t, 0.85 + i * 0.15, { y: 18 }); });
    },
  });

  // 10. grid-cards · 왼쪽 3분의 1에 가장자리에 닿는 세로 장면 판, 오른쪽에 분야별 요청 카드 세 장이 세로로 하나씩 올라온다.
  //     요청 문장 가운데 바뀌는 부분(내 일)만 진하게, 공통 부분(「하네스 구성해줘. 내 일은 … 거야.」)은 보조색으로
  DECK.slide({
    id: 'c4-lab4-apply', title: '내 일로 바꿔 요청해 봅니다', chapter: CH, layout: 'grid-cards', theme: 'sky',
    notes: '실습 폴더 대신 내 연구 폴더에서 해 보세요. 「하네스 구성해줘」 뒤에 내 일을 한 문장으로 붙이면 됩니다. 원고 검토라면 관점을 나눈 검토 팀이, 데이터 분석이라면 확인 스크립트가 들어간 팀이 나올 수 있습니다. 어떤 구성이 나올지는 요청과 폴더에 따라 다르고, 중간에 질문을 받기도 합니다. 만들어진 파일은 그대로 쓰지 말고, 오늘 본 네 가지 규칙에 맞는지 읽어 보세요.\n[출처] ' + CAP3,
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c4_apply.webp', { x: 0, y: 0, w: 660, h: 1080, r: '0 52px 52px 0', pos: '13% 50%' });
      this.pr = K.practice(el, LAB);
      // 이미지 위에 놓이는 실습 표지의 이름을 흰 표지로 받친다
      const lb = this.pr.el.lastChild;
      css(lb, { background: 'var(--card)', borderRadius: '999px', padding: '8px 22px', boxShadow: 'var(--shadow-1)', marginLeft: '12px' });
      const X = 760, W = 1040;
      this.hd = K.headline(el, '내 일로 바꿔 요청해 봅니다', { x: X, y: 168, size: 80 });
      const fix = s => `<span style="color:var(--fg2);font-weight:550">${s}</span>`;
      const items = [
        ['논문 검토', '투고 전 원고를 방법, 통계, 문헌 세 관점에서 검토하는'],
        ['데이터 분석', '매주 실험 데이터를 정리해 표를 만들고 원자료와 대조하는'],
        ['강의 자료', '논문 한 편으로 수업용 발표 원고와 퀴즈를 만드는'],
      ];
      const CY = 330, CH = 196, GAP = 30;
      this.cards = items.map(([name, work], i) => K.card(el, { x: X, y: CY + i * (CH + GAP), w: W, h: CH, pad: 0, r: 32, shadow: 1, bg: '#FFFFFF', html:
        `<div style="height:100%;display:flex;align-items:center;gap:34px;padding:0 44px">` +
          `<div style="flex:none;width:236px;font-size:46px;font-weight:800;letter-spacing:-0.045em;line-height:1.15">${name}</div>` +
          `<div style="font-size:33px;font-weight:700;letter-spacing:-0.035em;line-height:1.5;color:var(--fg)">${fix('하네스 구성해줘. 내 일은')} ${work} ${fix('거야.')}</div>` +
        `</div>` }));
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.pr.render(t, 0.3);
      this.hd.render(t, 0.45);
      this.cards.forEach((c, i) => K.rise(c, t, 0.95 + i * 0.22, { from: 0.97, blur: 0, y: 40 }));
    },
  });

  // 11. statement · 앞말(보조색, 작게) 한 줄과 결론 두 줄(크게). 「나뉘는 일인지」에만 노란 형광펜(들어오면서 그어진다)
  DECK.slide({
    id: 'c4-answer', title: '만드는 쪽과 확인하는 쪽을 나눕니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '4장의 질문에 답하면 이렇습니다. 한 대화로 감당이 안 되면 일을 나눕니다. 가장 먼저 나눌 것은 만드는 쪽과 확인하는 쪽입니다. 다만 나누면 비용이 늘고, 순서대로 이어지거나 같은 파일을 고치는 일은 나누면 오히려 나빠집니다. 그래서 나뉘는 일인지부터 봅니다. 그렇다면 팀을 더 키우면 계속 좋아질까요? 5장에서 보겠습니다.\n[출처] Anthropic 「Harness design for long-running application development」(2026-03-24), 2026-11-29 확인 · Claude Code 공식 문서 「Orchestrate teams of Claude Code sessions」, 2026-11-29 확인 · arXiv 2512.08296v3 「Towards a Science of Scaling Agent Systems」(2026-04-08), 2026-11-29 확인',
    setup(el) {
      this.a = K.headline(el, '만드는 쪽과 확인하는 쪽을 나누되', { x: 126, y: 236, size: 96, color: 'var(--fg2)' });
      this.b = K.headline(el, '<b>나뉘는 일인지</b>부터<br>봅니다', { x: 112, y: 378, size: 196, lh: 1.1 });
      const bEl = this.b.el.querySelector('b');
      bEl.style.fontWeight = 'inherit';
      this.mk = K.marker(bEl, { h: 0.42, bottom: 0.06 });
    },
    render(t) {
      this.a.render(t, 0.1);
      this.b.render(t, 0.6);
      this.mk.render(t, 1.45);
    },
  });
})();
