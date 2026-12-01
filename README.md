# 숫자야구 말고 도시야구 (City Baseball)

숨겨진 세 도시와 그 순서를 숫자야구 규칙(스트라이크·볼·아웃)으로 맞히고, 홈런을 치면 세 도시의 공통점을 써서 AI 심판에게 채점받는 지리 수업용 웹 게임입니다.

- **세계도시야구**: 세계 310개 도시
- **한국도시야구**: 161개 시·군 (전남·광주 통합 전 행정구역)
- **혼자하기 / 대결하기**: 대결은 10개 패러디 구단 중에서 골라 9회말 연장전처럼 번갈아 공격
- **한 걸음 더: 도시탐색**: AI 심판의 판정·해설과 세 도시 비교표(위상, 별명, 역사, 인구, 기후 등)

실제 서비스: <https://joy-baseball.geoismyfault.workers.dev/> (Cloudflare Worker `joy-baseball`이 게임 화면과 AI 심판을 함께 제공)

## 폴더 구조

```
joy/      정적 웹 페이지 (그대로 웹 서버에 올리면 됨)
  index.html   게임 전체 (HTML·CSS·JS 한 파일)
  cities.json  세계 도시 자료
  korea.json   한국 시·군 자료와 지도
  world.json   세계 지도(국경선)
  notes.json   선생님이 확인한 최신 정보 (AI가 모르는 새 사실)
  config.js    AI 심판 서버 주소
  img/         로고와 구단 엠블럼
worker/   AI 심판 서버 (Cloudflare Workers + Anthropic Claude)
qa/       AI 채점 일관성 점검 스크립트
GUIDE.md  설치·운영·자료 설명서 (먼저 읽어 주세요)
```

## 빠른 시작

1. `joy/` 폴더를 웹 서버에 올립니다. 로컬에서 볼 때는 `cd joy && python3 -m http.server`로 연 뒤 <http://localhost:8000>에 들어갑니다. 파일을 더블클릭해서 열면 JSON을 읽지 못해요.
2. AI 심판 서버: Claude Console(platform.claude.com)에서 API 키를 만들고, `cd worker && npx wrangler secret put ANTHROPIC_API_KEY`로 등록한 뒤 `npx wrangler deploy`로 배포합니다. 배포된 주소를 `joy/config.js`에 넣습니다.
3. `worker/wrangler.toml`의 `ALLOWED_ORIGINS`에 게임을 올린 주소를 넣습니다. GitHub Pages에도 올린다면 `https://아이디.github.io`도 쉼표로 함께 적어야 해요.

서버를 연결하지 않아도 게임은 됩니다. 이때 공통점 채점은 "프롬프트 복사" 방식(프롬프트를 복사해 아무 AI에 붙여넣고 답을 다시 붙여넣기)으로 바뀌어요.

**API 키는 절대 `joy/` 폴더나 저장소에 넣지 마세요.** 키는 워커의 비밀값(secret)으로만 둡니다.

## AI 사용과 학생 안전

공통점 채점은 AI(Anthropic Claude)가 합니다. 학생(18세 미만)이 쓰는 서비스라서 Anthropic의 미성년자 서비스 지침에 따라 AI 사용 사실을 화면에 알리고(「AI 사용 안내」), 개인정보를 받지 않으며(세 도시 이름과 답안 문장만 전송), 모든 채점 지시문에 학생 안전 규칙을 붙입니다. 이 서비스는 개인정보 보호법 등 학생 보호 관련 법령을 지키도록 운영합니다. 자세한 내용은 `GUIDE.md`의 「학생 안전」을 보세요.

## 자료 출처

| 자료 | 출처 |
|---|---|
| 세계 도시 인구 | UN 「World Urbanization Prospects 2018」 2025년 추정(도시권), 작은 도시는 [GeoNames](https://www.geonames.org/) (CC BY 4.0) |
| 세계 도시 목록 | 모리기념재단 GPCI, Oxford Economics Global Cities Index 2026, 각국 수도, 지리 교과서 사례 도시 등 |
| 세계 도시 등급 | GaWC 「The World According to GaWC 2026」 알파 등급 |
| 기후 | 쾨펜 기후 구분 지도 (Rubel 외 2016, 1986~2010년), 일부는 위키백과로 보정 |
| 한국 시·군 인구 | 통계청 2025 인구주택총조사 |
| 한국 지도 | [geotasoo/coloring_korea_map](https://github.com/geotasoo/coloring_korea_map) (GADM 기반) |
| 세계 지도 | Natural Earth (퍼블릭 도메인) |
| 글꼴 | Google Fonts: Black Han Sans, Gothic A1, Orbitron (SIL OFL) |

자세한 기준과 한계는 `GUIDE.md`의 「도시 데이터」를 보세요.

## 버전

첫 화면 맨 아래에 버전이 보이고, 변경 기록은 `GUIDE.md`의 「버전 기록」에 있습니다.
