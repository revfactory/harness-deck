/* 2장 파트 3 · 실습 2 내 연구 폴더의 지침과 스킬 (deck/storyboard/ch02.md 「## 파트 ch02_p3」)
 * 터미널·파일 화면은 _workspace/02_design/captures/ 의 실제 실행 출력에서 옮겼다
 *   (c2_03_init_claudemd.md, c2_10_clear_then_summary.txt, c2_09_card.md). 경로는 /…/lab2, 계정·요금제 표시는 지웠다.
 * 실습 슬라이드(c2-lab2-*)는 바탕과 무관하게 왼쪽 위에 K.practice 표지를 둔다(concept.md 8절).
 * 같은 배치(exercise)가 세 번 나오므로 단계마다 구성을 바꿨다:
 *   1단계 = 왼쪽 순서 · 오른쪽 명령과 결과(열), 2단계 = 순서 줄 · 넓은 입력 칸 · 결과 띠(가로 띠), 3단계 = 위에 순서와 결과, 아래쪽 넓은 입력 판
 * 촬영: node deck/tools/shoot.mjs --unit ch02_p3 --steps all
 *       node deck/tools/shoot.mjs --unit ch02_p3 --match 'c2-lab2-step2$|c2-lab2-step3$|c2-lab2-step3-result|c2-answer' --times 0.2,0.6,1.2,1.8,2.5,3,4,30 */
(function () {
  // ───── 실습 저장소(c2-lab2-intro) ─────
  // 덱 전체에서 같은 구성: 그 주소로 만든 QR 코드를 넣은 흰 카드 하나 + 주소 한 줄(터미널 글꼴, 대괄호 없이).
  // 주소가 정해지기 전에는 둘 다 빈 문자열로 두고, 화면에는 「실습 저장소의 practice/lab2」 한 줄만 나온다(자리 표시를 그리지 않는다).
  //   REPO_URL: 화면에 적을 주소(예: 'github.com/…/…'). 채우면 practice/lab2 줄 아래에 주소 줄이 나온다
  //   REPO_QR : QR 이미지 경로(예: 'assets/img/repo_qr.png'). 채우면 practice/lab2 줄 왼쪽에 한 변 160px의 흰 QR 카드가 나온다
  const REPO_URL = 'github.com/revfactory/harness-lab';
  const REPO_QR = 'assets/img/repo_qr.png';

  const { prog, ease, clamp, css, h } = DECK;
  const CH = '2장 같은 설명을 파일에 남기다';
  const LAB2 = { no: 2, label: '내 연구 폴더의 지침과 스킬' };

  // ───── 지역 부품 ─────
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // 글 안의 명령·파일 이름(고정폭)
  const mono = (t, w = 700) => `<span class="mono" style="font-weight:${w};white-space:nowrap">${esc(t)}</span>`;
  // 글 안의 어두운 화면 문구 칩
  const scr = (t, size = 30) => `<span class="mono" style="display:inline-block;background:var(--code-bg);color:var(--code-fg);border-radius:12px;padding:.12em .5em .16em;font-size:${size}px;font-weight:500;white-space:nowrap;line-height:1.3">${esc(t)}</span>`;
  // 글 안의 작은 키 칩
  const key = (label, size = 26, w) => K.keycap(label, { size, w });
  // 제목 위의 단계 표지(흰 표지, 글자색 --practice). 결과 화면에서는 본문색
  const stepPill = (el, text, o = {}) => K.text(el, text, { x: o.x ?? 120, y: o.y ?? 150, size: 30, weight: 800, cls: 'pill',
    style: { background: o.bg || 'var(--card)', color: o.color || 'var(--practice)', boxShadow: 'var(--shadow-1)' } });
  // 「확인할 결과」 머리
  const resultHead = (size = 26) => `<div class="kick" style="display:flex;align-items:center;gap:10px;color:var(--ok-text);font-size:${size}px">${K.icon('check', { size: size + 4 })} 확인할 결과</div>`;
  // 둥근 아이콘 칸
  const badge = (ico, o = {}) => `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:${o.size ?? 68}px;height:${o.size ?? 68}px;border-radius:${o.square ? '30%' : '50%'};` +
    `background:${o.bg || '#FFFFFF'};color:${o.color || 'var(--fg)'};box-shadow:${o.shadow === false ? 'none' : 'var(--shadow-1)'}">${K.icon(ico, { size: Math.round((o.size ?? 68) * 0.5), color: o.color })}</span>`;
  // 체크 목록 한 줄(줄 사이에 다른 요소를 끼워 넣을 때 한 줄씩 만든다)
  const oneCheck = (el, html, o) => K.checks(el, [html], { size: 34, gap: 0, color: 'var(--practice)', ...o });
  // K.code 의 줄 머리 「❯」를 사람 색으로 칠한다(붙여 넣는 줄처럼 타자 효과 없이 나타나는 줄)
  const promptRow = (row, txt, light = true) => { row.sp.innerHTML = `<span style="color:${light ? 'var(--human-text)' : 'var(--code-human)'};font-weight:700">❯</span> ${esc(txt)}`; };

  // 1. photo-full · 두 사람이 한 화면을 보는 장면이 화면 전체. 왼쪽 빈 벽에 제목, 만드는 것, 해 볼 것, 저장소 줄
  //    왼쪽 열은 위에서부터 높이를 재며 쌓는다. 맨 아래 저장소 묶음은 REPO_QR·REPO_URL(파일 맨 위 상수)이 있을 때만 QR 카드와 주소 줄이 붙고,
  //    QR 카드(160px)가 들어가면 열 전체를 조금 줄여 위로 당겨 화면 아래 끝(y 1000)을 넘지 않게 한다
  DECK.slide({
    id: 'c2-lab2-intro', title: '실습 2 · 내 연구 폴더에 지침과 스킬을 만듭니다', chapter: CH, layout: 'photo-full', theme: 'mint',
    notes: '이제 두 번째 실습입니다. practice/lab2 폴더에는 1장과 같은 메모 세 개만 들어 있습니다. 여기서 /init으로 CLAUDE.md를 만들고, 내 규칙을 더해 새 대화에서 지켜지는지 확인하고, 카드 만드는 절차를 스킬로 만들어 불러 보겠습니다.',
    setup(el) {
      const hasQR = !!REPO_QR, hasURL = !!REPO_URL;
      const tight = hasQR;
      const HS = tight ? 80 : 86, HY = tight ? 138 : 150;
      // 이미지 왼쪽 45%가 빈 벽이다. 벽과 같은 색의 옅은 가림막만 깔아 사람·노트북은 흐리지 않는다
      this.sc = K.scene(el, { src: 'assets/gen/c2_lab2.webp', side: 'full', pos: '50% 25%', scrimSide: 'left', scrimSize: 0.46, scrimColor: 'rgba(253,230,203,.55)',
        head: '내 연구 폴더에<br>지침과 스킬을<br>만듭니다', headSize: HS, y: HY, textW: 780 });
      this.pr = K.practice(el, LAB2);
      const lab = (ico, txt, y) => K.text(el, `${badge(ico, { size: 52 })}<span>${txt}</span>`, { x: 120, y, size: 28, weight: 700, color: 'var(--fg2)', ls: -0.02,
        style: { display: 'flex', alignItems: 'center', gap: '16px' } });
      let y = HY + this.sc.head.el.offsetHeight + (tight ? 18 : 26);
      this.l1 = lab('file', '만드는 것', y);
      y += this.l1.offsetHeight + (tight ? 10 : 14);
      this.make = K.text(el, `내 규칙을 적은 ${K.mark('human', 28)}${mono('CLAUDE.md', 600)}와<br>${K.mark('agent', 28)}${mono('paper-card', 600)} 스킬`,
        { x: 124, y, w: 780, size: 40, weight: 700, lh: 1.42, ls: -0.03 });
      y += this.make.offsetHeight + (tight ? 18 : 24);
      this.l2 = lab('keyboard', '해 볼 것', y);
      y += this.l2.offsetHeight + (tight ? 10 : 14);
      // 해 볼 것 네 가지: 흰 칩 두 줄(다음 장부터는 세 단계로 나뉘므로 번호를 달지 않는다)
      const todo = [mono('/init', 600), '규칙 더하기', '새 대화에서 확인', '스킬 만들고 부르기'];
      let x = 124, rowH = 0;
      this.todo = todo.map((txt, i) => {
        if (i === 2) { x = 124; y += rowH + (tight ? 12 : 14); }
        const c = K.chip(el, txt, { x, y, size: 30, bg: '#FFFFFF', style: { padding: '.26em .78em' } });
        x += c.offsetWidth + 14; rowH = c.offsetHeight;
        return c;
      });
      y += rowH + (tight ? 22 : 24);
      // 저장소 묶음: [QR 카드] practice/lab2 줄 · 주소 줄
      const TX = hasQR ? 120 + 160 + 32 : 124;
      if (hasQR) {
        this.qr = K.card(el, { x: 120, y, w: 160, h: 160, pad: 12, r: 24, shadow: 2, bg: '#FFFFFF' });
        const im = DECK.img(REPO_QR);
        css(im, { width: '100%', height: '100%', objectFit: 'contain', display: 'block' });
        this.qr.appendChild(im);
      }
      const ry = hasQR ? y + (hasURL ? 22 : 56) : y;
      this.repo = K.text(el, `${K.icon('folder', { size: 34 })}<span>실습 저장소의 ${mono('practice/lab2')}</span>`, { x: TX, y: ry, size: 34, weight: 700, ls: -0.03,
        style: { display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' } });
      if (hasURL) {
        this.url = K.text(el, esc(REPO_URL), { x: TX, y: ry + this.repo.offsetHeight + 14, size: 30, weight: 600, cls: 'mono',
          style: { whiteSpace: 'nowrap', background: 'rgba(255,255,255,.88)', borderRadius: '14px', padding: '.2em .55em', boxShadow: 'var(--shadow-1)' } });
      }
    },
    render(t) {
      this.sc.render(t, 0);
      this.pr.render(t, 0.35);
      K.rise(this.l1, t, 1.0, { y: 18 });
      K.rise(this.make, t, 1.08, { y: 22 });
      K.rise(this.l2, t, 1.3, { y: 18 });
      this.todo.forEach((c, i) => K.pop(c, t, 1.4 + i * 0.07));
      if (this.qr) K.rise(this.qr, t, 1.8, { y: 18, blur: 0, from: 0.94 });
      K.rise(this.repo, t, 1.86, { y: 18 });
      if (this.url) K.rise(this.url, t, 1.94, { y: 14 });
    },
  });

  // 2. exercise · 실습 단계의 기준 구성(열): 왼쪽 순서 네 개, 오른쪽 위 입력할 명령, 오른쪽 아래 확인할 결과
  DECK.slide({
    id: 'c2-lab2-step1', title: '1단계 · /init으로 초안을 받습니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '먼저 /exit로 1장의 대화를 끝냅니다. 그다음 practice/lab2로 들어가 claude를 실행합니다. lab1 폴더에 있다면 cd ../lab2로 옮기면 됩니다. 신뢰 확인 창에서는 1장처럼 아래 화살표로 Yes에 옮기고 Enter를 누른 뒤 /init을 입력하세요. 끝나고 「Teach auto mode about your environment?」라는 창이 뜨면 처음에는 1번이 골라져 있으니, 아래 화살표로 2번 「Not now」에 옮기고 Enter를 누르면 됩니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」, 2026-11-29 확인 · 실행 캡처 c2_02_init.txt, c2_03_init_claudemd.md(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      this.stepNo = stepPill(el, '1단계', { y: 190 });
      this.hd = K.headline(el, `<span class="mono" style="letter-spacing:-0.02em">/init</span>으로 초안을 받습니다`, { x: 120, y: 270, size: 76 });
      this.ck = K.checks(el, [
        `실습 폴더로 들어가 ${mono('claude')} 를 실행합니다`,
        `신뢰 확인 창이 뜨면 ${key('↓', 26, 56)} 키로<br><span style="white-space:nowrap"><b>Yes, I trust this folder</b> 에 옮기고 ${key('Enter', 26)}</span>`,
        `${mono('/init')} 을 입력합니다`,
        `<b>「Teach auto mode about your environment?」</b>가 뜨면<br><span style="white-space:nowrap">${key('↓', 26, 56)} 키로 ${mono('2. Not now')} 에 옮기고 ${key('Enter', 26)}</span>`,
      ], { x: 124, y: 440, w: 900, size: 36, gap: 40, color: 'var(--practice)' });
      [1, 3].forEach(i => { css(this.ck.rows[i].tx, { lineHeight: 1.72 }); this.ck.rows[i].box.style.marginTop = '14px'; });
      this.cd = K.code(el, { x: 1080, y: 316, w: 720, h: 'auto', title: '터미널', light: true, size: 44, lines: ['$ cd practice/lab2', '$ claude', '❯ /init'] });
      const cb = 316 + this.cd.el.offsetHeight;
      this.res = K.card(el, { x: 1080, y: cb + 44, w: 720, pad: 48,
        html: resultHead() + `<div style="margin-top:14px;font-size:38px;font-weight:700;letter-spacing:-0.035em;line-height:1.4">폴더에 ${mono('CLAUDE.md', 600)}가 생깁니다</div>` });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.ck.render(t, 0.7, 0.14);
      this.cd.render(t, 0.4, { pause: 0.12 });
      K.rise(this.res, t, 1.6, { from: 0.96, blur: 0 });
    },
  });

  // 3. doc · CLAUDE.md 한 장을 왼쪽에 세로로 크게, 오른쪽에 제목. 절 제목 세 개와 절마다 한 문장, 나머지는 흐린 「…」(c2_03_init_claudemd.md)
  DECK.slide({
    id: 'c2-lab2-step1-result', title: '1단계 결과 · 메모 형식을 읽고 CLAUDE.md를 썼습니다', chapter: CH, layout: 'doc', theme: 'white',
    notes: '이런 파일이 생기면 성공입니다. 이 폴더가 무엇인지, 메모가 어떤 형식인지, 메모를 다룰 때 무엇을 조심할지가 적혀 있습니다. 문장은 사람마다 조금씩 다르게 나옵니다. 맨 위의 영어 안내 한 줄과 클로드의 영어 설명은 그대로 두셔도 됩니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」, 2026-11-29 확인 · 실행 캡처 c2_02_init.txt, c2_03_init_claudemd.md(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      // 문서 한 장을 왼쪽에 세로로 크게, 오른쪽 열에 결과 표지와 제목(앞 슬라이드는 명령 카드가 오른쪽이라 큰 요소의 쪽을 바꾼다)
      const DX = 120, DY = 158, DW = 1090;
      const dots = '<span style="color:var(--fg3);font-weight:700;letter-spacing:.12em">…</span>';
      const sec = s => `<span style="font-weight:800;color:var(--fg);font-size:46px;letter-spacing:-0.035em"><span class="mono" style="color:var(--fg2);font-weight:500;margin-right:.4em">##</span>${s}</span>`;
      // 터미널 글꼴의 공백(0.6em)이 한글 사이에서 두 칸처럼 넓어 보이므로 칩 안의 낱말 사이를 본문 공백 폭으로 줄인다
      const tick = s => `<span class="mono" style="background:var(--line);border-radius:8px;padding:0 .3em;color:var(--fg);font-weight:600;word-spacing:-0.34em">${s}</span>`;
      this.doc = K.doc(el, { x: DX, y: DY, w: DW, h: 860, name: 'CLAUDE.md', nameSize: 34, size: 33, lines: [
        dots,
        sec('이 저장소의 성격'),
        '코드가 아니라 논문을 읽고 남긴 메모 모음이다. 빌드, 린트, 테스트 명령은 없다. git 저장소도 아니다.',
        dots,
        sec('메모 형식'),
        '모든 메모는 같은 구조를 따른다. 새 메모를 쓸 때도 이 순서와 항목 이름을 그대로 쓴다.',
        dots,
        sec('메모를 다룰 때'),
        dots,
        `- ${tick('내 생각')}은 작성자의 의견이다. 논문의 주장과 섞지 않는다.`,
        dots,
      ] });
      css(this.doc.body, { padding: '16px 48px 22px', color: 'var(--fg)', lineHeight: 1.55 });
      this.doc.rows.forEach((r, i) => {
        if ([0, 3, 6, 8, 10].includes(i)) css(r, { lineHeight: 1.1, height: '40px' });
        if ([1, 4, 7].includes(i)) css(r, { marginTop: i === 1 ? '0' : '12px', marginBottom: '4px' });
      });
      this.doc.rows[9].style.paddingLeft = '0';
      this.doc.el.style.height = 'auto';
      const dh = this.doc.el.offsetHeight;
      // 오른쪽 열: 결과 표지 + 세 줄 제목을 문서 높이의 가운데에
      const TX = 1290;
      this.stepNo = stepPill(el, '1단계 결과', { x: TX, y: 0, color: 'var(--fg)' });
      this.hd = K.headline(el, '메모 형식을 읽고<br>CLAUDE.md를<br>썼습니다', { x: TX, y: 0, w: 540, size: 70 });
      const hh = this.hd.el.offsetHeight;
      const top = Math.round(DY + (dh - hh) / 2 + 20);
      this.hd.el.style.top = top + 'px';
      this.stepNo.style.top = (top - 80) + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.doc.render(t, 0.25, { each: 0.08, y: 50 });
      K.pop(this.stepNo, t, 0.55);
      this.hd.render(t, 0.65);
    },
  });

  // 4. exercise · 가로 띠 구성: 순서 세 개를 한 줄로(화살표로 잇는다), 그 아래 넓은 입력 칸(붙여 넣을 네 줄 | 명령 두 줄), 맨 아래 확인할 결과 띠
  DECK.slide({
    id: 'c2-lab2-step2', title: '2단계 · 내 규칙 세 줄을 더하고 새 대화에서 확인합니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '이제 내 규칙을 더하겠습니다. 저장소 README에 있는 네 줄을 복사해 붙여 넣으면 입력창에 「Pasted text」로 줄여 보이는데, 그대로 Enter를 누르면 됩니다. 그다음 /clear로 새 대화를 열고 memo1.md를 요약해 달라고 합니다. 새 대화에서도 규칙대로 답하는지 보세요.\n[출처] Claude Code 공식 문서 「Manage sessions」, 2026-11-29 확인 · 실행 캡처 c2_14_add_rules.txt, c2_10_clear_then_summary.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      this.stepNo = stepPill(el, '2단계');
      this.hd = K.headline(el, '내 규칙 세 줄을 더하고 새 대화에서 확인합니다', { x: 120, y: 214, size: 68 });
      const items = [
        `아래 네 줄을 붙여 넣고 ${key('Enter', 26)}`,
        `${mono('/clear')} 로 새 대화를 엽니다`,
        `<b>「memo1.md를 요약해 줘」</b>를<br>입력합니다`,
      ];
      // 순서 세 칸: 글 폭을 재서 왼쪽부터 놓고, 남는 폭을 칸 사이(화살표 자리)로 고르게 나눈다
      const Y = 336;
      this.cols = items.map(html => {
        const c = oneCheck(el, html, { x: 124, y: Y, w: 1700, align: 'center' });
        css(c.rows[0].tx, { flex: 'none', width: 'max-content', lineHeight: 1.32 });
        return c;
      });
      const ws = this.cols.map(c => c.rows[0].box.offsetWidth + 34 * 0.6 + c.rows[0].tx.offsetWidth);
      const AG = Math.min(170, (1676 - ws.reduce((a, b) => a + b, 0)) / 2);
      const sv = K.svg(el);
      let cx = 124;
      this.cols.forEach((c, i) => { css(c.el, { left: cx + 'px', width: Math.ceil(ws[i]) + 2 + 'px' }); cx += ws[i] + AG; });
      const rowH = Math.max(...this.cols.map(c => c.el.offsetHeight));
      this.cols.forEach(c => { c.el.style.top = (Y + (rowH - c.el.offsetHeight) / 2) + 'px'; });
      // 칸 사이 화살표(행 가운데 높이)
      const midY = Y + rowH / 2 - 2;
      this.arrows = [0, 1].map(i => {
        const gx = parseFloat(this.cols[i].el.style.left) + ws[i] + AG / 2;
        return K.path(sv, `M${gx - 24},${midY} H${gx + 24}`, { stroke: 'var(--fg3)', width: 4, arrow: true });
      });
      // 입력 칸: 붙여 넣을 네 줄(옅은 면으로 한 덩어리) | 구분선 | 명령 두 줄
      const TY = Y + rowH + 40;
      this.term = K.code(el, { x: 120, y: TY, w: 1680, h: 'auto', light: true, size: 36, lines: [
        { t: ' ', bold: true },
        { t: '  - 메모를 요약할 때는 「질문 · 방법 · 결과 · 한계」 네 줄로만 쓴다.' },
        { t: '  - 수치는 메모에 적힌 그대로 옮기고, 메모에 없는 계산이나 해석은 붙이지 않는다.' },
        { t: '  - 비교군이 없거나 한 곳에서만 나온 결과면 결과 줄 끝에 「(인용 주의)」를 붙인다.' },
        { rule: true },
        '❯ /clear',
        '❯ memo1.md를 요약해 줘',
      ] });
      this.term.el.firstChild.style.display = 'none';   // 제목줄 없이 입력 칸만
      css(this.term.body, { padding: '24px 40px 24px', lineHeight: 1.55 });
      promptRow(this.term.rows[0], 'CLAUDE.md 맨 끝에 「## 내 규칙」 절을 만들고 아래 세 줄을 그대로 넣어 줘.');
      css(this.term.rows[0].sp, { fontWeight: 600 });
      // 붙여 넣는 네 줄 뒤의 옅은 면
      const p0 = this.term.rows[0].r, p3 = this.term.rows[3].r;
      const blk = (this.blk = h('div', '', this.term.body));
      css(blk, { position: 'absolute', left: '18px', right: '18px', top: (p0.offsetTop - 8) + 'px', height: (p3.offsetTop + p3.offsetHeight - p0.offsetTop + 16) + 'px', borderRadius: '18px', background: 'var(--bubble)', zIndex: 0 });
      this.term.body.style.position = 'relative';
      this.term.rows.forEach(r => { r.r.style.position = 'relative'; r.r.style.zIndex = 1; });
      const tb = TY + this.term.el.offsetHeight;
      this.res = K.card(el, { x: 120, y: tb + 28, w: 1680, pad: 0, r: 28, html:
        `<div style="display:flex;align-items:center;gap:28px;padding:22px 40px">${resultHead(28)}<div style="font-size:33px;font-weight:700;letter-spacing:-0.035em;line-height:1.35">새 대화에서도 네 줄로 요약하고, (인용 주의)를 붙일지 메모를 보고 정합니다</div></div>` });
      this.res.firstChild.firstChild.style.flex = 'none';
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.cols.forEach((c, i) => c.render(t, 0.6 + i * 0.2));
      this.arrows.forEach((a, i) => a.render(t, 0.75 + i * 0.2, 0.3));
      // 입력 칸: 붙여 넣는 네 줄은 한 번에 나타나고(붙여넣기), 명령 두 줄은 쳐진다
      this.term.render(t, 1.0, { y: 30, pause: 0.08, each: 0.04 });
      this.blk.style.opacity = prog(t, 1.3, 0.3).toFixed(3);
      K.rise(this.res, t, 2.3, { from: 0.98, blur: 0, y: 24 });
    },
  });

  // 5. split · 왼쪽 6할 어두운 터미널(요청 → 답 첫 문장 → 네 줄 → 판단 문장), 오른쪽 4할 가장자리에 닿는 장면 판(c2_10_clear_then_summary.txt)
  DECK.slide({
    id: 'c2-lab2-step2-result', title: '2단계 결과 · 새 대화에서도 규칙대로 요약했습니다', chapter: CH, layout: 'split', theme: 'white',
    notes: '새 대화인데도 「CLAUDE.md 규칙대로」 네 줄로 요약했습니다. memo1에는 「인용 주의」를 붙이지 않았고, 그 이유도 적었습니다. 비교군이 있고 한 학교 결과라는 말도 없기 때문입니다. 규칙을 따르면서 메모 내용을 보고 판단한 것입니다.\n[출처] 실행 캡처 c2_10_clear_then_summary.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.ph = K.photo(el, 'assets/gen/c2_check.webp', { x: 1220, y: 0, w: 700, h: 1080, r: '52px 0 0 52px', pos: '38% 50%' });
      this.pr = K.practice(el, LAB2);
      this.stepNo = stepPill(el, '2단계 결과', { y: 146, color: 'var(--fg)' });
      this.hd = K.headline(el, '새 대화에서도 규칙대로 요약했습니다', { x: 120, y: 206, size: 60 });
      this.cd = K.code(el, { x: 120, y: 298, w: 1040, h: 'auto', title: 'lab2 — claude', size: 30, blank: 0.4, lines: [
        '❯ memo1.md를 요약해 줘',
        '',
        '⏺ memo1.md는 가상 예시이고 실제 논문이 아닙니다.',
        '  CLAUDE.md 규칙대로 네 줄로 요약했습니다.',
        '',
        '  - 질문: 수업 전에 질문 세 개를 미리 내게 하면',
        '    토론 발언이 늘어나는가',
        '  - 방법: 두 학기 동안 세미나 4개 반(학생 62명)을 대상으로,',
        '    반마다 사전 질문지를 쓰는지 여부를 달리해 비교함',
        '  - 결과: 사전 질문지가 있는 반에서 1인당 발언 수가',
        '    평균 2.1회에서 3.4회로 늘었다',
        '  - 한계: 반마다 강사가 달랐다. 발언의 질은 재지 않았다',
        '',
        '  「(인용 주의)」는 붙이지 않았습니다. 사전 질문지가 있는',
        '  반과 없는 반을 비교했으니 비교군이 있고, 메모에 한',
        '  학교에서만 나온 결과라는 말도 없습니다.',
      ] });
      css(this.cd.body, { padding: '20px 32px 24px', lineHeight: 1.45, whiteSpace: 'pre' });
    },
    render(t) {
      this.ph.render(t, 0, { dir: 'right', dur: 0.9, zoom: 1.08, settle: 2.4, drift: -50 });
      this.pr.render(t, 0.3);
      K.pop(this.stepNo, t, 0.4);
      this.hd.render(t, 0.45);
      this.cd.render(t, 0.75, { each: 0.08 });
    },
  });

  // 6. exercise · 입력 칸을 화면 아래쪽에 넓게 둔다(실제 클로드 코드의 입력창도 창 아래쪽에 있다). 위에는 순서 세 개(왼쪽)와 확인할 결과(오른쪽)
  // 앞 슬라이드(2단계 결과)의 터미널이 왼쪽이라 큰 요소를 아래 가로 판으로 옮긴다.
  // 「확인할 결과」 카드는 세 줄로 세워 폭을 줄이고 오른쪽 끝(x 1800)에 붙인다. 순서 글은 그 카드 왼쪽 끝 56px 안쪽으로 묶어
  // 둘째 순서가 한 줄에 들고, 셋째 순서(선택)만 두 줄이 된다. 셋째 순서는 회색 「선택」 칩을 앞에 두고 체크 칸을 점선 빈 칸으로 남겨
  // 해도 되고 안 해도 되는 순서임을 보인다. 입력 판의 크기와 위치(y 680, 폭 1680, 46px)는 그대로 둔다
  DECK.slide({
    id: 'c2-lab2-step3', title: '3단계 · 반복하는 절차를 스킬로 만듭니다', chapter: CH, layout: 'exercise', theme: 'mint',
    notes: '마지막으로 카드 만드는 절차를 스킬로 만들어 보겠습니다. 요청 두 문장을 그대로 입력하면 클로드가 SKILL.md를 씁니다. 둘째 문장이 카드를 cards 폴더에 저장하게 하는 부분이라 빼지 마세요. 파일이 생기면 /paper-card 3으로 memo3 카드를 만들어 보세요. 뒤의 3이 memo3을 가리킵니다. 만든 스킬은 사람마다 조금씩 달라서, 3만으로 안 되면 /paper-card notes/memo3.md처럼 파일 경로를 적어 주세요. 시간이 남으면 /clear로 새 대화를 열고 스킬 이름 없이 「memo2를 카드로 만들어 줘」라고만 해 보세요.\n[출처] Claude Code 공식 문서 「Skills」, 2026-11-29 확인 · 실행 캡처 c2_06_make_skill.txt, c2_07_skill_md.md, c2_08_run_skill.txt, c2_09_card.md(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      this.stepNo = stepPill(el, '3단계');
      this.hd = K.headline(el, '반복하는 절차를 스킬로 만듭니다', { x: 120, y: 214, size: 72 });
      // 확인할 결과: 글이 든 폭을 재서 카드 폭을 정하고 오른쪽 끝에 붙인다
      const RP = 44, RY = 330;
      this.res = K.card(el, { x: 1200, y: RY, w: 600, pad: RP, r: 32, shadow: 2,
        html: `<div style="display:inline-block">${resultHead(28)}<div style="margin-top:16px;font-size:38px;font-weight:750;letter-spacing:-0.04em;line-height:1.38;white-space:nowrap">스킬 파일이 생기고,<br>${mono('cards', 600)} 폴더에<br>카드가 저장됩니다</div></div>` });
      const RW = Math.ceil(this.res.firstChild.getBoundingClientRect().width) + RP * 2 + 8;
      const RX = 1800 - RW;
      css(this.res, { left: RX + 'px', width: RW + 'px' });
      // 순서 세 개(글 폭은 결과 카드 왼쪽 끝 56px 안쪽까지)
      // 셋째 순서: 회색 「선택」 칩 | 두 줄 글(두 줄이 같은 x에서 시작한다)
      const opt = `<span style="flex:none;display:inline-block;margin-top:2px;padding:.08em .6em .12em;border-radius:999px;background:#E3E6EA;color:var(--fg2);font-size:28px;font-weight:700;letter-spacing:0;line-height:1.3">선택</span>`;
      // 터미널 글꼴의 공백(0.6em)이 본문 사이에서 두 칸처럼 넓어 보이므로 명령 안의 낱말 사이를 조금 줄인다
      const cmd = `<span class="mono" style="font-weight:700;white-space:nowrap;word-spacing:-0.22em">/paper-card 3</span>`;
      const CX = 124;
      this.ck = K.checks(el, [
        '아래 요청 두 문장을 그대로 입력합니다',
        `스킬 파일이 생기면 ${cmd} 으로 memo3 카드를 만들어 봅니다`,
        `<div style="display:flex;align-items:flex-start;gap:16px">${opt}<div style="line-height:1.42">${mono('/clear')} 뒤 스킬 이름 없이<br><b>「memo2를 카드로 만들어 줘」</b>라고만 써 봅니다</div></div>`,
      ], { x: CX, y: 346, w: RX - 56 - CX, size: 34, gap: 26, color: 'var(--practice)' });
      // 셋째 순서(선택)의 체크 칸: 채우지 않는 점선 빈 칸
      this.optRow = this.ck.rows[2];
      this.optRow.box.style.borderStyle = 'dashed';
      // 아래쪽 넓은 입력 판. 위치는 y 680에 두고, 위 요소가 더 내려오면 그만큼만 내린다
      const TY = Math.max(680, Math.round(RY + this.res.offsetHeight + 44), Math.round(346 + this.ck.el.offsetHeight + 40));
      this.cd = K.code(el, { x: 120, y: TY, w: 1680, h: 'auto', light: true, size: 46, lines: [
        // 두 줄이 한 번의 입력이므로 한 줄 요소로 친다(줄바꿈 포함)
        '❯ 메모 하나를 요약 카드로 만드는 절차를 paper-card 스킬로 만들어 줘.\n  카드는 cards 폴더에 저장하게 해 줘.',
        { rule: true },
        '❯ /paper-card 3',
      ] });
      this.cd.el.firstChild.style.display = 'none';
      css(this.cd.el, { borderRadius: '40px' });
      css(this.cd.body, { padding: '34px 52px 48px', whiteSpace: 'pre', lineHeight: 1.55 });
      // 첫 줄(두 줄짜리 입력)이 쳐지는 동안 판이 자라지 않도록, 글이 다 들어간 지금의 높이로 고정한다
      this.cd.el.style.height = this.cd.el.offsetHeight + 'px';
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.ck.render(t, 0.55, 0.12);
      this.optRow.fill.style.transform = 'scale(0)';      // 선택 순서는 체크하지 않은 빈 칸으로 둔다
      this.optRow.pth.style.strokeDashoffset = '24';
      this.cd.render(t, 0.6, { y: 60, pause: 0.08 });
      K.rise(this.res, t, 1.15, { from: 0.96, blur: 0 });
    },
  });

  // 7. file-tree · 왼쪽 폴더 구조(새로 생긴 파일에 에이전트 색 점과 옅은 면), 오른쪽 memo3-card.md 문서 카드(c2_09_card.md)
  DECK.slide({
    id: 'c2-lab2-step3-result', title: '3단계 결과 · 스킬 파일과 카드가 생겼습니다', chapter: CH, layout: 'file-tree', theme: 'white',
    notes: '폴더를 보면 .claude/skills/paper-card 아래에 SKILL.md가 생겼고, cards 폴더에 카드가 저장됐습니다. memo3 카드에는 「인용 주의」가 붙었습니다. 메모의 한계에 한 학교 결과라고 적혀 있기 때문입니다. 스킬을 만들 때 클로드가 CLAUDE.md의 규칙을 스킬 안에도 함께 적었습니다. memo2 카드는 마지막 선택 과제까지 해 보신 분에게만 생깁니다.\n[출처] 실행 캡처 c2_06_make_skill.txt, c2_07_skill_md.md, c2_08_run_skill.txt, c2_09_card.md, c2_11_skill_auto.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      this.stepNo = stepPill(el, '3단계 결과', { y: 150, color: 'var(--fg)' });
      this.hd = K.headline(el, '스킬 파일과 카드가 생겼습니다', { x: 120, y: 214, size: 66 });
      const T = [[0, 'lab2/', 'folder'], [1, 'CLAUDE.md', 'file'], [1, '.claude/skills/paper-card/', 'folder'], [2, 'SKILL.md', 'file', 1],
        [1, 'notes/', 'folder'], [2, 'memo1.md', 'file'], [2, 'memo2.md', 'file'], [2, 'memo3.md', 'file'],
        [1, 'cards/', 'folder'], [2, 'memo2-card.md', 'file', 1], [2, 'memo3-card.md', 'file', 1]];
      const X0 = 140, Y0 = 330, DY = 61, IND = 62;
      this.sv = K.svg(el);
      this.rows = T.map(([d, name, ico, fresh], i) => {
        const y = Y0 + i * DY, x = X0 + d * IND;
        const r = K.text(el, `<span style="display:inline-flex;width:44px;justify-content:center;color:${ico === 'folder' ? 'var(--fg)' : 'var(--fg2)'}">${K.icon(ico, { size: 38 })}</span>` +
          `<span class="mono" style="font-weight:${fresh ? 700 : d < 2 && ico === 'folder' ? 700 : 500}">${name}</span>` + (fresh ? `<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:var(--agent);margin-left:6px"></span>` : ''),
          { x, y, size: 34, style: { display: 'flex', alignItems: 'center', gap: '16px', height: '52px', whiteSpace: 'nowrap' } });
        return { r, d, x, y, cx: x + 22, cy: y + 26, fresh };
      });
      // 새로 생긴 파일 뒤의 옅은 면(에이전트 쪽 면 색)
      this.fills = this.rows.filter(r => r.fresh).map(r => {
        const f = K.card(el, { x: r.x - 14, y: r.y - 4, w: r.r.offsetWidth + 34, h: 60, pad: 0, r: 18, shadow: 0, bg: 'var(--agent-soft)' });
        el.insertBefore(f, r.r);
        return f;
      });
      const parentOf = i => { for (let j = i - 1; j >= 0; j--) if (this.rows[j].d < this.rows[i].d) return j; return -1; };
      this.lines = this.rows.map((r, i) => {
        if (!i) return null;
        const p = this.rows[parentOf(i)];
        let prev = null;
        for (let j = i - 1; j > parentOf(i); j--) if (this.rows[j].d === r.d) { prev = this.rows[j]; break; }
        const y0 = prev ? prev.cy : p.cy + 26;
        return K.path(this.sv, `M${p.cx},${y0} V${r.cy - 12} Q${p.cx},${r.cy} ${p.cx + 12},${r.cy} H${r.x - 8}`, { stroke: 'var(--fg3)', width: 3 });
      });
      // memo3-card.md 문서 카드(제목과 네 줄. 가상 예시 안내 줄과 출처 줄은 뺐다)
      this.doc = K.doc(el, { x: 1060, y: 352, w: 740, h: 640, name: 'cards/memo3-card.md', size: 30, nameSize: 28, lines: [
        '# 학부 실험 수업의 데이터 정리 과제와 보고서 오류',
        '',
        '- 질문: 원자료 정리 연습을 먼저 하면 보고서의 계산 오류가 줄어드는가',
        '- 방법: 실험 수업 2개 반(학생 88명), 한 반만 4주 동안 정리 연습',
        '- 결과: 보고서 한 편당 계산 오류가 평균 1.8개에서 0.9개로 줄었다 <b style="color:var(--fg);white-space:nowrap">(인용 주의)</b>',
        '- 한계: 한 학기, 한 학교의 결과다',
      ] });
      this.doc.el.style.height = 'auto';
      css(this.doc.body, { lineHeight: 1.5, color: 'var(--fg)', padding: '24px 36px 30px' });
      css(this.doc.rows[0], { fontSize: '36px', lineHeight: 1.32, letterSpacing: '-0.03em' });
      this.doc.rows.slice(2).forEach(r => css(r, { paddingLeft: '1.05em', textIndent: '-1.05em', marginTop: '10px' }));
      const m = this.rows[10];
      const sv2 = K.svg(el);
      this.ln = K.link(sv2, [m.x + m.r.offsetWidth + 30, m.cy], [1040, 760], { stroke: 'var(--fg3)', width: 4, arrow: true });
    },
    render(t) {
      this.pr.render(t, 0.05);
      K.pop(this.stepNo, t, 0.15);
      this.hd.render(t, 0.25);
      this.rows.forEach((r, i) => {
        const st = 0.5 + i * 0.08;
        K.rise(r.r, t, st, { y: 0, x: -20, blur: 0, dur: 0.45 });
        if (this.lines[i]) this.lines[i].render(t, st - 0.06, 0.3);
      });
      this.fills.forEach((f, i) => K.wipe(f, t, 1.45 + i * 0.1, { dir: 'left', dur: 0.45, r: 18 }));
      this.ln.render(t, 1.75, 0.45);
      this.doc.render(t, 1.85, { y: 40, each: 0.07 });
    },
  });

  // 8. table · 두 열 표(증상 / 해 볼 것) 네 행을 흰 카드 두 장에 나눠 담는다. 제목의 앞말과 뒷말이 카드 한 장씩에 대응한다:
  //    위 카드 = 「막히면 파일부터 보고」(해 볼 것 앞에 파일 표식), 아래 카드 = 「낯선 창 두 개는 그대로 진행」(해 볼 것 앞에 통과 표식).
  //    머리 행(증상 / 해 볼 것)은 위 카드 위에 한 번만 두고, 카드 안에는 가로 구분선만 둔다. 키 칩은 다른 실습 장과 같은 26px
  DECK.slide({
    id: 'c2-lab2-trouble', title: '막히면 파일부터 보고, 낯선 창 두 개는 그대로 진행합니다', chapter: CH, layout: 'table', theme: 'paper',
    notes: '이 실습에서 자주 막히는 곳입니다. 스킬을 부를 수 없으면 파일이 정해진 폴더에 있는지 보세요. 이 실습에서는 폴더 이름과 스킬 이름이 paper-card로 같습니다. 규칙이 지켜지지 않으면 /memory로 CLAUDE.md를 열어 규칙이 실제로 들어갔는지 확인합니다. 나머지 두 화면은 정상이니 그대로 진행하면 됩니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」·「Skills」, 2026-11-29 확인 · 실행 캡처 c2_02_init.txt, c2_06_make_skill.txt, c2_07_skill_md.md, c2_14_add_rules.txt(Claude Code v2.1.332), 2026-11-29',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      // 제목은 한 줄(표에 세로 공간을 남긴다). 1680px를 넘으면 2px씩 줄인다
      this.hd = K.headline(el, '막히면 파일부터 보고, 낯선 창 두 개는 그대로 진행합니다', { x: 120, y: 150, size: 72, style: { whiteSpace: 'nowrap' } });
      for (let hs = 72; this.hd.el.offsetWidth > 1680 && hs > 62; ) { hs -= 2; this.hd.el.style.fontSize = hs + 'px'; }
      // 열: 증상(x 164, 폭 684 — 가장 긴 화면 문구 칩이 들어가는 폭) | 표식(x 868) + 해 볼 것(x 924, 폭 840 — 경로 한 줄이 「스킬 파일이」와 같은 줄에 들어가는 폭)
      const X = 120, W = 1680, C1 = 44, C2 = 804, LEAD = 56, PADY = 28, GAP = 24;
      const HY = 150 + this.hd.el.offsetHeight + 40;
      this.head = [K.text(el, '증상', { x: X + C1, y: HY, size: 26, weight: 700, color: 'var(--fg2)' }), K.text(el, '해 볼 것', { x: X + C2 - LEAD, y: HY, size: 26, weight: 700, color: 'var(--fg2)' })];
      // 해 볼 것 앞의 표식: 파일을 볼 행은 파일 아이콘(옅은 회색 네모), 그대로 진행할 행은 통과 표식(초록 원)
      const lead = kind => kind === 'ok'
        ? `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;background:var(--ok);margin-top:4px">${K.icon('check', { size: 28, color: '#FFFFFF', stroke: 3 })}</span>`
        : `<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:var(--bubble);margin-top:4px">${K.icon('file', { size: 28, color: 'var(--fg)' })}</span>`;
      const act = (kind, html) => `<div style="display:flex;align-items:flex-start;gap:${LEAD - 42}px">${lead(kind)}<div>${html}</div></div>`;
      const groups = [
        { kind: 'file', rows: [
          [`${scr('/paper-card')} 를 쳐도 없다고 나온다`, `스킬 파일이 ${mono('.claude/skills/paper-card/SKILL.md', 600)}<br>위치에 있는지 확인합니다`],
          ['새 대화에서 규칙대로 답하지 않는다', `${scr('/memory')} 로 ${mono('CLAUDE.md', 600)}를 열어<br><b>「## 내 규칙」</b>이 들어갔는지 봅니다`],
        ] },
        { kind: 'ok', rows: [
          [`${scr('Teach auto mode about your environment?', 28)}<br>창이 뜬다`, `${key('↓', 26, 56)} 키로 ${mono('2. Not now', 600)} 에 옮기고 ${key('Enter', 26)},<br>그대로 계속합니다`],
          [`붙여 넣은 글이 ${scr('[Pasted text #1 +3 lines]', 28)}<br>처럼 줄여 보인다`, `정상입니다. 그대로 ${key('Enter', 26)}를 누릅니다`],
        ] },
      ];
      let y = HY + 50;
      this.groups = groups.map((g, gi) => {
        const card = K.card(el, { x: X, y, w: W, h: 100, pad: 0, r: 36, shadow: gi ? 1 : 2, bg: '#FFFFFF' });
        const y0 = y;
        let ry = y + PADY;
        const rows = g.rows.map(([a, b], i) => {
          let rule = null;
          if (i) {
            rule = h('div', 'rule', el);
            css(rule, { left: X + 40 + 'px', top: ry - PADY + 'px', width: W - 80 + 'px', transformOrigin: '0 50%' });
          }
          const ca = K.text(el, a, { x: X + C1, y: ry, w: C2 - LEAD - C1 - 20, size: 34, weight: 750, lh: 1.5, ls: -0.03 });
          const cb = K.text(el, act(g.kind, b), { x: X + C2 - LEAD, y: ry, w: W - C2 - 36 + LEAD, size: 32, weight: 550, lh: 1.55, ls: -0.025 });
          ry += Math.max(ca.offsetHeight, cb.offsetHeight) + PADY * 2;
          return { rule, ca, cb };
        });
        card.style.height = (ry - PADY - y0) + 'px';   // 마지막 행 아래 여백은 PADY 하나
        y = ry - PADY + GAP;
        return { card, rows };
      });
    },
    render(t) {
      this.pr.render(t, 0.05);
      this.hd.render(t, 0.1);
      this.head.forEach((e, i) => K.rise(e, t, 0.55 + i * 0.05, { y: 12, blur: 0 }));
      // 위 카드(파일부터 보기) → 0.55초 뒤 아래 카드(그대로 진행). 카드마다 행이 위에서부터 차례로
      this.groups.forEach((g, gi) => {
        const st = 0.5 + gi * 0.6;
        K.rise(g.card, t, st, { from: 0.97, blur: 0, y: 36 });
        g.rows.forEach((r, i) => {
          const rs = st + 0.18 + i * 0.18;
          if (r.rule) r.rule.style.transform = `scaleX(${prog(t, rs - 0.06, 0.5, ease.swift).toFixed(4)})`;
          K.rise(r.ca, t, rs, { y: 18 });
          K.rise(r.cb, t, rs + 0.06, { y: 18 });
        });
      });
    },
  });

  // 9. grid-cards · 두 열: 왼쪽 열 사람 색 네모 + 「CLAUDE.md에 적을 것」 아래 규칙 카드 세 장, 오른쪽 열 에이전트 색 원 + 「스킬 후보 · 하나부터」 아래
  //    이 실습에서 만든 「논문 카드 만들기」를 크게(아이콘 원 100px, 이름 52px, 세로 구성), 나머지 두 후보를 그 아래 작게(이름 46px). 두 열의 바닥을 맞춘다.
  //    제목은 두 열 아래에 결론 줄로 둔다. 앞의 3단계·3단계 결과·진행되지 않을 때가 모두 「왼쪽 위 제목 + 아래 내용」이라
  //    이 장까지 같으면 그 구성이 네 장 이어진다(concept.md 7절: 세 장까지). 말할 내용도 두 열을 설명한 뒤 이 문장으로 끝난다
  DECK.slide({
    id: 'c2-lab2-apply', title: '처음에는 규칙 세 줄과 스킬 하나면 충분합니다', chapter: CH, layout: 'grid-cards', theme: 'sky',
    notes: '여러분 폴더에서는 이렇게 나눠 보세요. 인용 형식이나 용어 표기처럼 매번 하는 설명은 CLAUDE.md에 적습니다. 매번 같은 순서로 하는 일은 스킬로 만드는데, 처음에는 실습에서 만든 논문 카드처럼 하나부터 시작하세요. 실험 기록 정리나 강의 공지 쓰기는 그다음 후보입니다. 처음에는 규칙 세 줄, 스킬 하나면 충분합니다.',
    setup(el) {
      this.pr = K.practice(el, LAB2);
      const L = { x: 120, w: 930 }, R = { x: 1110, w: 690 };
      const HY = 152, CY = 268, GAP = 24;
      const BIG = 272, SMALL = 128;                       // 오른쪽: 큰 카드 1 + 작은 카드 2
      const RH = BIG + GAP + SMALL + GAP + SMALL;         // 오른쪽 열 높이 = 왼쪽 열 높이
      const LH = Math.round((RH - GAP * 2) / 3);
      const head = (c, kind, label) => {
        const mk = h('div', 'a', el);
        css(mk, { left: c.x + 'px', top: HY + 8 + 'px', width: '46px', height: '46px', borderRadius: kind === 'human' ? '13px' : '50%', background: `var(--${kind})` });
        const lab = K.text(el, label, { x: c.x + 68, y: HY - 2, size: 50, weight: 800, ls: -0.04, style: { whiteSpace: 'nowrap' } });
        // 머리띠: 열 폭 가득한 색 띠(왼쪽에서 그어진다)
        const band = h('div', 'a', el);
        css(band, { left: c.x + 'px', top: HY + 80 + 'px', width: c.w + 'px', height: '12px', borderRadius: '6px', background: `var(--${kind})`, transformOrigin: '0 50%' });
        return { mk, lab, band };
      };
      // 왼쪽 열: 규칙 세 줄(같은 크기 카드 세 장)
      this.left = head(L, 'human', 'CLAUDE.md에 적을 것');
      this.left.cards = ['「인용은 APA 7판으로」', '「통계 용어는 학회 용어집 표기를 따른다」', '「표는 마크다운으로」'].map((txt, i) =>
        K.card(el, { x: L.x, y: CY + i * (LH + GAP), w: L.w, h: LH, pad: 0, r: 30, shadow: 1, bg: '#FFFFFF',
          html: `<div style="height:100%;display:flex;align-items:center;padding:0 44px;font-size:42px;font-weight:750;letter-spacing:-0.04em;white-space:nowrap">${txt}</div>` }));
      // 오른쪽 열: 이 실습에서 만든 논문 카드 만들기를 크게, 나머지 두 후보를 작게
      this.right = head(R, 'agent', '스킬 후보 · 하나부터');
      this.big = K.card(el, { x: R.x, y: CY, w: R.w, h: BIG, pad: 0, r: 36, shadow: 2, bg: '#FFFFFF',
        html: `<div style="height:100%;display:flex;flex-direction:column;justify-content:center;gap:26px;padding:0 48px">` +
          `${badge('book', { size: 100, bg: 'var(--agent)', color: '#FFFFFF', shadow: false })}` +
          `<span style="font-size:52px;font-weight:800;letter-spacing:-0.04em;line-height:1.15;white-space:nowrap">논문 카드 만들기</span></div>` });
      this.small = [['실험 기록 정리', 'table'], ['강의 공지 쓰기', 'edit']].map(([txt, ico], i) =>
        K.card(el, { x: R.x, y: CY + BIG + GAP + i * (SMALL + GAP), w: R.w, h: SMALL, pad: 0, r: 28, shadow: 1, bg: '#FFFFFF',
          html: `<div style="height:100%;display:flex;align-items:center;gap:26px;padding:0 36px">${badge(ico, { size: 72, bg: 'var(--agent-soft)', color: 'var(--agent-text)', shadow: false })}` +
            `<span style="font-size:46px;font-weight:800;letter-spacing:-0.04em;white-space:nowrap">${txt}</span></div>` }));
      // 결론 줄: 두 열 아래
      this.hd = K.headline(el, '처음에는 규칙 세 줄과 스킬 하나면 충분합니다', { x: 120, y: CY + RH + 44, size: 80 });
    },
    render(t) {
      this.pr.render(t, 0.05);
      const col = (g, st) => {
        K.pop(g.mk, t, st);
        K.rise(g.lab, t, st + 0.05, { y: 20 });
        g.band.style.transform = `scaleX(${prog(t, st + 0.1, 0.5, ease.swift).toFixed(4)})`;
      };
      // 왼쪽 열 → 오른쪽 열(큰 카드 → 작은 카드 둘) → 결론 줄
      col(this.left, 0.25);
      this.left.cards.forEach((c, i) => K.rise(c, t, 0.45 + i * 0.08, { from: 0.97, blur: 0, y: 36 }));
      col(this.right, 0.85);
      K.rise(this.big, t, 1.05, { from: 0.94, blur: 0, y: 40 });
      this.small.forEach((c, i) => K.rise(c, t, 1.25 + i * 0.08, { from: 0.97, blur: 0, y: 30 }));
      this.hd.render(t, 1.65);
    },
  });

  // 10. statement · 두 문장을 한 줄씩, 두 줄로 화면 폭을 채운다. 줄마다 앞말(보조색, 작게)과 뒷말(크게)을 같은 기준선에 두고,
  //     앞말을 오른쪽 정렬해 두 줄의 뒷말이 같은 x에서 시작하게 한다(「설명 ↔ 절차」, 「CLAUDE.md ↔ 스킬」이 위아래로 맞선다).
  //     앞말 안의 「설명」·「절차」만 본문색으로 진하게. 「CLAUDE.md」와 「스킬」은 모두 사람 색(둘 다 사람이 적어 두는 파일이다). 이미지·카드 없음
  DECK.slide({
    id: 'c2-answer', title: '매번 하는 설명은 CLAUDE.md에, 매번 하는 절차는 스킬에 적습니다', chapter: CH, layout: 'statement', theme: 'paper',
    notes: '2장의 질문에 답하면 이렇습니다. 같은 설명을 매번 할 필요는 없습니다. 매번 하는 설명은 CLAUDE.md에, 매번 같은 순서로 하는 일은 스킬에 적어 두면 새 대화에서도 그대로 씁니다. 그런데 클로드가 「다 했습니다」라고 할 때, 그 결과가 맞는지는 어떻게 알 수 있을까요? 3장에서 보겠습니다.\n[출처] Claude Code 공식 문서 「How Claude remembers your project」·「Skills」, 2026-11-29 확인',
    setup(el) {
      let PS = 84, BS = 156;                     // 앞말·뒷말 글자 크기의 출발값. 두 줄이 X0~XMAX 폭을 채우도록 같은 비율로 키우거나 줄인다
      const X0 = 104, XMAX = 1800, GAP = 0.3;     // 왼쪽 끝, 오른쪽 끝, 앞말과 뒷말 사이(뒷말 글자 크기의 배수)
      const word = w => `<span style="color:var(--fg)">${w}</span>`;
      this.pre = [`매번 하는 ${word('설명')}은`, `매번 하는 ${word('절차')}는`].map(s =>
        K.headline(el, s, { x: 0, y: 0, size: PS, color: 'var(--fg2)', style: { whiteSpace: 'nowrap', fontWeight: 750 } }));
      this.main = ['<b class="t-human">CLAUDE.md</b>에,', '<b class="t-human">스킬</b>에 적습니다'].map(s =>
        K.headline(el, s, { x: 0, y: 0, size: BS, style: { whiteSpace: 'nowrap' } }));
      // 기준선: 글자 맨 끝에 높이 0인 인라인 블록을 붙여 그 위치를 잰다
      const base = hl => { const m = h('span', '', hl.el); css(m, { display: 'inline-block', width: '0px', height: '0px' }); const b = m.offsetTop; m.remove(); return b; };
      const fit = () => {
        const pw = this.pre.map(p => p.el.offsetWidth), mw = this.main.map(m => m.el.offsetWidth);
        return { pw, mw, W: Math.max(...pw), total: Math.max(...pw) + GAP * BS + Math.max(...mw) };
      };
      let m = fit();
      const k = Math.min((XMAX - X0) / m.total, 196 / BS);   // 뒷말은 한 문장 크기 상한(200px) 안에서
      if (Math.abs(k - 1) > 0.01) {
        PS = Math.floor(PS * k); BS = Math.floor(BS * k);
        this.pre.forEach(p => { p.el.style.fontSize = PS + 'px'; });
        this.main.forEach(q => { q.el.style.fontSize = BS + 'px'; });
        m = fit();
      }
      const MX = Math.round(X0 + m.W + GAP * BS);
      // 두 줄을 화면 높이 가운데보다 조금 위에(줄 간격 = 뒷말 크기의 1.62배)
      const lineH = this.main[0].el.offsetHeight, pitch = Math.round(BS * 1.62);
      const top0 = Math.round(522 - (pitch + lineH) / 2);
      this.main.forEach((q, i) => {
        const y = top0 + i * pitch;
        css(q.el, { left: MX + 'px', top: y + 'px' });
        const p = this.pre[i];
        css(p.el, { left: Math.round(X0 + m.W - m.pw[i]) + 'px', top: Math.round(y + base(q) - base(p)) + 'px' });
      });
    },
    render(t) {
      // 줄마다 앞말이 먼저, 뒷말이 0.3초 뒤에. 둘째 줄은 첫 줄보다 0.8초 늦게
      this.pre.forEach((p, i) => p.render(t, 0.1 + i * 0.8));
      this.main.forEach((q, i) => q.render(t, 0.4 + i * 0.8));
    },
  });
})();
