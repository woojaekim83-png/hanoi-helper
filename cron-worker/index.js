// 베트남 생활 도우미 예약 실행기 (Cloudflare Worker)
//
// GitHub 자체 예약(schedule)은 자주 밀리거나 빠져서(30분 예약의 35%만 실행, 12/16엔 11시간 공백)
// Cloudflare의 정확한 예약으로 30분마다 GitHub Actions '뉴스 수집'(news.yml)을 실행시킵니다.
// 웹 주소는 없고(workers_dev = false) 예약 실행만 합니다.
//
// 필요한 비밀값: GH_TOKEN — 이 저장소(hanoi-helper)의 Actions 쓰기만 허용한 GitHub 세분화 토큰
// 설정·교체 방법: docs/예약-실행.md

const REPO = 'woojaekim83-png/hanoi-helper';
const WORKFLOWS = ['news.yml'];   // 30분마다 실행할 워크플로 (다른 것도 넣을 수 있음)

const HINT = {
  401: 'GH_TOKEN이 틀렸거나 만료됐어요. 새 토큰을 만들어 다시 넣어 주세요 (docs/예약-실행.md).',
  403: 'GH_TOKEN에 Actions 쓰기 권한이 없어요.',
  404: 'GH_TOKEN이 hanoi-helper 저장소에 접근할 수 없거나 워크플로 파일 이름이 바뀌었어요.',
  422: '워크플로에 workflow_dispatch가 없거나 main 브랜치를 찾지 못했어요.',
};

export default {
  async scheduled(controller, env) {
    if (!env.GH_TOKEN) {
      throw new Error('GH_TOKEN 비밀값이 없어요. cron-worker 폴더에서 npx wrangler secret put GH_TOKEN 으로 넣어 주세요.');
    }
    const results = await Promise.allSettled(WORKFLOWS.map((w) => dispatch(env.GH_TOKEN, w)));
    const failed = results.filter((r) => r.status === 'rejected').map((r) => r.reason.message);
    // 실패를 던져야 Cloudflare 대시보드의 예약 실행 기록에 '실패'로 남아요
    if (failed.length) throw new Error(failed.join(' / '));
  },
};

async function dispatch(token, workflow) {
  const url = `https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/dispatches`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'hanoi-helper-cron',   // GitHub API는 User-Agent가 꼭 있어야 해요
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
    if (res.ok) {
      console.log(`${workflow} 실행 요청 성공 (${res.status})`);
      return;
    }
    const body = (await res.text()).slice(0, 300);
    const msg = `${workflow} 실행 요청 실패 ${res.status}: ${HINT[res.status] || body}`;
    // 토큰·권한 문제는 다시 해도 같으니 바로 실패, GitHub 일시 오류(5xx 등)만 두 번 더 시도
    if (HINT[res.status] || attempt >= 3) throw new Error(msg);
    console.warn(`${msg} → ${attempt * 10}초 뒤 다시 시도`);
    await new Promise((r) => setTimeout(r, attempt * 10000));
  }
}
