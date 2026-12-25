// ─────────────────────────────────────────────
// 🚇 하노이·호치민 지하철 노선도 (도시 안내 화면 city.html에서 사용)
// 굵은 실선 = 지금 탈 수 있는 노선 / 점선 = 공사 중(개통 목표 연도)
// 위치는 보기 쉽게 단순화한 그림이에요. 2026년 12월 언론·운영사 발표 기준
// 노선이 개통하면 open: true 로 바꾸고 when 을 고치면 실선으로 바뀌어요
// ─────────────────────────────────────────────
(function () {
  // 역: [한글, 베트남어] — 점의 위치는 시작점(from)에서 step만큼씩 이동
  const run = (list, from, step) => list.map(([ko, vi], i) => ({ ko, vi, x: from[0] + step[0] * i, y: from[1] + step[1] * i }));

  const HN3 = run([['뇬', 'Nhổn'], ['민카이', 'Minh Khai'], ['푸지엔', 'Phú Diễn'], ['꺼우지엔', 'Cầu Diễn'], ['레득토', 'Lê Đức Thọ'],
    ['국립대', 'Đại học Quốc gia'], ['쭈아하', 'Chùa Hà'], ['꺼우저이', 'Cầu Giấy']], [24, 112], [19, 18]);
  const HN3U = [{ ko: '낌마', vi: 'Kim Mã', x: 182, y: 256 }, { ko: '깟린', vi: 'Cát Linh', x: 212, y: 268 },
    { ko: '반미에우', vi: 'Văn Miếu', x: 250, y: 268 }, { ko: '하노이역', vi: 'Ga Hà Nội', x: 296, y: 268 }];
  const HN2A = run([['깟린', 'Cát Linh'], ['라타인', 'La Thành'], ['타이하', 'Thái Hà'], ['랑', 'Láng'], ['트엉딘', 'Thượng Đình'], ['바인다이3', 'Vành Đai 3'],
    ['풍코앙', 'Phùng Khoang'], ['반꽌', 'Văn Quán'], ['하동', 'Hà Đông'], ['라케', 'La Khê'], ['반케', 'Văn Khê'], ['옌응이아', 'Yên Nghĩa']], [212, 268], [-12, 18]);
  const HC1 = run([['벤탄', 'Bến Thành'], ['오페라하우스', 'Nhà hát Thành phố'], ['바선', 'Ba Son'], ['반타인 공원', 'Công viên Văn Thánh'], ['떤깡', 'Tân Cảng'],
    ['타오디엔', 'Thảo Điền'], ['안푸', 'An Phú'], ['락찌엑', 'Rạch Chiếc'], ['프억롱', 'Phước Long'], ['빈타이', 'Bình Thái'], ['투득', 'Thủ Đức'],
    ['하이테크파크', 'Khu Công nghệ cao'], ['국립대', 'Đại học Quốc gia'], ['수오이띠엔', 'Bến xe Suối Tiên']], [168, 330], [9, -22]);
  const HC2 = run([['벤탄', 'Bến Thành'], ['따오단', 'Tao Đàn'], ['전쭈', 'Dân Chủ'], ['호아흥', 'Hòa Hưng'], ['레티리엥', 'Lê Thị Riêng'], ['팜반하이', 'Phạm Văn Hai'],
    ['바이히엔', 'Bảy Hiền'], ['응우옌홍다오', 'Nguyễn Hồng Đào'], ['바꾸에오', 'Bà Quẹo'], ['팜반박', 'Phạm Văn Bạch'], ['떤빈', 'Tân Bình']], [168, 330], [-9, -22]);

  const METRO = {
    hanoi: {
      h: 500, river: 'M60,-10 Q130,70 215,95 T328,225 T330,510',
      info: '운행 05:30~22:00 · 출퇴근 6분, 낮 10분, 저녁·주말 10~15분 간격',
      lines: [
        { no: '2A', c: '#2f9e44', open: true, name: '깟린 ↔ 옌응이아(하동)', when: '운행 중', sub: '12개 역 · 13km · 약 22분', st: HN2A, side: 'L' },
        { no: '3', c: '#e8590c', open: true, name: '뇬 ↔ 꺼우저이', when: '운행 중', sub: '지상 구간 8개 역 · 약 14분', st: HN3, side: 'R' },
        { no: '3', c: '#e8590c', name: '꺼우저이 ↔ 하노이역', when: '2027년 말', sub: '지하 구간 4개 역 · 깟린에서 2A호선 환승', st: [HN3[7], ...HN3U], side: 'T' },
        { no: '2', c: '#1c7ed6', name: '노이바이 공항 ↔ 쩐흥다오 ↔ 흥브엉 경기장', when: '2030년 목표', sub: '약 56km · 공항과 도심 연결', d: 'M150,24 V70 L190,110 L310,230 V312 L282,340 H164 L200,376 V478', at: [150, 48] },
        { no: '5', c: '#ae3ec9', name: '반까오 ↔ 호아락', when: '2030년 목표', sub: '약 39km · 호아락 하이테크단지 연결', d: 'M182,212 V256 L160,290 H14', at: [60, 290] },
        { no: '1', c: '#c2255c', name: '노이바이 공항 ↔ 하노이역 ↔ 응옥호이', when: '2030년 목표', sub: '약 81km · 국철 구간 남북 연결', d: 'M150,24 H270 L296,50 V478', at: [296, 90] },
        { no: '8', c: '#0c8599', name: '호아락 ↔ 마이직 ↔ 즈엉싸', when: '2030년 목표', sub: '약 91km · 3번 순환도로를 따라 동서 연결', d: 'M14,232 H100 L119,202 V326 L151,358 H346', at: [54, 232] },
        { no: '10', c: '#e67700', name: '꼬로아 ↔ 보찌꽁 ↔ 타임시티', when: '2030년 목표', sub: '약 43km', d: 'M236,46 L160,122 V222 L140,242 V292 L236,388 H308', at: [204, 78] },
        { no: '14', c: '#5f3dc4', name: '탕롱대교 ↔ 홍하 ↔ 오션파크', when: '2030년 목표', sub: '약 32km · 홍강을 따라 이동', d: 'M96,68 L214,124 L352,262 V318', at: [116, 78] },
      ],
      marks: [['✈️ 노이바이 공항', 150, 13, 'middle'], ['반까오', 188, 210, 'start'], ['호아락', 8, 306, 'start'], ['흥브엉 경기장', 194, 493, 'middle'], ['응옥호이', 302, 493, 'middle'], ['오션파크', 356, 334, 'end']],
      note: '하노이는 2045년까지 18개 노선(979km)을 계획하고 있어요.',
    },
    hcmc: {
      h: 500, river: 'M165,-10 C140,90 160,200 205,230 C265,268 200,330 240,385 C270,430 330,440 345,510',
      info: '운행 05:00~22:00 · 편도 약 6,000~20,000동 · 1일권 40,000동',
      lines: [
        { no: '1', c: '#e03131', open: true, name: '벤탄 ↔ 수오이띠엔', when: '운행 중', sub: '14개 역 · 19.7km', st: HC1, side: 'R' },
        { no: '2', c: '#7048e8', name: '벤탄 ↔ 탐르엉', when: '2030년 말 목표', sub: '11개 역 · 11.3km · 2026년 1월 착공', st: HC2, side: 'L' },
        { no: '2', c: '#7048e8', name: '벤탄 ↔ 투티엠', when: '2030년 목표', sub: '사이공강 아래로 통과 · 2026년 4월 착공', d: 'M168,330 L200,362 H318', at: [292, 362] },
        { no: '껀저', c: '#0c8599', name: '벤탄 ↔ 껀저', when: '2029년 목표', sub: '54km 고속철도 · 약 13분', d: 'M168,330 V420 L206,458 H300', at: [168, 392] },
      ],
      marks: [['투티엠', 318, 380, 'middle'], ['껀저 (바다)', 300, 476, 'middle'], ['탐르엉 차량기지 방면', 8, 98, 'start']],
      note: '3~11호선과 빈즈엉·롱타인 공항 연장은 아직 계획 단계예요.',
    },
  };

  window.renderMetro = (id) => {
    const card = document.getElementById('metro'), m = METRO[id];
    if (!card || !m) return;
    const map = (s) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s);
    const path = (l) => l.d || 'M' + l.st.map((s) => `${s.x},${s.y}`).join('L');
    const lab = (l, s) => {
      const [x, y, a] = s === HN3[7] ? [s.x - 8, s.y + 11, 'end'] : l.side === 'L' ? [s.x - 9, s.y + 1, 'end'] : l.side === 'R' ? [s.x + 8, s.y - 1, 'start'] : [s.x, s.y - 11, 'middle'];
      return `<text x="${x}" y="${y}" text-anchor="${a}"${l.open ? ' class="on"' : ''}>${s.ko}</text>`;
    };
    // 공사 중인 노선을 먼저 깔고, 운행 중인 노선을 그 위에
    const order = m.lines.map((l, i) => [l, i]).sort((a, b) => !!a[0].open - !!b[0].open);
    const seen = new Set();
    const svg = order.map(([l, i]) => {
      const st = (l.st || []).filter((s) => !(l.st !== HN3 && s === HN3[7]));
      const dots = st.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${l.open ? 4.6 : 3.4}" fill="#fff" stroke="${l.c}" stroke-width="${l.open ? 2.6 : 1.8}"/>`).join('');
      const names = st.filter((s) => { const k = `${s.x},${s.y}`; if (seen.has(k)) return false; seen.add(k); return true; }).map((s) => lab(l, s)).join('');
      const w = /[가-힣]/.test(l.no) ? 28 : 16;
      const badge = l.at ? `<rect x="${l.at[0] - w / 2}" y="${l.at[1] - 8}" width="${w}" height="16" rx="8" fill="${l.c}"/><text class="no" x="${l.at[0]}" y="${l.at[1] + 3.8}" text-anchor="middle">${l.no}</text>` : '';
      return `<g class="ml ${l.open ? 'open' : 'plan'}" data-l="${i}"><path d="${path(l)}" stroke="${l.c}"/>${dots}${names}${badge}</g>`;
    }).join('');
    const row = ([l, i]) => `<li><button type="button" data-l="${i}" aria-pressed="false"><b class="mn" style="background:${l.c}">${l.no}</b><span><b>${l.name}</b><small>${l.sub}</small></span><em class="${l.open ? 'on' : ''}">${l.when}</em></button></li>`;
    const all = m.lines.map((l, i) => [l, i]);
    const stations = m.lines.filter((l) => l.open).map((l) => `<details><summary>${l.no}호선 역 ${l.st.length}곳 지도에서 찾기</summary><div class="chips">${
      l.st.map((s) => `<a href="${map('Ga ' + s.vi + ' metro ' + (id === 'hanoi' ? 'Hà Nội' : 'TP. Hồ Chí Minh'))}" target="_blank" rel="noopener">${s.ko}</a>`).join('')}</div></details>`).join('');
    card.innerHTML = `<h2>🚇 지하철 노선도</h2>
      <div class="m-key"><span><i></i>지금 운행 중</span><span><i class="p"></i>공사 중</span></div>
      <svg class="m-map" viewBox="0 0 360 ${m.h}" role="img" aria-label="지하철 노선도: 실선은 운행 중, 점선은 공사 중"><path class="river" d="${m.river}"/>${svg}
        ${m.marks.map(([t, x, y, a]) => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`).join('')}</svg>
      <p class="meta">노선을 누르면 그 노선만 진하게 보여요</p>
      <h3>지금 탈 수 있어요</h3><ul class="m-list">${all.filter(([l]) => l.open).map(row).join('')}</ul><p class="meta">${m.info}</p>${stations}
      <h3>지어지고 있어요</h3><ul class="m-list">${all.filter(([l]) => !l.open).map(row).join('')}</ul>
      <p class="meta">${m.note} 개통 시기는 바뀔 수 있어요. 위치는 단순화한 그림이에요. (2026년 12월 기준)</p>`;
    card.hidden = false;
    let picked = null;
    card.addEventListener('click', (e) => {
      const t = e.target.closest('[data-l]');
      if (!t) return;
      picked = picked === t.dataset.l ? null : t.dataset.l;
      card.querySelector('.m-map').classList.toggle('pick', picked !== null);
      card.querySelectorAll('.ml').forEach((g) => g.classList.toggle('sel', g.dataset.l === picked));
      card.querySelectorAll('.m-list button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === picked));
      if (t.tagName === 'BUTTON' && picked !== null) card.querySelector('.m-map').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    if (location.hash === '#metro') requestAnimationFrame(() => card.scrollIntoView({ block: 'start' }));
  };
})();
