// Cloudflare Workers 진입점
// 배포: npx wrangler deploy   /   키 등록: npx wrangler secret put ANTHROPIC_API_KEY
import { handle, memoryStore } from './judge-core.js';

const mem = memoryStore(); // KV 바인딩이 없을 때만 쓰는 임시 저장소 (인스턴스별, 재시작 시 초기화)

export default {
  async fetch(request, env) {
    const store = env.CB_KV || mem;
    return handle(request, env, { store, ip: request.headers.get('cf-connecting-ip') || undefined });
  },
};
