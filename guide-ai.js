const aiState = {
  engine: null,
  model: "",
  loading: false,
  chatting: false,
  chatMessages: [
    {
      role: "assistant",
      content: "你好，我可以继续帮你细化拉萨行程。比如输入“7天路线太满了，帮我减少赶路”，我会按你的偏好调整。"
    }
  ]
};

const $ai = (selector) => document.querySelector(selector);

function setAiStatus(text) {
  const node = $ai("#llmStatus");
  if (node) node.textContent = text;
}

function setAiOutput(text) {
  const node = $ai("#llmOutput");
  if (node) node.innerHTML = `<article class="empty-result"><b>状态</b><span>${escapeHtml(text)}</span></article>`;
}

function setChatState(text) {
  const node = $ai("#chatModelState");
  if (node) node.textContent = text;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizePlanText(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/#{1,6}\s*/g, "")
    .replace(/【|】/g, "")
    .replace(/\r/g, "")
    .trim();
}

function renderPlanResult(text) {
  const node = $ai("#llmOutput");
  if (!node) return;
  const clean = normalizePlanText(text);
  const dayParts = clean.split(/(?=Day\s*\d+|第[一二三四五六七\d]+天)/i).filter(Boolean);
  const days = dayParts.length ? dayParts : [clean];
  const cards = days.slice(0, 7).map((part, index) => {
    const titleMatch = part.match(/^(Day\s*\d+|第[一二三四五六七\d]+天)[：:\s-]*(.*)?/i);
    const title = titleMatch ? `${titleMatch[1]} ${titleMatch[2] || ""}`.trim() : `Day ${index + 1}`;
    const body = titleMatch ? part.slice(titleMatch[0].length).trim() : part.trim();
    const lines = body.split(/\n+/).map(cleanListPrefix).filter(Boolean);
    const items = lines.length ? lines : body.split(/[。；;]/).map(line => line.trim()).filter(Boolean);
    return `
      <article class="itinerary-card">
        <div class="day-badge">${escapeHtml(title)}</div>
        <div class="itinerary-list">
          ${items.slice(0, 8).map(item => `<p>${formatItineraryLine(item)}</p>`).join("")}
        </div>
      </article>
    `;
  }).join("");
  const tips = clean.match(/高原|防晒|补水|休息|不适|海拔/) ? "已包含高原适应提醒，出行中请根据身体状态调整节奏。" : "建议补充高原适应、防晒补水和预约提醒。";
  node.innerHTML = `
    <div class="result-head">
      <div><b>AI 智能行程</b><span>根据出发地、天数和兴趣偏好生成</span></div>
      <small>${new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}</small>
    </div>
    <div class="itinerary-cards">${cards}</div>
    <div class="result-tip">${tips}</div>
  `;
}

function formatItineraryLine(line) {
  const safe = escapeHtml(line);
  return safe.replace(/^(上午|下午|晚上|早上|中午|早餐|午餐|晚餐|提醒|建议)[：:]/, "<strong>$1</strong>：");
}

function cleanListPrefix(line) {
  return line
    .replace(/^\s*[-•]\s+/, "")
    .replace(/^\s*\d+[.、]\s+/, "")
    .trim();
}

function getTripPrompt() {
  const start = $ai("#startPlace")?.value || "拉萨市区";
  const days = $ai("#tripDays")?.value || "3天";
  const dayCount = parseInt(days, 10) || 3;
  const theme = $ai("#tripTheme")?.value || "文化体验、自然风光";
  return `你是“智游拉萨”文旅智慧服务平台的本地旅行助手。请为游客生成一份拉萨${days}旅行建议。
出发地：${start}
兴趣偏好：${theme}
要求：
1. 用中文输出。
2. 必须严格输出 ${dayCount} 天，标题从 Day 1 到 Day ${dayCount}，不能少于 ${dayCount} 天。
3. 每一天都必须包含“上午：”“下午：”“晚上：”三段安排。
4. 最后一段必须包含“高原提醒：”。
5. 语气简洁专业，适合网页前端展示。
6. 不要编造实时票价、不要编造官方政策。
7. 如果信息不确定，用“建议提前确认预约状态”表达。`;
}

function getTripContext() {
  const start = $ai("#startPlace")?.value || "拉萨市区";
  const days = $ai("#tripDays")?.value || "3天";
  const theme = $ai("#tripTheme")?.value || "文化体验、自然风光";
  return `当前游客选择：出发地${start}，游玩${days}，兴趣偏好${theme}。`;
}

function fallbackPlan() {
  const days = $ai("#tripDays")?.value || "3天";
  const dayCount = parseInt(days, 10) || 3;
  const theme = $ai("#tripTheme")?.value || "文化体验、自然风光";
  const templates = [
    ["高原适应与老城慢游", "抵达后先办理入住，减少跑跳，适量补水。", "布达拉宫广场、宗角禄康轻松步行，熟悉城区环境。", "八廓街慢游，选择甜茶馆休息。"],
    [theme, "大昭寺与八廓街文化体验，注意尊重寺庙礼仪。", "色拉寺或罗布林卡，根据预约和体力选择。", "尝试藏餐，避免饮酒和剧烈活动。"],
    ["近郊轻体验", "娘热沟、夺底沟或西藏博物馆三选一。", "返回市区购买文创或休整。", "整理照片，选择轻松餐饮。"],
    ["高原自然风光", "前往羊卓雍错方向，途中注意保暖和路况。", "湖边短暂停留拍摄，不做高强度徒步。", "返回市区休息，补充水分。"],
    ["非遗与文创体验", "参观唐卡或藏香相关体验点。", "走访文创街区，了解纹样、藏纸和手作。", "甜茶馆慢坐，感受本地生活节奏。"],
    ["寺院文化深度游", "选择哲蚌寺或甘丹寺方向，提前确认开放情况。", "按体力控制参观时长，避免连续爬坡。", "回到市区休整。"],
    ["弹性休整与返程", "根据身体状态安排轻量购物或补拍。", "预留返程交通时间，检查行李和证件。", "返程或继续跨区域路线。"]
  ];
  const plan = Array.from({ length: dayCount }, (_, index) => {
    const item = templates[index % templates.length];
    return `Day ${index + 1}：${item[0]}
上午：${item[1]}
下午：${item[2]}
晚上：${item[3]}`;
  }).join("\n\n");
  return `${plan}\n\n高原提醒：初到拉萨24小时内减少跑跳和饮酒，注意补水、防晒，若明显不适请及时休息或前往医疗点。`;
}

function fallbackChatReply(question) {
  const text = question.toLowerCase();
  const context = getTripContext();
  if (/累|轻松|不舒服|高反|高原/.test(question)) {
    return `${context}\n\n建议把当天安排改成“少步行、短停留、多休息”：上午只保留酒店附近或布达拉宫广场外观，下午安排甜茶馆、西藏博物馆或罗布林卡轻松游，晚上不要饮酒和剧烈活动。若出现明显头痛、胸闷或持续不适，请优先休息并前往医疗点咨询。`;
  }
  if (/藏餐|甜茶|吃|餐|文创|购物/.test(question)) {
    return `${context}\n\n可以把餐饮和文创放在八廓街周边串联：午餐选择藏餐或尼泊尔风味餐，下午安排甜茶馆休息，再去文创店看唐卡纹样、藏香、藏纸等产品。建议把购物放在行程后半段，避免一开始负重太多。`;
  }
  if (/寺|礼仪|禁忌|民俗/.test(question)) {
    return `${context}\n\n寺庙参观建议：进入殿堂保持安静，按现场提示拍照；转经通常顺时针方向；不要触碰法器、经幡和供品；穿着尽量整洁，不大声喧哗。遇到不确定的仪式或区域，用“先观察、再询问工作人员”的方式最稳妥。`;
  }
  if (/纳木错|羊湖|羊卓雍错|林芝|日喀则|山南/.test(question)) {
    return `${context}\n\n跨区域路线建议预留整天或多天，不要和市区高强度参观挤在同一天。纳木错、羊卓雍错方向天气和路况变化较快，建议提前确认交通、开放和返程时间，并把第二天安排得轻一些。`;
  }
  if (text.includes("7") || /七天|7天/.test(question)) {
    return `${context}\n\n7天建议采用“市区适应2天 + 近郊自然1天 + 非遗文创1天 + 跨区域2天 + 返程休整1天”的节奏。这样不会每天都赶路，也更适合高原环境。你也可以告诉我想偏文化、自然还是美食，我再帮你细化每天上午、下午、晚上。`;
  }
  return `${context}\n\n我的建议是先确定三件事：每天可接受的步行强度、是否要跨区域、是否需要预留高原适应时间。按当前偏好，可以优先围绕布达拉宫、大昭寺、八廓街、罗布林卡和甜茶馆做轻量串联，并在每天晚上留出休息时间。`;
}

function renderChatMessages() {
  const node = $ai("#aiChatMessages");
  if (!node) return;
  node.innerHTML = aiState.chatMessages.map((message) => {
    const label = message.role === "user" ? "我" : "AI助手";
    const type = message.role === "user" ? "user" : "bot";
    const thinking = message.thinking ? " thinking" : "";
    return `<article class="chat-bubble ${type}${thinking}"><span>${label}</span><p>${escapeHtml(message.content)}</p></article>`;
  }).join("");
  node.scrollTop = node.scrollHeight;
}

function pushChatMessage(role, content, extra = {}) {
  aiState.chatMessages.push({ role, content, ...extra });
  renderChatMessages();
}

async function sendAiChat(event) {
  event?.preventDefault();
  if (aiState.chatting) return;
  const input = $ai("#aiChatInput");
  const formButton = $ai("#aiChatForm button");
  const question = input?.value.trim();
  if (!question) return;

  input.value = "";
  pushChatMessage("user", question);
  aiState.chatting = true;
  if (formButton) formButton.disabled = true;

  const history = aiState.chatMessages
    .filter((message) => !message.thinking)
    .slice(-8)
    .map((message) => ({ role: message.role, content: message.content }));

  if (!aiState.engine) {
    setChatState("规则回复");
    pushChatMessage("assistant", "正在整理建议", { thinking: true });
    await new Promise((resolve) => setTimeout(resolve, 260));
    aiState.chatMessages.pop();
    pushChatMessage("assistant", fallbackChatReply(question));
    setChatState("加载模型后更智能");
    aiState.chatting = false;
    if (formButton) formButton.disabled = false;
    input?.focus();
    return;
  }

  setChatState("模型回复中");
  pushChatMessage("assistant", "", { thinking: true });

  try {
    const chunks = await aiState.engine.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `你是“智游拉萨”文旅智慧服务平台里的中文旅行助手。${getTripContext()}回答要简洁、具体、适合游客执行；不要编造实时票价和官方政策；涉及预约、开放、路况时提醒用户提前确认。`
        },
        ...history
      ],
      temperature: 0.65,
      max_tokens: 700,
      stream: true
    });

    let result = "";
    for await (const chunk of chunks) {
      result += chunk.choices?.[0]?.delta?.content || "";
      const last = aiState.chatMessages.at(-1);
      if (last) {
        last.content = result || "正在组织语言";
        last.thinking = !result;
        renderChatMessages();
      }
    }

    const last = aiState.chatMessages.at(-1);
    if (last) {
      last.content = result.trim() || fallbackChatReply(question);
      last.thinking = false;
      renderChatMessages();
    }
    setChatState("模型已回复");
  } catch (error) {
    aiState.chatMessages.pop();
    pushChatMessage("assistant", `${fallbackChatReply(question)}\n\n模型回复失败，已先使用本地规则回答：${error.message}`);
    setChatState("已切换兜底");
  } finally {
    aiState.chatting = false;
    if (formButton) formButton.disabled = false;
    input?.focus();
  }
}

async function loadTravelModel() {
  if (aiState.loading) return;
  setAiStatus("准备加载小模型...");
  setAiOutput("已收到加载请求，正在检查浏览器环境。");
  if (!("gpu" in navigator)) {
    setAiStatus("当前浏览器不支持 WebGPU");
    renderPlanResult(`${fallbackPlan()}\n提示：本地小语言模型需要 WebGPU。建议使用新版 Chrome 或 Edge。`);
    return;
  }

  const selectedModel = $ai("#llmModel")?.value || "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
  if (aiState.engine && aiState.model === selectedModel) {
    setAiStatus(`模型已加载：${selectedModel}`);
    return;
  }

  aiState.loading = true;
  setAiStatus("正在加载 WebLLM...");
  setAiOutput("首次加载会下载模型权重，0.5B 通常也需要等待一段时间；请保持网络连接。");

  try {
    const webllm = await import("https://esm.run/@mlc-ai/web-llm");
    const initProgressCallback = (progress) => {
      const percent = progress.progress ? `${Math.round(progress.progress * 100)}%` : "";
      setAiStatus(`模型加载中 ${percent}`);
      if (progress.text) setAiOutput(progress.text);
    };
    aiState.engine = await webllm.CreateMLCEngine(selectedModel, { initProgressCallback });
    aiState.model = selectedModel;
    setAiStatus(`模型已加载：${selectedModel.replace("-Instruct-q4f16_1-MLC", "")}`);
    setChatState("小模型已连接");
    setAiOutput("模型准备完成。点击“AI生成行程”即可生成拉萨旅行建议。");
  } catch (error) {
    aiState.engine = null;
    setAiStatus("模型加载失败，已启用规则兜底");
    setChatState("规则回复");
    renderPlanResult(`${fallbackPlan()}\n加载错误：${error.message}`);
  } finally {
    aiState.loading = false;
  }
}

async function generateWithModel(event) {
  if (!document.body.matches('[data-page="guide"]')) return;
  event?.preventDefault();

  if (!aiState.engine) {
    setAiStatus("未加载模型，使用规则兜底");
    renderPlanResult(fallbackPlan());
    return;
  }

  setAiStatus("小模型生成中...");
  setAiOutput("正在生成，请稍候...");

  try {
    const chunks = await aiState.engine.chat.completions.create({
      messages: [
        { role: "system", content: "你是专业、审慎、熟悉拉萨文旅服务的中文旅行助手。" },
        { role: "user", content: getTripPrompt() }
      ],
      temperature: 0.7,
      max_tokens: 1600,
      stream: true
    });

    let result = "";
    for await (const chunk of chunks) {
      const text = chunk.choices?.[0]?.delta?.content || "";
      result += text;
      setAiOutput(`正在生成...\n\n${result}`);
    }
    renderPlanResult(result);
    setAiStatus("生成完成");
  } catch (error) {
    setAiStatus("生成失败，已启用规则兜底");
    renderPlanResult(`${fallbackPlan()}\n生成错误：${error.message}`);
  }
}

function initGuideAi() {
  if (!document.body.matches('[data-page="guide"]')) return;
  renderChatMessages();
  $ai("#loadTravelModel")?.addEventListener("click", loadTravelModel);
  $ai("#generatePlan")?.addEventListener("click", generateWithModel, true);
  $ai("#aiChatForm")?.addEventListener("submit", sendAiChat);
  document.addEventListener("click", (event) => {
    const quick = event.target.closest("[data-chat-prompt]");
    if (!quick) return;
    const input = $ai("#aiChatInput");
    if (!input) return;
    input.value = quick.dataset.chatPrompt || "";
    input.focus();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGuideAi);
} else {
  initGuideAi();
}
