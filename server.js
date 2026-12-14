// AI 오케스트레이션 대시보드 - 서버
// 외부 라이브러리 없이 Node.js(18 이상) 기본 기능만 사용합니다. 실행: node server.js

const http = require("http");
const fs = require("fs");
const path = require("path");

// ---------- 1. .env 파일 읽기 ----------
function loadEnv() {
  const file = path.join(__dirname, ".env");
  if (!fs.existsSync(file)) return;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadEnv();

const PORT = Number(process.env.PORT || 3000);
const KEYS = {
  anthropic: process.env.ANTHROPIC_API_KEY || "",
  openai: process.env.OPENAI_API_KEY || "",
  gemini: process.env.GEMINI_API_KEY || "",
};
const MODELS = {
  anthropic: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
  openai: process.env.OPENAI_MODEL || "gpt-6.3-astra",
  gemini: process.env.GEMINI_MODEL || "gemini-3.6-flash",
};

// ---------- 2. 에이전트 목록 (agents.json) ----------
function agentKey(a) {
  if (a.provider === "compatible") return process.env[a.keyEnv] || "";
  return KEYS[a.provider] || "";
}

function loadAgents() {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, "agents.json"), "utf8"));
  return list
    .filter((a) => a.enabled !== false)
    .map((a) => ({
      ...a,
      connected: a.provider === "manual" ? false : Boolean(agentKey(a)),
    }));
}

// ---------- 3. AI 서비스별 호출 함수 (어댑터) ----------
async function callAnthropic(system, prompt) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": KEYS.anthropic,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODELS.anthropic,
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(`Claude 오류: ${data.error?.message || r.status}`);
  return data.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
}

async function safeFetch(label, url, opts) {
  try {
    return await fetch(url, opts);
  } catch {
    throw new Error(`${label} 오류: 서버에 연결하지 못했습니다. 인터넷 연결이나 agents.json 의 baseUrl 을 확인하세요.`);
  }
}

// OpenAI 방식(채팅 완성 API)을 따르는 모든 서비스에 공통으로 사용
// (ChatGPT, Grok, Mistral, DeepSeek, Perplexity, Meta Muse 등)
async function callChatCompletions({ url, key, model, label }, system, prompt) {
  const r = await safeFetch(label, url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  });
  const text = await r.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${label} 오류: 응답을 읽을 수 없습니다 (${r.status})`);
  }
  if (!r.ok) throw new Error(`${label} 오류: ${data.error?.message || data.message || r.status}`);
  return data.choices[0].message.content;
}

async function callOpenAI(system, prompt) {
  return callChatCompletions(
    { url: "https://api.openai.com/v1/chat/completions", key: KEYS.openai, model: MODELS.openai, label: "ChatGPT" },
    system,
    prompt
  );
}

async function callGemini(system, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": KEYS.gemini },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(`Gemini 오류: ${data.error?.message || r.status}`);
  return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n");
}

const ADAPTERS = { anthropic: callAnthropic, openai: callOpenAI, gemini: callGemini };

// 키가 없을 때 화면 확인용 가짜 응답 (데모 모드)
function demoReply(agentName, prompt) {
  return `[데모 응답 - ${agentName}]\nAPI 키가 설정되지 않아 예시 문장을 보여줍니다.\n\n받은 지시: ${prompt.slice(0, 200)}${prompt.length > 200 ? "..." : ""}\n\n.env 파일에 API 키를 넣으면 실제 AI 답변이 표시됩니다.`;
}

// 오케스트레이터(총괄 AI): Claude 우선, 없으면 연결된 다른 AI 사용
function orchestratorProvider() {
  const pref = process.env.ORCHESTRATOR || "anthropic";
  if (KEYS[pref]) return pref;
  return ["anthropic", "openai", "gemini"].find((p) => KEYS[p]) || null;
}

async function ask(provider, system, prompt) {
  return ADAPTERS[provider](system, prompt);
}

// ---------- 4. 오케스트레이션 단계 ----------
async function makePlan(task) {
  const agents = loadAgents();
  const provider = orchestratorProvider();
  const roster = agents
    .map((a) => `- id: ${a.id} | 이름: ${a.name} | 역할: ${a.role} | ${a.connected ? "연결됨" : "미연결"}`)
    .join("\n");

  if (!provider) {
    // 데모 모드: 에이전트마다 하나씩 단순 배분
    return {
      orchestrator: "데모 모드",
      summary: "API 키가 없어 예시 계획을 만들었습니다.",
      subtasks: agents.slice(0, 3).map((a, i) => ({
        agentId: a.id,
        title: `${i + 1}단계: ${a.role}`,
        instruction: `다음 업무에서 '${a.role}' 부분을 맡아 주세요: ${task}`,
      })),
    };
  }

  const system =
    "너는 여러 AI 에이전트를 지휘하는 총괄 매니저(오케스트레이터)다. 사용자의 업무를 하위 업무로 나누고, 각 하위 업무를 역할이 가장 잘 맞는 에이전트에게 배정한다. 반드시 JSON만 출력한다.";
  const prompt = `사용 가능한 에이전트:\n${roster}\n\n사용자 업무:\n${task}\n\n규칙:\n- 하위 업무는 2~5개.\n- agentId는 위 목록의 id 중 하나만 사용. '연결됨' 에이전트를 우선 배정하고, '미연결' 에이전트는 사용자가 업무에서 직접 이름을 언급한 경우에만 배정.\n- instruction은 해당 에이전트가 그대로 받아 수행할 수 있게 구체적으로 한국어로 작성.\n\n출력 형식(JSON만, 설명 금지):\n{"summary":"전체 계획 한 줄 요약","subtasks":[{"agentId":"...","title":"...","instruction":"..."}]}`;

  const text = await ask(provider, system, prompt);
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  let plan;
  try {
    plan = JSON.parse(json);
  } catch {
    throw new Error("오케스트레이터가 계획을 JSON 형식으로 주지 않았습니다. 다시 시도해 주세요.");
  }
  const ids = new Set(agents.map((a) => a.id));
  plan.subtasks = (plan.subtasks || []).filter((s) => ids.has(s.agentId));
  plan.orchestrator = provider;
  return plan;
}

async function runSubtask(agentId, instruction, task) {
  const agent = loadAgents().find((a) => a.id === agentId);
  if (!agent) throw new Error(`알 수 없는 에이전트: ${agentId}`);

  if (agent.provider === "manual") {
    return {
      manual: true,
      output: `이 에이전트(${agent.name})는 API가 연결되어 있지 않습니다.\n아래 지시문을 복사해 ${agent.name}에 직접 붙여넣고, 받은 답을 이 칸에 붙여넣어 주세요.\n\n---\n${instruction}`,
    };
  }
  if (!agent.connected) return { demo: true, output: demoReply(agent.name, instruction) };

  const system = `너는 '${agent.name}' 에이전트다. 역할: ${agent.role}. 팀의 전체 업무 중 너에게 배정된 부분만 충실히 수행하라.`;
  const prompt = `[전체 업무]\n${task}\n\n[너에게 배정된 업무]\n${instruction}`;
  if (agent.provider === "compatible") {
    const model = (agent.modelEnv && process.env[agent.modelEnv]) || agent.model;
    const url = agent.baseUrl.replace(/\/$/, "") + "/chat/completions";
    return { output: await callChatCompletions({ url, key: agentKey(agent), model, label: agent.name }, system, prompt) };
  }
  return { output: await ask(agent.provider, system, prompt) };
}

async function compose(task, results) {
  const provider = orchestratorProvider();
  const body = results.map((r) => `### ${r.agentName} - ${r.title}\n${r.output}`).join("\n\n");
  if (!provider) return `[데모 최종 결과]\n각 에이전트의 결과를 모아 정리한 예시입니다.\n\n${body}`;
  const system = "너는 총괄 매니저다. 여러 에이전트의 결과물을 하나의 완성된 최종 결과로 통합한다.";
  const prompt = `[원래 업무]\n${task}\n\n[에이전트별 결과]\n${body}\n\n위 결과를 중복 없이 통합해, 핵심 결론을 먼저 제시하고 근거를 뒤에 정리한 최종 결과물을 한국어로 작성하라.`;
  return ask(provider, system, prompt);
}

// ---------- 5. 웹 서버 ----------
function sendJSON(res, status, obj) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = "";
    req.on("data", (c) => (s += c));
    req.on("end", () => {
      try {
        resolve(s ? JSON.parse(s) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(path.join(__dirname, "public", "index.html")));
    }
    if (req.method === "GET" && req.url === "/api/agents") {
      return sendJSON(res, 200, { agents: loadAgents(), orchestrator: orchestratorProvider() });
    }
    if (req.method === "POST" && req.url === "/api/plan") {
      const { task } = await readBody(req);
      if (!task) return sendJSON(res, 400, { error: "업무 내용을 입력해 주세요." });
      return sendJSON(res, 200, await makePlan(task));
    }
    if (req.method === "POST" && req.url === "/api/run") {
      const { agentId, instruction, task } = await readBody(req);
      return sendJSON(res, 200, await runSubtask(agentId, instruction, task));
    }
    if (req.method === "POST" && req.url === "/api/compose") {
      const { task, results } = await readBody(req);
      return sendJSON(res, 200, { output: await compose(task, results || []) });
    }
    sendJSON(res, 404, { error: "없는 주소입니다." });
  } catch (e) {
    sendJSON(res, 500, { error: e.message });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  const on = loadAgents().filter((a) => a.connected).map((a) => a.name);
  console.log("==============================================");
  console.log(" AI 오케스트레이션 대시보드가 실행되었습니다.");
  console.log(` 브라우저에서 열기: http://localhost:${PORT}`);
  console.log(` 연결된 AI: ${on.length ? on.join(", ") : "없음 (데모 모드)"}`);
  console.log(" 종료하려면 이 창에서 Ctrl + C 를 누르세요.");
  console.log("==============================================");
});
