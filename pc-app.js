const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const spots = [
  { name: "布达拉宫", crowd: "舒适", status: "free", people: "12,345人", img: "./pc-crowd-1.jpg" },
  { name: "大昭寺", crowd: "较拥挤", status: "mid", people: "8,765人", img: "./pc-crowd-2.jpg" },
  { name: "纳木错", crowd: "舒适", status: "free", people: "4,321人", img: "./pc-crowd-3.jpg" }
];

const mapPoints = [
  { type: "scenic", label: "景", name: "布达拉宫景区", x: 12, y: 23, lat: 29.6578, lng: 91.1169, detail: "当前开放，建议提前预约并错峰进入。" },
  { type: "parking", label: "P", name: "布宫西侧停车场", x: 34, y: 66, lat: 29.6567, lng: 91.1127, detail: "剩余车位约42个，支持电子缴费。" },
  { type: "parking", label: "P", name: "八廓街外围停车场", x: 61, y: 35, lat: 29.6508, lng: 91.1355, detail: "距离步行入口约800米，可换乘公交。" },
  { type: "wc", label: "卫", name: "八廓街公共卫生间", x: 18, y: 72, lat: 29.6520, lng: 91.1336, detail: "干净指数4.7，支持无障碍通道。" },
  { type: "charge", label: "充", name: "北京东路充电站", x: 78, y: 62, lat: 29.6515, lng: 91.1262, detail: "快充桩8个，当前空闲3个。" },
  { type: "medical", label: "医", name: "高原医疗站", x: 71, y: 30, lat: 29.6549, lng: 91.1298, detail: "提供血氧检测、基础问诊和应急指引。" },
  { type: "scenic", label: "景", name: "罗布林卡", x: 40, y: 22, lat: 29.6541, lng: 91.0924, detail: "园林游览舒适，适合午后慢游。" },
  { type: "wc", label: "卫", name: "宗角禄康卫生间", x: 53, y: 78, lat: 29.6608, lng: 91.1188, detail: "步行约260米，开放至21:30。" }
];

const routes = [
  {
    title: "拉萨-山南文化之旅",
    day: "2天1晚",
    tag: "文化体验",
    text: "探访藏文化发源地，感受历史底蕴",
    img: "./pc-route-1.jpg"
  },
  {
    title: "拉萨-日喀则高原之旅",
    day: "4天3晚",
    tag: "自然风光",
    text: "穿越高原秘境，邂逅壮美风光",
    img: "./pc-route-2.jpg"
  },
  {
    title: "拉萨-林芝秘境之旅",
    day: "5天4晚",
    tag: "生态休闲",
    text: "走进西藏江南，尽享自然之美",
    img: "./pc-route-3.jpg"
  },
  {
    title: "拉萨-那曲天路之旅",
    day: "3天2晚",
    tag: "自驾探险",
    text: "驰骋天际公路，探秘羌塘无人区",
    img: "./pc-route-4.jpg"
  }
];

const merchants = [
  { name: "拉萨雪域天堂酒店", type: "舒适型", score: "4.8分", img: "./pc-merchant-1.jpg" },
  { name: "雪域藏餐厅", type: "特色餐饮", score: "4.7分", img: "./pc-merchant-2.jpg" },
  { name: "藏地文创中心", type: "文创特产", score: "4.9分", img: "./pc-merchant-3.jpg" }
];

const weatherCodeText = {
  0: "晴",
  1: "大部晴朗",
  2: "局部多云",
  3: "阴",
  45: "有雾",
  48: "霜雾",
  51: "小毛毛雨",
  53: "毛毛雨",
  55: "较强毛毛雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  71: "小雪",
  73: "中雪",
  75: "大雪",
  80: "阵雨",
  81: "较强阵雨",
  82: "强阵雨",
  95: "雷雨"
};

const chessInvalid = new Set(["1,0", "0,1", "0,3", "1,4", "7,0", "7,4", "8,1", "8,3"]);
let chessState = {
  board: [],
  turn: "king",
  selected: null,
  eaten: 0,
  whitePlaced: 0,
  blackPlaced: 0,
  mode: "pvp",
  gameOver: false,
  history: []
};
let leafletMap;
let leafletMarkers = [];

const blockedChessSteps = new Set([
  "3,0>2,1","2,1>3,0","3,2>2,1","2,1>3,2","3,2>2,3","2,3>3,2","3,4>2,3","2,3>3,4",
  "3,0>4,1","4,1>3,0","3,2>4,1","4,1>3,2","3,2>4,3","4,3>3,2","3,4>4,3","4,3>3,4",
  "5,0>4,1","4,1>5,0","5,2>4,1","4,1>5,2","5,2>4,3","4,3>5,2","5,4>4,3","4,3>5,4",
  "5,0>6,1","6,1>5,0","5,2>6,1","6,1>5,2","5,2>6,3","6,3>5,2","5,4>6,3","6,3>5,4",
  "3,0>5,2","5,2>3,0","4,1>6,3","6,3>4,1","2,1>4,3","4,3>2,1","3,2>5,4","5,4>3,2",
  "5,0>3,2","3,2>5,0","4,1>2,3","2,3>4,1","6,1>4,3","4,3>6,1","5,2>3,4","3,4>5,2",
  "0,2>1,1","1,1>0,2","7,1>8,2","8,2>7,1","0,2>1,3","1,3>0,2","7,3>8,2","8,2>7,3",
  "2,0>1,1","1,1>2,0","1,1>3,1","3,1>1,1","2,1>1,2","1,2>2,1","2,1>1,1","1,1>2,1",
  "1,3>2,3","2,3>1,3","2,3>1,2","1,2>2,3","1,3>2,4","2,4>1,3","1,3>3,3","3,3>1,3",
  "6,0>7,1","7,1>6,0","6,1>7,1","7,1>6,1","5,1>7,1","7,1>5,1","6,1>7,2","7,2>6,1",
  "6,3>7,2","7,2>6,3","7,3>5,3","5,3>7,3","6,3>7,3","7,3>6,3","6,4>7,3","7,3>6,4",
  "3,0>1,2","1,2>3,0","3,4>1,2","1,2>3,4","5,0>7,2","7,2>5,0","5,4>7,2","7,2>5,4"
]);

function renderCrowd() {
  if (!$("#crowdList")) return;
  $("#crowdList").innerHTML = spots.map(spot => `
    <article class="crowd-item" data-open-spot="${spot.name}">
      <div class="crowd-thumb" style="background-image:url('${spot.img}')"></div>
      <div>
        <h3>${spot.name}</h3>
        <p>实时客流：${spot.people}<br>舒适度</p>
      </div>
      <span class="status ${spot.status}">${spot.crowd}</span>
    </article>
  `).join("");
}

function renderMap(filter = "all") {
  if (!$("#cityMap")) return;
  if (window.L) {
    renderLeafletMap(filter);
    return;
  }
  $("#cityMap").innerHTML = mapPoints.map(point => {
    const hidden = filter !== "all" && point.type !== filter ? "dimmed" : "";
    return `
      <button class="map-point ${point.type} ${hidden}"
        style="left:${point.x}%;top:${point.y}%"
        data-map="${point.name}"
        aria-label="${point.name}">${point.label}</button>
    `;
  }).join("") + `<div class="map-zoom"><span>+</span><span>−</span></div>`;
}

function renderLeafletMap(filter = "all") {
  const mapNode = $("#cityMap");
  if (!mapNode) return;
  if (!leafletMap) {
    mapNode.innerHTML = "";
    leafletMap = L.map(mapNode, { zoomControl: false, attributionControl: true }).setView([29.6538, 91.1189], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
    }).addTo(leafletMap);
    L.control.zoom({ position: "bottomright" }).addTo(leafletMap);
  }
  leafletMarkers.forEach(marker => marker.remove());
  leafletMarkers = [];
  mapPoints
    .filter(point => filter === "all" || point.type === filter)
    .forEach(point => {
      const icon = L.divIcon({
        className: `leaflet-service-icon ${point.type}`,
        html: point.label,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      const marker = L.marker([point.lat, point.lng], { icon })
        .addTo(leafletMap)
        .bindPopup(`<b>${point.name}</b><br>${point.detail}`);
      marker.on("click", () => {
        if ($("#mapDetail")) $("#mapDetail").innerHTML = `<b>${point.name}</b>：${point.detail}`;
      });
      leafletMarkers.push(marker);
    });
  window.setTimeout(() => leafletMap.invalidateSize(), 80);
}

function renderRoutes() {
  if (!$("#routeGrid")) return;
  $("#routeGrid").innerHTML = routes.map(route => `
    <article class="route-card" data-open-route="${route.title}">
      <div class="route-img" style="background-image:url('${route.img}')"></div>
      <div class="route-body">
        <h3>${route.title}</h3>
        <div class="route-tags"><span>${route.day}</span><span>${route.tag}</span></div>
        <p>${route.text}</p>
      </div>
    </article>
  `).join("");
}

function renderMerchants() {
  if (!$("#merchantList")) return;
  $("#merchantList").innerHTML = merchants.map(item => `
    <article class="merchant-card" data-open-merchant="${item.name}">
      <div class="merchant-img" style="background-image:url('${item.img}')"></div>
      <h3>${item.name}</h3>
      <div class="merchant-meta"><span>${item.type}</span><span>${item.score}</span></div>
    </article>
  `).join("");
}

async function loadLhasaWeather() {
  if (!$("#lhasaWeather")) return;
  const url = "https://api.open-meteo.com/v1/forecast?latitude=29.65&longitude=91.13&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FShanghai";
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`weather status ${response.status}`);
    const data = await response.json();
    const current = data.current;
    const units = data.current_units || {};
    const temp = Math.round(current.temperature_2m);
    const apparent = Math.round(current.apparent_temperature);
    const wind = Math.round(current.wind_speed_10m);
    const desc = weatherCodeText[current.weather_code] || "实时天气";
    $("#weatherTemp").textContent = `${temp}℃`;
    $("#weatherDesc").textContent = desc;
    $("#weatherMeta").textContent = `体感${apparent}℃ · 风速${wind}${units.wind_speed_10m || "km/h"} · 海拔3650m`;
    const alert = temp <= 5 ? "气温较低，注意防风保暖。" : temp >= 24 ? "日照较强，注意防晒补水。" : "天气适宜，仍建议慢节奏适应高原。";
    const heroText = $(".service-hero p");
    if (heroText) heroText.textContent = `拉萨当前${desc}，气温${temp}℃。${alert} 客流、氧吧、医疗、翻译、民俗提醒和实时天气信息统一展示。`;
  } catch (error) {
    $("#weatherTemp").textContent = "18℃";
    $("#weatherDesc").textContent = "多云";
    $("#weatherMeta").textContent = "实时接口暂不可用 · 已显示兜底天气";
  }
}

function cloneChessState() {
  return {
    board: chessState.board.map(row => row.slice()),
    turn: chessState.turn,
    selected: chessState.selected ? { ...chessState.selected } : null,
    eaten: chessState.eaten,
    whitePlaced: chessState.whitePlaced,
    blackPlaced: chessState.blackPlaced,
    mode: chessState.mode,
    gameOver: chessState.gameOver
  };
}

function restoreChessState(state) {
  chessState.board = state.board.map(row => row.slice());
  chessState.turn = state.turn;
  chessState.selected = state.selected ? { ...state.selected } : null;
  chessState.eaten = state.eaten;
  chessState.whitePlaced = state.whitePlaced;
  chessState.blackPlaced = state.blackPlaced;
  chessState.mode = state.mode;
  chessState.gameOver = state.gameOver;
  renderChess();
}

function initChess() {
  if (!$("#chessBoard")) return;
  chessState.board = Array.from({ length: 9 }, () => Array(5).fill(null));
  [[2, 2], [6, 2]].forEach(([r, c]) => { chessState.board[r][c] = "king"; });
  [[3, 1], [3, 2], [3, 3], [4, 1], [4, 3], [5, 1], [5, 2], [5, 3]].forEach(([r, c]) => { chessState.board[r][c] = "minister"; });
  chessState.turn = "king";
  chessState.selected = null;
  chessState.eaten = 0;
  chessState.blackPlaced = 2;
  chessState.whitePlaced = 8;
  chessState.gameOver = false;
  chessState.history = [];
  renderChess();
}

function isChessValid(r, c) {
  return r >= 0 && r < 9 && c >= 0 && c < 5 && !chessInvalid.has(`${r},${c}`);
}

function isChessBlocked(sr, sc, er, ec) {
  return blockedChessSteps.has(`${sr},${sc}>${er},${ec}`) || blockedChessSteps.has(`${er},${ec}>${sr},${sc}`);
}

function isOnHorizontal(r, c) {
  if (r === 0 || r === 8) return c >= 0 && c <= 4;
  if (r === 1 || r === 7) return c >= 1 && c <= 3;
  return r >= 2 && r <= 6 && c >= 0 && c <= 4;
}

function isOnVertical(r, c) {
  if (c === 2) return r >= 0 && r <= 8;
  return [0, 1, 3, 4].includes(c) && r >= 2 && r <= 6;
}

function isOnDiagonalLine(r, c, id) {
  if (id === 1) return r === c && r >= 0 && r <= 4;
  if (id === 2) return r + c === 4 && r >= 0 && r <= 4;
  if (id === 3) return r + c === 8 && r >= 4 && r <= 8;
  if (id === 4) return r - c === 4 && r >= 4 && r <= 8;
  if (id === 5) return r + c === 6 && r >= 2 && r <= 6;
  return r - c === 2 && r >= 2 && r <= 6;
}

function hasChessLine(sr, sc, er, ec) {
  if (!isChessValid(sr, sc) || !isChessValid(er, ec)) return false;
  if (isChessBlocked(sr, sc, er, ec)) return false;
  if (sr === er) return isOnHorizontal(sr, sc) && isOnHorizontal(er, ec);
  if (sc === ec) return isOnVertical(sr, sc) && isOnVertical(er, ec);
  if (Math.abs(sr - er) !== Math.abs(sc - ec)) return false;
  return [1, 2, 3, 4, 5, 6].some(id => isOnDiagonalLine(sr, sc, id) && isOnDiagonalLine(er, ec, id));
}

function getChessMove(sr, sc, er, ec) {
  if (!hasChessLine(sr, sc, er, ec) || chessState.board[er][ec]) return null;
  const dr = er - sr;
  const dc = ec - sc;
  const adr = Math.abs(dr);
  const adc = Math.abs(dc);
  const piece = chessState.board[sr][sc];
  if (!piece) return null;
  if (adr <= 1 && adc <= 1) return { type: "move" };
  if (piece !== "king") return null;
  if ((adr === 2 && adc === 0) || (adr === 0 && adc === 2) || (adr === 2 && adc === 2)) {
    const cornerBridge = adr === 0 && adc === 2 && (sr === 0 || sr === 8) && (sc === 2 || ec === 2);
    if (cornerBridge) return { type: "move" };
    const mr = sr + dr / 2;
    const mc = sc + dc / 2;
    return chessState.board[mr][mc] === "minister" ? { type: "capture", r: mr, c: mc } : null;
  }
  if (adr === 0 && adc === 4 && (sr === 0 || sr === 8)) {
    const mc = (sc + ec) / 2;
    return chessState.board[sr][mc] === "minister" ? { type: "capture", r: sr, c: mc } : null;
  }
  return null;
}

function getLegalChessMoves(r, c) {
  if (chessState.board[r]?.[c] === "minister" && chessState.whitePlaced < 24) return [];
  const moves = [];
  for (let er = 0; er < 9; er++) {
    for (let ec = 0; ec < 5; ec++) {
      const move = getChessMove(r, c, er, ec);
      if (move) moves.push({ r: er, c: ec, ...move });
    }
  }
  return moves;
}

function getAllMoves(piece) {
  const moves = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 5; c++) {
      if (chessState.board[r][c] === piece) {
        getLegalChessMoves(r, c).forEach(move => moves.push({ sr: r, sc: c, ...move }));
      }
    }
  }
  return moves;
}

function setChessMessage(text, win = false) {
  if (!$("#chessStatus")) return;
  $("#chessStatus").textContent = text;
  $("#chessStatus").classList.toggle("win", win);
}

function renderChess() {
  if (!$("#chessBoard")) return;
  const legal = chessState.selected ? getLegalChessMoves(chessState.selected.r, chessState.selected.c) : [];
  const legalSet = new Set(legal.map(move => `${move.r},${move.c}`));
  const html = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 5; c++) {
      const piece = chessState.board[r][c];
      const invalid = !isChessValid(r, c);
      const selected = chessState.selected?.r === r && chessState.selected?.c === c;
      const cls = ["chess-point", invalid ? "invalid" : "", piece || "", selected ? "selected" : "", legalSet.has(`${r},${c}`) ? "legal" : ""].join(" ");
      const label = piece === "king" ? "王" : piece === "minister" ? "臣" : "";
      html.push(`<button class="${cls}" style="left:${40 + c * 70}px;top:${40 + r * 70}px" data-chess="${r},${c}" aria-label="${r + 1}行${c + 1}列">${label}</button>`);
    }
  }
  $("#chessBoard").innerHTML = html.join("");
  const black = chessState.board.flat().filter(item => item === "king").length;
  const white = chessState.board.flat().filter(item => item === "minister").length;
  if ($("#blackCount")) $("#blackCount").textContent = black;
  if ($("#whiteCount")) $("#whiteCount").textContent = `${white}/${chessState.whitePlaced}`;
  if ($("#eatCount")) $("#eatCount").textContent = chessState.eaten;
  if (!chessState.gameOver) {
    const whiteDrop = chessState.turn === "minister" && chessState.whitePlaced < 24;
    setChessMessage(whiteDrop
      ? `白方大臣下子阶段：已下${chessState.whitePlaced}/24枚，请点击空点继续布子。`
      : `${chessState.turn === "king" ? "黑方国王" : "白方大臣"}行棋。${chessState.selected ? "请选择可走的绿色落点。" : "请选择本方棋子。"}`);
  }
  $("#chessPvp")?.classList.toggle("active", chessState.mode === "pvp");
  $("#chessAi")?.classList.toggle("active", chessState.mode === "ai");
}

function checkChessGame() {
  if (chessState.eaten >= 8) {
    chessState.gameOver = true;
    setChessMessage("国王已吃掉8枚大臣，黑方胜利。", true);
    return true;
  }
  if (getAllMoves("king").length === 0) {
    chessState.gameOver = true;
    setChessMessage("两枚国王已无路可走，大臣胜利。", true);
    return true;
  }
  return false;
}

function moveChess(sr, sc, er, ec, move) {
  chessState.history.push(cloneChessState());
  if (move.type === "capture") {
    chessState.board[move.r][move.c] = null;
    chessState.eaten += 1;
  }
  chessState.board[er][ec] = chessState.board[sr][sc];
  chessState.board[sr][sc] = null;
  chessState.selected = null;
  chessState.turn = chessState.turn === "king" ? "minister" : "king";
  renderChess();
  if (!checkChessGame() && chessState.mode === "ai" && chessState.turn === "minister") {
    window.setTimeout(makeChessAiMove, 450);
  }
}

function addWhiteChess(r, c) {
  if (!isChessValid(r, c) || chessState.board[r][c] || chessState.whitePlaced >= 24) return false;
  chessState.history.push(cloneChessState());
  chessState.board[r][c] = "minister";
  chessState.whitePlaced += 1;
  chessState.selected = null;
  chessState.turn = "king";
  renderChess();
  checkChessGame();
  return true;
}

function onChessClick(r, c) {
  if (chessState.gameOver || !isChessValid(r, c)) return;
  const piece = chessState.board[r][c];
  if (chessState.turn === "minister" && chessState.whitePlaced < 24) {
    if (piece) {
      setChessMessage(`白方大臣未下满24枚，暂不能移动已有棋子；请点击空点继续下子。`);
      return;
    }
    addWhiteChess(r, c);
    return;
  }
  if (!chessState.selected) {
    if (piece !== chessState.turn) {
      setChessMessage(`请先选择${chessState.turn === "king" ? "黑方国王" : "白方大臣"}。`);
      return;
    }
    chessState.selected = { r, c };
    renderChess();
    return;
  }
  const { r: sr, c: sc } = chessState.selected;
  if (sr === r && sc === c) {
    chessState.selected = null;
    renderChess();
    return;
  }
  if (piece === chessState.turn) {
    chessState.selected = { r, c };
    renderChess();
    return;
  }
  const move = getChessMove(sr, sc, r, c);
  if (!move) {
    setChessMessage("这个位置不能走，请沿棋盘线移动或跳吃。");
    return;
  }
  moveChess(sr, sc, r, c, move);
}

function makeChessAiMove() {
  if (chessState.gameOver || chessState.turn !== "minister") return;
  if (chessState.whitePlaced < 24) {
    const empty = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 5; c++) {
        if (isChessValid(r, c) && !chessState.board[r][c]) empty.push({ r, c });
      }
    }
    if (empty.length) {
      const pick = empty[Math.floor(Math.random() * empty.length)];
      addWhiteChess(pick.r, pick.c);
      return;
    }
  }
  const moves = getAllMoves("minister");
  if (!moves.length) {
    chessState.turn = "king";
    renderChess();
    return;
  }
  const move = moves[Math.floor(Math.random() * moves.length)];
  moveChess(move.sr, move.sc, move.r, move.c, move);
}

function undoChess() {
  const prev = chessState.history.pop();
  if (!prev) return;
  restoreChessState(prev);
}

function generatePlan() {
  if (document.body.dataset.page === "guide") return;
  if (!$("#startPlace") || !$("#tripDays") || !$("#tripTheme")) return;
  const start = $("#startPlace").value;
  const days = $("#tripDays").value;
  const theme = $("#tripTheme").value;
  if ($(".p1")) $(".p1").textContent = "布达拉宫";
  if ($(".p2")) $(".p2").textContent = theme.includes("小众") ? "夺底沟" : "大昭寺";
  if ($(".p3")) $(".p3").textContent = theme.includes("亲子") ? "博物馆" : "八廓街";
  if ($(".p4")) $(".p4").textContent = theme.includes("非遗") ? "唐卡工坊" : "罗布林卡";
  if ($(".p5")) $(".p5").textContent = days.includes("5") || days.includes("7") ? "羊卓雍错" : "哲蚌寺";
  openModal("智能行程已生成", `<p>${start}出发，${days}，偏好「${theme}」。已在路线图中更新推荐节点，正式版本可继续接入大模型生成完整日程。</p>`);
}

function translateText() {
  if (!$("#translateInput") || !$("#translateOutput")) return;
  const input = $("#translateInput").value.trim();
  const dict = [
    ["你好", "བཀྲ་ཤིས་བདེ་ལེགས།"],
    ["谢谢", "ཐུགས་རྗེ་ཆེ།"],
    ["大昭寺", "ཇོ་ཁང།"],
    ["布达拉宫", "པོ་ཏ་ལ།"],
    ["怎么走", "ག་འདྲ་འགྲོ་དགོས།"]
  ];
  if (!input) {
    $("#translateOutput").textContent = "请输入需要翻译的内容。";
    return;
  }
  let output = input;
  dict.forEach(([cn, bo]) => { output = output.replaceAll(cn, bo); });
  $("#translateOutput").textContent = output === input
    ? "འགྲུལ་བཞུད་བདེ་ལེགས།（本地词库暂未完整匹配，可继续扩展。）"
    : output;
}

function openModal(title, body) {
  if (!$("#modalShell")) return;
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = body;
  $("#modalShell").classList.add("show");
  $("#modalShell").setAttribute("aria-hidden", "false");
}

function closeModal() {
  if (!$("#modalShell")) return;
  $("#modalShell").classList.remove("show");
  $("#modalShell").setAttribute("aria-hidden", "true");
}

function updateActiveNav() {
  if (document.body.dataset.page !== "home") return;
  const sections = ["home", "planner", "service-map", "routes", "merchant"];
  const current = sections.findLast(id => {
    const node = document.getElementById(id);
    return node && node.getBoundingClientRect().top <= 120;
  }) || "home";
  $$(".nav-tabs a").forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${current}`));
}

function bindEvents() {
  document.addEventListener("click", event => {
    const jump = event.target.closest("[data-jump]");
    if (jump) document.querySelector(jump.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "center" });

    const href = event.target.closest("[data-href]");
    if (href) window.location.href = href.dataset.href;

    const tool = event.target.closest("[data-open-tool]");
    if (tool) {
      const name = tool.dataset.openTool;
      const content = name === "藏语翻译"
        ? "<p>示例翻译：你好 → བཀྲ་ཤིས་བདེ་ལེགས།。PC官网首屏保留快捷入口，完整工具可在移动端模块继续扩展。</p>"
        : "<p>进入寺庙请摘帽、保持安静；转经通常顺时针；拍摄人物或宗教空间前请先征得同意。</p>";
      openModal(name, content);
    }

    const mapBtn = event.target.closest("[data-map]");
    if (mapBtn) {
      const point = mapPoints.find(item => item.name === mapBtn.dataset.map);
      $("#mapDetail").innerHTML = `<b>${point.name}</b>：${point.detail}`;
    }

    const spotBtn = event.target.closest("[data-open-spot]");
    if (spotBtn) {
      const spot = spots.find(item => item.name === spotBtn.dataset.openSpot);
      openModal(spot.name, `<p>实时客流：${spot.people}，当前舒适度为「${spot.crowd}」。建议结合预约状态与交通管制错峰游览。</p>`);
    }

    const routeBtn = event.target.closest("[data-open-route]");
    if (routeBtn) {
      const route = routes.find(item => item.title === routeBtn.dataset.openRoute);
      openModal(route.title, `<p>${route.day} · ${route.tag}</p><p>${route.text}，可继续展示交通方式、游玩时长、住宿建议和预算估算。</p>`);
    }

    const merchantBtn = event.target.closest("[data-open-merchant]");
    if (merchantBtn) {
      const merchant = merchants.find(item => item.name === merchantBtn.dataset.openMerchant);
      openModal(merchant.name, `<p>${merchant.type}，评分${merchant.score}。正式版本可接入预约、团购、评价和商家后台。</p>`);
    }

    const chessBtn = event.target.closest("[data-chess]");
    if (chessBtn) {
      const [r, c] = chessBtn.dataset.chess.split(",").map(Number);
      onChessClick(r, c);
    }
  });

  if ($("#mapFilters")) {
    $("#mapFilters").addEventListener("click", event => {
      const btn = event.target.closest("[data-type]");
      if (!btn) return;
      $$("#mapFilters button").forEach(item => item.classList.toggle("active", item === btn));
      renderMap(btn.dataset.type === "all" ? "all" : btn.dataset.type);
    });
  }

  if ($("#siteSearch")) {
    $("#siteSearch").addEventListener("submit", event => {
      event.preventDefault();
      const keyword = $("#searchInput").value.trim() || "拉萨";
      openModal("搜索结果", `<p>已为你检索「${keyword}」相关景点、服务、攻略和商家。本版本为纯前端演示。</p>`);
    });
  }

  $("#generatePlan")?.addEventListener("click", generatePlan);
  $("#translateBtn")?.addEventListener("click", translateText);
  $("#viewPlan")?.addEventListener("click", () => openModal("推荐行程", "<p>布达拉宫 - 大昭寺 - 八廓街 - 罗布林卡 - 哲蚌寺。首日注意适应海拔，建议慢节奏游览。</p>"));
  $("#showAllMap")?.addEventListener("click", () => openModal("全部服务点", `<p>${mapPoints.map(point => point.name).join("、")}</p>`));
  $("#merchantApply")?.addEventListener("click", () => openModal("商家中心", "<p>可展示酒店住宿、特色餐饮、文创特产与旅游服务商家，后续可扩展入驻审核流程。</p>"));
  $("#noticeBtn")?.addEventListener("click", () => openModal("消息通知", "<p>今日共有8条提醒：景区公告、天气预警、客流变化和文明旅游提示。</p>"));
  $("#chessPvp")?.addEventListener("click", () => {
    chessState.mode = "pvp";
    renderChess();
  });
  $("#chessAi")?.addEventListener("click", () => {
    chessState.mode = "ai";
    renderChess();
    if (chessState.turn === "minister") makeChessAiMove();
  });
  $("#chessUndo")?.addEventListener("click", undoChess);
  $("#chessReset")?.addEventListener("click", initChess);
  $("#modalClose")?.addEventListener("click", closeModal);
  $("#modalShell")?.addEventListener("click", event => { if (event.target.id === "modalShell") closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
  document.addEventListener("scroll", updateActiveNav, { passive: true });
}

document.addEventListener("DOMContentLoaded", () => {
  renderCrowd();
  renderMap();
  renderRoutes();
  renderMerchants();
  loadLhasaWeather();
  initChess();
  bindEvents();
  updateActiveNav();
});
