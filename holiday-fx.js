// ─────────────────────────────────────────────
// 🎄 휴일 효과: 휴일이 있는 달 내내 맨 위 배경에 특색 있는 그림이 움직여요
// 지역 그림(hero-scene)·비(rain)는 그대로 두고 그 위에 한 겹만 더 얹어요
// 미리보기: 주소 끝에 ?fx=xmas (아래 FX 이름) — 비와 함께 보려면 ?fx=xmas&rain=2
// 날짜: 양력 휴일은 해마다 자동, 음력 휴일(설·흥왕·추석)은 data.js의 HOLIDAYS를 따라가요
// ─────────────────────────────────────────────
(function () {
  const FIXED = { '12-31': 'newyear', '01-01': 'newyear', '03-08': 'women', '04-30': 'unity', '05-01': 'labor', '06-01': 'kids',
    '09-01': 'national', '09-02': 'national', '10-20': 'women', '11-20': 'teacher', '12-24': 'xmas', '12-25': 'xmas' };
  const LUNAR = { 설연휴: 'tet', 설날: 'tet', 흥왕: 'hung', 대체휴무: 'hung', 추석: 'moon' };
  const LABEL = { xmas: '🎄 메리 크리스마스', newyear: '🎆 새해 복 많이 받으세요', tet: '🧧 설(뗏) 연휴', hung: '🥁 흥왕 기념일', unity: '🕊️ 통일의 날',
    labor: '🎈 노동절', kids: '🪁 아동절', national: '🇻🇳 독립기념일', moon: '🏮 중추절', women: '🌹 여성의 날', teacher: '💐 스승의 날' };

  const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
  const lunar = () => (window.HOLIDAYS?.days || []).filter((x) => LUNAR[x.short]).map((x) => [x.d, x.to || x.d, LUNAR[x.short]]);
  // 바로 그날의 휴일 (오늘 탭의 인사말은 휴일 당일에만)
  const onDay = (t) => lunar().find(([d, to]) => d <= t && to >= t)?.[2] || FIXED[t.slice(5)] || '';
  // 배경 효과는 휴일이 있는 달 내내. 한 달에 휴일이 둘이면(4월·9월 등) 오늘과 더 가까운 쪽
  function monthly(t) {
    const hit = onDay(t);
    if (hit) return hit;
    const m = t.slice(0, 7), day = (d) => Date.parse(d + 'T00:00Z') / 86400000;
    const list = Object.entries(FIXED).filter(([d]) => d !== '12-31' && d.slice(0, 2) === m.slice(5)) // 12월은 크리스마스, 새해 효과는 31일부터
      .map(([d, k]) => [t.slice(0, 5) + d, t.slice(0, 5) + d, k])
      .concat(lunar().filter(([d, to]) => d.slice(0, 7) <= m && to.slice(0, 7) >= m));
    const gap = ([d, to]) => Math.max(day(d) - day(t), day(t) - day(to));
    return list.sort((x, y) => gap(x) - gap(y))[0]?.[2] || '';
  }
  const forced = () => { const f = new URLSearchParams(location.search).get('fx'); return f == null ? null : LABEL[f] ? f : ''; };
  const theme = () => forced() ?? monthly(today());

  const R = (a, b) => a + Math.random() * (b - a);
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  // 떨어지는 것(눈·꽃잎·색종이) / 떠오르는 것(풍선·등불) / 가로질러 나는 것(산타·새·비행기)
  const fall = (n, cls, inner = () => '', slow = 1) => many(n, (i) => {
    const d = R(6, 12) * slow;
    return `<i class="fx-fall ${cls}" style="left:${R(-4, 100).toFixed(1)}%;--s:${R(.6, 1.25).toFixed(2)};--dx:${R(-30, 40).toFixed(0)}px;animation-duration:${d.toFixed(1)}s;animation-delay:${(-R(0, d)).toFixed(1)}s">${inner(i)}</i>`;
  });
  const rise = (n, inner) => many(n, (i) => {
    const d = R(11, 18);
    return `<i class="fx-rise" style="left:${((i + R(.15, .75)) * 100 / n).toFixed(1)}%;--s:${R(.7, 1.1).toFixed(2)};--dx:${R(-20, 20).toFixed(0)}px;animation-duration:${d.toFixed(1)}s;animation-delay:${(-R(0, d)).toFixed(1)}s">${inner(i)}</i>`;
  });
  const fly = (inner, top, dur, delay = 0, cls = '') => `<i class="fx-fly ${cls}" style="top:${top}%;animation-duration:${dur}s;animation-delay:${delay}s">${inner}</i>`;
  // 불꽃놀이: 점들이 가운데에서 퍼짐
  const COLORS = ['#ffd43b', '#ff6b6b', '#74c0fc', '#f783ac', '#8ce99a'];
  const fireworks = (n, colors = COLORS) => many(n, (i) => {
    const c = colors[i % colors.length], x = (i + .5) * 100 / n + R(-6, 6), y = R(22, 58);
    return `<i class="fx-fire" style="left:${x.toFixed(0)}%;top:${y.toFixed(0)}%;animation-delay:${(i * .9).toFixed(1)}s"><svg viewBox="-50 -50 100 100" width="96" height="96">${
      many(14, (k) => { const a = k * Math.PI / 7, r = k % 2 ? 42 : 30; return `<path d="M${(Math.cos(a) * r * .45).toFixed(1)},${(Math.sin(a) * r * .45).toFixed(1)}L${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`; })}</svg></i>`;
  });
  const starPts = (r, q = r * .4) => many(10, (k) => { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? q : r; return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)} `; });
  // 위쪽에 걸린 줄 장식 (깃발·전구·등)
  const garland = (n, item) => `<div class="fx-garland">${many(n, (i) => `<b style="--i:${i};top:${(Math.sin((i + .5) / n * Math.PI * 3) ** 2 * 7).toFixed(0)}px">${item(i)}</b>`)}</div>`;

  const FLAG = `<svg viewBox="0 0 24 17" width="22" height="16"><rect x=".5" y=".5" width="23" height="16" rx="1.5" fill="#da251d" stroke="#fff" stroke-opacity=".75"/><polygon transform="translate(12 9)" points="${starPts(5.4)}" fill="#ff0"/></svg>`;
  const LANTERN = '<svg viewBox="0 0 24 38" width="15" height="24"><path d="M12 0v6" stroke="#b8860b" stroke-width="1.4"/><rect x="7" y="5" width="10" height="3" rx="1" fill="#f0b429"/><ellipse cx="12" cy="16" rx="10.5" ry="8.6" fill="#e03131" stroke="#ffd8a8" stroke-width=".8"/><path d="M12 7.6v16.8M6.5 9q-3 7 0 14M17.5 9q3 7 0 14" stroke="#ffa94d" stroke-width=".9" fill="none"/><rect x="7" y="24" width="10" height="3" rx="1" fill="#f0b429"/><path d="M10 27v8M12 27v10M14 27v8" stroke="#f0b429" stroke-width="1.2"/></svg>';
  // 별 모양 등(đèn ông sao): 베트남 중추절의 상징
  const STARLAMP = `<svg viewBox="-16 -16 32 44" width="20" height="27"><circle r="14" fill="none" stroke="#f0b429" stroke-width="1.6"/><polygon points="${starPts(13, 5.6)}" fill="#fa5252" stroke="#ffe066" stroke-width="1.4"/><circle r="3.4" fill="#ffe066"/><path d="M0 14v13" stroke="#8d5524" stroke-width="1.8"/></svg>`;
  const flower = (c, m) => `<svg viewBox="-10 -10 20 20" width="16" height="16">${many(5, (k) => `<ellipse cy="-5" rx="3.7" ry="4.6" fill="${c}" transform="rotate(${k * 72})"/>`)}<circle r="2.2" fill="${m}"/></svg>`;
  const balloon = (c) => `<svg viewBox="0 0 24 46" width="22" height="42"><path d="M12 27q4 8 0 18" stroke="#868e96" stroke-width=".9" fill="none"/><ellipse cx="12" cy="13" rx="10" ry="12.4" fill="${c}"/><path d="M9.5 28l2.5-3 2.5 3z" fill="${c}"/><ellipse cx="8.4" cy="8.4" rx="2.4" ry="3.6" fill="#fff" opacity=".5"/></svg>`;
  const deer = (x, nose) => `<g transform="translate(${x} 0)" stroke-linecap="round"><g stroke="#7a4a24" stroke-width="2.3" fill="none"><path class="fx-leg" d="M6 29l-5 8M10 29l-1 9"/><path class="fx-leg l2" d="M23 29l5 7M20 29l6 9"/></g><ellipse cx="14.5" cy="25" rx="11" ry="5.8" fill="#a0673a"/><path d="M21 24l5-11 5 3-5 11z" fill="#a0673a"/><ellipse cx="31" cy="13.5" rx="5.6" ry="3.7" fill="#b57a4a"/><path d="M27 10l-3-7M25.4 6.4l-4-.8M29 9.6l1-8M29.6 5l4-2.4" stroke="#6b3f1d" stroke-width="1.5" fill="none"/><circle cx="31" cy="12.4" r=".9" fill="#2b1a0e"/><circle cx="36.4" cy="13.6" r="${nose ? 2.7 : 1.4}" fill="${nose ? '#ff2d2d' : '#3b2415'}"/>${nose ? '<circle class="fx-nose" cx="36.4" cy="13.6" r="5" fill="#ff5b5b" opacity=".4"/>' : ''}<path d="M4 22l-3-2" stroke="#fff" stroke-width="2.4"/><path d="M20 20l4 10" stroke="#e03131" stroke-width="1.8"/></g>`;
  const SANTA = `<svg viewBox="0 0 172 50" width="190" height="55"><path d="M44 27Q80 21 148 22" stroke="#c92a2a" stroke-width="1.2" fill="none"/>
    <path d="M9 14q-7 9 3 20h33q7-3 5-13l-7 4H25q-5-10-16-11z" fill="#d6203a" stroke="#ffd43b" stroke-width="1.3"/><path d="M5 41h42q8 0 8-7M15 34v7M39 34v7" stroke="#e8a90c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M7 16Q3 3 15 4q8 1 7 13l-3 6z" fill="#8f5b2e"/><rect x="11" y="3" width="6" height="5" rx="1" fill="#2f9e44"/>
    <path d="M24 26q0-13 9-13t9 13z" fill="#e03131"/><path d="M24 25h18" stroke="#fff" stroke-width="2.4"/><path d="M38 18l8 5" stroke="#e03131" stroke-width="4" stroke-linecap="round"/><circle cx="33" cy="10" r="5" fill="#ffd9b8"/><path d="M28 11q5 11 10.4 0-5 3-10.4 0z" fill="#fff"/><path d="M27.6 7.6Q29 0 37 2q-7 0 1.6 5.6z" fill="#e03131"/><path d="M27.4 7.8h11.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="26" cy="4.4" r="1.9" fill="#fff"/><path d="M28.4 4L26 4.4" stroke="#e03131" stroke-width="2"/><circle cx="35.4" cy="9.4" r=".8" fill="#222"/>
    ${deer(56)}${deer(93)}${deer(130, 1)}</svg>`;
  const DOVE = '<svg viewBox="0 0 40 28" width="34" height="24"><g fill="#fff" stroke="#8fa3b8" stroke-width=".9"><path d="M3 17q9-1 14 1 8 3 14-4l6-1-4-3q-4-2-7 2-6 5-13 2z"/><path class="fx-wing" d="M15 14Q12 3 20 0q6 6 5 13z"/></g><path d="M33 13l5 4" stroke="#2f9e44" stroke-width="1.4"/><circle cx="32.6" cy="10.8" r=".8" fill="#333"/></svg>';
  // 락새(chim Lạc): 동선 청동북에 새겨진 새
  const LAC = '<svg viewBox="0 0 56 26" width="50" height="23"><g fill="#c98a1b" stroke="#7a4d08" stroke-width=".7"><path d="M2 17l14-4q10-5 20-3l18 2-17 2q-7 6-16 5z"/><path class="fx-wing" d="M20 12Q14 3 22 0q9 5 10 11z"/><path d="M37 10q-5-5-10-6 7-1 12 5z"/></g><circle cx="39" cy="11.6" r=".9" fill="#3b2405"/></svg>';
  const DRUM = `<svg class="fx-drum" viewBox="-60 -60 120 120" width="150" height="150"><g fill="none" stroke="#d9a02b"><circle r="56" stroke-width="3"/><circle r="47" stroke-width="1.4"/><circle r="34" stroke-width="1.4"/><circle r="40.5" stroke-width="6" stroke-dasharray="3 5"/><circle r="51.5" stroke-width="4" stroke-dasharray="1.6 4"/></g><polygon points="${many(28, (k) => { const a = k * Math.PI / 14, d = k % 2 ? 11 : 29; return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)} `; })}" fill="#d9a02b"/></svg>`;
  const JET = (c) => `<svg viewBox="0 0 150 20" width="150" height="20"><defs><linearGradient id="fxj${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity=".9"/></linearGradient></defs><path d="M0 4Q60 7 118 9v3Q60 14 0 18z" fill="url(#fxj${c.slice(1)})"/><path d="M116 10.5l10-3 4-6h3l-1 6 14 2.6-14 2.6 1 6h-3l-4-6z" fill="#52616f"/></svg>`;
  const KITE = '<svg viewBox="0 0 44 54" width="40" height="49"><path d="M20 28q12 8 4 14t2 12" stroke="#868e96" fill="none"/><path d="M20 2l16 13-16 15L6 15z" fill="#ffd43b"/><path d="M20 2v28L6 15z" fill="#ff8787"/><path d="M6 15h30" stroke="#fff"/><path d="M22 36l7-2-3 6zM20 45l7-1-4 5z" fill="#4dabf7"/></svg>';
  const envelope = '<svg viewBox="0 0 16 22" width="14" height="19"><rect width="16" height="22" rx="2" fill="#e03131" stroke="#ffd43b" stroke-width=".8"/><path d="M0 3q8 8 16 0" stroke="#ffd43b" fill="none"/><circle cx="8" cy="11.5" r="3" fill="#ffd43b"/></svg>';
  const confetti = (cs) => (i) => `<svg viewBox="0 0 8 12" width="7" height="10"><rect width="8" height="12" rx="1" fill="${cs[i % cs.length]}"/></svg>`;
  const starBit = (i) => `<svg viewBox="-8 -8 16 16" width="13" height="13"><polygon points="${starPts(7.4)}" fill="${i % 3 ? '#ffd43b' : '#ff6b6b'}" stroke="#e8890c" stroke-width=".5"/></svg>`;
  const emo = (list) => (i) => `<span class="fx-emo">${list[i % list.length]}</span>`;

  const FX = {
    xmas: () => fall(34, 'fx-snow', () => '', .9) + garland(12, (i) => `<svg viewBox="0 0 10 15" width="9" height="14"><rect x="3" width="4" height="4" fill="#495057"/><ellipse class="fx-bulb" cx="5" cy="9" rx="4" ry="5.4" fill="${COLORS[i % 5]}"/></svg>`) + fly(SANTA, 34, 15, -4, 'fx-bob'),
    newyear: () => fireworks(5) + fall(16, '', confetti(COLORS)),
    tet: (south) => garland(6, () => LANTERN) + fall(18, '', () => south ? flower('#ffd43b', '#e8590c') : flower('#ff9ebb', '#e03131'), 1.1) + fall(4, '', () => envelope, 1.2) + fireworks(3, ['#ffd43b', '#ff6b6b']),
    hung: () => DRUM + fly(LAC, 20, 17, -3) + fly(LAC, 34, 17, -5) + fly(LAC, 50, 19, -13),
    unity: () => garland(10, () => FLAG) + fly(DOVE, 26, 16, -3) + fly(DOVE, 40, 16, -5) + fly(DOVE, 30, 20, -14) + fall(12, '', starBit, 1.1),
    national: () => garland(10, () => FLAG) + fireworks(4, ['#ffd43b', '#ff6b6b', '#fff3bf']) + fly(JET('#e03131'), 24, 11, -2) + fly(JET('#fab005'), 38, 11, -2.5) + fall(12, '', starBit, 1.1),
    labor: () => rise(7, (i) => balloon(['#e03131', '#fab005', '#1c7ed6'][i % 3])) + fall(14, '', confetti(['#e03131', '#fab005', '#1c7ed6'])),
    kids: () => rise(6, (i) => balloon(['#ff8787', '#ffd43b', '#69db7c', '#74c0fc', '#da77f2'][i % 5])) + fly(KITE, 22, 18, -6, 'fx-bob') + fly(KITE, 40, 23, -17, 'fx-bob'),
    moon: () => '<i class="fx-moon"></i>' + garland(5, (i) => i % 2 ? LANTERN : STARLAMP) + rise(6, () => `<svg viewBox="0 0 20 24" width="18" height="22"><path d="M3 3q7-5 14 0l-2 18H5z" fill="#ffa94d"/><path d="M6 19q4-9 8 0z" fill="#fff3bf"/></svg>`),
    women: () => fall(16, '', emo(['🌹', '🌸', '🌷', '💗']), 1.1),
    teacher: () => fall(14, '', emo(['💐', '🌻', '📖', '🌼', '✏️']), 1.2),
  };

  let shown = null;
  window.holidayFx = () => {
    const box = document.querySelector('#fx'); if (!box) return;
    const t = theme(), south = typeof getPlace === 'function' && getPlace().lat < 16; // 설 꽃: 북부 복숭아꽃, 남부 노란 매화
    const key = t + (south ? 's' : 'n');
    if (key === shown) return;
    shown = key;
    box.hidden = !t;
    box.innerHTML = t ? FX[t](south) : '';
  };
  window.holidayLabel = () => LABEL[forced() ?? onDay(today())] || '';
  holidayFx();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) holidayFx(); }); // 켜 둔 채 날짜가 바뀐 경우
})();
