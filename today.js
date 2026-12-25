// ─────────────────────────────────────────────
// ☀️ 오늘: 앱을 열면 10초 안에 오늘 필요한 것만 한눈에
// 인사·날씨·할 일 / 1만원 환율 / 속보 / 오늘의 베트남어 / 퀴즈 / 다음 공휴일
// 새 서버 없이 앱이 이미 받는 데이터만 사용해요 (기록은 이 휴대폰에만)
// ─────────────────────────────────────────────
const tdNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
const tdDay = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }); // YYYY-MM-DD

function tdGreeting(h) {
  if (h >= 5 && h < 11) return ['좋은 아침이에요', '🌅'];
  if (h >= 11 && h < 14) return ['점심 맛있게 드세요', '🍜'];
  if (h >= 14 && h < 18) return ['좋은 오후예요', '☕'];
  if (h >= 18 && h < 22) return ['오늘 하루 수고했어요', '🌇'];
  return ['편안한 밤 되세요', '🌙'];
}

// 날씨·미세먼지를 '오늘 할 일'로 바꿔 말해 주기
function tdTodo(c) {
  const out = [];
  if (!c) return out;
  if (c.pm != null) {
    if (c.pm > 75) out.push(['😷', '외출 땐 KF94 마스크, 아이 바깥놀이는 쉬어요']);
    else if (c.pm > 35) out.push(['😷', '마스크 챙기세요 · 아이 바깥놀이는 짧게']);
    else if (c.pm <= 15) out.push(['🪟', '공기가 맑아요, 창문 열고 환기하기 좋은 날']);
  }
  const code = c.code ?? 0;
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) out.push(['☂️', '비 소식이 있어요, 우산 챙기세요']);
  if (c.temp != null) {
    if (c.temp >= 33) out.push(['🥤', '많이 더워요, 물 자주 마시기']);
    else if (c.temp <= 15) out.push(['🧥', '쌀쌀해요, 겉옷 하나 챙기세요']);
  }
  if (!out.length) out.push(['👍', '날씨 무난해요, 가볍게 나가도 좋아요']);
  return out;
}

// 일출·일몰: 인터넷 없이 위도·경도로 계산 (표준 천문식, 오차 1~2분) → ['06:32', '17:21']
function tdSun(lat, lon, day = tdDay()) {
  const rad = Math.PI / 180, n = Math.round((Date.parse(day + 'T12:00Z') - Date.UTC(2000, 0, 1, 12)) / 86400000);
  const J = n - lon / 360, M = (357.5291 + 0.98560028 * J) % 360;
  const L = (M + 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad) + 282.9372) % 360;
  const noon = J + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad); // 해가 가장 높은 때
  const dec = Math.asin(Math.sin(L * rad) * Math.sin(23.44 * rad));
  const H = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec))) / rad / 360;
  const hm = (j) => new Date(Date.UTC(2000, 0, 1, 12) + j * 86400000 + 7 * 3600000 + 30000).toISOString().slice(11, 16); // 베트남 시각(UTC+7)
  return [hm(noon - H), hm(noon + H)];
}

function tdHeroCard() {
  const now = tdNow(), [hi, hic] = tdGreeting(now.getHours());
  const p = getPlace(), c = WX[wxKey(p.lat, p.lon)];
  let wx = `<span class="td-wx muted">${esc(p.region)} 날씨 불러오는 중…</span>`;
  if (c && c.temp != null) {
    const [, icon, text] = WEATHER.find(([max]) => c.code <= max) || WEATHER[0];
    const air = c.pm != null ? airLevel(c.pm) : null;
    wx = `<span class="td-wx">${icon} ${esc(p.region)} <b>${Math.round(c.temp)}°</b> ${text}` +
      (air ? ` · 미세먼지 <b style="color:${air[3]}">${air[1]}</b>` : '') + '</span>';
  }
  const [rise, set] = tdSun(p.lat, p.lon), hol = typeof holidayLabel === 'function' ? holidayLabel() : '';
  const todo = tdTodo(c).map(([i, t]) => `<li><span aria-hidden="true">${i}</span>${t}</li>`).join('');
  const wk = `weather.html?lat=${p.lat}&lon=${p.lon}&name=${encodeURIComponent(p.region)}`;
  return `<div class="card td-hero">
    <p class="td-date">${now.getMonth() + 1}월 ${now.getDate()}일 ${'일월화수목금토'[now.getDay()]}요일${hol ? ` · ${hol}` : ''}</p>
    <div class="td-hi"><h2>${hi} <span aria-hidden="true">${hic}</span></h2>
      <p class="td-sun" title="${esc(p.region)} 기준"><span>🌅 일출 <b>${rise}</b></span><span>🌇 일몰 <b>${set}</b></span></p></div>
    <a class="td-wx-link" href="${wk}" data-return="today">${wx}<span class="td-go" aria-hidden="true">›</span></a>
    <ul class="td-todo">${todo}</ul>
  </div>`;
}

/* ── 1만원 환율 (history/VND.json: 우리은행 매매기준율, 100동당 원) ── */
let tdRate = null;
async function tdLoadRate() {
  try {
    const j = await (await fetch('history/VND.json?t=' + Math.floor(Date.now() / 1800000), { cache: 'no-cache' })).json();
    const rows = (j.rows || []).slice(-30).filter((r) => r[1] > 0);
    if (rows.length < 2) return;
    const dong = (v) => 10000 / v * 100; // 1만원으로 받는 동
    const vals = rows.map((r) => dong(r[1]));
    const today = vals[vals.length - 1], prev = vals[vals.length - 2];
    const lo = Math.min(...vals), hi = Math.max(...vals);
    // 한 줄 형식: [날짜, 매매기준율, 송금 보낼 때, 송금 받을 때, 현찰 살 때, 현찰 팔 때] — 현찰 살 때 = 원으로 동 현금을 살 때
    const cashBuy = rows[rows.length - 1][4];
    tdRate = { today, diff: today - prev, pos: hi > lo ? (today - lo) / (hi - lo) : 0.5, day: rows[rows.length - 1][0],
      cash: cashBuy > 0 ? dong(cashBuy) : null };
  } catch { tdRate = null; }
  renderTodayTab();
}
function tdRateCard() {
  if (!tdRate) return '';
  const r = tdRate, d = Math.round(r.diff);
  const chgTxt = d === 0 ? '어제와 같아요' : `어제보다 <b class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${fmt(Math.abs(d))}동</b>`;
  const word = r.pos >= 0.67 ? ['많은 편', '원→동 환전하기 좋은 때예요'] : r.pos <= 0.33 ? ['적은 편', '급하지 않으면 조금 기다려 봐도 좋아요'] : ['보통', '평소 수준이에요'];
  return `<button type="button" class="card td-rate" data-go="rate">
    <span class="td-label">💱 1만원이면</span>
    <span class="td-big">${fmt(Math.round(r.today / 100) * 100)}<small>동</small></span>
    <span class="td-sub">${chgTxt}</span>
    ${r.cash ? `<span class="td-cash">기준환율이에요 · 한국 은행 창구에서 현금으로 바꾸면 약 ${fmt(Math.round(r.cash / 100) * 100)}동</span>` : ''}
    <span class="td-meter" aria-hidden="true"><i style="left:${Math.round(r.pos * 100)}%"></i></span>
    <span class="td-meter-txt"><span>30일 중 적음</span><span>많음</span></span>
    <span class="td-word"><b>${word[0]}</b> · ${word[1]}</span>
  </button>`;
}

/* ── 뉴스: 베트남 새 소식 2건 + 한국 속보 1건 ── */
// 이 앱을 쓰는 사람은 베트남에 사는 한국인이라, 첫 화면 뉴스는 베트남·한-베 소식을 먼저 보여줘요.
// 한국 속보는 최근 3시간 것 중 정당·선거 정치 기사를 뺀 1건만 아래에 붙여요 (없으면 베트남 소식 3건).
function tdNewsCard() {
  const items = (typeof newsData !== 'undefined' && newsData.items) || [];
  if (!items.length) return '';
  const vn = items.filter((n) => (n.region === 'vn' || n.region === 'krvn') && n.category !== '속보' && !POLITICS_RE.test(n.title || ''))
    .sort((a, b) => String(b.time).localeCompare(String(a.time)));
  const kr = items.filter((n) => n.category === '속보' && !isStaleBreaking(n)).slice(0, 1);
  const vnList = vn.slice(0, kr.length ? 2 : 3);
  const row = (n, flag) => `<a class="td-news-item" href="${esc(safeHttps(n.url) || 'https://news.google.com/search?hl=ko&q=' + encodeURIComponent(n.title))}" target="_blank" rel="noopener">
      <b>${flag ? `<span class="td-flag">${flag}</span>` : ''}${esc(n.title)}</b><small>${esc(n.source)} · ${esc(ago(n.time))}</small></a>`;
  if (!vnList.length && !kr.length) return '';
  return `<div class="card td-news">
    <div class="td-head"><h2>📰 베트남 새 소식</h2><button type="button" class="td-more" data-go="news">뉴스 더 보기 ›</button></div>
    ${vnList.map((n) => row(n)).join('')}
    ${kr.map((n) => row(n, '<span class="td-dot" aria-hidden="true"></span>한국 속보')).join('')}
  </div>`;
}

/* ── 오늘의 베트남어 한마디 (날짜마다 바뀜, 누르면 발음) ── */
function tdPhrase() {
  const all = (window.VIET || []).flatMap((c) => c.items.map((it) => ({ it, cat: c })));
  if (!all.length) return null;
  const n = Math.floor(Date.parse(tdDay() + 'T00:00Z') / 86400000);
  return all[(n * 37) % all.length]; // 37칸씩 건너뛰어 매일 다른 분류가 나오게
}
function tdPhraseCard() {
  const x = tdPhrase(); if (!x) return '';
  const [vi, ko, mean] = x.it;
  return `<div class="card td-viet">
    <div class="td-head"><h2>🗣️ 오늘의 한마디</h2><button type="button" class="td-more" data-go="viet">더 배우기 ›</button></div>
    <button type="button" class="td-phrase" data-vi="${esc(vi)}" aria-label="${esc(vi)} 발음 듣기">
      <span class="td-vi">${esc(vi)} <span aria-hidden="true">🔊</span></span>
      <span class="td-ko">${esc(ko)}</span>
      <span class="td-mean">${esc(mean)} <small>· ${esc(x.cat.icon)} ${esc(x.cat.name)}</small></span>
    </button>
  </div>`;
}

/* ── 오늘의 퀴즈 진행 상태 (quiz.js의 기록을 읽기만) ── */
function tdQuizCard() {
  if (typeof qzStats !== 'function') return '';
  const st = qzStats(), day = qzState();
  let main, btn;
  if (!day) { main = '오늘의 10문제가 기다려요'; btn = '풀러 가기'; }
  else if (day.done) {
    const ok = day.items.filter((it) => { const q = qzFind(it.id); return q && it.pick === q.a; }).length;
    main = `오늘 완료! <b>${ok}/10</b> 맞혔어요`; btn = '결과 보기';
  } else {
    const n = day.items.filter((it) => it.pick != null).length;
    main = `<b>${n}/10</b> 풀었어요, 조금만 더!`; btn = '이어 풀기';
  }
  return `<button type="button" class="card td-quiz" data-go="quiz">
    <span class="td-quiz-ic" aria-hidden="true">🎯</span>
    <span class="td-quiz-txt"><span class="td-label">오늘의 퀴즈</span><span>${main}</span></span>
    <span class="td-quiz-side"><span class="td-streak">🔥 ${st.streak || 0}일 연속</span><span class="td-btn">${btn} ›</span></span>
  </button>`;
}

/* ── 다음 쉬는 공휴일 D-day ── */
function tdHolidayCard() {
  const t = tdDay();
  const next = (window.HOLIDAYS?.days || []).filter((h) => h.off && (h.to || h.d) >= t).sort((a, b) => a.d.localeCompare(b.d))[0];
  if (!next) return '';
  const dd = Math.round((Date.parse(next.d + 'T00:00Z') - Date.parse(t + 'T00:00Z')) / 86400000);
  const [, m, d] = next.d.split('-').map(Number);
  const label = dd <= 0 ? '오늘이에요!' : `D-${dd}`;
  return `<button type="button" class="card td-hol" data-go="life">
    <span class="td-label">🎉 다음 쉬는 날</span>
    <span class="td-hol-row"><b>${esc(next.name)}</b><span class="td-dday">${label}</span></span>
    <span class="td-sub">${m}월 ${d}일${next.to ? ` ~ ${Number(next.to.slice(5, 7))}월 ${Number(next.to.slice(8))}일` : ''} · 달력 보기 ›</span>
  </button>`;
}

/* ── 그리기 ── */
function renderTodayTab() {
  const box = $('#panel-today');
  if (!box) return;
  const lunch = tdNow().getHours() >= 10 && tdNow().getHours() < 14;
  // 금융 브리핑(별도 웹앱)으로 가는 링크 — 아이폰은 사파리 창, 안드로이드는 설치돼 있으면 앱으로 열려요
  const brief = `<a class="brief-link card" href="https://vn-finance-briefing.vnbrief-kr.workers.dev/" target="_blank" rel="noopener"><span class="brief-ic" aria-hidden="true">📈</span><span class="brief-txt"><b>베트남 금융 브리핑</b><small>경제·금융 뉴스를 한글로 요약해서 봐요</small></span><span class="brief-go" aria-hidden="true">↗</span></a>`;
  box.innerHTML = tdHeroCard() + tdNewsCard() + brief +
    `<div class="td-grid">${tdRateCard()}${tdHolidayCard()}</div>` +
    tdQuizCard() + (typeof tdFortuneCard === 'function' ? tdFortuneCard() : '') + tdPhraseCard() +
    (lunch ? `<a class="card td-lunch" href="michelin.html" data-return="today"><span aria-hidden="true">🍽️</span><span><b>오늘 점심 뭐 먹지?</b><small>미쉐린 맛집 둘러보기</small></span><span class="td-go" aria-hidden="true">›</span></a>` : '');
}
$('#panel-today').addEventListener('click', (e) => {
  const go = e.target.closest('[data-go]');
  if (go) { showTab(go.dataset.go); return; }
  const ph = e.target.closest('.td-phrase, .ft-phrase'); // 오늘의 한마디 · 운세 행운 한마디
  if (!ph) return;
  ph.classList.add('speaking');
  const done = () => ph.classList.remove('speaking'), text = ph.dataset.vi;
  player.pause();
  player.src = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=' + encodeURIComponent(text);
  player.onended = done;
  player.onerror = () => speakTTS(text, done);
  player.play().catch(() => speakTTS(text, done));
});
document.addEventListener('newsloaded', renderTodayTab);
document.addEventListener('wxupdated', () => { if (!$('#panel-today').hidden) renderTodayTab(); });
renderTodayTab();
tdLoadRate();
