// Vercel Edge Function 어댑터 (Cloudflare 대신 Vercel을 쓸 때)
// 1) worker/src/judge-core.js 를 이 파일 옆 ../lib/ 로 복사  2) Vercel 환경 변수에 ANTHROPIC_API_KEY 등록
// 주의: Edge 인스턴스 메모리는 공유되지 않으므로 레이트리밋·캐시는 "최선 노력"입니다.
//       엄격한 제한이 필요하면 Upstash Redis 같은 KV를 get/put 인터페이스로 감싸 store에 넘기세요.
import { handle, memoryStore } from '../lib/judge-core.js';

export const config = { runtime: 'edge' };
const mem = memoryStore();

export default async function handler(request) {
  const env = {};
  for (const k of ['ANTHROPIC_API_KEY', 'MODEL', 'CLAUDE_MODEL', 'EFFORT', 'ALLOWED_ORIGINS', 'RPM_PER_IP', 'MAX_TRIES_PER_PUZZLE', 'MONTHLY_CALL_LIMIT', 'MAX_CONCURRENT', 'CACHE_TTL_DAYS']) {
    if (process.env[k]) env[k] = process.env[k];
  }
  return handle(request, env, { store: mem });
}
