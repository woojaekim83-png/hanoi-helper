// 베트남 생활 도우미 — 공통 · 탭 · 뉴스 · 환율 · 지폐
const $ = (s) => document.querySelector(s);
const fmt = (n, d = 0) => n.toLocaleString('ko-KR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

/* ───── 내 목적지 (우리은행 지점 또는 수동 주소) ───── */
// 저장 형식: { mode: 'branch', id } 또는 { mode: 'manual', query, lat, lon, city }
const BRANCH_QUERY = {
  hanoi: 'Woori Bank Vietnam Hanoi Branch Keangnam', hcm: 'Woori Bank Vietnam Ho Chi Minh branch Mplaza',
  dongnai: 'Woori Bank Vietnam Dong Nai branch', bacninh: 'Woori Bank Vietnam Bac Ninh branch',
  starlake: 'Woori Bank Vietnam Starlake branch', binhduong: 'Woori Bank Binh Duong branch Becamex',
  danang: 'Woori Bank Vietnam Da Nang branch', vinhphuc: 'Woori Bank Vinh Phuc branch',
  lotte: 'Woori Bank Vietnam Lotte Mall branch', bienhoa: 'Woori Bank Bien Hoa branch Sonadezi',
  hanam: 'Woori Bank Vietnam Ha Nam branch', thainguyen: 'Woori Bank Vietnam Thai Nguyen branch',
  haiphong: 'Woori Bank Hai Phong Branch',
};
function getPlace() {
  let s = {};
  try { s = JSON.parse(store.get('place') || '{}') || {}; } catch {}
  if (s.mode === 'manual' && s.query) {
    return { mode: 'manual', title: '내가 정한 장소', sub: s.query, query: s.query,
      lat: s.lat ?? 21.03, lon: s.lon ?? 105.85, region: s.city || '하노이', appName: '베트남' };
  }
  const b = BRANCHES.find((x) => x.id === s.id) || BRANCHES[0];
  const saved = s.mode === 'branch' && s.id; // 아직 저장 전이면 앱 이름은 '베트남 생활 도우미'
  return { mode: 'branch', id: b.id, title: b.id === 'hanoi' ? '우리은행 베트남 본점' : `우리은행 ${b.label}`, sub: b.short,
    query: BRANCH_QUERY[b.id] || b.addr, lat: b.lat, lon: b.lon, region: b.region, appName: saved ? b.region : '베트남' };
}
// 앱 이름: 지점을 고르면 'OO 생활 도우미', 수동이면 '베트남 생활 도우미'
function applyAppName() {
  const p = getPlace();
  const name = `${p.appName} 생활 도우미`;
  document.title = name;
  $('#app-name').textContent = name;
  // 지점을 저장했으면 맨 위 영역을 그 지역 일러스트로 (수동 입력·저장 전에는 기존 빨간 배경)
  const scene = p.mode === 'branch' && p.appName !== '베트남' && (window.SCENES?.branch || {})[p.id];
  const hero = $('.hero');
  hero.classList.toggle('scene', !!scene);
  $('#hero-scene').src = scene ? `images/scenes/${scene}.png` : '';
  $('#hero-scene').hidden = !scene;
}

/* ───── 탭 전환 ───── */
// 지금 보이는 탭 순서 (⚙️ 탭 설정에서 고른 대로 tabs-config.js가 바꿔 넣어요)
const TABS = ['today', 'rate', 'viet', 'news', 'bank', 'life', 'quiz'];
function showTab(name) {
  if (!TABS.includes(name)) name = TABS[0] || 'today';
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === name));
  // 탭 줄이 옆으로 밀리는 경우(탭 8개 이상) 고른 탭이 화면 밖이면 보이게 끌어와요
  // (오른쪽 끝 ⚙️ 버튼 폭 48px만큼은 가려지므로 그만큼 비워 두고 계산)
  const bar = document.querySelector('.tabs'), cur = bar?.querySelector(`.tab[data-tab="${name}"]`);
  if (bar && cur && bar.scrollWidth > bar.clientWidth) {
    const l = cur.offsetLeft - bar.offsetLeft, r = l + cur.offsetWidth, view = bar.clientWidth - 48;
    if (l < bar.scrollLeft) bar.scrollLeft = l;
    else if (r > bar.scrollLeft + view) bar.scrollLeft = r - view;
  }
  document.querySelectorAll('main > .panel').forEach((p) => (p.hidden = p.id !== 'panel-' + name));
  store.set('tab', name);
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  window.scrollTo(0, 0);
  if (name === 'viet' && typeof fitPhrases === 'function') fitPhrases(); // 화면에 보일 때 글자 크기 맞춤
  if (name === 'quiz' && typeof renderQuiz === 'function') renderQuiz(); // 날짜가 바뀌었으면 새 도전으로
  if (name === 'today' && typeof renderTodayTab === 'function') renderTodayTab(); // 인사·시간대 문구 새로
}
// 탭 버튼은 설정에 따라 다시 그려지므로 탭 줄 전체에서 한 번에 받아요 (맛집처럼 링크인 탭은 그냥 이동)
document.querySelector('.tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button.tab');
  if (b && b.dataset.tab) showTab(b.dataset.tab);
  const a = e.target.closest('a.tab');
  if (a) setTimeout(() => markLinkTab(a), 0); // 돌아올 탭(returnTab)을 먼저 저장한 뒤 밑줄을 옮겨요
});
// 링크 탭(맛집)은 화면 전환 대신 페이지를 옮기므로, 떠나기 전에 파란 밑줄을 그 탭으로 옮겨 보여줘요
// (뒤로가기로 돌아오면 startTab()의 showTab()이 원래 탭으로 되돌려요)
function markLinkTab(a) {
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', t === a));
}

// 손가락으로 좌우로 쓸어서 탭 이동 (왼쪽으로 쓸면 다음 탭, 오른쪽으로 쓸면 이전 탭)
(function setupSwipe() {
  let sx = 0, sy = 0, t0 = 0, skip = false;
  const area = document.querySelector('main');
  area.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; t0 = Date.now();
    // 입력칸, 가로로 스크롤되는 영역(월 선택 등)에서는 탭 이동 안 함
    skip = e.touches.length > 1 || !!e.target.closest('input, select, textarea, .months, .vn-map, [data-noswipe]');
  }, { passive: true });
  area.addEventListener('touchend', (e) => {
    if (skip) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    // 감도: 40px 이상 옆으로 밀거나, 짧아도(25px~) 빠르게 튕기면 넘어감 · 대각선은 옆으로 더 많이 움직였을 때만
    const ms = Math.max(Date.now() - t0, 1), adx = Math.abs(dx), ady = Math.abs(dy);
    const flick = adx >= 25 && adx / ms > 0.35;
    if ((adx < 40 && !flick) || adx < ady * 1.2 || ms > 1000) return;
    // 링크 탭(맛집)까지 포함한 순서 · 끝에서 계속 밀면 반대쪽 끝으로 순환
    const all = window.TAB_ALL || TABS.map((id) => ({ id, href: '' }));
    const curId = document.querySelector('.tab[aria-selected="true"]')?.dataset.tab;
    const cur = all.findIndex((t) => t.id === curId);
    const nt = all[(cur + (dx < 0 ? 1 : -1) + all.length) % all.length];
    if (nt.href) { // 맛집처럼 다른 페이지인 탭은 그 페이지로 이동 (돌아오면 보던 탭으로)
      try { sessionStorage.setItem('returnTab', curId || 'rate'); } catch {}
      const a = document.querySelector(`a.tab[href="${nt.href}"]`);
      if (a) markLinkTab(a);
      setTimeout(() => { location.href = nt.href; }, 180); // 밑줄이 옮겨 가는 게 보이도록 잠깐 뒤에 이동
      return;
    }
    showTab(nt.id);
  }, { passive: true });
})();

/* ───── 뉴스 ───── */
const REGIONS = [
  { id: 'all', label: '전체' },
  { id: 'vn', label: '베트남', flag: 'VN' },
  { id: 'krvn', label: '한-베', flag: 'KRVN' },
  { id: 'kr', label: '한국', flag: 'KR' },
];
const REGION_NAME = { vn: '베트남', krvn: '한-베', kr: '한국' };
// 중요도 순서 — '전체'에서는 이 순서대로 분류별 주요 뉴스를 먼저 보여줍니다
const CATEGORIES = ['전체', '속보', '경제', '금융', '사회', '시사', '생활', '교민'];
const PER_GROUP = 4; // '전체' 화면에서 분류마다 보여줄 기사 수
// 속보는 최근 3시간 것만 (수집은 30분마다라 화면에서도 한 번 더 걸러요)
const BREAKING_HOURS = 3;
// 정당·선거 정치 기사 표시 (scripts/fetch_news.py의 POLITICS_RE와 같은 목록) — '오늘' 탭 첫 화면에서는 빼요
const POLITICS_RE = /민주당|국민의힘|국힘|조국혁신당|개혁신당|지지율|여론조사|탄핵|최고위|원내대표|당대표|공천|국회의원|대선|총선|지방선거|특검|정당|여야|야당|여당/;
// 속보 중 3시간 지난 것, 정당·선거 정치 속보는 화면에서 빼요
const isStaleBreaking = (n) => n.category === '속보' &&
  (!(Date.now() - new Date(n.time) <= BREAKING_HOURS * 3600000) || POLITICS_RE.test(n.title || ''));
const newsState = { region: 'all', category: '전체', limit: 30 };
let newsData = { updatedAt: '', items: [] };

// news.json: GitHub Actions가 3시간마다 자동으로 모아 둔 뉴스
async function loadNews() {
  try {
    const r = await fetch('news.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    newsData = await r.json();
  } catch {
    newsData = NEWS; // 못 불러오면 data.js의 기본 목록
  }
  renderNews();
  document.dispatchEvent(new Event('newsloaded')); // '오늘' 탭의 속보 칸도 새로
}
function safeHttps(u) {
  try { const x = new URL(String(u || '')); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; }
}
function ago(iso) {
  if (!iso) return '';
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 60) return `${Math.max(m, 1)}분 전`;
  if (m < 1440) return `${Math.round(m / 60)}시간 전`;
  const d = new Date(iso);
  return `${d.getMonth() + 1}.${d.getDate()}`;
}

function renderNewsFilters() {
  $('#region').innerHTML = REGIONS.map((r) =>
    `<button data-r="${r.id}" aria-pressed="${newsState.region === r.id}">${r.flag ? `<small>${r.flag}</small>` : ''}${r.label}</button>`
  ).join('');
  $('#category').innerHTML = CATEGORIES.map((c) =>
    `<button class="chip" data-c="${c}" aria-pressed="${newsState.category === c}">${c}</button>`
  ).join('');
}
function renderNews() {
  const items = (newsData.items || []).filter((n) => !isStaleBreaking(n) &&
    (newsState.region === 'all' || n.region === newsState.region) &&
    (newsState.category === '전체' || n.category === newsState.category)
  );
  $('#news-meta').textContent = `${items.length}건 · ${newsData.updatedAt || '-'} 업데이트 · 30분마다 갱신`;
  const card = (n) => {
    // 보안: https 주소만 그대로 열고, 그 외(javascript:, http:, 이상한 값)는 구글 뉴스 검색으로 대체
    const url = safeHttps(n.url) || 'https://news.google.com/search?hl=ko&q=' + encodeURIComponent(n.title);
    return `<a class="news" href="${esc(url)}" target="_blank" rel="noopener">
      <h3>${esc(n.title)}</h3>
      <div class="src"><span class="tag cat">${esc(n.category)}</span><span class="tag reg">${REGION_NAME[n.region] || ''}</span>${esc(n.source)} · ${esc(n.time ? ago(n.time) : n.date || '')}</div>
    </a>`;
  };
  if (!items.length) { $('#news-list').innerHTML = '<div class="card empty">해당 조건의 뉴스가 없어요</div>'; return; }

  if (newsState.category === '전체') {
    // 분류별로 묶어서 중요도 순서대로 (속보 → 경제 → 금융 → 사회 → 시사 → 생활 → 교민)
    $('#news-list').innerHTML = CATEGORIES.slice(1).map((c) => {
      const g = items.filter((n) => n.category === c);
      if (!g.length) return '';
      return `<section class="news-group${c === '속보' ? ' breaking' : ''}">
        <div class="group-head"><h2>${c}</h2><button type="button" class="group-more" data-c="${c}">${g.length}건 모두 보기 ›</button></div>
        ${g.slice(0, PER_GROUP).map(card).join('')}
      </section>`;
    }).join('');
    return;
  }
  const shown = items.slice(0, newsState.limit);
  $('#news-list').innerHTML = shown.map(card).join('') + (items.length > shown.length
    ? `<button class="more" id="news-more" type="button">더 보기 (${items.length - shown.length}건 남음)</button>` : '');
}
$('#news-list').addEventListener('click', (e) => {
  const g = e.target.closest('.group-more');
  if (g) { newsState.category = g.dataset.c; newsState.limit = 30; renderNewsFilters(); renderNews(); window.scrollTo(0, 0); return; }
  if (e.target.id !== 'news-more') return;
  newsState.limit += 30; renderNews();
});
$('#region').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  newsState.region = b.dataset.r; newsState.limit = 30; renderNewsFilters(); renderNews();
});
$('#category').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  newsState.category = b.dataset.c; newsState.limit = 30; renderNewsFilters(); renderNews();
});

/* ───── 환율 ───── */
let rates = { ...FALLBACK_RATES };
const CUR = {
  KRW: { label: '한국 원 (KRW)', d: 0, presets: [[10000, '1만'], [50000, '5만'], [100000, '10만'], [1000000, '100만']] },
  VND: { label: '베트남 동 (VND)', d: 0, presets: [[20000, '20k'], [50000, '50k'], [100000, '100k'], [200000, '200k'], [500000, '500k'], [1000000, '1M']] },
  USD: { label: '미국 달러 (USD)', d: 2, presets: [[10, '10'], [50, '50'], [100, '100'], [1000, '1,000']] },
};
const UNIT = { KRW: '원', VND: '동', USD: '달러' };
const convert = (amt, from, to) => (amt / rates[from]) * rates[to];
const parseAmount = (s) => Number(String(s).replace(/[^\d.]/g, '')) || 0;
const setAmount = (n, d = 0) => { $('#amount').value = n.toLocaleString('en-US', { maximumFractionDigits: d }); };

function renderPresets() {
  const from = $('#from').value;
  $('#presets').innerHTML = CUR[from].presets.map(([v, l]) =>
    `<button class="chip" type="button" data-v="${v}">+${l}${from === 'VND' ? '' : ' ' + UNIT[from]}</button>`
  ).join('');
}
// 금액 버튼은 계산기처럼 '더하기'. 처음 화면·통화 변경·바꾸기·리셋 직후 첫 버튼은 그 금액으로 시작
let freshAmount = true;
function renderConverter() {
  const amt = parseAmount($('#amount').value);
  const from = $('#from').value;
  $('#results').innerHTML = Object.keys(CUR).filter((c) => c !== from).map((c) =>
    `<li><span>${CUR[c].label}</span><b>${fmt(convert(amt, from, c), CUR[c].d)}</b></li>`
  ).join('');
  const to = from === 'KRW' ? 'VND' : 'KRW';
  $('#summary').innerHTML = `${fmt(amt, CUR[from].d)}${UNIT[from]} ≈ <b>${fmt(convert(amt, from, to))}${UNIT[to]}</b>`;
}
$('#presets').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const base = freshAmount ? 0 : parseAmount($('#amount').value);
  freshAmount = false;
  setAmount(base + Number(b.dataset.v), CUR[$('#from').value].d); renderConverter();
});
$('#conv-reset').addEventListener('click', () => {
  setAmount(0); freshAmount = false; renderConverter();
});
$('#swap').addEventListener('click', () => {
  const from = $('#from').value;
  const to = from === 'VND' ? 'KRW' : 'VND';
  const v = convert(parseAmount($('#amount').value), from, to);
  $('#from').value = to;
  setAmount(Math.round(v)); freshAmount = true;
  renderPresets(); renderConverter();
});
$('#amount').addEventListener('input', (e) => {
  const raw = e.target.value.replace(/[^\d.]/g, '');
  const [i, d] = raw.split('.');
  e.target.value = (i ? Number(i).toLocaleString('en-US') : '') + (d !== undefined ? '.' + d : '');
  freshAmount = false; // 직접 친 금액에 버튼을 누르면 거기에 더해짐
  renderConverter();
});
$('#from').addEventListener('change', () => { freshAmount = true; renderPresets(); renderConverter(); });

async function loadRates() {
  try {
    const j = await (await fetch('https://open.er-api.com/v6/latest/USD')).json();
    if (j.result !== 'success') throw new Error('bad response');
    rates = { USD: 1, KRW: j.rates.KRW, VND: j.rates.VND };
    const when = new Date(j.time_last_update_unix * 1000)
      .toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
      .replace(/\.\s?/g, '.').replace(/\.$/, '');
    $('#rate-base').innerHTML =
      `<div>1원 =<b>${fmt(rates.VND / rates.KRW, 1)}동</b></div>` +
      `<div>1달러 =<b>${fmt(rates.KRW)}원</b></div>` +
      `<div>1달러 =<b>${fmt(rates.VND)}동</b></div>`;
    $('#rate-meta').textContent = `기준환율 · ${when.slice(5)} 시장 기준 · 실제 환전 시 수수료 별도`;
  } catch {
    $('#rate-meta').textContent = '실시간 환율을 불러오지 못해 예시 환율로 계산 중이에요 (실제 환전 시 수수료 별도)';
  }
  renderConverter(); renderNotes();
}

/* ───── 오늘의 시세 (market.json: 우리은행 환율 + Petrolimex 유가, 자동 갱신) ───── */
function chg(v, d = 2) {
  if (v == null) return '<span class="chg">-</span>';
  if (Math.abs(v) < 1e-9) return '<span class="chg flat">-</span>';
  return `<span class="chg ${v > 0 ? 'up' : 'down'}">${v > 0 ? '▲' : '▼'}${fmt(Math.abs(v), d)}</span>`;
}
const FUEL_NAME = { '0201007': '고급 RON95', '0201005': 'E10 RON95', '0201004': 'E5 RON92', '0601002': '경유' };
async function loadMarket() {
  let m;
  try { m = await (await fetch('market.json?t=' + Date.now(), { cache: 'no-store' })).json(); } catch { m = null; }
  if (!m || (!m.rates && !m.fuel)) { $('#market').innerHTML = '<p class="meta">시세를 불러오지 못했어요</p>'; return; }
  const day = (s) => (s ? s.replace(/^\d{4}[.-]/, '').replace('-', '.').slice(0, 5) : m.updatedAt?.slice(0, 5) || '');
  let html = '';
  if (m.rates) {
    html += `<div class="mk-head"><b>환율</b><span>${day(m.rates.noticedAt)} 기준</span></div><ul class="mk-list">` +
      // 통화를 누르면 그래프 페이지(rate.html)로 — 휴대폰 뒤로가기로 이 화면에 돌아옴
      m.rates.items.map((r) => `<li><a class="mk-link" href="rate.html?c=${encodeURIComponent(r.code)}" data-return="market">
        <span class="mk-name">${r.flag} ${esc(r.name)}</span>
        <b class="mk-val">${r.value.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>${chg(r.change)}<span class="mk-go" aria-hidden="true">›</span></a></li>`).join('') + '</ul>' +
      // 눌러보고 싶게 — 그래프 안내 + 환율 출처
      `<a class="mk-hint" href="rate.html?c=VND" data-return="market">
        <span class="mk-hint-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-5 4 3 7-8"/><path d="M15 7h4v4"/></svg></span>
        <span class="mk-hint-txt"><b>원하는 통화를 눌러 보세요</b><small>최근 10년 환율 흐름을 그래프로 봐요</small></span>
        <span class="mk-hint-go" aria-hidden="true"><i>▲</i><i>▲</i></span></a>
      <p class="mk-hint-src">환율: 우리은행 매매기준율(원) 기준</p>`;
  }
  if (m.fuel) {
    html += `<div class="mk-head mk-sep"><b>유류가격 (하노이)</b><span>${day(m.fuel.effectiveAt)} 기준</span></div><ul class="mk-list">` +
      m.fuel.items.map((f) => `<li><span class="mk-name">${f.icon} ${esc(FUEL_NAME[f.code] || f.name)}</span>
        <b class="mk-val">${fmt(f.value)}<small>동/L</small></b>${chg(f.change, 0)}</li>`).join('') + '</ul>';
  }
  html += `<p class="mk-src">유가 출처: Petrolimex 소매가 · ${esc(m.updatedAt || '')} 갱신</p>`;
  $('#market').innerHTML = html;
}

/* ───── 우리은행 베트남 예·적금 금리 ───── */
// deposit.json: GitHub가 1시간마다 woori.com.vn 금리표(PDF)를 읽어 둔 값. 상품 타일을 누르면 기간별 금리가 아래에 펼쳐져요.
const DEP_ORDER = ['won', 'challenge', 'goal', 'regular'];
const DEP_TAG = { won: '목돈 굴리기', challenge: '자유롭게 모으기', goal: '목표 금액 모으기', regular: '매달 같은 금액' };
let depData = null, depSel = 'won';
const pctFmt = (n) => (Math.round(n * 10) / 10).toFixed(1) + '%';
async function loadDeposit() {
  try { depData = await (await fetch('deposit.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' })).json(); } catch { depData = null; }
  if (!depData || !depData.products) { $('#dep-card').hidden = true; return; }
  try { depSel = store.get('depSel') || 'won'; } catch {}
  renderDeposit();
}
function renderDeposit() {
  const P = depData.products;
  const day = (s) => (s ? s.slice(5).replace('-', '.') : '');
  $('#dep-sub').textContent = `연 %, 베트남 동(VND) · 개인 고객`;
  $('#dep-tiles').innerHTML = DEP_ORDER.filter((k) => P[k]).map((k) => {
    const p = P[k], max = Math.max(...p.rows.map((r) => r.rate));
    return `<button type="button" class="dep-tile${k === depSel ? ' on' : ''}" data-k="${k}" role="tab" aria-selected="${k === depSel}">
      <span class="dep-kind">${esc(p.kind)}</span>
      <b class="dep-name">${esc(p.name)}</b>
      <span class="dep-max"><small>최고 연</small> ${pctFmt(max)}</span>
      <span class="dep-tag">${DEP_TAG[k] || ''}</span></button>`;
  }).join('');
  const p = P[depSel] || P.won, max = Math.max(...p.rows.map((r) => r.rate));
  $('#dep-detail').innerHTML = `
    <p class="dep-vi">${esc(p.vi)}</p>
    <div class="dep-rows">${p.rows.map((r) => `
      <div class="dep-row${r.rate === max ? ' top' : ''}">
        <span class="dep-term">${esc(r.term)}</span>
        <span class="dep-bar"><i style="width:${Math.round((r.rate / max) * 100)}%"></i></span>
        <b>${pctFmt(r.rate)}</b>
        ${r.base != null ? `<small>기본 ${pctFmt(r.base)} + 우대 최대 ${pctFmt(Math.round((r.rate - r.base) * 100) / 100)}p</small>` : ''}
      </div>`).join('')}</div>
    ${depSel === 'regular' ? '<p class="dep-note">매달 정한 금액을 빠짐없이 넣어야 이 금리가 적용돼요 (영업점 상품)</p>'
      : p.rows.some((r) => r.base != null) ? '<p class="dep-note">우대금리는 앱에서 조건(자동이체·이벤트 등)을 채우면 받을 수 있어요</p>' : ''}`;
  $('#dep-meta').innerHTML = `출처: 우리은행 베트남 홈페이지 (${day(depData.effective.online)}·${day(depData.effective.counter)} 시행) · 매시간 확인 · <a href="${esc(depData.page)}" target="_blank" rel="noopener">원문 보기</a>`;
  // 우리 WON 앱: 설치돼 있으면 바로 열고, 없으면 스토어로 (생활 탭 필수앱과 같은 방식)
  const won = (window.APPS || []).find((a) => a.android === 'vn.com.woori.smart');
  if (won && typeof appLink === 'function') {
    const cta = $('#dep-cta');
    cta.href = appLink(won);
    cta.dataset.ios = won.ios;
  }
}
// 아이폰: 앱 주소(wvbs://)로 열어 보고, 2.5초 뒤에도 화면이 그대로면(앱 없음) 앱스토어로
$('#dep-cta').addEventListener('click', (e) => {
  const a = e.currentTarget, href = a.getAttribute('href');
  if (typeof OS === 'undefined' || OS !== 'ios' || !isScheme(href)) return;
  e.preventDefault();
  let left = false;
  addEventListener('pagehide', () => { left = true; }, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = true; }, { once: true });
  location.href = href;
  setTimeout(() => { if (!left && !document.hidden) location.href = storeUrl(a.dataset.ios); }, 2500);
});
$('#dep-tiles').addEventListener('click', (e) => {
  const t = e.target.closest('.dep-tile'); if (!t) return;
  depSel = t.dataset.k; store.set('depSel', depSel); renderDeposit();
});

/* ───── 베트남 기준금리 ───── */
// policy.json: GitHub가 하루 세 번 SBV 홈페이지에서 읽어 둔 기준금리 (못 읽으면 data.js 값)
async function loadPolicy() {
  try {
    const j = await (await fetch('policy.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' })).json();
    if (j && j.refinancing != null) window.POLICY_RATE = { ...window.POLICY_RATE, ...j };
  } catch { /* 파일이 없으면 data.js 값 사용 */ }
  renderPolicy();
}
function renderPolicy() {
  const p = window.POLICY_RATE; if (!p) return;
  const diff = p.refinancing - p.prevRefinancing;
  $('#policy').innerHTML = `
    <div class="pol-main"><span>재융자금리 (기준금리)</span><b>${p.refinancing.toFixed(2)}%</b>
      <small>${Math.abs(diff) < 1e-9 ? '변동 없음' : `${diff < 0 ? '▼' : '▲'} ${Math.abs(diff).toFixed(2)}%p`}</small></div>
    <div class="pol-sub"><span>재할인금리</span><b>${p.discount.toFixed(2)}%</b></div>
    <div class="pol-sub"><span>최근 결정일</span><b>${p.changedAt}</b></div>
    <div class="pol-sub"><span>다음 발표일</span><b>정해진 일정 없음</b></div>`;
  // 이틀 넘게 새로 확인하지 못했으면 알려줌 (checkedAt은 베트남 시각 'YYYY.MM.DD HH:MM')
  const checked = Date.parse(String(p.checkedAt).replace(/\./g, '-').replace(' ', 'T') + (String(p.checkedAt).includes(' ') ? ':00+07:00' : 'T00:00:00+07:00'));
  const late = Date.now() - checked > 48 * 3600e3 ? '<b>⚠️ 확인이 지연되고 있어요. 그 사이 바뀌었을 수 있으니 SBV 홈페이지를 확인해 주세요.</b><br>' : '';
  $('#policy-meta').innerHTML = `${late}SBV는 정기 발표일 없이 수시로 결정해요${p.decision ? ` · 근거 ${esc(p.decision)}` : ''} · 하루 여러 번 자동 확인 · 마지막 확인 ${esc(p.checkedAt)} · <a href="${esc(safeHttps(p.source) || 'https://sbv.gov.vn')}" target="_blank" rel="noopener">SBV 홈페이지</a>`;
}

/* ───── 지폐: 실물 사진 + 금액 ───── */
// 사진이 없거나 못 불러올 때 대신 보여줄 색 그림
function billArt(n, label) {
  return `<div class="side-img bill-art" style="background:linear-gradient(135deg, ${n.c1}, ${n.c2})">
    <span class="art-text">${label}</span><span class="face">${n.short}</span></div>`;
}
// 한 면(앞/뒤) 그리기: 사진이 있으면 사진, 없으면 색 그림
function side(n, s, label) {
  let pic;
  if (s && s.src) {
    const size = s.crop ? '100% 200%' : 'cover';
    const pos = s.crop === 'top' ? 'center top' : s.crop === 'bottom' ? 'center bottom' : 'center';
    pic = `<div class="side-img" role="img" aria-label="${fmt(n.v)}동 ${label}"
      style="background-image:url('${esc(s.src)}');background-size:${size};background-position:${pos}"></div>`;
  } else {
    pic = billArt(n, label === '뒷면' ? n.back : '호치민 초상');
  }
  return `<figure class="side">${pic}<figcaption>${label}${s && s.src ? '' : ' (그림)'}</figcaption></figure>`;
}
function renderNotes() {
  $('#notes').innerHTML = BANKNOTES.map((n) => {
    const krw = Math.round(convert(n.v, 'VND', 'KRW'));
    return `<li class="note-row" style="--c:${n.c2}">
      <div class="note-head">
        <div class="note-v">${fmt(n.v)}<small>동</small></div>
        <div class="note-k">≈ ${fmt(krw)}원</div>
      </div>
      <div class="note-sides">${side(n, n.front, '앞면')}${side(n, n.rear, '뒷면')}</div>
      <div class="note-desc"><i class="swatch"></i>${n.color} · 뒷면 ${n.back}${n.note ? ` · ${n.note}` : ''}</div>
      ${n.warn ? `<div class="note-warn">⚠️ ${n.warn}</div>` : ''}
    </li>`;
  }).join('');
}

/* ───── 헤더: 오늘 날짜 + 하노이 날씨 ───── */
const WEATHER = [
  [0, '☀️', '맑음'], [2, '🌤️', '구름 조금'], [3, '☁️', '흐림'], [48, '🌫️', '안개'],
  [57, '🌦️', '이슬비'], [67, '🌧️', '비'], [77, '🌨️', '눈'], [82, '🌧️', '소나기'], [99, '⛈️', '뇌우'],
];
async function loadToday() {
  const date = new Date().toLocaleDateString('ko-KR', { timeZone: 'Asia/Ho_Chi_Minh', month: 'long', day: 'numeric', weekday: 'short' });
  const vn = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
  $('#today-date').textContent = `📅 ${vn.getMonth() + 1}.${vn.getDate()}(${'일월화수목금토'[vn.getDay()]})`;
  $('#today-date').title = `${date} · 내 구글 캘린더 열기`;
  // 날씨·미세먼지는 내 지역(지점 또는 수동 주소) 기준
  const p = getPlace();
  const wk = `weather.html?lat=${p.lat}&lon=${p.lon}&name=${encodeURIComponent(p.region)}`;
  $('#today-weather').href = wk; $('#today-air').href = wk;
  // ① 휴대폰에 저장된 값 → ② 우리 사이트의 weather.json(빠르고 안정적) → ③ 날씨 서버에서 최신 값
  if (!renderWx(p)) {
    $('#today-weather').textContent = `⏳ ${p.region} 날씨…`; $('#today-weather').hidden = false;
    $('#today-air').hidden = true;
  }
  await loadSiteWx();
  if (renderWx(p) && Date.now() - WX[wxKey(p.lat, p.lon)].at < WX_FRESH) return;
  await fetchWx([[p.lat, p.lon]]);
  if (!renderWx(p)) { // 모두 실패하면 멈춰 있지 않게 안내 (누르면 주간 날씨 페이지)
    $('#today-weather').textContent = `🌡️ ${p.region} 날씨 보기`;
  }
}

// GitHub가 30분마다 모아 두는 전 지역 날씨 파일 (같은 사이트라 휴대폰에서도 바로 열림)
let siteWxLoaded = null;
function loadSiteWx() {
  if (siteWxLoaded) return siteWxLoaded;
  siteWxLoaded = (async () => {
    try {
      const j = await (await fetch('weather.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-cache' })).json();
      for (const [k, v] of Object.entries(j.places || {})) {
        if (!v.current) continue;
        const old = WX[k];
        if (old && old.at >= j.at) continue; // 휴대폰에 더 최신 값이 있으면 유지
        WX[k] = { temp: v.current.temperature_2m, code: v.current.weather_code, pm: v.pm, at: j.at };
      }
      saveWx();
    } catch { /* 파일을 못 읽으면 날씨 서버로 */ }
  })();
  return siteWxLoaded;
}

/* ───── 날씨·미세먼지 빠르게: 여러 곳을 한 번에 받아 저장해 두기 ───── */
const WX_FRESH = 20 * 60 * 1000; // 20분 동안은 저장해 둔 값을 그대로 사용
const wxKey = (lat, lon) => `${(+lat).toFixed(2)},${(+lon).toFixed(2)}`;
let WX = {};
try { WX = JSON.parse(localStorage.getItem('wxCache') || '{}') || {}; } catch {}
const saveWx = () => { try { localStorage.setItem('wxCache', JSON.stringify(WX)); } catch {} };

// 날씨 서버 연결이 가끔 20초 넘게 멈추는 경우가 있어서: 4초 안에 답이 없으면 끊고 다시 시도 (최대 3번)
async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 4000);
    try { const r = await fetch(url, { signal: ctl.signal }); if (r.ok) return await r.json(); }
    catch {} finally { clearTimeout(timer); }
  }
  return null;
}
// 좌표 여러 개의 현재 날씨 + 초미세먼지를 동시에 받아오기 (Open-Meteo는 한 번에 여러 지점 조회 가능)
async function fetchWx(points) {
  const lat = points.map((x) => (+x[0]).toFixed(4)).join(','), lon = points.map((x) => (+x[1]).toFixed(4)).join(',');
  const [w, a] = await Promise.all([
    getJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh`),
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5&timezone=Asia%2FHo_Chi_Minh`),
  ]);
  const ws = w ? (Array.isArray(w) ? w : [w]) : [], as = a ? (Array.isArray(a) ? a : [a]) : [];
  points.forEach(([la, lo], i) => {
    const k = wxKey(la, lo), old = WX[k] || {};
    const cw = ws[i]?.current, ca = as[i]?.current;
    if (!cw && !ca) return;
    WX[k] = { temp: cw ? cw.temperature_2m : old.temp, code: cw ? cw.weather_code : old.code,
      pm: ca ? ca.pm2_5 : old.pm, at: Date.now() };
  });
  saveWx();
}
// 저장된 값으로 헤더 그리기 (있으면 true)
function renderWx(p) {
  const c = WX[wxKey(p.lat, p.lon)];
  if (!c || c.temp == null) return false;
  const [, icon, text] = WEATHER.find(([max]) => c.code <= max) || WEATHER[0];
  const el = $('#today-weather');
  el.textContent = `${icon} ${p.region} ${Math.round(c.temp)}° ${text}`;
  el.title = `${p.region} 현재 ${Math.round(c.temp)}° ${text} · 주간 날씨 보기`;
  el.hidden = false;
  setRain(c.code);
  if (c.pm != null) {
    const [, label, aicon, color] = airLevel(c.pm);
    const air = $('#today-air');
    air.innerHTML = `${aicon} 미세먼지 <b style="color:${color}">${label}</b>`;
    air.title = `초미세먼지(PM2.5) ${Math.round(c.pm)}㎍/㎥`;
    air.hidden = false;
  }
  document.dispatchEvent(new Event('wxupdated')); // '오늘' 탭의 날씨·할 일 칸도 새로
  return true;
}
/* ───── 비 오는 날: 헤더에 빗방울 내리기 ───── */
// 날씨 코드: 51~57 이슬비(약하게), 61~67·80~82 비·소나기(보통), 95~99 뇌우(세게 + 번개)
// 미리보기: 주소 끝에 ?rain=1(약) / 2(보통) / 3(뇌우) 를 붙이면 맑은 날에도 볼 수 있어요
function rainLevel(code) {
  const force = new URLSearchParams(location.search).get('rain');
  if (force != null) return Math.max(0, Math.min(3, +force || 0));
  if (code >= 95) return 3;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 2;
  if (code >= 51 && code <= 57) return 1;
  return 0;
}
let rainShown = -1;
function setRain(code) {
  const box = $('#rain'); if (!box) return;
  const lv = rainLevel(code);
  if (lv === rainShown) return; // 같은 단계면 다시 그리지 않음
  rainShown = lv;
  box.innerHTML = '';
  box.classList.toggle('storm', lv === 3);
  box.hidden = lv === 0;
  if (!lv) return;
  const count = [0, 28, 60, 90][lv];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const d = document.createElement('i');
    const dur = (lv === 1 ? 1.1 : 0.7) + Math.random() * 0.4; // 이슬비는 느리게
    d.style.left = (Math.random() * 110 - 5).toFixed(1) + '%';
    d.style.height = (lv === 1 ? 10 : 14) + Math.random() * 10 + 'px';
    d.style.opacity = (0.35 + Math.random() * 0.45).toFixed(2);
    d.style.animationDuration = dur.toFixed(2) + 's';
    d.style.animationDelay = (-Math.random() * dur).toFixed(2) + 's'; // 처음부터 화면 곳곳에 빗방울
    frag.appendChild(d);
  }
  box.appendChild(frag);
}

// 앱을 열면 우리은행 전 지점 + 지도 도시들의 날씨를 한 번에 미리 받아 둠 → 지역을 바꾸면 즉시 표시
async function prefetchWx() {
  await loadSiteWx();
  const pts = [...BRANCHES, ...(window.CITIES || [])].map((x) => [x.lat, x.lon]);
  const stale = pts.filter(([la, lo]) => { const c = WX[wxKey(la, lo)]; return !c || Date.now() - c.at > WX_FRESH; });
  if (stale.length) fetchWx(stale).then(() => renderWx(getPlace()));
}

/* ───── 미세먼지 (초미세먼지 PM2.5, ㎍/㎥) ───── */
// 5단계: 한국 환경부 기준(좋음 ~15 · 보통 ~35 · 나쁨 ~75 · 매우나쁨 76~)에 '아주좋음(~8)'을 더함
const AIR_LEVELS = [
  [8, '아주좋음', '😄', '#1c7ed6'],
  [15, '좋음', '🙂', '#2b8a3e'],
  [35, '보통', '😐', '#e67700'],
  [75, '나쁨', '😷', '#e8590c'],
  [Infinity, '아주나쁨', '🤢', '#c92a2a'],
];
const airLevel = (pm) => AIR_LEVELS.find(([max]) => pm <= max);

/* ───── 시작 ───── */
renderNewsFilters(); loadNews();
applyAppName();
renderPresets(); renderConverter(); renderPolicy(); loadPolicy(); renderNotes(); setTimeout(loadDeposit, 0); loadRates(); loadToday(); loadMarket();
setTimeout(prefetchWx, 300); // 내 지역 날씨를 먼저 받고 나서 나머지 지역을 미리 받아 둠

// 웹앱(PWA): 오프라인에서도 열리도록 서비스 워커 등록
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then((reg) => reg.update()).catch(() => {});
  // 새 버전이 설치되면 한 번 자동 새로고침해서 최신 화면 보여주기
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
}
