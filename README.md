# AI 오케스트레이션 대시보드 (MVP)

업무 하나를 입력하면 **총괄 AI(기본: Claude)** 가 업무를 하위 업무로 나누고, 각 하위 업무를 역할에 맞는 **AI 에이전트(Claude·ChatGPT·Gemini·Muse·Perplexity·Grok·Mistral·DeepSeek·HASA 등)** 에게 배정합니다. 에이전트들의 결과를 나란히 보여준 뒤, 총괄 AI가 하나의 최종 결과물로 합쳐 줍니다.

```
[업무 입력] → [총괄 AI가 업무 분할·배정] → [에이전트들이 동시에 작업] → [결과 확인·수정] → [최종 결과 통합]
```

- 프로그래밍 지식 없이 **설치 1회 + 더블클릭**으로 실행됩니다.
- API 키가 하나도 없어도 **데모 모드**로 화면과 흐름을 먼저 확인할 수 있습니다.
- Pickle처럼 API가 없는 서비스는 **복사·붙여넣기 방식**으로 함께 쓸 수 있습니다.

---

## 1단계. Node.js 설치 (최초 1회, 약 5분)

Node.js는 이 프로그램을 돌려 주는 실행 도구입니다.

1. https://nodejs.org 에 접속합니다.
2. 초록색 **LTS** 버튼을 눌러 설치 파일을 받습니다.
3. 받은 파일을 실행하고 계속 **Next(다음)** 만 눌러 설치를 마칩니다. 옵션은 바꾸지 않아도 됩니다.
4. 설치가 끝나면 컴퓨터를 한 번 재시작하는 것을 권장합니다.

> 별도의 `npm install` 같은 추가 설치는 필요 없습니다. 이 프로그램은 외부 라이브러리를 쓰지 않습니다.

## 2단계. 프로그램 내려받기

1. GitHub 저장소 페이지에서 초록색 **Code** 버튼 → **Download ZIP** 을 누릅니다.
2. 받은 ZIP 파일을 원하는 위치(예: 바탕화면)에 **압축 해제**합니다.

## 3단계. 일단 데모 모드로 실행해 보기

- **Windows**: 압축을 푼 폴더에서 `start.bat` 을 **더블클릭**합니다.
- **Mac**: `start.command` 를 더블클릭합니다. (처음에 "확인되지 않은 개발자" 경고가 뜨면, 파일을 마우스 오른쪽 클릭 → **열기**)

검은 창(서버)이 뜨고 브라우저에 대시보드가 열립니다. 브라우저가 빈 화면이면 **새로고침(F5)** 을 누르세요.
업무를 입력하고 **업무 나누기** → **최종 결과 합치기** 를 눌러 흐름을 확인합니다.

> 검은 창을 닫으면 대시보드도 꺼집니다. 쓰는 동안에는 창을 열어 두세요.

## 4단계. API 키 발급 (쓰고 싶은 AI만)

API 키는 각 AI 서비스를 프로그램에서 부를 수 있게 해 주는 "비밀번호"입니다. **사용량만큼 요금이 부과**되므로, 각 사이트에서 결제 수단 등록과 사용 한도 설정을 함께 해 두세요. (ChatGPT Plus·Claude Pro 같은 채팅 구독과는 별도 요금입니다.)

> 💡 **처음에는 총괄 AI 1개(Claude 권장) + 1~2개만** 연결해 보시고, 필요할 때 늘리는 것을 권장합니다. 총괄 AI(업무 분할·통합)는 Claude·ChatGPT·Gemini 중 하나의 키가 반드시 있어야 하며, 나머지 AI는 하위 업무 담당으로만 쓰입니다.

### 가입 가이드 (대부분 "Continue with Google" 로 Google 계정 가입 가능)

| AI (기본 역할) | 가입·키 발급 주소 | 키 발급 위치 | 무료 사용 | .env 항목 |
|---|---|---|---|---|
| **Claude** (보고서 작성·총괄) | https://console.anthropic.com | Settings → API Keys → Create Key | 없음(크레딧 선충전) | `ANTHROPIC_API_KEY` |
| **ChatGPT** (초안·요약) | https://platform.openai.com | 우측 상단 프로필 → API keys | 없음(크레딧 선충전) | `OPENAI_API_KEY` |
| **Gemini** (자료 조사) | https://aistudio.google.com/apikey | Get API key → Create API key | **있음**(일일 한도 내 무료) | `GEMINI_API_KEY` |
| **Muse – Meta** (창의 기획) | https://dev.meta.ai | 대시보드 → API Keys | 없음(사용량 과금) | `META_API_KEY` |
| **Perplexity** (웹 검색 조사) | https://www.perplexity.ai/account/api | API 탭 → Generate API Key | 없음(크레딧 충전) | `PERPLEXITY_API_KEY` |
| **Grok – xAI** (비판적 검토) | https://console.x.ai | API Keys → Create API Key | 없음(크레딧 충전) | `XAI_API_KEY` |
| **Mistral** (번역·교정) | https://console.mistral.ai/api-keys | API Keys → Create new key | **있음**(무료 체험 플랜, 한도 낮음) | `MISTRAL_API_KEY` |
| **DeepSeek** (계산·논리 점검) | https://platform.deepseek.com/api_keys | API keys → Create new API key | 없음(저가 충전식) | `DEEPSEEK_API_KEY` |
| **Pickle** | 공개 API 없음 (스마트글라스 기기·앱 서비스로 개발자용 API 미제공) | – | – | 복사·붙여넣기 |
| **HASA** (코드·데이터 처리) | https://open.hasa.re.kr | 이메일 인증 가입 → 개발키 발급 | **있음**(무료 개발키) | `HASA_API_KEY` |

- 무료 여부·요금은 각 사가 수시로 바꿉니다(2026년 12월 기준). 가입 후 **Billing(결제) 메뉴에서 월 사용 한도**를 꼭 설정하세요.
- 가입·약관 동의·결제수단 등록은 본인 인증이 필요하므로 직접 진행해 주세요.
- HASA는 경북IT융합산업기술원이 운영하는 공공 AI 플랫폼(Open AI 서비스허브)으로, Qwen 등 오픈소스 모델을 무료 개발키로 제공합니다. 쓸 수 있는 모델 목록은 사이트의 모델 메뉴에서 확인하고 `.env` 의 `HASA_MODEL` 에 넣으면 됩니다(기본값 `qwen3-coder`). HASA는 Google 계정이 아닌 이메일 인증으로 가입합니다.

## 5단계. 키 넣기 (.env 파일)

1. 3단계에서 실행했다면 폴더에 `.env` 파일이 이미 생겨 있습니다. 없다면 `.env.example` 을 복사해 이름을 `.env` 로 바꿉니다.
   - Windows에서 확장자가 안 보이면: 파일 탐색기 상단 **보기 → 파일 확장명** 체크
2. `.env` 를 **메모장**으로 엽니다. (마우스 오른쪽 클릭 → 연결 프로그램 → 메모장)
3. `=` 뒤에 발급받은 키를 붙여넣고 저장합니다. 예:
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
   ```
4. 검은 창을 닫고 `start.bat`(또는 `start.command`)을 다시 실행합니다.
   검은 창에 `연결된 AI: Claude, ChatGPT ...` 처럼 표시되면 성공입니다.

> ⚠️ `.env` 파일은 비밀번호와 같습니다. 다른 사람에게 보내거나 GitHub에 올리지 마세요. (이 저장소는 `.env` 가 자동으로 올라가지 않도록 설정되어 있습니다.)

---

## 사용 방법

1. **① 업무 입력** 칸에 맡길 일을 적고 **업무 나누기** 를 누릅니다.
2. 총괄 AI가 2~5개 하위 업무로 나누고, 각 에이전트가 동시에 작업합니다.
3. **②** 카드에서 에이전트별 결과를 확인합니다. 카드 안 내용은 직접 고칠 수 있습니다.
   - `직접 입력 필요` 표시 카드(Pickle 등): 지시문을 복사해 해당 서비스에 넣고, 받은 답을 카드에 붙여넣습니다.
4. **③ 최종 결과 합치기** 를 누르면 총괄 AI가 결론 우선 형식으로 통합합니다.
5. **결과 복사** 로 보고서·메일 등에 붙여넣습니다.

## 설정 바꾸기

### 에이전트 역할 바꾸기·추가하기 — `agents.json`
메모장으로 열어 `role`(역할 설명)을 원하는 대로 고치면, 총괄 AI가 그 설명을 보고 업무를 배정합니다.

```json
{ "id": "gemini", "name": "Gemini", "provider": "gemini", "role": "자료 조사, 사실 확인, 데이터 정리" }
```

- 쓰지 않을 에이전트는 `"enabled": false` 로 바꾸면 화면과 배정에서 빠집니다.
- `provider` 에 쓸 수 있는 값: `anthropic`(Claude), `openai`(ChatGPT), `gemini`(Gemini), `compatible`(OpenAI 호환 API를 제공하는 모든 서비스), `manual`(복사·붙여넣기)
- **새 AI 추가**: OpenAI 호환 API를 제공하는 서비스라면 아래처럼 한 덩어리를 추가하고 `.env` 에 키를 넣으면 됩니다.
  ```json
  { "id": "새이름", "name": "표시 이름", "provider": "compatible",
    "baseUrl": "https://api.서비스주소/v1", "keyEnv": "새이름_API_KEY",
    "model": "모델이름", "role": "맡길 역할", "enabled": true }
  ```
- 같은 AI로 역할만 다른 에이전트를 여러 개 둘 수도 있습니다. (예: Claude를 "보고서 작성"과 "리스크 검토" 두 명으로) `id` 만 서로 다르게 하면 됩니다.

### 총괄 AI·모델 바꾸기 — `.env`
- `ORCHESTRATOR=anthropic` → `openai` 또는 `gemini` 로 바꾸면 총괄 AI가 바뀝니다. 지정한 AI의 키가 없으면 키가 있는 다른 AI가 자동으로 맡습니다.
- 각 서비스가 새 모델을 내면 `.env` 의 `..._MODEL` 값만 바꾸면 됩니다. 기본값은 2026년 12월 기준 각 사 문서에서 확인한 이름이며, 오류(`model not found` 등)가 나면 각 사 모델 목록 페이지에서 최신 이름으로 바꿔 주세요.

## 자주 묻는 문제

| 증상 | 해결 |
|---|---|
| `Node.js가 설치되어 있지 않습니다` | 1단계 설치 후 컴퓨터 재시작 |
| 브라우저가 빈 화면 | 검은 창이 켜져 있는지 확인 후 새로고침(F5) |
| `invalid x-api-key`, `Incorrect API key` | `.env` 의 키 앞뒤 공백·따옴표 확인 후 재실행 |
| `model not found` | `.env` 의 모델 이름을 최신 이름으로 수정 |
| `quota`, `billing`, `credit` 관련 오류 | 해당 AI 사이트에서 결제 수단·크레딧 확인 |
| `EADDRINUSE` | 이미 실행 중인 검은 창이 있음 → 기존 창을 닫고 다시 실행 |

## 파일 구성

| 파일 | 역할 |
|---|---|
| `start.bat` / `start.command` | 더블클릭 실행 파일 (Windows / Mac) |
| `server.js` | 총괄 AI 호출, 에이전트별 AI 호출, 결과 통합 |
| `public/index.html` | 대시보드 화면 |
| `agents.json` | 에이전트 목록과 역할 |
| `.env.example` | API 키 입력 양식 (복사해서 `.env` 로 사용) |

터미널에 익숙하다면 `node server.js` 또는 `npm start` 로도 실행할 수 있습니다.

## 다음 단계 아이디어
- 에이전트 간 순차 작업(앞 에이전트 결과를 다음 에이전트가 이어받기)
- 결과를 Word·Excel 파일로 저장
- 업무 이력 저장 및 재사용 템플릿
