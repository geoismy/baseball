// Cloudflare Workers 진입점: 게임 화면(joy 폴더)과 AI 심판(/api/judge)을 한 워커에서 함께 제공
// 배포: GitHub에 올리면 Cloudflare가 자동 배포 (또는 npx wrangler deploy)
// 키 등록: Cloudflare 대시보드 Settings → Variables and Secrets 의 Secret ANTHROPIC_API_KEY
import { handle, memoryStore } from './judge-core.js';

const mem = memoryStore(); // KV 바인딩이 없을 때만 쓰는 임시 저장소 (인스턴스별, 재시작 시 초기화)
const PREFIX = '/baseball'; // 나중에 geois.my/baseball 경로로 연결할 때를 위한 접두어

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // geois.my/baseball → geois.my/baseball/ (상대 경로 이미지·JSON이 제대로 불리도록)
    if (url.pathname === PREFIX) return Response.redirect(url.origin + PREFIX + '/' + url.search, 301);
    let path = url.pathname.startsWith(PREFIX + '/') ? url.pathname.slice(PREFIX.length) : url.pathname;

    // AI 심판
    if (path.startsWith('/api/')) {
      const store = env.CB_KV || mem;
      return handle(request, env, { store, ip: request.headers.get('cf-connecting-ip') || undefined });
    }
    // 게임 화면 (wrangler.toml 의 [assets] = ../joy)
    if (env.ASSETS) {
      const u = new URL(request.url); u.pathname = path;
      return env.ASSETS.fetch(new Request(u, request));
    }
    return new Response('Not found', { status: 404 });
  },
};
