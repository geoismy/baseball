// AI 심판 채점 일관성 QA
//   직접 모드 (캐시·제한 없이 모델을 바로 호출, 일관성 측정용):
//     GEMINI_API_KEY=... node qa/run-qa.mjs --runs 3
//   서버 모드 (배포된 엔드포인트 검증, 캐시·횟수 제한이 적용됨):
//     node qa/run-qa.mjs --endpoint https://city-baseball-judge.xxx.workers.dev/api/judge
import { readFile } from 'node:fs/promises';
import { callGemini, DEFAULTS } from '../worker/src/judge-core.js';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(opt('--runs') || 1);
const endpoint = opt('--endpoint');
const only = opt('--only'); // 예: --only T01,T13
const cases = JSON.parse(await readFile(new URL('./cases.json', import.meta.url), 'utf8'))
  .filter(c => !only || only.split(',').includes(c.id));

const cfg = { ...DEFAULTS, GEMINI_API_KEY: process.env.GEMINI_API_KEY, GEMINI_MODEL: process.env.GEMINI_MODEL || DEFAULTS.GEMINI_MODEL, THINKING_LEVEL: process.env.THINKING_LEVEL };
if (!endpoint && !cfg.GEMINI_API_KEY) { console.error('GEMINI_API_KEY 환경 변수 또는 --endpoint 가 필요합니다.'); process.exit(1); }

async function judge(c, run) {
  const items = c.items.map(s => { const [name, sub = ''] = s.split('|'); return { name, sub }; });
  const req = { kind: '도시', items, answer: c.answer };
  if (!endpoint) return callGemini(cfg, req);
  const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...req, session: `qa-${c.id}-${run}-${Date.now()}` }) });
  const j = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${j.error}`);
  return j;
}

let pass = 0, total = 0, unstable = 0;
const rows = [];
for (const c of cases) {
  const scores = [];
  let last;
  for (let r = 0; r < runs; r++) {
    try { last = await judge(c, r); scores.push(last.score); }
    catch (e) { scores.push('ERR'); last = { feedback: e.message }; }
  }
  const ok = scores.every(s => c.expect.includes(s));
  const stable = new Set(scores).size === 1;
  total++; if (ok) pass++; if (!stable) unstable++;
  rows.push({ id: c.id, type: c.type, expect: c.expect.join('/'), got: scores.join(','), result: ok ? 'PASS' : 'FAIL', stable: stable ? '' : '흔들림' });
  if (!ok) console.log(`\n[FAIL] ${c.id} ${c.items.map(s => s.split('|')[0]).join(', ')} — "${c.answer}"\n  기대 ${c.expect.join('/')}점 (${c.why})\n  받은 ${scores.join(',')}점 · ${last?.wrongItems?.map(w => w.name + ': ' + w.reason).join(' / ') || ''}\n  피드백: ${last?.feedback || ''}`);
}
console.log('\n');
console.table(rows);
console.log(`\n통과 ${pass}/${total} (${Math.round(pass / total * 100)}%) · 반복 ${runs}회 중 점수가 흔들린 케이스 ${unstable}개`);
process.exit(pass === total ? 0 : 1);
