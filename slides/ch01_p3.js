/* 1장 파트 3 · 실습 1 내 노트북에서 첫 대화 (deck/storyboard/ch01.md 「## 파트 ch01_p3」)
 * 터미널·확인 창·폴더 목록은 _workspace/02_design/captures/ 의 실제 실행 출력에서 옮겼다
 *   (c1_03b_folder_explain_default.txt, c1_06_write_prompt.txt, c1_07b_ls_before_rewind.txt, c1_10b_ls_after_rewind.txt, c1_10_after_rewind.txt).
 * 메모 카드는 practice/lab1/notes/memo1.md 의 앞부분이다.
 * 실습 슬라이드(c1-lab1-*)는 바탕과 무관하게 왼쪽 위에 K.practice 표지를 둔다(concept.md 8절).
 * 촬영: node deck/tools/shoot.mjs --unit ch01_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch01_p3 --match 'c1-lab1-intro|c1-lab1-step1-result|c1-lab1-step3$|c1-lab1-apply' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 --steps all
 * 저장소 주소가 정해지면 아래 REPO_URL·REPO_QR 두 값만 채운다(c1-lab1-intro 에 QR 카드와 주소 줄이 나타난다). */
(function () {
  // ───── 실습 저장소(c1-lab1-intro) ─────
  // 저장소 주소가 정해지면 이 두 값만 채운다. 비어 있으면 그 요소를 그리지 않는다(자리 표시를 화면에 두지 않는다).
  //   REPO_URL: 화면에 적을 주소. 대괄호 없이 쓴다(터미널 글꼴로 나온다). 예: 'github.com/계정/저장소'
  //   REPO_QR : 그 주소로 만든 QR 이미지 경로(deck 폴더 기준). 예: 'assets/img/repo_qr.png'
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { prog, ease, clamp, pulse, css, h } = DECK;
  const CH = '1장 처음으로 일을 맡기다';
  const LAB1 = { no: 1, label: '내 노트북에서 첫 대화' };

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
  // 둥근 아이콘 칸
  const badge = (ico, o = {}) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${o.size ?? 68}px;height:${o.size ?? 68}px;border-radius:${o.square ? '30%' : '50%'};` +
    `background:${o.bg || '#FFFFFF'};color:${o.color || 'var(--fg)'};box-shadow:${o.shadow === false ? 'none' : 'var(--shadow-1)'}">${K.icon(ico, { size: Math.round((o.size ?? 68) * 0.5), color: o.color })}</span>`;
  // 체크 목록 한 줄(줄 사이에 다른 요소를 끼워 넣을 때 한 줄씩 만든다)
  const oneCheck = (el, html, o) => {
    const c = K.checks(el, [html], { size: 34, gap: 0, color: 'var(--practice)', align: o.align, ...o });
    return c;
  };

  // 1. photo-full · 강의실 장면이 화면 전체, 왼쪽 빈 벽(x 120~750)에 제목과 세 줄
  //    만드는 것은 summary.md 를 흰 파일 표지로 보여 주고, 해 볼 것은 칩 두 개(2단계·3단계에서 하는 일), 맨 아래 저장소 줄.
  //    저장소 주소(REPO_URL)와 QR(REPO_QR)은 파일 맨 위 상수가 채워졌을 때만 그린다(스토리보드 대체 규칙)
  DECK.slide({
    id: 'c1-lab1-intro', title: '실습 1 · 내 노트북에서 첫 대화를 합니다', chapter: CH, layout: 'photo-full', theme: 'mint',
    notes: '이제 직접 해 보겠습니다. 방금 본 폴더가 실습 저장소의 practice/lab1에 들어 있습니다. 메모 세 개를 표 하나로 정리한 파일을 만들고, 그 과정에서 manual 모드로 바꿔 확인 창을 보고, 만든 파일을 되돌리는 것까지 해 보겠습니다. 막히는 분이 있으면 단계마다 결과 화면을 보여 드리니 그대로 따라오시면 됩니다.',
    setup(el) {
      // 글자는 이미지 왼쪽의 빈 벽(x 120~760, 첫 의자의 왼쪽 끝이 x 770 안팎) 안에 둔다
      const X = 120, XR = 760;
      // 저장소 주소나 QR 이 있으면 맨 아래에 한 줄(QR 카드 + 주소)을 더 두므로 위의 묶음을 조금 올린다
      const REPO = !!(REPO_URL || REPO_QR);
      const Y = REPO ? { hd: 140, mk: 418, tr: 640, repo: 784, qr: 846 } : { hd: 160, mk: 446, tr: 676, repo: 850 };
      // 벽과 같은 색의 옅은 가림막만 깔아 사람·노트북은 흐리지 않는다
      this.sc = K.scene(el, { src: 'assets/gen/c1_lab1.webp', side: 'full', pos: '50% 55%', scrimSide: 'left', scrimSize: 0.42, scrimColor: 'rgba(251,233,213,.6)',
        head: '내 노트북에서<br>첫 대화를 합니다', headSize: 96, y: Y.hd, textW: 760 });
      this.pr = K.practice(el, LAB1);
      const lab = (txt, y) => K.text(el, txt, { x: X, y, size: 28, weight: 700, color: 'var(--fg2)', ls: -0.02 });
      // 만드는 것: 문장 한 줄 + summary.md 파일 표지
      this.mk = [lab('만드는 것', Y.mk), K.text(el, '메모 세 개를 표 하나로 정리한', { x: X, y: Y.mk + 42, size: 38, weight: 700, ls: -0.03 })];
      this.file = K.chip(el, `<span style="display:inline-flex;color:var(--fg2);margin-right:14px">${K.icon('file', { size: 38 })}</span><span class="mono" style="font-weight:700;letter-spacing:-0.01em">summary.md</span>`,
        { x: X, y: Y.mk + 106, size: 38, bg: '#FFFFFF', style: { display: 'flex', alignItems: 'center', padding: '.32em .8em .32em .6em', borderRadius: '22px', boxShadow: 'var(--shadow-2)' } });
      // 해 볼 것: 칩 두 개(2단계 manual 모드, 3단계 되돌리기). 모드 이름은 2파트(c1-modes)와 같은 「manual」로 쓴다
      this.tr = lab('해 볼 것', Y.tr);
      let x = X;
      this.chips = ['manual 모드로 바꾸기', '되돌리기'].map(name => {
        const c = K.chip(el, name, { x, y: Y.tr + 42, size: 32, bg: '#FFFFFF', style: { padding: '.34em .8em', fontWeight: 700 } });
        x += c.offsetWidth + 14;
        return c;
      });
      // 저장소 줄
      this.repo = K.text(el, `<span style="display:inline-flex;color:var(--fg2);margin-right:14px">${K.icon('folder', { size: 36 })}</span>실습 저장소의&nbsp;${mono('practice/lab1')}`,
        { x: X, y: Y.repo, size: 36, weight: 700, ls: -0.03, style: { display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' } });
      // 저장소 주소 자리(덱 공통 구성): QR 을 넣은 흰 카드(한 변 160px, ch02_p3·ch03_p4·ch04_p3 과 같은 크기) + 주소 한 줄(터미널 글꼴). 값이 없으면 그리지 않는다
      const QS = 160;
      this.qr = null; this.url = null;
      if (REPO_QR) {
        this.qr = K.card(el, { x: X, y: Y.qr, w: QS, h: QS, pad: 12, r: 24, shadow: 2, bg: '#FFFFFF' });
        const im = DECK.img(REPO_QR);
        css(im, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
        this.qr.appendChild(im);
      }
      if (REPO_URL) {
        const ux = this.qr ? X + QS + 30 : X + 50;
        // 주소가 벽(x 760)을 넘으면 「/」 뒤에서만 줄을 바꾼다(「-」에서는 끊지 않는다). 한 덩어리가 그래도 길면 28px까지 줄인다
        const segs = REPO_URL.split('/');
        const urlHTML = segs.map((sg, i) => `<span style="white-space:nowrap">${esc(sg)}${i < segs.length - 1 ? '/' : ''}</span>`).join('<wbr>');
        this.url = K.text(el, urlHTML, { x: ux, y: Y.qr, w: XR - ux, size: 30, cls: 'mono', weight: 700, lh: 1.4,
          style: { letterSpacing: 0, whiteSpace: 'normal', wordBreak: 'normal', overflowWrap: 'normal' } });
        for (let fs = 30; this.url.scrollWidth > XR - ux && fs > 28; fs--) this.url.style.fontSize = (fs - 1) + 'px';
        if (this.qr) this.url.style.top = Math.round(Y.qr + (QS - this.url.offsetHeight) / 2) + 'px';
      }
    },
    render(t) {
      this.sc.render(t, 0);
      this.pr.render(t, 0.35);
      this.mk.forEach((e, i) => K.rise(e, t, 1.0 + i * 0.07, { y: 20 }));
      K.rise(this.file, t, 1.2, { y: 22, blur: 0, from: 0.94 });
      K.rise(this.tr, t, 1.38, { y: 20 });
      this.chips.forEach((c, i) => K.pop(c, t, 1.46 + i * 0.07));
      K.rise(this.repo, t, 1.72, { y: 20 });
      if (this.qr) K.rise(this.qr, t, 1.82, { y: 24, blur: 0, from: 0.94 });
      if (this.url) K.rise(this.url, t, 1.9, { y: 16 });
    },
  });

  // 2. file-tree · 왼쪽에 폴더 구조가 위에서부터 펼쳐지고, memo1.md 가 오른쪽 문서 카드로 이어진다
  DECK.slide({
    id: 'c1-lab1-folder', title: '실습 폴더에는 메모 세 개와 설문 표 하나가 있습니다', chapter: CH, layout: 'file-tree', theme: 'paper',
    notes: '실습 폴더에는 논문 메모 세 개와 설문 표 하나가 있습니다. 메모는 제목, 연구 질문, 방법, 결과, 한계, 내 생각 순서로 적혀 있습니다. 모두 실습을 위해 만든 가상 예시이고 실제 논문이 아닙니다.\n[출처] 실습 파일 practice/lab1',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.hd = K.headline(el, '실습 폴더에는 메모 세 개와<br>설문 표 하나가 있습니다', { x: 120, y: 150, size: 72 });
      const T = [[0, 'lab1/', 'folder'], [1, 'notes/', 'folder'], [2, 'memo1.md', 'file'], [2, 'memo2.md', 'file'], [2, 'memo3.md', 'file'], [1, 'data/', 'folder'], [2, 'survey.csv', 'table']];
      const X0 = 150, Y0 = 388, DY = 78, IND = 72;
      this.sv = K.svg(el);
      this.rows = T.map(([d, name, ico], i) => {
        const y = Y0 + i * DY, x = X0 + d * IND;
        const r = K.text(el, `<span style="display:inline-flex;width:48px;justify-content:center;color:${ico === 'folder' ? 'var(--fg)' : 'var(--fg2)'}">${K.icon(ico, { size: 42 })}</span>` +
          `<span class="mono" style="font-weight:${d < 2 ? 700 : 500}">${name}</span>`,
          { x, y, size: 40, style: { display: 'flex', alignItems: 'center', gap: '18px', height: '56px', whiteSpace: 'nowrap' } });
        return { r, d, x, y, cx: x + 24, cy: y + 28 };
      });
      // 들여쓰기 선: 부모 아이콘 아래에서 내려와 자식 아이콘 앞에서 꺾인다
      const parentOf = i => { for (let j = i - 1; j >= 0; j--) if (this.rows[j].d < this.rows[i].d) return j; return -1; };
      this.lines = this.rows.map((r, i) => {
        if (!i) return null;
        const p = this.rows[parentOf(i)];
        let prev = null;
        for (let j = i - 1; j > parentOf(i); j--) if (this.rows[j].d === r.d) { prev = this.rows[j]; break; }
        const y0 = prev ? prev.cy : p.cy + 30;
        return K.path(this.sv, `M${p.cx},${y0} V${r.cy - 14} Q${p.cx},${r.cy} ${p.cx + 14},${r.cy} H${r.x - 8}`, { stroke: 'var(--fg3)', width: 3 });
      });
      // memo1.md 줄 뒤의 흰 면(오른쪽 문서 카드와 이어지는 줄)
      const m = this.rows[2];
      this.hi = K.card(el, { x: m.x - 18, y: m.y - 8, w: m.r.offsetWidth + 40, h: 72, pad: 0, r: 20, shadow: 1, bg: '#FFFFFF' });
      el.insertBefore(this.hi, m.r);
      // memo1.md 앞부분(제목, 안내, 제목·연구 질문·방법)
      const q = '<span style="color:var(--fg2);font-weight:700;margin-right:.4em">&gt;</span>';
      this.doc = K.doc(el, { x: 1010, y: 370, w: 790, h: 560, name: 'memo1.md', size: 30, lines: [
        '# 읽은 논문 메모 1',
        q + '설명을 위한 가상 예시입니다. 실제 논문이 아닙니다.',
        '',
        '- 제목: 대학원 세미나에서 사전 질문지가 토론 참여에 주는 효과',
        '- 연구 질문: 수업 전에 질문 세 개를 미리 내게 하면 토론 발언이 늘어나는가',
        '- 방법: 두 학기, 세미나 4개 반(학생 62명), 반별로 사전 질문지 유무를 바꿈',
      ] });
      this.doc.el.style.height = 'auto';
      css(this.doc.body, { lineHeight: 1.5 });
      this.doc.rows.slice(3).forEach(r => css(r, { paddingLeft: '1.05em', textIndent: '-1.05em', marginTop: '6px' }));
      const sv2 = K.svg(el);
      this.ln = K.link(sv2, [m.x + m.r.offsetWidth + 30, m.cy], [990, 450], { stroke: 'var(--fg3)', width: 4, arrow: true });
      const sc = this.rows[6];
      this.chip = K.chip(el, '응답 30건', { x: sc.x + sc.r.offsetWidth + 26, y: sc.y + 6, size: 28, bg: '#FFFFFF' });
      this.aux = K.text(el, '메모와 설문은 설명을 위한 가상 예시입니다', { x: 122, y: 962, size: 30, weight: 600, color: 'var(--fg2)', ls: -0.02 });
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      this.rows.forEach((r, i) => {
        const st = 0.55 + i * 0.12;
        K.rise(r.r, t, st, { y: 0, x: -22, blur: 0, dur: 0.5 });
        if (this.lines[i]) this.lines[i].render(t, st - 0.08, 0.35);
      });
      K.rise(this.hi, t, 0.95, { y: 0, blur: 0, from: 0.94, dur: 0.45 });
      this.ln.render(t, 1.3, 0.45);
      this.doc.render(t, 1.45, { y: 40, each: 0.06 });
      K.pop(this.chip, t, 1.45);
      K.rise(this.aux, t, 2.05, { y: 18 });
    },
  });

  // 3. exercise · 왼쪽 순서 네 개, 오른쪽 위 입력할 명령, 오른쪽 아래 확인할 결과(실습 단계의 기준 구성)
  DECK.slide({
    id: 'c1-lab1-step1', title: '1단계 · 폴더를 열고 물어봅니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '터미널을 열고 받은 저장소의 practice/lab1 폴더로 들어가 claude를 실행해 주세요. 신뢰 확인 창이 뜨면 아래 화살표로 「Yes, I trust this folder」를 고르고 Enter를 누릅니다. 그리고 「이 폴더가 뭔지 설명해 줘」라고 입력합니다. 저장소 폴더 이름에 따라 cd 뒤의 경로는 조금 다를 수 있습니다.\n[출처] Claude Code 공식 문서 「Quickstart」, 2026-11-29 확인',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '1단계');
      this.hd = K.headline(el, '폴더를 열고 물어봅니다', { x: 120, y: 270, size: 76 });
      this.ck = K.checks(el, [
        '터미널에서 실습 폴더로 들어갑니다',
        `${mono('claude')} 를 실행합니다`,
        // 고를 항목 이름과 조사가 갈라지지 않게 둘째 줄을 항목 이름에서 시작한다(비평 r1)
        `신뢰 확인 창이 뜨면 ${key('↓', 26, 56)} 키로<br><span style="white-space:nowrap"><b>Yes, I trust this folder</b>에 옮기고 ${key('Enter', 26)}</span>`,
        '질문을 입력합니다',
      ], { x: 124, y: 430, w: 780, size: 34, gap: 30, color: 'var(--practice)' });
      css(this.ck.rows[2].tx, { lineHeight: 1.72 });
      this.ck.rows[2].box.style.marginTop = '14px';
      this.cd = K.code(el, { x: 960, y: 300, w: 840, h: 'auto', title: '터미널', light: true, size: 40, lines: ['$ cd practice/lab1', '$ claude', '❯ 이 폴더가 뭔지 설명해 줘'] });
      const cb = 300 + this.cd.el.offsetHeight;
      this.res = K.card(el, { x: 960, y: cb + 40, w: 840, pad: 44, html: resultHTML('메모 세 개와 설문 표를 읽고<br>폴더 구성을 설명합니다', 36) });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.ck.render(t, 0.7, 0.14);
      this.cd.render(t, 0.4, { pause: 0.12 });
      K.rise(this.res, t, 1.55, { from: 0.96, blur: 0 });
    },
  });

  // 4. terminal · ink 전면. 답 가운데 메모 형식 한 문장, 요약 표(상자 선), 설문 평균 한 줄
  // 표의 한글은 고정폭 글꼴의 두 칸과 폭이 맞지 않으므로, 상자 문자 대신 칸마다 선을 그은 격자로 실제 표 모양을 옮긴다
  DECK.slide({
    id: 'c1-lab1-step1-result', title: '1단계 결과 · 메모 세 개와 설문 표를 모두 읽었습니다', chapter: CH, layout: 'terminal', theme: 'ink',
    notes: '이런 답이 나오면 1단계는 성공입니다. 메모마다 주제와 핵심 결과를 표로 정리하고, 설문 표에서는 평균까지 계산해 보여 줍니다. 답의 문장은 사람마다 조금씩 다르게 나옵니다. 메모 세 개를 모두 읽었는지만 확인하시면 됩니다.\n[출처] 실행 캡처 c1_03b_folder_explain_default.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '1단계 결과', { y: 160, color: 'var(--fg)' });
      // 제목은 1단계의 「확인할 결과」와 같은 말(메모 세 개 + 설문 표)로 맞춘다. 표가 메모 세 개를, 마지막 줄의 평균이 설문 표를 읽었다는 근거다
      this.hd = K.headline(el, '메모 세 개와 설문 표를 모두 읽었습니다', { x: 120, y: 228, size: 64 });
      this.cd = K.code(el, { x: 120, y: 336, w: 1680, h: 'auto', title: 'lab1 — claude', size: 36, bg: 'var(--card)', lines: [
        { t: '  …', dim: true },
        '  세 메모 모두 제목, 연구 질문, 방법, 결과, 한계, 내 생각 순서로 정리되어 있습니다.',
        { t: '  …', dim: true },
        '  - 만족도 평균은 약 3.47점(5점 만점)입니다.',
      ] });
      const L = 'rgba(233,235,240,.32)';
      const tbl = (this.tbl = document.createElement('div'));
      css(tbl, { display: 'grid', gridTemplateColumns: '150px 900px 500px', margin: '16px 0 16px 43px', borderTop: `2px solid ${L}`, borderLeft: `2px solid ${L}`, width: 'max-content', fontSize: '30px', lineHeight: 1.45, whiteSpace: 'normal', wordBreak: 'keep-all' });
      const data = [
        ['파일', '주제', '핵심 결과'],
        ['memo1', '사전 질문지를 내게 하면 세미나 토론 참여가 늘어나는가', '1인당 발언 수 2.1회 → 3.4회'],
        ['memo2', '회의록을 공유 문서로 남기면 할 일을 더 끝내는가', '할 일 완료율 58% → 74%'],
        ['memo3', '데이터 정리 연습을 먼저 하면 보고서 계산 오류가 줄어드는가', '오류 1.8개 → 0.9개'],
      ];
      this.cells = data.map((row, ri) => row.map((txt, ci) => {
        const c = h('div', '', tbl);
        c.textContent = txt;
        css(c, { padding: '12px 20px', borderRight: `2px solid ${L}`, borderBottom: `2px solid ${L}`, textAlign: ri === 0 ? 'center' : 'left',
          fontWeight: ri === 0 || ci === 2 ? 700 : 400, color: ri === 0 ? 'var(--code-dim)' : 'var(--code-fg)' });
        return c;
      }));
      this.cd.body.insertBefore(tbl, this.cd.rows[2].r);
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.cd.render(t, 0.45, { each: 0.12 });
      // 표는 문장 다음에 머리 행부터 한 행씩, 그 뒤에 나머지 두 줄
      const T0 = 1.15;
      this.cells.forEach((row, ri) => row.forEach(c => { c.style.opacity = prog(t, T0 + ri * 0.13, 0.3).toFixed(3); }));
      css(this.tbl, { opacity: t >= T0 ? 1 : 0 });
      const T1 = T0 + 4 * 0.13 + 0.1;
      [this.cd.rows[2], this.cd.rows[3]].forEach((r, i) => { r.r.style.opacity = prog(t, T1 + i * 0.12, 0.3).toFixed(3); });
    },
  });

  // 5. split · 왼쪽 글(순서 네 개), 오른쪽 가장자리에 닿는 노트북 장면
  DECK.slide({
    id: 'c1-lab1-desktop', title: '터미널이 어려우면 데스크톱 앱으로 합니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '1단계에서 막혔거나 터미널이 정말 낯선 분은 여기서부터 데스크톱 앱으로 따라오셔도 됩니다. 앱을 설치하고 로그인한 뒤 Code 탭을 누르면 클로드 코드가 들어 있어서 따로 설치할 필요가 없습니다. 첫 요청을 보내기 전에 입력창 아래에서 작업할 폴더를 lab1로, 권한 모드를 Manual로 골라 주세요. 앱에서는 Shift+Tab으로 모드를 바꾸지 않습니다. 되돌리기 단계는 화면으로 함께 보시면 됩니다.\n[출처] Claude Code 공식 문서 「Overview」·「Claude Code Desktop」, 2026-11-29 확인',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c1_desktop.webp', { x: 860, y: 0, w: 1060, h: 1080, r: '52px 0 0 52px', pos: '100% 50%' });
      this.pr = K.practice(el, LAB1);
      this.hd = K.headline(el, '터미널이 어려우면<br>데스크톱 앱으로 합니다', { x: 120, y: 190, w: 720, size: 72 });
      const items = ['데스크톱 앱을 설치하고 로그인합니다', '<b>Code</b> 탭을 누릅니다', `입력창 아래에서 폴더는 ${mono('lab1')},<br>권한 모드는 <b>Manual</b>로 고릅니다`, '같은 요청을 입력합니다'];
      let y = 430;
      this.items = items.map((txt, i) => {
        const num = `<span class="num" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:var(--fg);color:#FFFFFF;font-size:28px;font-weight:800;margin-top:-2px">${i + 1}</span>`;
        const e = K.text(el, `${num}<span>${txt}</span>`, { x: 120, y, w: 700, size: 36, weight: 650, lh: 1.38, ls: -0.03, style: { display: 'flex', alignItems: 'flex-start', gap: '24px' } });
        y += e.offsetHeight + 30;
        return e;
      });
      this.aux = K.text(el, `${K.mark('ok', 30)}클로드 코드를 따로 설치하지 않아도 됩니다`, { x: 120, y: Math.max(y + 34, 900), size: 32, weight: 600, color: 'var(--fg2)', ls: -0.025 });
      this.st = K.sticker(el, 'Code 탭', { x: 1150, y: 122, rot: -3, icon: 'app', size: 30, bg: '#FFFFFF' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.pr.render(t, 0.3);
      this.hd.render(t, 0.45);
      this.items.forEach((it, i) => K.rise(it, t, 0.95 + i * 0.1, { y: 22 }));
      K.rise(this.aux, t, 1.55, { y: 18 });
      this.st.render(t, 1.7);
    },
  });

  // 6. exercise · 위 줄에 순서 세 개를 가로로(왼→오 화살표), 가운데에 가로 가득한 밝은 터미널 카드(입력창 한 줄 + 상태줄),
  //    맨 아래에 확인할 결과 띠. 1단계(왼쪽 목록 + 오른쪽 터미널)·3단계(키 띠 + 아래 둘로 나눔)와 다른 구성이다.
  //    상태줄 「⏸ manual mode on」은 실제 화면처럼 입력창 바로 아래에 붙는다(c1_04_shift_tab_cycle.txt, c1_10_after_rewind.txt).
  //    요청 문장은 실제 입력창처럼 한 줄로 둔다(42px, 카드 폭 안에 들어간다).
  //    등장 순서는 실습 순서를 따른다: 첫 순서의 Shift+Tab 키가 한 번 눌림 → 상태줄 → 둘째 순서 → 요청 문장이 쳐짐 → 셋째 순서 → 확인할 결과
  DECK.slide({
    id: 'c1-lab1-step2', title: '2단계 · manual 모드로 바꾸고 일을 맡깁니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: 'Shift+Tab을 누르면 화면 아래 표시가 바뀝니다. manual mode on이 나올 때까지 누르세요. 그다음 요약표를 부탁하면, summary.md를 만들기 전에 만들어도 되는지 묻습니다. 메모를 읽는 방법에 따라 명령을 실행할지 먼저 묻기도 합니다. 창에 나온 내용을 읽어 보고, 처음부터 골라져 있는 1번에서 Enter를 누르세요.\n[출처] Claude Code 공식 문서 「Permission modes」·「Configure permissions」, 2026-11-29 확인 · 실행 캡처 c1_04_shift_tab_cycle.txt, c1_05_permission_prompt.txt, c1_06_write_prompt.txt, c1_07_after_write.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '2단계');
      // 모드 이름은 2파트 제목(「지금 버전은 auto 모드로 시작합니다」)처럼 본문 글꼴로 쓴다
      this.hd = K.headline(el, 'manual 모드로 바꾸고 일을 맡깁니다', { x: 120, y: 270, size: 76 });
      // 순서 세 개: 줄을 직접 끊어 낱말 가운데서 갈라지지 않게 한다. Shift+Tab 과 Enter 는 1단계와 같은 키 칩
      const KS = 26, LH = 1.66, FS = 34;
      const plus = '<span style="display:inline-block;margin:0 8px;font-weight:700;color:var(--fg2)">+</span>';
      const items = [
        `화면 아래가 ${mono('manual mode on')} 이<br>될 때까지 <span class="kk" style="display:inline-flex;align-items:center;vertical-align:middle">${key('Shift', KS, 104)}${plus}${key('Tab', KS, 84)}</span>을 누릅니다`,
        '아래 문장을 입력합니다',
        `확인 창이 뜨면 내용을 읽고<br>${mono('1. Yes')} 에서 ${key('Enter', KS)}`,
      ];
      const Y = 410;
      this.cols = items.map(html => oneCheck(el, html, { x: 0, y: Y, w: 900, size: FS }));
      this.cols.forEach(c => {
        css(c.el, { width: 'max-content' });
        css(c.rows[0].tx, { lineHeight: LH, whiteSpace: 'nowrap' });
        c.rows[0].box.style.marginTop = Math.round((FS * LH - FS * 1.1) / 2) + 'px';   // 체크 칸을 첫 줄 가운데에
      });
      this.kk = this.cols[0].rows[0].tx.querySelector('.kk');
      // 칸 폭은 글 길이대로, 남는 폭을 두 칸 사이에 똑같이 나눠 화살표를 둔다
      const ws = this.cols.map(c => c.el.offsetWidth);
      const X0 = 124, X1 = 1800, gap = (X1 - X0 - ws.reduce((a, b) => a + b, 0)) / 2;
      let cx = X0;
      const xs = ws.map(w => { const v = cx; cx += w + gap; return v; });
      this.cols.forEach((c, i) => { c.el.style.left = Math.round(xs[i]) + 'px'; });
      const sv = K.svg(el), ay = Y + Math.round(FS * LH / 2);
      this.arrows = [0, 1].map(i => K.path(sv, `M${Math.round(xs[i] + ws[i] + 24)},${ay} H${Math.round(xs[i + 1] - 24)}`, { stroke: 'var(--fg3)', width: 4, arrow: true }));
      // 실제 화면의 아랫부분: 가로줄 사이의 입력창 한 줄 + 상태줄
      const TY = Y + Math.max(...this.cols.map(c => c.el.offsetHeight)) + 52;
      this.term = K.code(el, { x: 120, y: TY, w: 1680, h: 'auto', light: true, size: 42, lines: [
        { rule: true },
        '❯ notes의 메모 세 개를 summary.md 표 하나로 정리해 줘',
        { rule: true },
        { t: '  ⏸ manual mode on', dim: true },
      ] });
      this.term.el.firstChild.style.display = 'none';   // 제목줄 없이 화면 아랫부분만
      css(this.term.body, { padding: '16px 48px 22px', whiteSpace: 'pre' });
      css(this.term.rows[3].r, { fontSize: '32px' });
      css(this.term.rows[3].sp, { fontWeight: 600 });
      // 확인할 결과: 가로 띠. 왼쪽에 라벨, 오른쪽에 두 줄
      const RY = TY + this.term.el.offsetHeight + 34;
      this.res = K.card(el, { x: 120, y: RY, w: 1680, pad: 0, style: { display: 'flex', alignItems: 'center', gap: '56px', padding: '30px 48px' },
        html: `<div class="kick" style="flex:none;display:flex;align-items:center;gap:10px;color:var(--ok-text)">${K.icon('check', { size: 30 })} 확인할 결과</div>` +
          `<div style="font-size:34px;font-weight:700;letter-spacing:-0.035em;line-height:1.42">${mono('summary.md')}를 만들기 전에 확인 창이 뜨고,<br>1번을 고르면 폴더에 ${mono('summary.md')}가 생깁니다</div>` });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      const T = [0.6, 1.1, 1.7];
      this.cols.forEach((c, i) => c.render(t, T[i]));
      this.arrows.forEach((a, i) => a.render(t, T[i] + 0.28, 0.3));
      // Shift+Tab 키가 한 번 눌린다(auto 에서 한 번 누르면 manual)
      this.kk.style.transform = `translateY(${(pulse(t, [1.0], 0.14) * 5).toFixed(1)}px)`;
      this.term.render(t, 0.85, { y: 30, pause: 0.05 });
      // 상태줄과 그 위 가로줄은 키가 눌린 직후, 요청 문장보다 먼저 나온다
      const st = prog(t, 1.15, 0.3).toFixed(3);
      this.term.rows[2].r.style.opacity = st;
      this.term.rows[3].r.style.opacity = st;
      K.rise(this.res, t, 2.2, { from: 0.97, blur: 0, y: 26 });
    },
  });

  // 7. doc · summary.md 미리보기 카드, 아래쪽에 확인 질문과 선택지를 담은 어두운 띠를 겹친다(c1_06_write_prompt.txt)
  DECK.slide({
    id: 'c1-lab1-step2-result', title: '2단계 결과 · summary.md를 만들기 전에 물었습니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '파일을 만들기 전에 이렇게 내용을 먼저 보여 주고 물었습니다. 제목, 원본이 가상 예시라는 안내, 그리고 메모 하나가 한 줄인 표입니다. 1번을 고르면 파일이 만들어집니다. 2번을 고르면 이 대화에서는 파일 고치기와 자주 쓰는 파일 명령을 더 묻지 않습니다. 실습에서는 1번을 고르세요.\n[출처] Claude Code 공식 문서 「Configure permissions」·「Permission modes」, 2026-11-29 확인 · 실행 캡처 c1_06_write_prompt.txt, c1_07_after_write.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '2단계 결과', { y: 160, color: 'var(--fg)' });
      this.hd = K.headline(el, `<span class="mono" style="letter-spacing:-0.02em">summary.md</span>를 만들기 전에 물었습니다`, { x: 120, y: 228, size: 68 });
      const m = s => `<span class="mono" style="font-size:29px;color:var(--fg)">${esc(s)}</span>`;
      this.doc = K.doc(el, { x: 120, y: 344, w: 1680, h: 666, name: 'summary.md', tag: 'Create file', nameSize: 44, size: 32, lines: [
        '<span style="font-weight:800;color:var(--fg);font-size:42px;letter-spacing:-0.03em"><span class="mono" style="color:var(--fg2);font-weight:500;margin-right:.35em">#</span>읽은 논문 메모 요약</span>',
        '<span class="mono" style="color:var(--fg2);margin-right:.4em">&gt;</span>설명을 위한 가상 예시입니다. 실제 논문이 아닙니다.',
        '',
        m('| # | 제목 | 연구 질문 | 방법 | 결과 | 한계 | 내 생각 |'),
        m('| 1 | 대학원 세미나에서 사전 질문지가 토론 참여에 주는 효과 | … | 1인당 발언 수 평균 2.1회 → 3.4회 | … |'),
      ] });
      css(this.doc.body, { padding: '22px 40px' });
      // 확인 질문 띠: 문서 카드 아래쪽에 겹친다(문서 줄은 가리지 않는다)
      const band = (this.band = h('div', 'a mono', el));
      css(band, { left: '120px', top: '760px', width: '1680px', height: '250px', boxSizing: 'border-box', padding: '26px 48px', background: 'var(--code-bg)', color: 'var(--code-fg)',
        borderRadius: '0 0 28px 28px', fontSize: '32px', lineHeight: 1.5, boxShadow: '0 -18px 40px rgba(26,29,36,.10)' });
      this.opts = [
        ['Do you want to create summary.md?', 'font-weight:700'],
        ['❯ 1. Yes', 'font-weight:700;color:var(--code-human)'],
        ['  2. Yes, and switch to accept edits', ''],
        ['  3. No', ''],
      ].map(([txt, st]) => { const r = h('div', '', band); r.style.cssText = st + ';white-space:pre'; r.textContent = txt; return r; });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.doc.render(t, 0.55, { each: 0.09 });
      K.wipe(this.band, t, 1.35, { dir: 'up', dur: 0.55 });
      this.opts.forEach((r, i) => { r.style.opacity = prog(t, 1.55 + i * 0.1, 0.3).toFixed(3); });
    },
  });

  // 8. exercise · 첫 순서를 가로 가득한 흰 띠에 크게 두고 그 오른쪽에 Esc 키 두 개(차례로 한 번씩 눌린다).
  //    아래에 나머지 두 순서와 확인할 결과 카드를 나란히 둔다. 세 순서의 체크 칸은 같은 세로줄(IX)에 놓고,
  //    둘째 순서 윗변 = 결과 카드 윗변, 셋째 순서 아랫변 = 결과 카드 아랫변으로 맞춘다
  DECK.slide({
    id: 'c1-lab1-step3', title: '3단계 · 되돌려 봅니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '이제 방금 한 일을 되돌려 보겠습니다. 입력창에 직접 친 글이 남아 있지 않은지 보고 Esc를 두 번 누릅니다. 위 화살표로 요약표를 부탁한 요청을 고르고 처음부터 골라져 있는 1번 「Restore code and conversation」에서 Enter를 누르면, summary.md가 사라지고 그 요청 문장이 입력창에 다시 들어와 있습니다.\n[출처] Claude Code 공식 문서 「Checkpointing」, 2026-11-29 확인 · 실행 캡처 c1_08_rewind_menu.txt, c1_09_rewind_options.txt, c1_10_after_rewind.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '3단계');
      this.hd = K.headline(el, '되돌려 봅니다', { x: 120, y: 270, size: 76 });
      const BY = 418, BH = 240, IX = 176, SZ = 40;
      this.band = K.card(el, { x: 120, y: BY, w: 1680, h: BH, pad: 0, r: 40, shadow: 2, bg: '#FFFFFF' });
      this.c1 = oneCheck(el, '입력창에 친 글이 없는지 보고<br><b>Esc</b>를 두 번 누릅니다', { x: IX, y: 0, w: 900, size: SZ });
      this.c1.el.style.top = Math.round(BY + (BH - this.c1.el.offsetHeight) / 2) + 'px';
      const KS = 70, KW = 236, KH = Math.round(KS * 2.1);
      this.keys = [0, 1].map(i => K.text(el, K.keycap('Esc', { size: KS, w: KW, bg: '#FFFFFF' }), { x: 1800 - 64 - KW * 2 - 36 + i * (KW + 36), y: BY + (BH - KH) / 2 - 4, style: { transformOrigin: '50% 100%' } }));
      this.keyShadow = this.keys[0].firstChild.style.boxShadow;
      // 결과 카드를 먼저 만들어 높이를 재고, 두 순서를 그 높이에 맞춰 벌린다
      const LY = BY + BH + 70, RX = 1200;
      this.res = K.card(el, { x: RX, y: LY, w: 1800 - RX, pad: 38, html: resultHTML(`${mono('summary.md')}가 사라지고<br>요청이 입력창에 돌아옵니다`, 36) });
      const RH = this.res.offsetHeight;
      const mono2 = s => `<span class="mono" style="font-size:.9em;font-weight:700;white-space:nowrap">${esc(s)}</span>`;
      this.ck = K.checks(el, [
        `위 화살표로 앞의 요청을 고르고 ${key('Enter', 28)}`,
        `${mono2('1. Restore code and conversation')} 에서 ${key('Enter', 28)}`,
      ], { x: IX, y: LY, w: RX - IX - 40, size: SZ, gap: 0, color: 'var(--practice)', align: 'center' });
      const [a, b] = this.ck.rows.map(r => r.r.offsetHeight);
      this.ck.rows[0].r.style.marginBottom = Math.max(28, RH - a - b) + 'px';
      this.ck.rows[1].r.style.marginBottom = '0px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      K.rise(this.band, t, 0.45, { from: 0.97, blur: 0, y: 36 });
      this.c1.render(t, 0.62);
      // 키 두 개가 나온 뒤 차례로 한 번씩 눌린다(Esc 두 번)
      this.keys.forEach((k, i) => {
        K.pop(k, t, 0.8 + i * 0.12);
        const press = Math.sin(Math.PI * prog(t, 1.4 + i * 0.32, 0.22, ease.linear));
        k.style.transform = `${k.style.transform} translateY(${(press * 10).toFixed(1)}px)`;
        k.firstChild.style.boxShadow = press > 0.01 ? `inset 0 -${(10 - press * 6).toFixed(1)}px 0 rgba(26,29,36,.13), 0 1px 0 rgba(26,29,36,.08), 0 ${(10 - press * 6).toFixed(1)}px 24px rgba(26,29,36,.10)` : this.keyShadow;
      });
      // 둘째·셋째 순서는 키가 눌린 뒤에, 결과 카드는 그다음에
      this.ck.render(t, 1.25, 0.18);
      K.rise(this.res, t, 1.8, { from: 0.96, blur: 0 });
    },
  });

  // 9. compare · 위아래로 「되돌리기 전」과 「되돌린 뒤」의 폴더 목록을 같은 칸에 맞춰 비교하고, 되돌린 뒤 묶음에 그 직후의 입력창을 붙인다
  // 폴더 목록(ls)은 밝은 판, 클로드 코드 화면은 어두운 판으로 구분한다(c1_07b, c1_10b 는 ls 결과, c1_10 은 클로드 코드 화면)
  DECK.slide({
    id: 'c1-lab1-step3-result', title: '3단계 결과 · 파일이 사라지고 요청이 돌아왔습니다', chapter: CH, layout: 'compare', theme: 'white',
    notes: '되돌리면 이렇게 보입니다. 폴더를 보면 summary.md가 없어졌고, 입력창에는 그 요청이 다시 들어 있습니다. 클로드가 만든 파일이 정말 사라졌는지 확인하고 싶으면 이렇게 폴더 목록을 보면 됩니다. 입력창에 돌아온 요청은 보내지 않고 실습 1을 마칩니다. 지우고 싶으면 Esc를 두 번 누르면 됩니다.\n[출처] Claude Code 공식 문서 「Checkpointing」, 2026-11-29 확인 · 실행 캡처 c1_06_write_prompt.txt, c1_07_after_write.txt, c1_07b_ls_before_rewind.txt, c1_08_rewind_menu.txt, c1_09_rewind_options.txt, c1_10_after_rewind.txt, c1_10b_ls_after_rewind.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.stepNo = stepPill(el, '3단계 결과', { y: 160, color: 'var(--fg)' });
      this.hd = K.headline(el, '파일이 사라지고 요청이 돌아왔습니다', { x: 120, y: 228, size: 68 });
      const CX = 470, CW = 1330, CH1 = 168, Y1 = 370, Y2 = Y1 + CH1 + 34;
      const COL = [CX + 56, CX + 420, CX + 784];
      const tok = (x, y, name, ico) => K.text(el, `<span style="display:inline-flex;width:46px;justify-content:center;color:var(--fg2)">${K.icon(ico, { size: 42 })}</span><span class="mono" style="font-weight:600">${name}</span>`,
        { x, y, size: 46, style: { display: 'flex', alignItems: 'center', gap: '20px', height: '64px', whiteSpace: 'nowrap' } });
      const box = (y, label) => {
        const c = K.card(el, { x: CX, y, w: CW, h: CH1, pad: 0, r: 32, shadow: 0 });
        const cmd = K.text(el, 'ls', { x: CX + 56, y: y + 22, size: 28, cls: 'mono', color: 'var(--fg2)' });
        const lab = K.text(el, label, { x: 120, y: y + CH1 / 2 - 30, size: 46, weight: 800, ls: -0.04 });
        return { c, cmd, lab };
      };
      this.B = box(Y1, '되돌리기 전');
      this.A = box(Y2, '되돌린 뒤');
      // 「되돌린 뒤」 카드와 입력창 띠를 한 덩어리로: 8px 간격, 맞닿는 모서리만 작게 둥글린다(비평 r1)
      const GAP = 8;
      this.A.c.style.borderRadius = '32px 32px 14px 14px';
      const TY = 76;
      this.Bt = [tok(COL[0], Y1 + TY, 'data', 'folder'), tok(COL[1], Y1 + TY, 'notes', 'folder'), tok(COL[2], Y1 + TY, 'summary.md', 'file')];
      this.At = [tok(COL[0], Y2 + TY, 'data', 'folder'), tok(COL[1], Y2 + TY, 'notes', 'folder')];
      // summary.md 가 있던 칸: 같은 줄이 잠깐 보였다가 빠지고, 흐린 점선 빈 칸이 남는다
      this.gone = tok(COL[2], Y2 + TY, 'summary.md', 'file');
      this.slot = h('div', 'a', el);
      css(this.slot, { left: COL[2] - 10 + 'px', top: Y2 + TY - 4 + 'px', width: this.Bt[2].offsetWidth + 20 + 'px', height: '72px', borderRadius: '18px', border: '3px dashed var(--fg3)', boxSizing: 'border-box' });
      // 되돌린 직후의 클로드 코드 입력창(가로줄 사이의 ❯)과 상태줄
      const band = (this.band = h('div', 'a mono', el));
      css(band, { left: CX + 'px', top: Y2 + CH1 + GAP + 'px', width: CW + 'px', boxSizing: 'border-box', padding: '20px 44px 22px', background: 'var(--code-bg)', color: 'var(--code-fg)',
        borderRadius: '14px 14px 28px 28px', fontSize: '34px', lineHeight: 1.55, boxShadow: 'var(--shadow-2)', whiteSpace: 'pre' });
      const ruleCss = 'height:2px;background:rgba(255,255,255,.14);border-radius:1px;margin:8px 0';
      band.innerHTML = `<div style="${ruleCss}"></div><div class="req"><span style="color:var(--code-human);font-weight:700">❯</span> <span style="font-weight:600">notes의 메모 세 개를 summary.md 표 하나로 정리해 줘</span></div><div style="${ruleCss}"></div><div style="color:var(--code-dim);font-size:30px">  ⏸ manual mode on</div>`;
      this.req = band.querySelector('.req');
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      [this.B, this.A].forEach((g, k) => {
        const st = 0.5 + k * 0.42;
        K.rise(g.lab, t, st, { y: 18 });
        K.rise(g.c, t, st + 0.05, { from: 0.98, blur: 0, y: 30 });
        K.rise(g.cmd, t, st + 0.15, { y: 10, blur: 0 });
      });
      this.Bt.forEach((r, i) => K.rise(r, t, 0.72 + i * 0.07, { y: 14, blur: 0 }));
      this.At.forEach((r, i) => K.rise(r, t, 1.14 + i * 0.07, { y: 14, blur: 0 }));
      const pin = prog(t, 1.28, 0.35), pout = prog(t, 1.75, 0.45, ease.swift);
      css(this.gone, { opacity: (clamp(pin * 1.4) * (1 - pout)).toFixed(3), transform: `translateY(${(pout * -18).toFixed(1)}px)`, filter: pout > 0.02 ? `blur(${(pout * 5).toFixed(1)}px)` : 'none' });
      this.slot.style.opacity = prog(t, 1.9, 0.4).toFixed(3);
      K.rise(this.band, t, 2.0, { from: 0.98, blur: 0, y: 26 });
      this.req.style.opacity = prog(t, 2.3, 0.35).toFixed(3);
    },
  });

  // 10. table · 흰 카드 안에 두 열 표(증상 / 해 볼 것). 가로 구분선만
  DECK.slide({
    id: 'c1-lab1-trouble', title: '설치, 로그인, 확인 창에서 막힐 수 있습니다', chapter: CH, layout: 'table', theme: 'paper',
    notes: '실습에서 자주 막히는 곳은 네 군데입니다. 설치 직후 claude를 못 찾는다고 나오면 대부분 새 터미널을 열면 해결됩니다. 새 창에서도 안 되면 설치된 폴더 ~/.local/bin이 PATH, 곧 터미널이 명령을 찾는 폴더 목록에 들어 있지 않은 경우입니다. 손을 들어 주시면 함께 고치겠습니다. 로그인했는데 쓸 수 없다면 요금제를 확인해 주세요. Pro 이상 요금제나 Team·Enterprise·Console 계정이 있어야 하고, 무료 플랜은 쓸 수 없습니다. 확인 창이 안 뜨면 아직 auto 모드인 것이고, 그 밖의 설치 문제는 /doctor가 점검해 줍니다.\n[출처] Claude Code 공식 문서 「Troubleshooting」·「Advanced setup」·「Permission modes」, 2026-11-29 확인 · 『하네스 엔지니어링 with 클로드 코드』 부록 A, 2026-06-11',
    setup(el) {
      this.pr = K.practice(el, LAB1);
      this.hd = K.headline(el, '설치, 로그인, 확인 창에서 막힐 수 있습니다', { x: 120, y: 160, size: 72 });
      const X = 120, Y = 290, W = 1680, C1 = 56, C2 = 760;
      this.card = K.card(el, { x: X, y: Y, w: W, h: 700, pad: 0, r: 40, shadow: 2, bg: '#FFFFFF' });
      this.head = [K.text(el, '증상', { x: X + C1, y: Y + 38, size: 26, weight: 700, color: 'var(--fg2)' }), K.text(el, '해 볼 것', { x: X + C2, y: Y + 38, size: 26, weight: 700, color: 'var(--fg2)' })];
      const chipCss = 'background:var(--code-bg);color:var(--code-fg);border-radius:14px;padding:.18em .55em;font-weight:500';
      const code = (s, size) => `<span class="mono" style="${chipCss};font-size:${size}px">${esc(s)}</span>`;
      const rows = [
        [code('claude: command not found', 32), '새 터미널 창을 열고 다시 칩니다.<br>그래도 안 되면 손을 들어 주세요'],
        ['로그인했는데 쓸 수 없다고 나온다', 'Pro 이상 요금제로 로그인했는지 확인합니다.<br>무료 플랜은 쓸 수 없습니다'],
        ['확인 창이 뜨지 않는다', `화면 아래가 ${mono('auto mode on', 600)}인지 보고<br><b>Shift+Tab</b>으로 manual로 바꿉니다`],
        ['그 밖에 설치가 이상하다', `클로드 코드 안에서 ${code('/doctor', 30)} 를 칩니다`],
      ];
      let y = Y + 100;
      this.rules = []; this.cells = [];
      rows.forEach(([a, b], i) => {
        const rl = h('div', 'rule', el);
        css(rl, { left: X + 40 + 'px', top: y + 'px', width: W - 80 + 'px', transformOrigin: '0 50%' });
        this.rules.push(rl);
        const ca = K.text(el, a, { x: X + C1, y: y + 34, w: C2 - C1 - 40, size: 34, weight: 750, lh: 1.4, ls: -0.03 });
        const cbx = K.text(el, b, { x: X + C2, y: y + 34, w: W - C2 - 56, size: 32, weight: 550, lh: 1.45, ls: -0.025 });
        const rh = Math.max(ca.offsetHeight, cbx.offsetHeight) + 68;
        this.cells.push([ca, cbx]);
        y += rh;
      });
      this.card.style.height = (y - Y + 6) + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      K.rise(this.card, t, 0.45, { from: 0.97, blur: 0, y: 40 });
      this.head.forEach((e, i) => K.rise(e, t, 0.7 + i * 0.05, { y: 12, blur: 0 }));
      this.rules.forEach((r, i) => { r.style.transform = `scaleX(${prog(t, 0.78 + i * 0.16, 0.5, ease.swift).toFixed(4)})`; });
      this.cells.forEach(([a, b], i) => { K.rise(a, t, 0.85 + i * 0.16, { y: 18 }); K.rise(b, t, 0.92 + i * 0.16, { y: 18 }); });
    },
  });

  // 11. split · 장면 판을 왼쪽 가장자리에(비평 r1·r2에서 그대로 두라고 한 배치), 오른쪽에 폴더 세 개와 요청 문장
  //    요청 문장은 사람이 맡기는 말이므로 덱의 사용자 말풍선(코발트 면, 흰 글자)으로 둔다. 말풍선의 뾰족한 모서리가 위의 폴더 이름을 가리킨다
  DECK.slide({
    id: 'c1-lab1-apply', title: '내 폴더에서도 이렇게 맡겨 봅니다', chapter: CH, layout: 'split', theme: 'sky',
    notes: '실습이 끝나면 여러분 폴더에서도 이렇게 맡겨 보세요. 논문 폴더라면 메모를 주제별로 묶어 달라고, 데이터 폴더라면 열 이름과 빈 칸을 알려 달라고 할 수 있습니다. 처음 여는 소중한 폴더라면 manual 모드로 시작하는 것을 잊지 마세요.',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c1_apply.webp', { x: 0, y: 0, w: 920, h: 1080, r: '0 52px 52px 0', pos: '60% 50%' });
      this.pr = K.practice(el, LAB1);
      const TX = 1020;
      this.hd = K.headline(el, '내 폴더에서도<br>이렇게 맡겨 봅니다', { x: TX, y: 150, w: 800, size: 76 });
      const items = [['논문 폴더', '이 폴더의 논문 메모를 주제별로 묶어 줘'], ['데이터 폴더', '이 폴더 CSV의 열 이름과 빈 칸을 알려 줘'], ['강의 자료 폴더', '이번 학기 강의 자료를 주차별 표로 정리해 줘']];
      let y = 420;
      this.items = items.map(([name, ask]) => {
        const nm = K.text(el, `${badge('folder', { size: 60, square: true })}<span>${name}</span>`, { x: TX, y, size: 42, weight: 800, ls: -0.04, style: { display: 'flex', alignItems: 'center', gap: '22px' } });
        const bub = K.text(el, `「${ask}」`, { x: TX + 82, y: y + 80, size: 33, weight: 650, ls: -0.03, color: '#FFFFFF',
          style: { background: 'var(--human)', borderRadius: '8px 28px 28px 28px', padding: '16px 28px 17px 22px', boxShadow: 'var(--shadow-1)', whiteSpace: 'nowrap' } });
        y += 80 + bub.offsetHeight + 44;
        return { nm, bub };
      });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'left', dur: 0.9, zoom: 1.08, settle: 2.4, drift: 50 });
      this.pr.render(t, 0.3);
      this.hd.render(t, 0.45);
      this.items.forEach((it, i) => {
        const st = 0.95 + i * 0.2;
        K.rise(it.nm, t, st, { y: 22, blur: 0 });
        K.wipe(it.bub, t, st + 0.14, { dir: 'left', dur: 0.55, r: 22 });
      });
    },
  });

  // 12. statement · 두 문장이 화면을 채운다. 「내 폴더에서 직접」은 에이전트 색, 「Esc」는 사람 색
  DECK.slide({
    id: 'c1-answer', title: '클로드 코드는 내 폴더에서 직접 일합니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '1장의 질문에 답하면 이렇습니다. 채팅창 AI와 달리 클로드 코드는 내 폴더의 파일을 직접 읽고 고칩니다. 함부로 고칠까 걱정되면 manual 모드로 먼저 묻게 하고, Esc로 멈추고, Esc 두 번으로 되돌립니다. 그런데 대화를 새로 열면, 방금 알려 준 내용이 새 대화에도 남아 있을까요? 2장에서 보겠습니다.\n[출처] Claude Code 공식 문서 「Permission modes」·「Checkpointing」, 2026-11-29 확인',
    setup(el) {
      this.h1 = K.headline(el, '클로드 코드는<br><b class="t-agent">내 폴더에서 직접</b> 일합니다', { x: 120, y: 214, w: 1720, size: 156, lh: 1.14 });
      this.h2 = K.headline(el, '멈추고 되돌리는 키는 <b class="t-human">Esc</b>입니다', { x: 124, y: 676, w: 1700, size: 100, lh: 1.15, color: 'var(--fg2)' });
    },
    render(t) {
      this.h1.render(t, 0.1);
      this.h2.render(t, 0.95);
    },
  });
})();
