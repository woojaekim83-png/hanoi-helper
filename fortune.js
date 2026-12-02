// ─────────────────────────────────────────────
// 🔮 오늘의 띠 운세 (한국식 12지 자축인묘진사오미신유술해 기준)
// 베트남도 같은 12지를 쓰지만 묘(卯)를 고양이, 미(未)를 염소로 불러요 → 작은 설명으로만 보여 줌
// 재미로 보는 운세예요. 같은 날·같은 띠는 항상 같은 결과 (서버·AI 없이 날짜로 골라요)
// 고른 띠는 이 휴대폰에만 저장 (localStorage 'zodiac')
// ─────────────────────────────────────────────
// [이모지, 띠, 지지, 베트남 이름, 베트남에서 다른 동물이면 그 설명]
const ZODIAC = [
  ['🐭', '쥐', '자', 'Tý'], ['🐮', '소', '축', 'Sửu'], ['🐯', '호랑이', '인', 'Dần'], ['🐰', '토끼', '묘', 'Mão', '🐱 베트남에선 고양이띠'],
  ['🐲', '용', '진', 'Thìn'], ['🐍', '뱀', '사', 'Tỵ'], ['🐴', '말', '오', 'Ngọ'], ['🐑', '양', '미', 'Mùi', '🐐 베트남에선 염소띠'],
  ['🐵', '원숭이', '신', 'Thân'], ['🐔', '닭', '유', 'Dậu'], ['🐶', '개', '술', 'Tuất'], ['🐷', '돼지', '해', 'Hợi'],
];
// 나쁜 말은 빼고, 조심할 일도 부드럽게
const FT_MSG = [
  '작은 친절이 큰 기쁨으로 돌아오는 날이에요.',
  '미뤄 둔 일을 시작하기 좋은 날, 첫걸음이 가벼워요.',
  '동료와 나눈 대화에서 좋은 아이디어를 얻어요.',
  '평소보다 집중이 잘 돼요. 중요한 일은 오전에!',
  '뜻밖의 연락이 반가운 소식을 가져와요.',
  '서두르지 않으면 모든 일이 제자리를 찾아요.',
  '오늘은 지갑을 조금 아끼면 다음 주가 든든해요.',
  '가족과 함께하는 저녁이 행운을 불러요.',
  '새로운 길로 가 보면 좋은 발견이 있어요.',
  '웃는 얼굴이 오늘의 최고 부적이에요.',
  '배운 것을 바로 써먹을 기회가 와요.',
  '조금 피곤할 수 있어요. 커피 한 잔의 여유를!',
  '작은 실수는 웃어넘기면 금방 지나가요.',
  '오랜만에 안부를 전하면 좋은 인연이 이어져요.',
  '정리 정돈을 하면 잃어버린 물건을 찾을지도 몰라요.',
  '칭찬 한마디가 하루 분위기를 바꿔요.',
  '계획대로 착착 풀리는 날, 자신감을 가져요.',
  '현지 시장에서 기분 좋은 흥정을 하게 돼요.',
  '운동이나 산책이 행운을 부르는 날이에요.',
  '오늘 들은 조언 하나가 오래 도움이 돼요.',
  '조용히 준비한 일이 인정받는 날이에요.',
  '느긋하게 보내면 마음이 차분해지는 날이에요.',
  '맛있는 한 끼가 기운을 채워 줘요.',
  '모르는 건 물어보세요. 친절한 답이 돌아와요.',
];
// 행운의 음식 (미쉐린·현지 인기 메뉴)
const FT_FOOD = ['분짜', '쌀국수(퍼)', '반미', '반쎄오', '짜조', '분보후에', '껌땀', '반꾸온', '미꽝', '까페 쓰어다', '에그커피', '쩨(베트남 빙수)', '분짜까', '퍼꾸온', '넴루이', '까오러우', '분리에우', '반짱느엉'];
// 행운의 표현 [베트남어, 한글 발음, 뜻]
const FT_PHRASE = [
  ['Chúc may mắn', '쭉 마이 만', '행운을 빌어요'],
  ['Cố lên!', '꼬 렌', '힘내요!'],
  ['Tuyệt vời!', '뚜옛 버이', '최고예요!'],
  ['Vui quá!', '부이 꽈', '정말 즐거워요!'],
  ['Không sao đâu', '콩 싸오 더우', '괜찮아요'],
  ['Cảm ơn nhiều', '깜 언 니에우', '정말 감사합니다'],
  ['Ngon quá!', '응온 꽈', '정말 맛있어요!'],
  ['Hẹn gặp lại', '헨 갑 라이', '또 만나요'],
  ['Chúc một ngày tốt lành', '쭉 못 응아이 똣 라인', '좋은 하루 보내세요'],
  ['Từ từ thôi', '뜨 뜨 토이', '천천히 해요'],
];
const FT_COLOR = [['빨강', '#e03131'], ['노랑', '#f2b705'], ['초록', '#2b8a3e'], ['파랑', '#1c7ed6'], ['보라', '#7048e8'], ['하양', '#adb5bd'], ['주황', '#f76707'], ['분홍', '#e64980']];

// 날짜+띠로 항상 같은 값을 주는 간단한 난수 (mulberry32)
function ftRand(seedStr) {
  let h = 1779033703;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function ftToday(z, day) {
  const r = ftRand(day + '#' + z), pick = (a) => a[Math.floor(r() * a.length)];
  return { stars: 3 + Math.floor(r() * 3), msg: pick(FT_MSG), food: pick(FT_FOOD), phrase: pick(FT_PHRASE), num: 1 + Math.floor(r() * 9), color: pick(FT_COLOR) };
}
// 띠별 예시 출생 연도 (1950~2025, 설날 전 1~2월생은 앞 띠일 수 있어요)
const ftYears = (i) => { const out = []; for (let y = 1952; y <= 2025; y++) if ((y - 4) % 12 === i) out.push(y); return out; };
let ftPicking = false;

function tdFortuneCard() {
  const saved = store.get('zodiac'), z = saved === null ? -1 : Number(saved);
  if (z < 0 || z > 11 || ftPicking) {
    return `<div class="card td-ft">
      <div class="td-head"><h2>🔮 오늘의 띠 운세</h2>${z >= 0 ? '<button type="button" class="td-more" data-ft-cancel>닫기</button>' : ''}</div>
      <p class="ft-ask">내 띠를 골라 주세요 <small>베트남에선 토끼띠를 고양이띠, 양띠를 염소띠라고 불러요</small></p>
      <div class="ft-grid">${ZODIAC.map(([e, n, g], i) => { const ys = ftYears(i); return `<button type="button" class="ft-pick${i === z ? ' on' : ''}" data-zd="${i}">
        <span class="ft-emoji" aria-hidden="true">${e}</span><b>${g} ${n}</b><small>${ys.slice(-4, -1).map((y) => String(y).slice(2)).join('·')}년생</small></button>`; }).join('')}</div>
      <p class="ft-note">1~2월생은 설날 전이면 앞 띠일 수 있어요 · 이 휴대폰에만 저장돼요</p>
    </div>`;
  }
  const [e, n, g, vi, alt] = ZODIAC[z], f = ftToday(z, tdDay());
  return `<div class="card td-ft">
    <div class="td-head"><h2>🔮 오늘의 띠 운세</h2><button type="button" class="td-more" data-ft-edit>띠 바꾸기</button></div>
    <div class="ft-top"><span class="ft-emoji big" aria-hidden="true">${e}</span>
      <span class="ft-who"><b>${n}띠</b> <small>${g}(${vi})${alt ? ' · ' + alt : ''}</small><span class="ft-stars" aria-label="운세 ${f.stars}점">${'★'.repeat(f.stars)}<i>${'★'.repeat(5 - f.stars)}</i></span></span></div>
    <p class="ft-msg">${f.msg}</p>
    <div class="ft-lucky">
      <span><small>행운의 음식</small><b>🍜 ${f.food}</b></span>
      <span><small>행운의 숫자</small><b>${f.num}</b></span>
      <span><small>행운의 색</small><b><i class="ft-color" style="background:${f.color[1]}"></i>${f.color[0]}</b></span>
    </div>
    <button type="button" class="ft-phrase" data-vi="${esc(f.phrase[0])}" aria-label="${esc(f.phrase[0])} 발음 듣기">
      <small>오늘의 행운 한마디</small><b>${esc(f.phrase[0])} <span aria-hidden="true">🔊</span></b><span>${esc(f.phrase[1])} · ${esc(f.phrase[2])}</span></button>
    <p class="ft-note">재미로 보는 운세예요 🙂</p>
  </div>`;
}
document.getElementById('panel-today').addEventListener('click', (e) => {
  const p = e.target.closest('[data-zd]');
  if (p) { store.set('zodiac', p.dataset.zd); ftPicking = false; renderTodayTab(); return; }
  if (e.target.closest('[data-ft-edit]')) { ftPicking = true; renderTodayTab(); return; }
  if (e.target.closest('[data-ft-cancel]')) { ftPicking = false; renderTodayTab(); }
});
