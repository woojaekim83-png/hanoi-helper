// 서비스 워커: 한 번 열어본 화면을 저장해 두었다가 인터넷이 끊겨도 보여줍니다.
// 전략: 항상 서버에 새 버전이 있는지 확인(no-cache) → 실패하거나, 서버 오류(5xx)거나, 응답이 늦으면 저장본 사용
const CACHE = 'hanoi-helper-v88';
const FILES = ['./', 'index.html', 'weather.html', 'style.css', 'app.js', 'features.js', 'data.js', 'viet1.js', 'viet2.js', 'viet3.js', 'viet4.js', 'viet5.js', 'viet6.js', 'news.json', 'market.json', 'deposit.json', 'images/woori-ci.png', 'quiz.css', 'quiz.js', 'quiz-result.js', 'fortune.js', 'today.js', 'holiday-fx.js', 'metro.js', 'tabs-config.js', 'michelin.html', 'michelin-data.js', 'flights.html', 'flights.json', 'golf.html', 'golf-data.js', 'golf-ratings.json', 'food-icons.js', 'quiz1.js', 'quiz2.js', 'quiz-food.js', 'cities.js', 'city-extra.js', 'city.html', 'rate.html', 'back.js', 'pwa-stats.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'images/10000-back.jpg', 'images/10000-front.jpg', 'images/100000-back.jpg', 'images/100000-front.jpg', 'images/20000-back.jpg', 'images/20000-front.jpg', 'images/200000-back.jpg', 'images/200000-front.jpg', 'images/50000-back.jpg', 'images/50000-front.jpg', 'images/500000-back.jpg', 'images/500000-front.jpg'];

self.addEventListener('install', (e) => {
  // 파일을 다 받았을 때만 새 버전으로 교체. 도중에 끊기면 설치를 취소하고 기존 버전과 저장본을 그대로 둠(다음에 열 때 재시도)
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

const WAIT_MS = 3000;       // 저장본이 있을 때 서버 응답을 기다리는 최대 시간
const SLOW_MS = 30000;      // 한 번 늦으면 이 시간 동안은 기다리지 않고 저장본부터 보여줌(파일마다 3초씩 쌓이지 않게)
let slowUntil = 0;

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // 외부 요청(환율 API, 지폐 사진 등)은 그대로
  // 저장할 때는 주소 끝의 ?t=시각, ?v=버전을 떼고 파일마다 1개만 보관 (붙인 채 저장하면 열 때마다 새로 쌓여 휴대폰 용량을 차지해요)
  const key = url.origin + url.pathname;
  const net = fetch(e.request, { cache: 'no-cache' }).then((res) => {
    if (res.ok) slowUntil = 0;
    if (res.ok && res.type === 'basic') { // 오류 응답(404 등)으로 멀쩡한 저장본을 덮어쓰지 않게
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {}));
    }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // 저장본을 먼저 보여줘도 받던 파일은 끝까지 받아 저장
  e.respondWith((async () => {
    const saved = (await caches.match(key).catch(() => null)) || (await caches.match(e.request, { ignoreSearch: true }).catch(() => null));
    if (!saved) return net; // 저장본이 없으면 끝까지 기다림
    let timer;
    const late = new Promise((ok) => {
      timer = setTimeout(() => { slowUntil = Date.now() + SLOW_MS; ok(null); }, Date.now() < slowUntil ? 0 : WAIT_MS);
    });
    const res = await Promise.race([net.catch(() => null), late]);
    clearTimeout(timer);
    return res && res.status < 500 ? res : saved;
  })());
});
