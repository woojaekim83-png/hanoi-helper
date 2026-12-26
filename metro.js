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

  // 주요 지명: [이름, 가장 가까운 운행 중인 역(null이면 근처에 역 없음), 역까지 직선거리 km, 노선도 위 표지 위치 [x, y, 표지 글자] ]
  // 거리는 OpenStreetMap의 역·건물 좌표로 계산(2026년 12월). 앞쪽 8곳은 바로 보이고 나머지는 '더 보기' 안에 들어가요
  // 새 노선이 개통하면 가까운 역이 바뀌는 곳(호안끼엠·서호·공항 등)을 고쳐 주세요
  const PLACES = {
    hanoi: [
      ['미딩 (한인타운)', '레득토', 0.8, [44, 208, '미딩']],
      ['랜드마크72', '국립대', 2.1, [82, 262, '랜드마크72']],
      ['호안끼엠 · 구시가지', '깟린', 2.5, [266, 232, '호안끼엠']],
      ['서호 (떠이호)', '깟린', 3.1, [204, 166, '서호']],
      ['노이바이 공항', null],
      ['롯데센터', '꺼우저이', 1.0],
      ['호치민 묘 · 바딘광장', '깟린', 1.0, [250, 205, '호치민 묘']],
      ['쭝화 (한인 밀집지)', '랑', 1.3, [112, 312, '쭝화']],
      ['스타레이크 · 한국대사관', '쭈아하', 3.6, [148, 134, '스타레이크']],
      ['롯데몰 웨스트레이크', '쭈아하', 4.9],
      ['미딩 경기장', '레득토', 2.0],
      ['미딩 버스터미널', '국립대', 1.1],
      ['인도차이나 플라자', '국립대', 0.1],
      ['민속학 박물관', '쭈아하', 0.7],
      ['문묘 (반미에우)', '깟린', 0.7],
      ['하노이역 (기차역)', '깟린', 1.4],
      ['로얄시티', '트엉딘', 0.4, [222, 327, '로얄시티']],
      ['이온몰 하동', '하동', 3.3],
      ['타임시티', '라타인', 5.3],
      ['이온몰 롱비엔', '깟린', 7.4],
    ],
    hcmc: [
      ['벤탄시장', '벤탄', 0.2, [118, 350, '벤탄시장']],
      ['응우옌후에 거리', '오페라하우스', 0.2, [300, 296, '응우옌후에 거리']],
      ['랜드마크81', '떤깡', 0.3, [306, 252, '랜드마크81']],
      ['떤선녓 공항', '벤탄', 5.6, [150, 152, '✈️ 떤선녓 공항']],
      ['푸미흥 (한인타운)', '벤탄', 4.5, [222, 428, '푸미흥(7군)']],
      ['타오디엔 (외국인 거주지)', '타오디엔', 0.1],
      ['노트르담 성당 · 중앙우체국', '오페라하우스', 0.6],
      ['부이비엔 여행자거리', '벤탄', 0.5],
      ['통일궁', '벤탄', 0.7],
      ['전쟁박물관', '벤탄', 1.0],
      ['비텍스코 타워', '오페라하우스', 0.5],
      ['동물원 · 식물원', '바선', 0.7],
      ['빈컴 메가몰 타오디엔', '안푸', 0.2],
      ['쩌런 (차이나타운)', '벤탄', 5.4, [84, 392, '쩌런']],
      ['롯데마트 7군', '벤탄', 3.3],
      ['수오이띠엔 테마파크', '국립대', 0.1, [196, 64, '수오이띠엔 파크']],
      ['미엔동 신버스터미널', '수오이띠엔', 0.2, [212, 28, '미엔동 버스터미널']],
    ],
  };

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
    // 주요 지명: 노란 표지 + 가장 가까운 역까지 점선
    const opens = m.lines.map((l, i) => [l, i]).filter(([l]) => l.open);
    const places = PLACES[id].map(([name, ko, km, pin], i) => {
      const hit = opens.find(([l]) => l.st.some((s) => s.ko === ko));
      return { name, ko, km, pin, i, line: hit && hit[0], li: hit ? hit[1] : -1, st: hit && hit[0].st.find((s) => s.ko === ko) };
    });
    const pinned = places.filter((p) => p.pin);
    const textW = (t) => [...t].reduce((w, ch) => w + (/[가-힣]/.test(ch) ? 10.3 : ch === '\uFE0F' ? 0 : /[ ()]/.test(ch) ? 3.6 : ch > '\u2000' ? 13 : 6.4), 0) + 10;
    const links = pinned.map((p) => `<path class="pl-link" data-p="${p.i}" data-on="${p.li}" d="M${p.pin[0]},${p.pin[1]}L${p.st.x},${p.st.y}"/>`).join('');
    const pins = pinned.map((p) => {
      const [x, y, t] = p.pin, w = textW(t);
      return `<g class="pl" data-p="${p.i}" data-on="${p.li}"><rect x="${x - w / 2}" y="${y - 8.5}" width="${w}" height="17" rx="4"/><text x="${x}" y="${y + 3.8}" text-anchor="middle">${t}</text></g>`;
    }).join('');
    // 직선 1km 이내면 걷는 시간(돌아가는 길을 감안해 1km당 약 17분), 그보다 멀면 거리
    const far = (p) => p.km <= 1 ? `걸어서 ${Math.max(1, Math.round(p.km * 17))}분` : `역에서 ${p.km}km`;
    const placeRow = (p) => `<li><button type="button" data-p="${p.i}" aria-pressed="false"><b>${p.name}</b>${p.st
      ? `<span class="ps"><i style="background:${p.line.c}">${p.line.no}</i>${p.ko}역</span><em class="${p.km <= 1 ? 'on' : ''}">${far(p)}</em>`
      : '<span class="ps">지하철 없음</span><em>택시·버스</em>'}</button></li>`;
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
      <div class="m-key"><span><i></i>지금 운행 중</span><span><i class="p"></i>공사 중</span><span><i class="s"></i>주요 지명</span></div>
      <svg class="m-map" viewBox="0 0 360 ${m.h}" role="img" aria-label="지하철 노선도: 실선은 운행 중, 점선은 공사 중"><path class="river" d="${m.river}"/>${id === 'hanoi' ? '<ellipse class="lake" cx="204" cy="166" rx="25" ry="17"/>' : ''}${links}${svg}
        ${m.marks.map(([t, x, y, a]) => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`).join('')}${pins}</svg>
      <p class="meta">노선이나 지명을 누르면 그것만 진하게 보여요</p>
      <h3>📍 여기는 어느 역 근처?</h3><ul class="p-list">${places.slice(0, 8).map(placeRow).join('')}</ul>
      <details class="p-more"><summary>다른 지명 ${places.length - 8}곳 더 보기</summary><ul class="p-list">${places.slice(8).map(placeRow).join('')}</ul></details>
      <p class="meta">지금 운행 중인 역 가운데 가장 가까운 곳이에요. 거리는 직선 기준이고 걷는 시간은 어림값이에요.</p>
      <h3>지금 탈 수 있어요</h3><ul class="m-list">${all.filter(([l]) => l.open).map(row).join('')}</ul><p class="meta">${m.info}</p>${stations}
      <h3>지어지고 있어요</h3><ul class="m-list">${all.filter(([l]) => !l.open).map(row).join('')}</ul>
      <p class="meta">${m.note} 개통 시기는 바뀔 수 있어요. 위치는 단순화한 그림이에요. (2026년 12월 기준)</p>`;
    card.hidden = false;
    let picked = null; // 'l0' = 노선, 'p3' = 지명
    const svgEl = card.querySelector('.m-map');
    card.addEventListener('click', (e) => {
      const t = e.target.closest('[data-l], [data-p]');
      if (!t) return;
      const key = t.dataset.p !== undefined ? 'p' + t.dataset.p : 'l' + t.dataset.l;
      picked = picked === key ? null : key;
      const place = picked && picked[0] === 'p' ? places[+picked.slice(1)] : null;
      const line = place ? String(place.li) : picked && picked.slice(1);
      svgEl.classList.toggle('pick', picked !== null && !(place && !place.st)); // 근처에 역이 없는 곳은 노선도를 흐리게 하지 않음
      card.querySelectorAll('.ml').forEach((g) => g.classList.toggle('sel', g.dataset.l === line));
      card.querySelectorAll('.pl, .pl-link').forEach((g) => g.classList.toggle('sel', place ? +g.dataset.p === place.i : g.dataset.on === line));
      svgEl.querySelectorAll('.here').forEach((n) => n.remove());
      if (place && place.st) svgEl.querySelector(`.ml[data-l="${place.li}"]`).insertAdjacentHTML('beforeend', `<circle class="here" cx="${place.st.x}" cy="${place.st.y}" r="9"/>`);
      card.querySelectorAll('.m-list button, .p-list button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.p !== undefined ? 'p' + b.dataset.p : 'l' + b.dataset.l) === picked));
      if (t.tagName === 'BUTTON' && picked !== null && !(place && !place.st)) svgEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    if (location.hash === '#metro') requestAnimationFrame(() => card.scrollIntoView({ block: 'start' }));
  };
})();
