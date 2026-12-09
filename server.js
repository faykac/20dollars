const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Reuse game data and AI judge engine cleanly on the server
global.window = global.window || {};
require('./public/data.js');
require('./public/ai-judge.js');

const GAME_DATA = global.window.GAME_DATA;
const AI_JUDGE = global.window.AIJudge;

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const rooms = new Map();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readRequestBody(req, maxBytes = 1024 * 256) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function httpsJsonRequest(urlString, options, bodyObj) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const bodyString = JSON.stringify(bodyObj);
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname + url.search,
        method: options.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyString),
          ...(options.headers || {})
        },
        timeout: 25000
      },
      (apiRes) => {
        const chunks = [];
        apiRes.on('data', (c) => chunks.push(c));
        apiRes.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          try {
            const parsed = JSON.parse(text);
            if (apiRes.statusCode >= 400) {
              reject(new Error(parsed?.error?.message || `API HTTP ${apiRes.statusCode}`));
              return;
            }
            resolve(parsed);
          } catch {
            reject(new Error(`Invalid JSON from AI API (HTTP ${apiRes.statusCode})`));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('AI API request timed out')));
    req.on('error', reject);
    req.write(bodyString);
    req.end();
  });
}

function extractJsonBlock(text) {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text.trim();
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) return null;
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

async function callExternalLlm(provider, apiKey, model, prompt) {
  let rawText = '';
  if (provider === 'openai') {
    const targetModel = model || 'gpt-4o-mini';
    const resp = await httpsJsonRequest(
      'https://api.openai.com/v1/chat/completions',
      { headers: { Authorization: `Bearer ${apiKey}` } },
      {
        model: targetModel,
        temperature: 0.75,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Sen eğlenceli, keskin zekalı, adil ve Türk kültürüne hakim bir 20 Dolar Challenge jüri başkanısın. Sadece geçerli JSON döndür.'
          },
          { role: 'user', content: prompt }
        ]
      }
    );
    rawText = resp?.choices?.[0]?.message?.content || '';
  } else {
    const targetModel = model || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await httpsJsonRequest(
      endpoint,
      {},
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          responseMimeType: 'application/json'
        }
      }
    );
    rawText = resp?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  const parsed = extractJsonBlock(rawText);
  if (!parsed) {
    throw new Error('AI yanıtı JSON formatında ayrıştırılamadı.');
  }
  return parsed;
}

async function handleAiJudgeProxy(req, res) {
  try {
    const raw = await readRequestBody(req);
    const data = JSON.parse(raw || '{}');
    const { provider, apiKey, model } = sanitizeAiConfig(data);
    const prompt = typeof data.prompt === 'string' ? data.prompt : '';
    if (!apiKey || !prompt) {
      return sendJson(res, 400, { error: 'apiKey and prompt are required.' });
    }
    const parsed = await callExternalLlm(provider, apiKey, model, prompt);
    return sendJson(res, 200, { result: parsed });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'AI proxy error' });
  }
}

// ==================== ONLINE ROOM MANAGER ====================
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== INPUT VALIDATION ====================
// Client'tan gelen hiçbir değere güvenilmez; izin verilen değerler index.html'deki seçeneklerle aynıdır.
const ALLOWED_BUDGETS = [15, 20, 30, 50];
const ALLOWED_ROUNDS = [8, 10, 12, 15];
const ALLOWED_TIMERS = [0, 6, 10, 15];
const ALLOWED_AUCTION_TYPES = ['classic', 'blind', 'dutch', 'mixed'];
const ALLOWED_BID_INCREMENTS = [1, 2, 3, 5]; // index.html'deki +$1/+$2/+$3/+$5 butonları
const ALLOWED_AI_PROVIDERS = ['local', 'gemini', 'openai'];
const MAX_CUSTOM_TITLE = 45; // index.html: custom-theme-title maxlength
const MAX_CUSTOM_ITEMS = 30;
const MAX_CUSTOM_ITEM_NAME = 60;
const MAX_PLAYER_NAME = 18; // index.html: oyuncu adı maxlength

const DEFAULT_SETTINGS = {
  selectedThemeId: 'breakfast',
  budget: 20,
  auctionType: 'mixed',
  rounds: 10,
  timerSeconds: 10,
  enableMystery: true,
  enableWildcards: true,
  enableMarket: true,
  enablePitch: true,
  customTheme: { title: '', itemsText: '' }
};

function pickAllowed(value, allowed, fallback) {
  const num = typeof allowed[0] === 'number' ? Number(value) : value;
  return allowed.includes(num) ? num : fallback;
}

function cleanText(value, maxLen) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeSettings(raw, base = DEFAULT_SETTINGS) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const themeIds = GAME_DATA.themes.map((t) => t.id).concat('custom');
  const bool = (v, fb) => (typeof v === 'boolean' ? v : fb);
  const custom = s.customTheme && typeof s.customTheme === 'object' ? s.customTheme : {};
  const itemLines = String(custom.itemsText ?? '')
    .split('\n')
    .map((l) => cleanText(l, MAX_CUSTOM_ITEM_NAME))
    .filter(Boolean)
    .slice(0, MAX_CUSTOM_ITEMS);

  return {
    selectedThemeId: themeIds.includes(s.selectedThemeId) ? s.selectedThemeId : base.selectedThemeId,
    budget: pickAllowed(s.budget, ALLOWED_BUDGETS, base.budget),
    auctionType: pickAllowed(s.auctionType, ALLOWED_AUCTION_TYPES, base.auctionType),
    rounds: pickAllowed(s.rounds, ALLOWED_ROUNDS, base.rounds),
    timerSeconds: pickAllowed(s.timerSeconds, ALLOWED_TIMERS, base.timerSeconds),
    enableMystery: bool(s.enableMystery, base.enableMystery),
    enableWildcards: bool(s.enableWildcards, base.enableWildcards),
    enableMarket: bool(s.enableMarket, base.enableMarket),
    enablePitch: bool(s.enablePitch, base.enablePitch),
    customTheme: {
      title: cleanText(custom.title, MAX_CUSTOM_TITLE),
      itemsText: itemLines.join('\n')
    }
  };
}

function sanitizeAiConfig(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const provider = ALLOWED_AI_PROVIDERS.includes(c.provider) ? c.provider : 'local';
  const model = cleanText(c.model, 64);
  return {
    provider,
    apiKey: provider === 'local' ? '' : cleanText(c.apiKey, 256),
    model: /^[A-Za-z0-9._:-]*$/.test(model) ? model : ''
  };
}

function cleanPlayerName(value, fallback) {
  return cleanText(value, MAX_PLAYER_NAME) || fallback;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms.has(code));
  return code;
}

function buildThemeFromSettings(settings) {
  if (settings.selectedThemeId === 'custom' && settings.customTheme) {
    const title = (settings.customTheme.title || '').trim() || 'Özel 20 Dolar Challenge';
    const rawLines = (settings.customTheme.itemsText || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const slots = ['Ana Parça', 'Destek', 'Teknoloji/Araç', 'Lüks/Ekstra', 'Gizli Koz'];
    const icons = ['⭐', '🔥', '💎', '⚡', '🎯', '🛡️', '🎨', '🚀', '🎁', '🏆'];
    const rarities = ['Efsanevi', 'Nadir', 'Nadir', 'Klasik', 'Klasik', 'Riskli'];

    const items = rawLines.map((name, idx) => {
      const rarity = rarities[idx % rarities.length];
      const power = rarity === 'Efsanevi' ? 91 : rarity === 'Nadir' ? 83 : rarity === 'Riskli' ? 28 : 74;
      const baseValue = rarity === 'Efsanevi' ? 5 : rarity === 'Nadir' ? 4 : rarity === 'Riskli' ? 1 : 3;
      return {
        name,
        icon: icons[idx % icons.length],
        slot: slots[idx % slots.length],
        rarity,
        baseValue,
        power,
        tags: ['ozel'],
        desc: `"${title}" teması için özel hazırlanmış parça.`
      };
    });

    const fallbacks = [
      { name: `${title}: Efsanevi Başlangıç`, icon: '👑', slot: 'Ana Parça', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['ana'], desc: 'Temanın en güçlü parçası.' },
      { name: `${title}: Uzman Desteği`, icon: '🧠', slot: 'Destek', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['destek'], desc: 'Her detayı yöneten gizli kahraman.' },
      { name: `${title}: Pro Ekipman`, icon: '⚙️', slot: 'Teknoloji/Araç', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['teknoloji'], desc: 'Performansı ikiye katlar.' },
      { name: `${title}: VIP Dokunuş`, icon: '💎', slot: 'Lüks/Ekstra', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['luks'], desc: 'Jürinin gözlerini kamaştırır.' },
      { name: `${title}: Gizli Koz`, icon: '🃏', slot: 'Gizli Koz', rarity: 'Efsanevi', baseValue: 4, power: 88, tags: ['koz'], desc: 'Dengeleri değiştiren hamle.' },
      { name: `${title}: Klasik Paket`, icon: '📦', slot: 'Ana Parça', rarity: 'Klasik', baseValue: 3, power: 77, tags: ['klasik'], desc: 'Sağlam ve hesaplı.' },
      { name: `${title}: Riskli Alternatif`, icon: '🤡', slot: 'Gizli Koz', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'Ucuz ama tehlikeli!' }
    ];
    let idx = 0;
    while (items.length < Math.max(settings.rounds || 10, 10)) {
      items.push({ ...fallbacks[idx % fallbacks.length] });
      idx++;
    }
    return {
      id: 'custom',
      title,
      icon: '✨',
      subtitle: 'Online oyuncuların özel teması!',
      idealSlots: slots,
      combos: [],
      items,
      marketExtras: [
        { name: `${title} Mini Boost`, icon: '⚡', price: 2, slot: 'Gizli Koz', power: 72, tags: ['koz'], desc: 'Son dakika güçlendirmesi.' },
        { name: 'Şans Dokunuşu', icon: '🍀', price: 1, slot: 'Lüks/Ekstra', power: 63, tags: ['luks'], desc: 'Küçük ekstra.' }
      ]
    };
  }
  return GAME_DATA.themes.find((t) => t.id === settings.selectedThemeId) || GAME_DATA.themes[0];
}

function clearRoomTimers(room) {
  if (room.classicInterval) {
    clearInterval(room.classicInterval);
    room.classicInterval = null;
  }
  if (room.dutchInterval) {
    clearInterval(room.dutchInterval);
    room.dutchInterval = null;
  }
}

function pushRoomLog(room, msg) {
  room.logs.unshift(msg);
  if (room.logs.length > 40) room.logs.length = 40;
}

function serializeRoomForPlayer(room, viewerIdx) {
  const safeBlindSubmitted = [room.blindSubmitted[0], room.blindSubmitted[1]];
  const revealBlind = room.roundMode === 'blind' && room.roundEnded;
  const safeBlindBids = revealBlind
    ? [...room.blindBids]
    : [
        viewerIdx === 0 ? room.blindBids[0] : null,
        viewerIdx === 1 ? room.blindBids[1] : null
      ];

  return {
    code: room.code,
    phase: room.phase, // 'waiting' | 'auction' | 'market' | 'pitch' | 'verdict_loading' | 'verdict'
    viewerIndex: viewerIdx,
    settings: room.settings,
    theme: room.theme
      ? {
          id: room.theme.id,
          title: room.theme.title,
          icon: room.theme.icon,
          subtitle: room.theme.subtitle,
          idealSlots: room.theme.idealSlots
        }
      : null,
    players: room.players.map((p, idx) => ({
      name: p.name,
      connected: p.connected,
      joined: p.joined,
      budget: p.budget,
      spent: p.spent,
      items: p.items,
      wildcards: p.wildcards,
      marketReady: p.marketReady,
      pitchSubmitted: p.pitchSubmitted,
      pitch: room.phase === 'verdict' || idx === viewerIdx ? p.pitch : ''
    })),
    currentRound: room.currentRound,
    totalRounds: room.deck.length,
    roundMode: room.roundMode,
    currentItem: room.currentItem
      ? {
          name: room.currentItem.name,
          icon: room.currentItem.icon,
          slot: room.currentItem.slot,
          rarity: room.currentItem.rarity,
          baseValue: room.currentItem.baseValue,
          tags: room.currentItem.tags,
          desc: room.currentItem.desc,
          isMystery: Boolean(room.currentItem.isMystery)
        }
      : null,
    roundEnded: room.roundEnded,
    roundResult: room.roundResult,
    currentBid: room.currentBid,
    currentLeader: room.currentLeader,
    passed: room.passed,
    frozen: room.frozen,
    activeDiscount: room.activeDiscount,
    timeLeft: room.timeLeft,
    blindSubmitted: safeBlindSubmitted,
    blindBids: safeBlindBids,
    blindResultMsg: room.blindResultMsg,
    dutchPrice: room.dutchPrice,
    dutchHint: room.dutchHint,
    marketItems: room.marketItems,
    logs: room.logs,
    verdict: room.verdict
  };
}

function broadcastRoom(room) {
  room.updatedAt = Date.now();
  room.clients.forEach((clientRes, clientId) => {
    const pIdx = room.players.findIndex((p) => p.clientId === clientId);
    if (pIdx === -1) return;
    const data = JSON.stringify(serializeRoomForPlayer(room, pIdx));
    try {
      clientRes.write(`event: room_state\ndata: ${data}\n\n`);
    } catch {}
  });
}

function startOnlineMatch(room) {
  clearRoomTimers(room);
  const s = room.settings;
  const theme = buildThemeFromSettings(s);
  room.theme = theme;

  let pool = shuffle(theme.items);
  while (pool.length < s.rounds) {
    pool = pool.concat(shuffle(theme.items));
  }
  const deck = pool.slice(0, s.rounds).map((it) => ({ ...it, isMystery: false }));

  if (s.enableMystery && s.rounds >= 6) {
    const mysteryCount = s.rounds >= 12 ? 2 : 1;
    const boxPool = shuffle(GAME_DATA.mysteryBoxes);
    for (let m = 0; m < mysteryCount; m++) {
      const slotIdx = Math.min(
        deck.length - 1,
        Math.max(2, Math.floor(((m + 1) * deck.length) / (mysteryCount + 1)))
      );
      const box = boxPool[m % boxPool.length];
      deck[slotIdx] = {
        name: box.title,
        icon: box.icon,
        slot: 'Gizli Bonus',
        rarity: 'Gizem',
        baseValue: 4,
        power: 75,
        tags: ['gizem'],
        desc: box.desc,
        isMystery: true,
        outcomes: box.outcomes
      };
    }
  }

  const dealWildcards = () => {
    if (!s.enableWildcards) return [];
    return shuffle(GAME_DATA.wildcards)
      .slice(0, 2)
      .map((w) => ({ ...w, used: false }));
  };

  room.players.forEach((p) => {
    p.budget = s.budget;
    p.spent = 0;
    p.items = [];
    p.wildcards = dealWildcards();
    p.marketReady = false;
    p.pitchSubmitted = false;
    p.pitch = '';
  });

  room.deck = deck;
  room.currentRound = 0;
  room.marketItems = (theme.marketExtras || []).map((m, i) => ({
    ...m,
    id: `mkt-${i}`,
    soldTo: null
  }));
  room.logs = [];
  room.verdict = null;
  room.phase = 'auction';

  pushRoomLog(room, `🎬 Online "${theme.title}" başladı! Bütçe: $${s.budget}`);
  advanceOnlineRound(room);
}

function pickOnlineRoundMode(room) {
  if (room.settings.auctionType !== 'mixed') return room.settings.auctionType;
  const r = Math.random();
  if (r < 0.5) return 'classic';
  if (r < 0.78) return 'blind';
  return 'dutch';
}

function advanceOnlineRound(room) {
  clearRoomTimers(room);
  if (room.currentRound >= room.deck.length) {
    finishOnlineAuction(room);
    return;
  }

  room.currentItem = room.deck[room.currentRound];
  room.currentRound += 1;
  room.roundEnded = false;
  room.roundResult = null;
  room.roundMode =
    room.currentItem.isMystery && room.settings.auctionType === 'mixed'
      ? 'classic'
      : pickOnlineRoundMode(room);

  room.currentBid = 0;
  room.currentLeader = -1;
  room.passed = [false, false];
  room.frozen = [false, false];
  room.activeDiscount = [false, false];
  room.blindSubmitted = [false, false];
  room.blindBids = [0, 0];
  room.blindResultMsg = '';
  room.dutchHint = 'Fiyat her saniye düşüyor — ilk basan alır!';

  if (room.roundMode === 'classic') {
    resetOnlineClassicTimer(room);
  } else if (room.roundMode === 'dutch') {
    startOnlineDutchTimer(room);
  }

  broadcastRoom(room);
}

function resetOnlineClassicTimer(room) {
  if (room.classicInterval) clearInterval(room.classicInterval);
  const limit = room.settings.timerSeconds;
  room.timeLeft = limit;
  if (limit === 0) return;

  room.classicInterval = setInterval(() => {
    if (room.roundEnded || room.phase !== 'auction') {
      clearRoomTimers(room);
      return;
    }
    room.timeLeft -= 1;
    if (room.timeLeft <= 0) {
      resolveOnlineClassic(room);
    } else {
      broadcastRoom(room);
    }
  }, 1000);
}

function startOnlineDutchTimer(room) {
  const maxBudget = Math.max(room.players[0].budget, room.players[1].budget);
  const startPrice = Math.min(maxBudget, Math.max(4, (room.currentItem.baseValue || 4) + 4));
  room.dutchPrice = startPrice;

  if (startPrice <= 0) {
    room.roundEnded = true;
    awardOnlineWinner(room, -1, 0);
    return;
  }

  room.dutchInterval = setInterval(() => {
    if (room.roundEnded || room.phase !== 'auction') {
      clearRoomTimers(room);
      return;
    }
    room.dutchPrice -= 1;
    if (room.dutchPrice <= 0) {
      clearRoomTimers(room);
      room.roundEnded = true;
      room.dutchPrice = 0;
      room.dutchHint = 'Süre doldu, kimse almadı!';
      awardOnlineWinner(room, -1, 0);
      return;
    }
    broadcastRoom(room);
  }, 1250);
}

function resolveOnlineClassic(room) {
  if (room.roundEnded) return;
  clearRoomTimers(room);
  room.roundEnded = true;
  awardOnlineWinner(room, room.currentLeader, room.currentBid);
}

function pickBannerItem(item) {
  return { icon: item.icon, name: item.name, rarity: item.rarity };
}

function awardOnlineWinner(room, winnerIdx, rawPrice, isBlind = false) {
  let wonItem = { ...room.currentItem };
  // Sunucu HTML üretmez: tur sonucu yapılandırılmış veri olarak gider, client güvenli şekilde çizer.
  let result = null;

  if (winnerIdx === -1 || rawPrice <= 0) {
    pushRoomLog(room, `⏭️ "${wonItem.name}" satılmadı!`);
    result = { kind: 'unsold', item: pickBannerItem(wonItem) };
  } else {
    const winner = room.players[winnerIdx];
    let finalPrice = rawPrice;
    let discountNote = '';

    if (room.activeDiscount[winnerIdx]) {
      finalPrice = Math.floor(rawPrice / 2);
      discountNote = ` (🏷️ %50 İndirim ile $${rawPrice} yerine $${finalPrice}!)`;
    }

    winner.budget -= finalPrice;
    winner.spent += finalPrice;

    if (wonItem.isMystery && Array.isArray(wonItem.outcomes)) {
      const picked = wonItem.outcomes[Math.floor(Math.random() * wonItem.outcomes.length)];
      wonItem = {
        ...picked,
        paidPrice: finalPrice,
        baseValue: picked.rarity === 'Efsanevi' ? 6 : picked.rarity === 'Nadir' ? 4 : 1,
        fromMysteryBox: true
      };
      pushRoomLog(room, `🎁 ${winner.name} Gizemli Kutuyu $${finalPrice}'a açtı: "${wonItem.name}" çıktı!`);
      result = { kind: 'mystery', item: pickBannerItem(wonItem), winnerName: winner.name, price: finalPrice, rawPrice };
    } else {
      wonItem.paidPrice = finalPrice;
      pushRoomLog(room, `🔨 SATILDI! ${winner.name}, "${wonItem.name}" eşyasını $${finalPrice}'a aldı!${discountNote}`);
      result = { kind: 'sold', item: pickBannerItem(wonItem), winnerName: winner.name, price: finalPrice, rawPrice };
    }
    winner.items.push(wonItem);
  }

  room.roundResult = isBlind ? null : result;
  broadcastRoom(room);
}

function finishOnlineAuction(room) {
  clearRoomTimers(room);
  const anyoneHasMoney = room.players.some((p) => p.budget >= 1);
  if (room.settings.enableMarket && anyoneHasMoney && room.marketItems.length > 0) {
    room.phase = 'market';
    broadcastRoom(room);
    return;
  }
  proceedOnlineToPitchOrVerdict(room);
}

function proceedOnlineToPitchOrVerdict(room) {
  if (room.settings.enablePitch) {
    room.phase = 'pitch';
    broadcastRoom(room);
  } else {
    computeOnlineVerdict(room);
  }
}

async function computeOnlineVerdict(room) {
  room.phase = 'verdict_loading';
  broadcastRoom(room);

  const gameState = {
    players: room.players,
    theme: room.theme,
    budget: room.settings.budget
  };

  let verdict = null;
  const aiCfg = room.aiConfig || {};
  const apiKey = (aiCfg.apiKey || '').trim();

  if (apiKey && aiCfg.provider && aiCfg.provider !== 'local') {
    const label =
      aiCfg.provider === 'openai'
        ? `OpenAI (${aiCfg.model || 'gpt-4o-mini'})`
        : `Gemini (${aiCfg.model || 'gemini-2.5-flash'})`;
    try {
      const prompt = AI_JUDGE.buildLlmPrompt(gameState);
      const raw = await callExternalLlm(aiCfg.provider, apiKey, aiCfg.model, prompt);
      verdict = AI_JUDGE.normalizeLlmResult(raw, gameState, label);
    } catch (err) {
      verdict = AI_JUDGE.judgeLocally(gameState);
      verdict.fallbackNotice = `Harici AI bağlantısı başarısız oldu (${err.message}), Dahili Akıllı AI Jüri devreye girdi.`;
    }
  } else {
    await new Promise((r) => setTimeout(r, 900));
    verdict = AI_JUDGE.judgeLocally(gameState);
  }

  room.verdict = verdict;
  room.phase = 'verdict';
  broadcastRoom(room);
}

async function handleRoomApi(req, res, pathname) {
  // Create room
  if (req.method === 'POST' && pathname === '/api/rooms') {
    try {
      const body = JSON.parse((await readRequestBody(req)) || '{}');
      const clientId = String(body.clientId || '').trim();
      const playerName = cleanPlayerName(body.playerName, 'Oyuncu 1');
      if (!clientId) return sendJson(res, 400, { error: 'clientId gerekli.' });

      const code = generateRoomCode();
      const settings = sanitizeSettings(body.settings);

      const room = {
        code,
        phase: 'waiting',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        settings,
        aiConfig: sanitizeAiConfig(body.aiConfig),
        theme: buildThemeFromSettings(settings),
        players: [
          {
            clientId,
            name: playerName,
            joined: true,
            connected: false,
            budget: settings.budget,
            spent: 0,
            items: [],
            wildcards: [],
            marketReady: false,
            pitchSubmitted: false,
            pitch: ''
          },
          {
            clientId: null,
            name: 'Rakip Bekleniyor...',
            joined: false,
            connected: false,
            budget: settings.budget,
            spent: 0,
            items: [],
            wildcards: [],
            marketReady: false,
            pitchSubmitted: false,
            pitch: ''
          }
        ],
        clients: new Map(),
        deck: [],
        currentRound: 0,
        roundMode: 'classic',
        currentItem: null,
        roundEnded: false,
        roundResult: null,
        currentBid: 0,
        currentLeader: -1,
        passed: [false, false],
        frozen: [false, false],
        activeDiscount: [false, false],
        timeLeft: settings.timerSeconds,
        blindSubmitted: [false, false],
        blindBids: [0, 0],
        blindResultMsg: '',
        dutchPrice: 8,
        dutchHint: '',
        marketItems: [],
        logs: [],
        verdict: null,
        classicInterval: null,
        dutchInterval: null
      };

      rooms.set(code, room);
      return sendJson(res, 200, {
        roomCode: code,
        playerIndex: 0,
        state: serializeRoomForPlayer(room, 0)
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Oda oluşturulamadı.' });
    }
  }

  // Match /api/rooms/:code/...
  const match = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)(?:\/(join|stream|action))?$/);
  if (!match) return sendJson(res, 404, { error: 'Not found' });

  const code = match[1].toUpperCase();
  const sub = match[2] || '';
  const room = rooms.get(code);
  if (!room) return sendJson(res, 404, { error: 'Oda bulunamadı veya süresi doldu.' });

  // Join room
  if (req.method === 'POST' && sub === 'join') {
    try {
      const body = JSON.parse((await readRequestBody(req)) || '{}');
      const clientId = String(body.clientId || '').trim();
      const playerName = cleanPlayerName(body.playerName, 'Oyuncu 2');
      if (!clientId) return sendJson(res, 400, { error: 'clientId gerekli.' });

      let playerIndex = room.players.findIndex((p) => p.clientId === clientId);
      if (playerIndex === -1) {
        if (room.players[1].joined) {
          return sendJson(res, 409, { error: 'Bu oda zaten 2 oyuncu ile dolu!' });
        }
        playerIndex = 1;
        room.players[1].clientId = clientId;
        room.players[1].joined = true;
      }
      if (playerName) room.players[playerIndex].name = playerName;

      broadcastRoom(room);
      return sendJson(res, 200, {
        roomCode: code,
        playerIndex,
        state: serializeRoomForPlayer(room, playerIndex)
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // SSE stream
  if (req.method === 'GET' && sub === 'stream') {
    const reqUrl = new URL(req.url, 'http://localhost');
    const clientId = String(reqUrl.searchParams.get('clientId') || '').trim();
    const playerIndex = room.players.findIndex((p) => p.clientId === clientId);
    if (playerIndex === -1) {
      return sendJson(res, 403, { error: 'Bu odaya erişim yetkiniz yok.' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });

    room.clients.set(clientId, res);
    room.players[playerIndex].connected = true;
    broadcastRoom(room);

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {}
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      if (room.clients.get(clientId) === res) {
        room.clients.delete(clientId);
        room.players[playerIndex].connected = false;
        broadcastRoom(room);
      }
    });
    return;
  }

  // Player action
  if (req.method === 'POST' && sub === 'action') {
    try {
      const body = JSON.parse((await readRequestBody(req)) || '{}');
      const clientId = String(body.clientId || '').trim();
      const playerIndex = room.players.findIndex((p) => p.clientId === clientId);
      if (playerIndex === -1) {
        return sendJson(res, 403, { error: 'Oyuncu bu odada değil.' });
      }

      const type = body.type;

      if (type === 'update_settings' && playerIndex === 0 && room.phase === 'waiting') {
        if (body.settings) room.settings = sanitizeSettings(body.settings, room.settings);
        if (body.aiConfig) room.aiConfig = sanitizeAiConfig(body.aiConfig);
        room.theme = buildThemeFromSettings(room.settings);
        broadcastRoom(room);
        return sendJson(res, 200, { ok: true });
      }

      if ((type === 'start' || type === 'rematch') && playerIndex === 0) {
        if (!room.players[1].joined) {
          return sendJson(res, 400, { error: 'Başlamak için 2. oyuncunun odaya katılması gerekiyor.' });
        }
        if (body.settings) room.settings = sanitizeSettings(body.settings, room.settings);
        if (body.aiConfig) room.aiConfig = sanitizeAiConfig(body.aiConfig);
        startOnlineMatch(room);
        return sendJson(res, 200, { ok: true });
      }

      if (room.phase === 'auction') {
        if (type === 'wildcard' && !room.roundEnded) {
          const p = room.players[playerIndex];
          const cardIdx = Number(body.cardIdx);
          const card = Number.isInteger(cardIdx) ? p.wildcards[cardIdx] : undefined;
          if (card && !card.used) {
            if (card.id === 'grant4') {
              card.used = true;
              p.budget += 4;
              pushRoomLog(room, `💵 ${p.name} kart kullandı: +$4 Ekstra Bütçe!`);
              broadcastRoom(room);
            } else if (card.id === 'discount50') {
              card.used = true;
              room.activeDiscount[playerIndex] = true;
              pushRoomLog(room, `🏷️ ${p.name} "%50 İndirim Kuponu"nu aktif etti!`);
              broadcastRoom(room);
            } else if (card.id === 'freeze' && room.roundMode === 'classic') {
              card.used = true;
              const other = 1 - playerIndex;
              room.frozen[other] = true;
              room.passed[other] = true;
              pushRoomLog(room, `🧊 ${p.name}, ${room.players[other].name} oyuncusunu susturdu!`);
              if (room.currentLeader === playerIndex) {
                resolveOnlineClassic(room);
              } else {
                broadcastRoom(room);
              }
            }
          }
          return sendJson(res, 200, { ok: true });
        }

        if (room.roundMode === 'classic' && !room.roundEnded) {
          if (type === 'bid') {
            const inc = Number(body.inc);
            if (!ALLOWED_BID_INCREMENTS.includes(inc)) {
              return sendJson(res, 400, { error: 'Geçersiz teklif artışı.' });
            }
            const p = room.players[playerIndex];
            const nextBid = (room.currentLeader === -1 ? 0 : room.currentBid) + inc;
            if (
              !room.passed[playerIndex] &&
              !room.frozen[playerIndex] &&
              room.currentLeader !== playerIndex &&
              nextBid <= p.budget
            ) {
              room.currentBid = nextBid;
              room.currentLeader = playerIndex;
              pushRoomLog(room, `💰 ${p.name}: $${nextBid} teklif verdi!`);
              const other = 1 - playerIndex;
              if (room.passed[other] || room.players[other].budget <= room.currentBid) {
                resolveOnlineClassic(room);
              } else {
                resetOnlineClassicTimer(room);
                broadcastRoom(room);
              }
            }
            return sendJson(res, 200, { ok: true });
          }

          if (type === 'pass') {
            if (!room.passed[playerIndex]) {
              room.passed[playerIndex] = true;
              pushRoomLog(room, `✋ ${room.players[playerIndex].name} bu turdan çekildi.`);
              const other = 1 - playerIndex;
              if (room.currentLeader === other || room.passed[other]) {
                resolveOnlineClassic(room);
              } else {
                broadcastRoom(room);
              }
            }
            return sendJson(res, 200, { ok: true });
          }

          if (type === 'gavel' && playerIndex === 0) {
            resolveOnlineClassic(room);
            return sendJson(res, 200, { ok: true });
          }
        }

        if (room.roundMode === 'blind' && !room.roundEnded && type === 'blind_bid') {
          if (!room.blindSubmitted[playerIndex]) {
            const val = Math.max(0, Math.min(Math.floor(Number(body.amount)) || 0, room.players[playerIndex].budget));
            room.blindBids[playerIndex] = val;
            room.blindSubmitted[playerIndex] = true;

            if (room.blindSubmitted[0] && room.blindSubmitted[1]) {
              room.roundEnded = true;
              const [b1, b2] = room.blindBids;
              let winner = -1;
              let price = 0;
              if (b1 === 0 && b2 === 0) {
                room.blindResultMsg = 'İki oyuncu da $0 verdi — eşya satılmadı!';
              } else if (b1 > b2) {
                winner = 0;
                price = b1;
                room.blindResultMsg = `🏆 ${room.players[0].name} daha yüksek gizli teklifle $${price}'a kazandı!`;
              } else if (b2 > b1) {
                winner = 1;
                price = b2;
                room.blindResultMsg = `🏆 ${room.players[1].name} daha yüksek gizli teklifle $${price}'a kazandı!`;
              } else {
                winner =
                  room.players[0].budget !== room.players[1].budget
                    ? room.players[0].budget > room.players[1].budget
                      ? 0
                      : 1
                    : Math.random() < 0.5
                    ? 0
                    : 1;
                price = b1;
                room.blindResultMsg = `⚡ Teklifler $${b1} ile eşit çıktı! Eşitlik bozma ile ${room.players[winner].name} kazandı!`;
              }
              awardOnlineWinner(room, winner, price, true);
            } else {
              broadcastRoom(room);
            }
          }
          return sendJson(res, 200, { ok: true });
        }

        if (room.roundMode === 'dutch' && !room.roundEnded && type === 'dutch_claim') {
          if (room.players[playerIndex].budget >= room.dutchPrice) {
            clearRoomTimers(room);
            room.roundEnded = true;
            awardOnlineWinner(room, playerIndex, room.dutchPrice);
          }
          return sendJson(res, 200, { ok: true });
        }

        if (type === 'next_round' && room.roundEnded) {
          advanceOnlineRound(room);
          return sendJson(res, 200, { ok: true });
        }
      }

      if (room.phase === 'market') {
        if (type === 'market_buy') {
          const item = room.marketItems.find((m) => m.id === body.itemId);
          const p = room.players[playerIndex];
          if (item && item.soldTo === null && p.budget >= item.price) {
            p.budget -= item.price;
            p.spent += item.price;
            item.soldTo = playerIndex;
            p.items.push({
              name: item.name,
              icon: item.icon,
              slot: item.slot,
              rarity: 'Klasik',
              baseValue: item.price,
              power: item.power,
              tags: item.tags || [],
              paidPrice: item.price,
              fromMarket: true
            });
            broadcastRoom(room);
          }
          return sendJson(res, 200, { ok: true });
        }

        if (type === 'market_done') {
          room.players[playerIndex].marketReady = true;
          if (room.players[0].marketReady && room.players[1].marketReady) {
            proceedOnlineToPitchOrVerdict(room);
          } else {
            broadcastRoom(room);
          }
          return sendJson(res, 200, { ok: true });
        }
      }

      if (room.phase === 'pitch' && type === 'pitch_submit') {
        room.players[playerIndex].pitch = String(body.text || '').trim().slice(0, 350);
        room.players[playerIndex].pitchSubmitted = true;
        if (room.players[0].pitchSubmitted && room.players[1].pitchSubmitted) {
          computeOnlineVerdict(room);
        } else {
          broadcastRoom(room);
        }
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  return sendJson(res, 405, { error: 'Method Not Allowed' });
}

// Cleanup rooms inactive for > 2 hours
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.updatedAt > 2 * 60 * 60 * 1000) {
      clearRoomTimers(room);
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000);

function serveStaticFile(req, res) {
  const cleanUrl = (req.url || '/').split('?')[0];
  let relativePath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
  const fullPath = path.normalize(path.join(PUBLIC_DIR, relativePath));

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(fullPath).pipe(res);
  });
}

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const pathname = (req.url || '/').split('?')[0];
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, rooms: rooms.size });
  }
  if (req.method === 'POST' && pathname === '/api/ai-judge') {
    return handleAiJudgeProxy(req, res);
  }
  if (pathname.startsWith('/api/rooms')) {
    return handleRoomApi(req, res, pathname);
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStaticFile(req, res);
  }
  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

server.listen(PORT, () => {
  const lan = getLanIp();
  console.log(`20 Dolar Challenge sunucusu calisiyor: http://localhost:${PORT}`);
  if (lan) {
    console.log(`Ayni Wi-Fi / LAN uzerinden baglanti: http://${lan}:${PORT}`);
  }
});
