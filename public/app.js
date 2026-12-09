(() => {
  const DATA = window.GAME_DATA;
  const SOUND = window.GameSound;

  const AI_STORAGE_KEY = 'twenty_dollars_ai_config_v1';
  const CLIENT_ID_KEY = 'twenty_dollars_client_id_v1';

  function getClientId() {
    try {
      let id = sessionStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = 'c_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        sessionStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch {
      return 'c_' + Math.random().toString(36).slice(2, 10);
    }
  }

  const state = {
    mode: 'pvp', // 'pvp' | 'online' | 'ai'
    selectedThemeId: DATA.themes[0].id,
    budget: 20,
    auctionType: 'mixed',
    rounds: 10,
    timerSeconds: 10,
    enableMystery: true,
    enableWildcards: true,
    enableMarket: true,
    enablePitch: true,

    theme: null,
    deck: [],
    currentRound: 0,
    roundMode: 'classic',
    currentItem: null,
    roundEnded: false,

    // Classic state
    currentBid: 0,
    currentLeader: -1,
    passed: [false, false],
    frozen: [false, false],
    activeDiscount: [false, false],
    timeLeft: 10,
    classicInterval: null,

    // Blind state
    blindTurn: 0,
    blindBids: [0, 0],

    // Dutch state
    dutchPrice: 8,
    dutchInterval: null,

    // Bot timer
    botTimeout: null,

    players: [],
    marketItems: [],
    aiConfig: loadAiConfig(),

    // Online state
    online: {
      clientId: getClientId(),
      roomCode: null,
      playerIndex: -1,
      eventSource: null,
      roomState: null,
      lastRenderedPhase: null,
      lastRenderedRound: 0,
      lastBidCountKey: '',
      lastRoundEnded: false
    }
  };

  const $ = (id) => document.getElementById(id);

  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(AI_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { }
    return { provider: 'local', apiKey: '', model: '' };
  }

  function saveAiConfig(cfg) {
    state.aiConfig = cfg;
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(cfg));
    } catch { }
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function clearRoundTimers() {
    if (state.classicInterval) {
      clearInterval(state.classicInterval);
      state.classicInterval = null;
    }
    if (state.dutchInterval) {
      clearInterval(state.dutchInterval);
      state.dutchInterval = null;
    }
    if (state.botTimeout) {
      clearTimeout(state.botTimeout);
      state.botTimeout = null;
    }
  }

  function disconnectOnline() {
    if (state.online.eventSource) {
      state.online.eventSource.close();
      state.online.eventSource = null;
    }
    state.online.roomCode = null;
    state.online.playerIndex = -1;
    state.online.roomState = null;
    state.online.lastRenderedPhase = null;
    $('online-pill').classList.add('hidden');
    $('online-connect-view').classList.remove('hidden');
    $('online-waiting-view').classList.add('hidden');
    setSetupControlsDisabled(false);
    updateStartButtonState();
  }

  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    $(screenId).classList.add('active');
    $('btn-restart').classList.toggle('hidden', screenId === 'screen-setup');
  }

  // Kullanıcıdan / ağdan / AI'dan gelen her metin HTML şablonuna girmeden önce buradan geçmeli.
  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Tur sonu banner'ı: hem lokal hem online mod aynı yapılandırılmış veriden çizer.
  function renderRoundBanner(result) {
    if (!result) return '';
    const item = result.item || {};
    const itemHtml = `${esc(item.icon)} <strong>${esc(item.name)}</strong>`;
    const discountNote =
      result.rawPrice !== undefined && result.price !== result.rawPrice
        ? ` (🏷️ %50 İndirim ile $${esc(result.rawPrice)} yerine $${esc(result.price)}!)`
        : '';

    if (result.kind === 'unsold') {
      return `<h3>⏭️ Eşya Satılmadı</h3><p>${itemHtml} kimse tarafından alınmadı.</p>`;
    }
    if (result.kind === 'mystery') {
      return `
        <h3>🎁 GİZEMLİ KUTU AÇILDI!</h3>
        <p><strong>${esc(result.winnerName)}</strong> $${esc(result.price)} ödedi${discountNote} ve kutudan çıkan:</p>
        <p style="font-size:1.2rem;margin-top:6px;">${itemHtml} (${esc(item.rarity)})</p>
      `;
    }
    return `
      <h3>🔨 SATILDI!</h3>
      <p>${itemHtml}, <strong>$${esc(result.price)}</strong> karşılığında <strong>${esc(result.winnerName)}</strong> çantasına girdi!${discountNote}</p>
    `;
  }

  function addLog(msg) {
    const logEl = $('auction-log');
    const entry = document.createElement('div');
    entry.textContent = msg;
    logEl.prepend(entry);
  }

  function collectSettingsFromUI() {
    return {
      selectedThemeId: state.selectedThemeId,
      budget: Number($('opt-budget').value) || 20,
      auctionType: $('opt-auction-type').value,
      rounds: Number($('opt-rounds').value) || 10,
      timerSeconds: Number($('opt-timer').value),
      enableMystery: $('opt-mystery').checked,
      enableWildcards: $('opt-wildcards').checked,
      enableMarket: $('opt-market').checked,
      enablePitch: $('opt-pitch').checked,
      customTheme: {
        title: $('custom-theme-title').value.trim(),
        itemsText: $('custom-theme-items').value
      }
    };
  }

  function applySettingsToUI(s) {
    if (!s) return;
    state.selectedThemeId = s.selectedThemeId || DATA.themes[0].id;
    $('opt-budget').value = String(s.budget || 20);
    $('opt-auction-type').value = s.auctionType || 'mixed';
    $('opt-rounds').value = String(s.rounds || 10);
    $('opt-timer').value = String(s.timerSeconds ?? 10);
    $('opt-mystery').checked = Boolean(s.enableMystery);
    $('opt-wildcards').checked = Boolean(s.enableWildcards);
    $('opt-market').checked = Boolean(s.enableMarket);
    $('opt-pitch').checked = Boolean(s.enablePitch);
    if (s.customTheme) {
      $('custom-theme-title').value = s.customTheme.title || '';
      $('custom-theme-items').value = s.customTheme.itemsText || '';
    }
    renderThemes();
  }

  function setSetupControlsDisabled(disabled) {
    const wrap = $('rules-options-wrap');
    wrap.querySelectorAll('select, input').forEach((el) => (el.disabled = disabled));
    $('btn-random-theme').disabled = disabled;
    $('custom-theme-title').disabled = disabled;
    $('custom-theme-items').disabled = disabled;
    $('theme-grid').querySelectorAll('button').forEach((b) => (b.disabled = disabled));
  }

  function updateStartButtonState() {
    const btn = $('btn-start-game');
    if (state.mode !== 'online') {
      btn.disabled = false;
      btn.textContent = '🔨 AÇIK ARTTIRMAYI BAŞLAT';
      return;
    }
    const rs = state.online.roomState;
    if (!state.online.roomCode || !rs) {
      btn.disabled = true;
      btn.textContent = '🌐 Önce Oda Kur veya Katıl';
      return;
    }
    if (state.online.playerIndex === 1) {
      btn.disabled = true;
      btn.textContent = '⏳ Oda Kurucusunun Başlatması Bekleniyor...';
      return;
    }
    if (!rs.players[1].joined) {
      btn.disabled = true;
      btn.textContent = '⏳ 2. Oyuncu Bekleniyor...';
      return;
    }
    btn.disabled = false;
    btn.textContent = '🔨 ONLINE OYUNU BAŞLAT';
  }

  // ==================== SETUP RENDERING ====================
  function renderThemes() {
    const grid = $('theme-grid');
    grid.innerHTML = '';

    DATA.themes.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theme-card ${state.selectedThemeId === t.id ? 'selected' : ''}`;
      btn.innerHTML = `
        <div class="theme-card-icon">${esc(t.icon)}</div>
        <div class="theme-card-title">${esc(t.title)}</div>
        <div class="theme-card-meta">${t.items.length} eşya • ${t.combos.length} sinerji</div>
      `;
      btn.addEventListener('click', () => {
        if (state.mode === 'online' && state.online.playerIndex === 1) return;
        state.selectedThemeId = t.id;
        renderThemes();
        syncHostSettingsIfOnline();
      });
      grid.appendChild(btn);
    });

    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = `theme-card ${state.selectedThemeId === 'custom' ? 'selected' : ''}`;
    customBtn.innerHTML = `
      <div class="theme-card-icon">✨</div>
      <div class="theme-card-title">Kendi Temanı Yaz</div>
      <div class="theme-card-meta">Özel konu &amp; eşyalar</div>
    `;
    customBtn.addEventListener('click', () => {
      if (state.mode === 'online' && state.online.playerIndex === 1) return;
      state.selectedThemeId = 'custom';
      renderThemes();
      syncHostSettingsIfOnline();
    });
    grid.appendChild(customBtn);

    const isCustom = state.selectedThemeId === 'custom';
    $('custom-theme-box').classList.toggle('hidden', !isCustom);
    if (state.mode === 'online' && state.online.playerIndex === 1) {
      setSetupControlsDisabled(true);
    }
    updateThemePreview();
  }

  function updateThemePreview() {
    const preview = $('selected-theme-preview');
    if (state.selectedThemeId === 'custom') {
      const title = $('custom-theme-title').value.trim() || 'Özel Challenge';
      preview.innerHTML = `Seçili Tema: <strong>✨ ${esc(title)}</strong>`;
      return;
    }
    const found = DATA.themes.find((t) => t.id === state.selectedThemeId) || DATA.themes[0];
    preview.innerHTML = `Seçili Tema: <strong>${esc(found.icon)} ${esc(found.title)}</strong> — ${esc(found.subtitle)}`;
  }

  function setMode(newMode) {
    if (state.mode === 'online' && newMode !== 'online') {
      disconnectOnline();
    }
    state.mode = newMode;
    $('mode-selector').querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === newMode);
    });

    $('local-players-box').classList.toggle('hidden', newMode === 'online');
    $('online-panel-box').classList.toggle('hidden', newMode !== 'online');

    const p2Input = $('input-p2-name');
    if (newMode === 'ai' && p2Input.value === 'Oyuncu 2') {
      p2Input.value = 'AI Rakip 🤖';
    } else if (newMode === 'pvp' && p2Input.value === 'AI Rakip 🤖') {
      p2Input.value = 'Oyuncu 2';
    }
    updateStartButtonState();
  }

  // ==================== ONLINE ROOM CLIENT ====================
  function showOnlineError(msg) {
    const el = $('online-error-msg');
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  async function apiJson(url, method = 'GET', bodyObj = null) {
    const res = await fetch(url, {
      method,
      headers: bodyObj ? { 'Content-Type': 'application/json' } : undefined,
      body: bodyObj ? JSON.stringify(bodyObj) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function createOnlineRoom() {
    showOnlineError('');
    if (!window.location.protocol.startsWith('http')) {
      showOnlineError('Online oda için sunucuyu "npm start" ile başlatıp http://localhost:3000 üzerinden açmalısın.');
      return;
    }
    try {
      const playerName = $('input-online-name').value.trim() || 'Oyuncu 1';
      const payload = await apiJson('/api/rooms', 'POST', {
        clientId: state.online.clientId,
        playerName,
        settings: collectSettingsFromUI(),
        aiConfig: state.aiConfig
      });
      attachToOnlineRoom(payload.roomCode, payload.playerIndex, payload.state);
    } catch (err) {
      showOnlineError(err.message);
    }
  }

  async function joinOnlineRoom(explicitCode = null) {
    showOnlineError('');
    if (!window.location.protocol.startsWith('http')) {
      showOnlineError('Online oda için sayfayı http://localhost:3000 (veya sunucu adresi) üzerinden açmalısın.');
      return;
    }
    const code = (explicitCode || $('input-room-code').value).trim().toUpperCase();
    if (!code) {
      showOnlineError('Lütfen bir oda kodu gir.');
      return;
    }
    try {
      const playerName = $('input-online-name').value.trim() || 'Oyuncu 2';
      const payload = await apiJson(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
        clientId: state.online.clientId,
        playerName
      });
      attachToOnlineRoom(payload.roomCode, payload.playerIndex, payload.state);
    } catch (err) {
      showOnlineError(err.message);
    }
  }

  function attachToOnlineRoom(roomCode, playerIndex, initialState) {
    if (state.online.eventSource) {
      state.online.eventSource.close();
    }
    state.online.roomCode = roomCode;
    state.online.playerIndex = playerIndex;
    state.online.roomState = initialState;

    $('online-pill').classList.remove('hidden');
    $('online-pill-code').textContent = roomCode;
    $('online-connect-view').classList.add('hidden');
    $('online-waiting-view').classList.remove('hidden');
    $('waiting-room-code').textContent = roomCode;

    if (playerIndex === 1) {
      setSetupControlsDisabled(true);
    }

    const es = new EventSource(
      `/api/rooms/${encodeURIComponent(roomCode)}/stream?clientId=${encodeURIComponent(state.online.clientId)}`
    );
    es.addEventListener('room_state', (evt) => {
      try {
        const rs = JSON.parse(evt.data);
        handleOnlineRoomState(rs);
      } catch { }
    });
    es.onerror = () => {
      // Browser auto-reconnects SSE cleanly
    };
    state.online.eventSource = es;
    handleOnlineRoomState(initialState);
  }

  async function sendOnlineAction(type, extra = {}) {
    if (!state.online.roomCode) return;
    try {
      await apiJson(`/api/rooms/${encodeURIComponent(state.online.roomCode)}/action`, 'POST', {
        clientId: state.online.clientId,
        type,
        ...extra
      });
    } catch (err) {
      console.error('Online action error:', err);
    }
  }

  function syncHostSettingsIfOnline() {
    if (state.mode !== 'online' || !state.online.roomCode || state.online.playerIndex !== 0) return;
    if (state.online.roomState && state.online.roomState.phase !== 'waiting') return;
    sendOnlineAction('update_settings', {
      settings: collectSettingsFromUI(),
      aiConfig: state.aiConfig
    });
  }

  function handleOnlineRoomState(rs) {
    const prev = state.online.roomState;
    state.online.roomState = rs;

    // Sync local mirror fields for shared rendering helpers
    state.theme = rs.theme;
    state.players = rs.players;
    state.currentRound = rs.currentRound;
    state.roundMode = rs.roundMode;
    state.currentItem = rs.currentItem;
    state.roundEnded = rs.roundEnded;
    state.currentBid = rs.currentBid;
    state.currentLeader = rs.currentLeader;
    state.passed = rs.passed;
    state.frozen = rs.frozen;
    state.activeDiscount = rs.activeDiscount;
    state.timeLeft = rs.timeLeft;
    state.timerSeconds = rs.settings.timerSeconds;
    state.dutchPrice = rs.dutchPrice;
    state.marketItems = rs.marketItems || [];

    if (rs.phase === 'waiting') {
      showScreen('screen-setup');
      if (rs.viewerIndex === 1) {
        applySettingsToUI(rs.settings);
      }
      renderOnlineWaitingRoom(rs);
      updateStartButtonState();
      return;
    }

    if (rs.phase === 'auction') {
      showScreen('screen-auction');
      renderOnlineAuction(rs, prev);
      return;
    }

    if (rs.phase === 'market') {
      showScreen('screen-market');
      renderMarketScreen();
      const meReady = rs.players[rs.viewerIndex].marketReady;
      $('btn-finish-market').disabled = meReady;
      $('btn-finish-market').textContent = meReady ? '✅ Hazırım' : '➡️ Pazarı Bitir & Devam Et';
      $('market-wait-hint').classList.toggle('hidden', !meReady);
      return;
    }

    if (rs.phase === 'pitch') {
      const firstEnter = state.online.lastRenderedPhase !== 'pitch';
      state.online.lastRenderedPhase = 'pitch';
      showScreen('screen-pitch');
      if (firstEnter) {
        renderPitchScreen();
      } else {
        updateOnlinePitchLock(rs);
      }
      return;
    }

    if (rs.phase === 'verdict_loading') {
      state.online.lastRenderedPhase = 'verdict_loading';
      showScreen('screen-verdict');
      $('verdict-loading').classList.remove('hidden');
      $('verdict-content').classList.add('hidden');
      return;
    }

    if (rs.phase === 'verdict' && rs.verdict) {
      const newlyEntered = state.online.lastRenderedPhase !== 'verdict';
      state.online.lastRenderedPhase = 'verdict';
      showScreen('screen-verdict');
      if (newlyEntered) {
        renderVerdict(rs.verdict);
      }
      $('btn-rematch').classList.toggle('hidden', rs.viewerIndex !== 0);
    }
  }

  function renderOnlineWaitingRoom(rs) {
    const roster = $('waiting-roster');
    roster.innerHTML = rs.players
      .map((p, idx) => {
        const badge = !p.joined ? '⏳ Bekleniyor' : p.connected ? '🟢 Bağlı' : '🟡 Bağlandı';
        const isMe = idx === rs.viewerIndex ? ' (Sen)' : '';
        return `<div class="roster-slot"><strong>${esc(p.name)}${isMe}</strong><span>${badge}</span></div>`;
      })
      .join('');

    if (!rs.players[1].joined) {
      $('waiting-hint').textContent = 'Arkadaşının oda kodu veya davet linki ile katılmasını bekliyoruz...';
    } else if (rs.viewerIndex === 0) {
      $('waiting-hint').textContent = '✅ İki oyuncu da hazır! Sağ alttan oyunu başlatabilirsin.';
    } else {
      $('waiting-hint').textContent = '✅ Odaya katıldın! Kurucu ayarları seçip oyunu başlatınca otomatik başlayacak.';
    }
  }

  function renderOnlineAuction(rs, prev) {
    state.online.lastRenderedPhase = 'auction';

    // Audio cues on state changes
    if (prev && prev.phase === 'auction') {
      if (rs.currentBid > prev.currentBid && rs.currentRound === prev.currentRound) {
        SOUND.bid(rs.currentLeader);
      }
      if (!prev.roundEnded && rs.roundEnded) {
        if (rs.currentItem && rs.currentItem.isMystery && rs.currentLeader !== -1) SOUND.mystery();
        else if (rs.currentLeader !== -1 || (rs.roundMode === 'blind' && rs.blindBids.some((b) => b > 0))) SOUND.gavel();
        else SOUND.pass();
      }
    }

    $('arena-theme-badge').textContent = `${rs.theme.icon} ${rs.theme.title}`;
    $('arena-round-badge').textContent = `Tur ${rs.currentRound} / ${rs.totalRounds}`;
    const modeLabels = {
      classic: '🔨 Klasik Açık Arttırma',
      blind: '✉️ Gizli Teklif (Blind Bid)',
      dutch: '⏱️ Azalan Fiyat (Dutch)'
    };
    $('arena-mode-badge').textContent = rs.currentItem.isMystery
      ? '🎁 GİZEMLİ KUTU TURU!'
      : modeLabels[rs.roundMode];

    renderItemShowcase();
    renderPlayerPanels();

    // Logs
    const logEl = $('auction-log');
    logEl.replaceChildren(
      ...(rs.logs || []).map((l) => {
        const entry = document.createElement('div');
        entry.textContent = l;
        return entry;
      })
    );

    // Mode boxes
    $('box-classic').classList.toggle('hidden', rs.roundMode !== 'classic');
    $('box-blind').classList.toggle('hidden', rs.roundMode !== 'blind');
    $('box-dutch').classList.toggle('hidden', rs.roundMode !== 'dutch');

    if (rs.roundMode === 'classic') {
      updateClassicUI();
      $('btn-manual-gavel').classList.toggle('hidden', rs.viewerIndex !== 0);
    } else if (rs.roundMode === 'blind') {
      const myIdx = rs.viewerIndex;
      const submitted = rs.blindSubmitted[myIdx];
      if (!rs.roundEnded) {
        $('blind-privacy-step').classList.remove('hidden');
        $('blind-reveal-step').classList.add('hidden');
        $('blind-turn-badge').textContent = `✉️ Gizli Teklif (${rs.players[myIdx].name})`;
        $('blind-instruction').textContent = 'Gizli teklifini seç — iki taraf da kilitleyince aynı anda açılacak!';
        $('blind-input-area').classList.toggle('hidden', submitted);
        $('blind-wait-online').classList.toggle('hidden', !submitted);
        if (!submitted && (!prev || prev.currentRound !== rs.currentRound || prev.phase !== 'auction')) {
          setupBlindControlsForTurn(myIdx);
        }
      } else {
        $('blind-privacy-step').classList.add('hidden');
        $('blind-reveal-step').classList.remove('hidden');
        $('reveal-p1-name').textContent = rs.players[0].name;
        $('reveal-p1-bid').textContent = `$${rs.blindBids[0]}`;
        $('reveal-p2-name').textContent = rs.players[1].name;
        $('reveal-p2-bid').textContent = `$${rs.blindBids[1]}`;
        $('blind-result-msg').textContent = rs.blindResultMsg;
      }
    } else if (rs.roundMode === 'dutch') {
      $('dutch-p1-name').textContent = rs.players[0].name;
      $('dutch-p2-name').textContent = rs.players[1].name;
      $('dutch-price').textContent = `$${rs.dutchPrice}`;
      $('dutch-hint').textContent = rs.dutchHint;
      $('btn-dutch-p1').disabled = rs.roundEnded || rs.viewerIndex !== 0 || rs.players[0].budget < rs.dutchPrice;
      $('btn-dutch-p2').disabled = rs.roundEnded || rs.viewerIndex !== 1 || rs.players[1].budget < rs.dutchPrice;
    }

    // Round banner
    if (rs.roundEnded && rs.roundResult) {
      $('round-banner-content').innerHTML = renderRoundBanner(rs.roundResult);
      $('round-banner').classList.remove('hidden');
    } else {
      $('round-banner').classList.add('hidden');
    }
  }

  // ==================== LOCAL / AI GAME INITIALIZATION ====================
  function buildCustomTheme(roundCount) {
    const title = $('custom-theme-title').value.trim() || 'Özel 20 Dolar Challenge';
    const rawLines = $('custom-theme-items').value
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
        tags: ['ozel', slots[idx % slots.length].toLowerCase()],
        desc: `"${title}" teması için özel hazırlanmış açık arttırma parçası.`
      };
    });

    const autoTemplates = [
      { name: `${title}: Efsanevi Başlangıç Paketi`, icon: '👑', slot: 'Ana Parça', rarity: 'Efsanevi', baseValue: 5, power: 93, tags: ['ana', 'kalite'], desc: 'Temanın en güçlü temel taşı.' },
      { name: `${title}: Profesyonel Uzman Desteği`, icon: '🧠', slot: 'Destek', rarity: 'Efsanevi', baseValue: 5, power: 90, tags: ['destek', 'kalite'], desc: 'Her detayı kusursuz yöneten gizli kahraman.' },
      { name: `${title}: Yüksek Teknoloji Ekipman`, icon: '⚙️', slot: 'Teknoloji/Araç', rarity: 'Nadir', baseValue: 4, power: 85, tags: ['teknoloji'], desc: 'Performansı ikiye katlayan modern araç.' },
      { name: `${title}: VIP Lüks Dokunuş`, icon: '💎', slot: 'Lüks/Ekstra', rarity: 'Nadir', baseValue: 4, power: 84, tags: ['luks'], desc: 'Jürinin gözlerini kamaştıran prestij.' },
      { name: `${title}: Sürpriz Gizli Koz`, icon: '🃏', slot: 'Gizli Koz', rarity: 'Efsanevi', baseValue: 4, power: 88, tags: ['koz'], desc: 'Son anda tüm dengeleri değiştiren hamle.' },
      { name: `${title}: Bütçe Dostu Klasik Set`, icon: '📦', slot: 'Ana Parça', rarity: 'Klasik', baseValue: 3, power: 77, tags: ['klasik'], desc: 'Sağlam, güvenilir ve hesaplı.' },
      { name: `${title}: Yedek Plan & Sigorta`, icon: '🛡️', slot: 'Destek', rarity: 'Klasik', baseValue: 2, power: 74, tags: ['guven'], desc: 'Kötü gün dostu garanti paketi.' },
      { name: `${title}: Estetik Tasarım Paketi`, icon: '🎨', slot: 'Lüks/Ekstra', rarity: 'Nadir', baseValue: 3, power: 81, tags: ['estetik'], desc: 'Göze hitap eden şık sunum.' },
      { name: `${title}: Şüpheli Ucuz Alternatif`, icon: '🤡', slot: 'Gizli Koz', rarity: 'Riskli', baseValue: 1, power: 22, tags: ['troll'], desc: 'Ucuz etin yahnisi biraz riskli olabilir.' },
      { name: `${title}: Bozuk / Eksik Parça`, icon: '🪫', slot: 'Teknoloji/Araç', rarity: 'Riskli', baseValue: 1, power: 19, tags: ['troll'], desc: 'İşe yaraması için mucize gerekiyor.' }
    ];

    let idx = 0;
    while (items.length < Math.max(roundCount, 10)) {
      items.push({ ...autoTemplates[idx % autoTemplates.length] });
      idx++;
    }

    return {
      id: 'custom',
      title,
      icon: '✨',
      subtitle: 'Oyuncuların oluşturduğu özel arena!',
      idealSlots: slots,
      combos: [
        { name: 'Özel Ustalar Uyumu', tags: ['ana', 'destek', 'kalite'], bonus: 14, desc: 'Temel parça ve uzman desteği bir arada!' }
      ],
      items,
      marketExtras: [
        { name: `${title} Mini Boost`, icon: '⚡', price: 2, slot: 'Gizli Koz', power: 72, tags: ['koz'], desc: 'Son dakika güçlendirmesi.' },
        { name: 'Şans Dokunuşu', icon: '🍀', price: 1, slot: 'Lüks/Ekstra', power: 63, tags: ['estetik'], desc: 'Küçük ama sevimli ekstra.' },
        { name: 'Pro Hızlandırıcı', icon: '🚀', price: 3, slot: 'Teknoloji/Araç', power: 80, tags: ['teknoloji'], desc: 'Eksik kalan gücü tamamlar.' }
      ]
    };
  }

  function startGame() {
    if (state.mode === 'online') {
      sendOnlineAction('start', {
        settings: collectSettingsFromUI(),
        aiConfig: state.aiConfig
      });
      return;
    }

    clearRoundTimers();
    const p1Name = $('input-p1-name').value.trim() || 'Oyuncu 1';
    const p2Default = state.mode === 'ai' ? 'AI Rakip 🤖' : 'Oyuncu 2';
    const p2Name = $('input-p2-name').value.trim() || p2Default;

    state.budget = Number($('opt-budget').value) || 20;
    state.auctionType = $('opt-auction-type').value;
    state.rounds = Number($('opt-rounds').value) || 10;
    state.timerSeconds = Number($('opt-timer').value);
    state.enableMystery = $('opt-mystery').checked;
    state.enableWildcards = $('opt-wildcards').checked;
    state.enableMarket = $('opt-market').checked;
    state.enablePitch = $('opt-pitch').checked;

    const baseTheme =
      state.selectedThemeId === 'custom'
        ? buildCustomTheme(state.rounds)
        : DATA.themes.find((t) => t.id === state.selectedThemeId) || DATA.themes[0];

    state.theme = baseTheme;

    let pool = shuffle(baseTheme.items);
    while (pool.length < state.rounds) {
      pool = pool.concat(shuffle(baseTheme.items));
    }
    const chosenItems = pool.slice(0, state.rounds).map((it) => ({ ...it, isMystery: false }));

    if (state.enableMystery && state.rounds >= 6) {
      const mysteryCount = state.rounds >= 12 ? 2 : 1;
      const boxPool = shuffle(DATA.mysteryBoxes);
      for (let m = 0; m < mysteryCount; m++) {
        const slotIndex = Math.min(
          chosenItems.length - 1,
          Math.max(2, Math.floor(((m + 1) * chosenItems.length) / (mysteryCount + 1)))
        );
        const box = boxPool[m % boxPool.length];
        chosenItems[slotIndex] = {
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

    state.deck = chosenItems;
    state.currentRound = 0;

    const dealWildcards = () => {
      if (!state.enableWildcards) return [];
      const shuffled = shuffle(DATA.wildcards);
      return shuffled.slice(0, 2).map((w) => ({ ...w, used: false }));
    };

    state.players = [
      {
        name: p1Name,
        budget: state.budget,
        spent: 0,
        items: [],
        wildcards: dealWildcards(),
        pitch: '',
        isBot: false
      },
      {
        name: p2Name,
        budget: state.budget,
        spent: 0,
        items: [],
        wildcards: dealWildcards(),
        pitch: '',
        isBot: state.mode === 'ai'
      }
    ];

    state.marketItems = (baseTheme.marketExtras || []).map((m, idx) => ({
      ...m,
      id: `mkt-${idx}`,
      soldTo: null
    }));

    $('auction-log').innerHTML = '';
    addLog(`🎬 "${baseTheme.title}" başladı! Her oyuncunun bütçesi: $${state.budget}`);
    showScreen('screen-auction');
    startNextRound();
  }

  // ==================== AUCTION ROUND FLOW ====================
  function pickRoundMode() {
    if (state.auctionType !== 'mixed') return state.auctionType;
    const r = Math.random();
    if (r < 0.5) return 'classic';
    if (r < 0.78) return 'blind';
    return 'dutch';
  }

  function startNextRound() {
    if (state.mode === 'online') {
      sendOnlineAction('next_round');
      return;
    }

    clearRoundTimers();
    if (state.currentRound >= state.deck.length) {
      finishAuctionPhase();
      return;
    }

    state.currentItem = state.deck[state.currentRound];
    state.currentRound += 1;
    state.roundEnded = false;
    state.roundMode = state.currentItem.isMystery && state.auctionType === 'mixed' ? 'classic' : pickRoundMode();

    state.currentBid = 0;
    state.currentLeader = -1;
    state.passed = [false, false];
    state.frozen = [false, false];
    state.activeDiscount = [false, false];

    $('round-banner').classList.add('hidden');
    renderArenaHeader();
    renderItemShowcase();
    renderPlayerPanels();

    if (state.roundMode === 'classic') {
      initClassicRound();
    } else if (state.roundMode === 'blind') {
      initBlindRound();
    } else {
      initDutchRound();
    }
  }

  function renderArenaHeader() {
    $('arena-theme-badge').textContent = `${state.theme.icon} ${state.theme.title}`;
    $('arena-round-badge').textContent = `Tur ${state.currentRound} / ${state.deck.length}`;
    const modeLabels = {
      classic: '🔨 Klasik Açık Arttırma',
      blind: '✉️ Gizli Teklif (Blind Bid)',
      dutch: '⏱️ Azalan Fiyat (Dutch)'
    };
    $('arena-mode-badge').textContent = state.currentItem.isMystery
      ? '🎁 GİZEMLİ KUTU TURU!'
      : modeLabels[state.roundMode];
  }

  function renderItemShowcase() {
    const it = state.currentItem;
    const showcase = $('item-showcase');
    showcase.classList.toggle('mystery-glow', Boolean(it.isMystery));

    const rarityEl = $('item-rarity');
    rarityEl.textContent = it.rarity;
    rarityEl.className = `rarity-badge rarity-${it.rarity}`;

    $('item-slot').textContent = it.slot;
    $('item-icon').textContent = it.icon;
    $('item-title').textContent = it.name;
    $('item-desc').textContent = it.desc;
    $('item-base-val').textContent = it.isMystery ? '???' : `$${it.baseValue}`;
    $('item-tags-preview').innerHTML = (it.tags || [])
      .slice(0, 3)
      .map((t) => `<span class="tag-chip">#${esc(t)}</span>`)
      .join(' ');
  }

  function renderPlayerPanels() {
    const isOnline = state.mode === 'online';
    const myIdx = state.online.playerIndex;

    state.players.forEach((p, idx) => {
      const prefix = idx === 0 ? 'p1' : 'p2';
      const panel = $(`panel-${prefix}`);
      panel.classList.toggle('leading', state.currentLeader === idx && !state.roundEnded);
      panel.classList.toggle('passed', state.passed[idx] || state.frozen[idx]);

      const roleTag = $(`${prefix}-role-tag`);
      if (isOnline) {
        roleTag.textContent = idx === myIdx ? `OYUNCU ${idx + 1} (SEN)` : `OYUNCU ${idx + 1} (RAKİP)`;
      } else {
        roleTag.textContent = `OYUNCU ${idx + 1}`;
      }

      $(`${prefix}-display-name`).textContent = p.name;
      $(`${prefix}-budget`).textContent = `$${p.budget}`;
      $(`${prefix}-item-count`).textContent = p.items.length;
      $(`${prefix}-spent-label`).textContent = `Harcanan: $${p.spent}`;

      const notMyOnlineSeat = isOnline && idx !== myIdx;

      const tray = $(`${prefix}-wildcards`);
      tray.innerHTML = '';
      p.wildcards.forEach((w, wIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isActiveNow = w.id === 'discount50' && state.activeDiscount[idx];
        btn.className = `wildcard-btn ${isActiveNow ? 'active-card' : ''}`;
        btn.textContent = `${w.icon} ${w.short}`;
        btn.title = w.desc;
        const canUse =
          !w.used &&
          !state.roundEnded &&
          !p.isBot &&
          !notMyOnlineSeat &&
          !(w.id === 'freeze' && state.roundMode !== 'classic');
        btn.disabled = !canUse;
        btn.addEventListener('click', () => useWildcard(idx, wIdx));
        tray.appendChild(btn);
      });

      const isClassicActive = state.roundMode === 'classic' && !state.roundEnded;
      const controls = $(`${prefix}-bid-controls`);
      controls.classList.toggle('hidden', state.roundMode !== 'classic' || notMyOnlineSeat);

      const minNextBase = state.currentLeader === -1 ? 0 : state.currentBid;
      controls.querySelectorAll('.btn-bid').forEach((btn) => {
        const inc = Number(btn.dataset.inc);
        const targetBid = minNextBase + inc;
        btn.disabled =
          !isClassicActive ||
          p.isBot ||
          notMyOnlineSeat ||
          state.passed[idx] ||
          state.frozen[idx] ||
          state.currentLeader === idx ||
          targetBid > p.budget;
      });

      $(`${prefix}-pass-btn`).disabled =
        !isClassicActive || p.isBot || notMyOnlineSeat || state.passed[idx] || state.frozen[idx];

      const invList = $(`${prefix}-inventory`);
      invList.innerHTML = '';
      if (p.items.length === 0) {
        invList.innerHTML = '<li class="inv-item"><span class="inv-item-slot">Henüz eşya yok</span></li>';
      } else {
        p.items.forEach((it) => {
          const li = document.createElement('li');
          li.className = 'inv-item';
          li.innerHTML = `
            <div class="inv-item-left">
              <span>${esc(it.icon)}</span>
              <div>
                <div class="inv-item-name" title="${esc(it.name)}">${esc(it.name)}</div>
                <div class="inv-item-slot">${esc(it.slot)} • ${esc(it.rarity)}</div>
              </div>
            </div>
            <span class="inv-price">$${esc(it.paidPrice)}</span>
          `;
          invList.appendChild(li);
        });
      }
    });
  }

  // ==================== WILDCARDS ====================
  function useWildcard(playerIdx, cardIdx) {
    if (state.mode === 'online') {
      if (playerIdx === state.online.playerIndex) {
        SOUND.wildcard();
        sendOnlineAction('wildcard', { cardIdx });
      }
      return;
    }

    const player = state.players[playerIdx];
    const card = player.wildcards[cardIdx];
    if (!card || card.used || state.roundEnded) return;

    if (card.id === 'grant4') {
      card.used = true;
      player.budget += 4;
      SOUND.wildcard();
      addLog(`💵 ${player.name} kart kullandı: +$4 Ekstra Bütçe kazandı!`);
    } else if (card.id === 'discount50') {
      card.used = true;
      state.activeDiscount[playerIdx] = true;
      SOUND.wildcard();
      addLog(`🏷️ ${player.name} "%50 İndirim Kuponu"nu bu tur için aktif etti!`);
    } else if (card.id === 'freeze') {
      if (state.roundMode !== 'classic') return;
      card.used = true;
      const other = 1 - playerIdx;
      state.frozen[other] = true;
      state.passed[other] = true;
      SOUND.wildcard();
      addLog(`🧊 ${player.name}, ${state.players[other].name} oyuncusunu bu tur susturdu!`);
      if (state.currentLeader === playerIdx) {
        resolveClassicRound();
        return;
      }
    }
    renderPlayerPanels();
  }

  // ==================== 1. CLASSIC AUCTION ====================
  function initClassicRound() {
    $('box-classic').classList.remove('hidden');
    $('box-blind').classList.add('hidden');
    $('box-dutch').classList.add('hidden');
    $('btn-manual-gavel').classList.remove('hidden');

    updateClassicUI();
    resetClassicTimer();

    if (state.players[1].isBot) {
      scheduleBotClassicMove();
    }
  }

  function updateClassicUI() {
    $('classic-price').textContent = state.currentLeader === -1 ? 'Açılış: $1' : `$${state.currentBid}`;
    $('classic-leader').textContent =
      state.currentLeader === -1 ? 'Henüz teklif yok' : state.players[state.currentLeader].name;

    if (state.timerSeconds === 0) {
      $('classic-timer-text').textContent = 'Süresiz Mod';
      $('classic-timer-fill').style.width = '100%';
    } else {
      $('classic-timer-text').textContent = `${state.timeLeft} sn`;
      const pct = Math.max(0, (state.timeLeft / state.timerSeconds) * 100);
      $('classic-timer-fill').style.width = `${pct}%`;
    }
  }

  function resetClassicTimer() {
    if (state.classicInterval) clearInterval(state.classicInterval);
    if (state.timerSeconds === 0) {
      updateClassicUI();
      return;
    }
    state.timeLeft = state.timerSeconds;
    updateClassicUI();
    state.classicInterval = setInterval(() => {
      if (state.roundEnded) return;
      state.timeLeft -= 1;
      if (state.timeLeft <= 3 && state.timeLeft > 0) SOUND.tick();
      updateClassicUI();
      if (state.timeLeft <= 0) {
        resolveClassicRound();
      }
    }, 1000);
  }

  function placeClassicBid(playerIdx, inc) {
    if (state.mode === 'online') {
      if (playerIdx === state.online.playerIndex) {
        sendOnlineAction('bid', { inc });
      }
      return;
    }

    if (state.roundMode !== 'classic' || state.roundEnded) return;
    if (state.passed[playerIdx] || state.frozen[playerIdx]) return;
    if (state.currentLeader === playerIdx) return;

    const p = state.players[playerIdx];
    const nextBid = (state.currentLeader === -1 ? 0 : state.currentBid) + inc;
    if (nextBid > p.budget) return;

    state.currentBid = nextBid;
    state.currentLeader = playerIdx;
    SOUND.bid(playerIdx);
    addLog(`💰 ${p.name}: $${nextBid} teklif verdi!`);

    renderPlayerPanels();
    resetClassicTimer();

    const other = 1 - playerIdx;
    if (state.passed[other] || state.players[other].budget <= state.currentBid) {
      setTimeout(() => {
        if (!state.roundEnded) resolveClassicRound();
      }, 450);
      return;
    }

    if (state.players[1].isBot && playerIdx === 0) {
      scheduleBotClassicMove();
    }
  }

  function passClassicRound(playerIdx) {
    if (state.mode === 'online') {
      if (playerIdx === state.online.playerIndex) {
        SOUND.pass();
        sendOnlineAction('pass');
      }
      return;
    }

    if (state.roundMode !== 'classic' || state.roundEnded || state.passed[playerIdx]) return;
    state.passed[playerIdx] = true;
    SOUND.pass();
    addLog(`✋ ${state.players[playerIdx].name} bu turdan çekildi.`);
    renderPlayerPanels();

    const other = 1 - playerIdx;
    if (state.currentLeader === other || state.passed[other]) {
      resolveClassicRound();
    } else if (state.players[1].isBot && playerIdx === 0 && state.currentLeader === -1) {
      scheduleBotClassicMove(true);
    }
  }

  function scheduleBotClassicMove(opponentPassedOpening = false) {
    if (state.botTimeout) clearTimeout(state.botTimeout);
    if (state.roundEnded || state.passed[1] || state.frozen[1]) return;

    state.botTimeout = setTimeout(() => {
      if (state.roundEnded || state.roundMode !== 'classic' || state.passed[1]) return;
      const bot = state.players[1];
      const item = state.currentItem;

      let maxWilling = item.rarity === 'Riskli' ? 0 : item.baseValue + (item.rarity === 'Efsanevi' ? 2 : 0);
      if (item.isMystery) maxWilling = 4;
      const roundsLeft = Math.max(1, state.deck.length - state.currentRound + 1);
      const budgetCap = Math.max(1, Math.floor((bot.budget / roundsLeft) * 1.8));
      maxWilling = Math.min(bot.budget, maxWilling, Math.max(2, budgetCap));

      if (opponentPassedOpening && state.currentLeader === -1 && bot.budget >= 1 && item.rarity !== 'Riskli') {
        placeClassicBid(1, 1);
        return;
      }

      const nextMinBid = state.currentLeader === -1 ? 1 : state.currentBid + 1;
      if (state.currentLeader !== 1 && nextMinBid <= maxWilling && bot.budget >= nextMinBid) {
        const inc = nextMinBid + 1 <= maxWilling && Math.random() < 0.35 ? 2 : 1;
        placeClassicBid(1, inc);
      } else {
        passClassicRound(1);
      }
    }, 850 + Math.random() * 650);
  }

  function resolveClassicRound() {
    if (state.mode === 'online') {
      if (state.online.playerIndex === 0) sendOnlineAction('gavel');
      return;
    }
    if (state.roundEnded) return;
    clearRoundTimers();
    state.roundEnded = true;
    awardItemToWinner(state.currentLeader, state.currentBid);
  }

  // ==================== 2. BLIND BID AUCTION ====================
  function initBlindRound() {
    $('box-classic').classList.add('hidden');
    $('box-dutch').classList.add('hidden');
    $('box-blind').classList.remove('hidden');

    state.blindTurn = 0;
    state.blindBids = [0, 0];

    $('blind-privacy-step').classList.remove('hidden');
    $('blind-input-area').classList.remove('hidden');
    $('blind-wait-online').classList.add('hidden');
    $('blind-reveal-step').classList.add('hidden');
    setupBlindControlsForTurn(0);
  }

  function setupBlindControlsForTurn(playerIdx) {
    const p = state.players[playerIdx];
    const other = state.players[1 - playerIdx];
    $('blind-turn-badge').textContent = `🔒 Sıra: ${p.name}`;
    $('blind-instruction').textContent =
      state.mode === 'online'
        ? 'Gizli teklifini belirle — iki oyuncu da onaylayınca aynı anda açılacak!'
        : p.isBot
          ? 'Bot teklifini hazırlıyor...'
          : `${other.name} ekrana bakmasın! Bu eşya için gizli teklifini seç:`;

    const slider = $('blind-slider');
    slider.max = p.budget;
    slider.value = Math.min(1, p.budget);
    $('blind-amount-label').textContent = `$${slider.value}`;

    const quick = $('blind-quick-btns');
    quick.innerHTML = '';
    [0, 1, 2, 3, 5, 8].forEach((val) => {
      if (val <= p.budget) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm btn-ghost';
        btn.textContent = val === 0 ? 'Pas ($0)' : `$${val}`;
        btn.addEventListener('click', () => {
          slider.value = val;
          $('blind-amount-label').textContent = `$${val}`;
        });
        quick.appendChild(btn);
      }
    });
  }

  function confirmBlindBid() {
    if (state.mode === 'online') {
      const val = Number($('blind-slider').value) || 0;
      SOUND.bid(state.online.playerIndex);
      sendOnlineAction('blind_bid', { amount: val });
      return;
    }

    if (state.roundMode !== 'blind' || state.roundEnded) return;
    const val = Number($('blind-slider').value) || 0;
    state.blindBids[state.blindTurn] = Math.min(val, state.players[state.blindTurn].budget);
    SOUND.bid(state.blindTurn);

    if (state.blindTurn === 0) {
      if (state.players[1].isBot) {
        const bot = state.players[1];
        const it = state.currentItem;
        let target = it.rarity === 'Riskli' ? 0 : Math.min(bot.budget, it.baseValue + Math.floor(Math.random() * 2));
        if (it.isMystery) target = Math.min(bot.budget, 3);
        state.blindBids[1] = target;
        revealBlindBids();
      } else {
        state.blindTurn = 1;
        setupBlindControlsForTurn(1);
      }
    } else {
      revealBlindBids();
    }
  }

  function revealBlindBids() {
    state.roundEnded = true;
    $('blind-privacy-step').classList.add('hidden');
    $('blind-reveal-step').classList.remove('hidden');

    const [b1, b2] = state.blindBids;
    $('reveal-p1-name').textContent = state.players[0].name;
    $('reveal-p1-bid').textContent = `$${b1}`;
    $('reveal-p2-name').textContent = state.players[1].name;
    $('reveal-p2-bid').textContent = `$${b2}`;

    let winner = -1;
    let price = 0;

    if (b1 === 0 && b2 === 0) {
      $('blind-result-msg').textContent = 'İki oyuncu da $0 verdi — eşya satılmadı!';
    } else if (b1 > b2) {
      winner = 0;
      price = b1;
      $('blind-result-msg').textContent = `🏆 ${state.players[0].name} daha yüksek gizli teklifle $${price}'a kazandı!`;
    } else if (b2 > b1) {
      winner = 1;
      price = b2;
      $('blind-result-msg').textContent = `🏆 ${state.players[1].name} daha yüksek gizli teklifle $${price}'a kazandı!`;
    } else {
      if (state.players[0].budget !== state.players[1].budget) {
        winner = state.players[0].budget > state.players[1].budget ? 0 : 1;
      } else {
        winner = Math.random() < 0.5 ? 0 : 1;
      }
      price = b1;
      $('blind-result-msg').textContent = `⚡ Teklifler $${b1} ile eşit çıktı! Eşitlik bozma ile ${state.players[winner].name} kazandı!`;
    }

    awardItemToWinner(winner, price, true);
  }

  // ==================== 3. DUTCH AUCTION ====================
  function initDutchRound() {
    $('box-classic').classList.add('hidden');
    $('box-blind').classList.add('hidden');
    $('box-dutch').classList.remove('hidden');

    const maxBudget = Math.max(state.players[0].budget, state.players[1].budget);
    const startPrice = Math.min(maxBudget, Math.max(4, (state.currentItem.baseValue || 4) + 4));
    state.dutchPrice = startPrice;

    $('dutch-p1-name').textContent = state.players[0].name;
    $('dutch-p2-name').textContent = state.players[1].name;
    updateDutchUI();

    if (startPrice <= 0) {
      state.roundEnded = true;
      awardItemToWinner(-1, 0);
      return;
    }

    let botSnipeAt = -1;
    if (state.players[1].isBot && state.currentItem.rarity !== 'Riskli') {
      const fair = state.currentItem.baseValue || 3;
      botSnipeAt = Math.min(state.players[1].budget, Math.max(1, fair - (Math.random() < 0.4 ? 1 : 0)));
    }

    state.dutchInterval = setInterval(() => {
      if (state.roundEnded) return;
      if (state.players[1].isBot && state.dutchPrice <= botSnipeAt && state.players[1].budget >= state.dutchPrice) {
        claimDutch(1);
        return;
      }
      state.dutchPrice -= 1;
      if (state.dutchPrice <= 0) {
        clearRoundTimers();
        state.roundEnded = true;
        $('dutch-price').textContent = '$0';
        $('dutch-hint').textContent = 'Süre doldu, kimse almadı!';
        awardItemToWinner(-1, 0);
        return;
      }
      SOUND.tick();
      updateDutchUI();
    }, 1250);
  }

  function updateDutchUI() {
    $('dutch-price').textContent = `$${state.dutchPrice}`;
    $('btn-dutch-p1').disabled = state.roundEnded || state.players[0].budget < state.dutchPrice;
    $('btn-dutch-p2').disabled = state.roundEnded || state.players[1].isBot || state.players[1].budget < state.dutchPrice;
  }

  function claimDutch(playerIdx) {
    if (state.mode === 'online') {
      if (playerIdx === state.online.playerIndex) {
        sendOnlineAction('dutch_claim');
      }
      return;
    }
    if (state.roundMode !== 'dutch' || state.roundEnded) return;
    if (state.players[playerIdx].budget < state.dutchPrice) return;
    clearRoundTimers();
    state.roundEnded = true;
    awardItemToWinner(playerIdx, state.dutchPrice);
  }

  // ==================== AWARD & MYSTERY RESOLUTION ====================
  function awardItemToWinner(winnerIdx, rawPrice, skipBannerOverride = false) {
    let wonItem = { ...state.currentItem };
    let result = null;

    if (winnerIdx === -1 || rawPrice <= 0) {
      SOUND.pass();
      addLog(`⏭️ "${wonItem.name}" satılmadı!`);
      result = { kind: 'unsold', item: wonItem };
    } else {
      const winner = state.players[winnerIdx];
      let finalPrice = rawPrice;
      let discountNote = '';

      if (state.activeDiscount[winnerIdx]) {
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
        SOUND.mystery();
        addLog(`🎁 ${winner.name} Gizemli Kutuyu $${finalPrice}'a açtı ve içinden "${wonItem.name}" çıktı!`);
        result = { kind: 'mystery', item: wonItem, winnerName: winner.name, price: finalPrice, rawPrice };
      } else {
        wonItem.paidPrice = finalPrice;
        SOUND.gavel();
        addLog(`🔨 SATILDI! ${winner.name}, "${wonItem.name}" eşyasını $${finalPrice}'a aldı!${discountNote}`);
        result = { kind: 'sold', item: wonItem, winnerName: winner.name, price: finalPrice, rawPrice };
      }

      winner.items.push(wonItem);
    }

    renderPlayerPanels();
    if (skipBannerOverride) return;

    $('round-banner-content').innerHTML = renderRoundBanner(result);
    $('round-banner').classList.remove('hidden');
  }

  // ==================== FINAL MARKET & PITCH ====================
  function finishAuctionPhase() {
    clearRoundTimers();
    const anyoneHasMoney = state.players.some((p) => p.budget >= 1);
    if (state.enableMarket && anyoneHasMoney && state.marketItems.length > 0) {
      $('market-wait-hint').classList.add('hidden');
      $('btn-finish-market').disabled = false;
      $('btn-finish-market').textContent = '➡️ Final Aşamasına Geç';
      renderMarketScreen();
      showScreen('screen-market');
      return;
    }
    proceedToPitchOrVerdict();
  }

  function renderMarketScreen() {
    const isOnline = state.mode === 'online';
    const myIdx = state.online.playerIndex;

    $('market-p1-name').textContent = state.players[0].name;
    $('market-p1-budget').textContent = `$${state.players[0].budget}`;
    $('market-p2-name').textContent = state.players[1].name;
    $('market-p2-budget').textContent = `$${state.players[1].budget}`;

    const grid = $('market-grid');
    grid.innerHTML = '';

    state.marketItems.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'market-card';
      const soldText = item.soldTo !== null ? `✅ ${esc(state.players[item.soldTo].name)} aldı` : '';

      let buttonsHtml = '';
      if (soldText) {
        buttonsHtml = `<div style="font-weight:700;color:var(--emerald);text-align:center;padding:6px">${soldText}</div>`;
      } else if (isOnline) {
        const me = state.players[myIdx];
        const btnClass = myIdx === 0 ? 'btn-p1' : 'btn-p2';
        buttonsHtml = `<button class="btn btn-sm ${btnClass}" style="width:100%" data-mkt-id="${esc(item.id)}" data-player="${myIdx}" ${me.budget < item.price || me.marketReady ? 'disabled' : ''
          }>${esc(me.name)} Satın Al ($${esc(item.price)})</button>`;
      } else {
        buttonsHtml = `
          <div class="market-buy-row">
            <button class="btn btn-sm btn-p1" data-mkt-id="${esc(item.id)}" data-player="0" ${state.players[0].budget < item.price ? 'disabled' : ''
          }>${esc(state.players[0].name)} Al</button>
            <button class="btn btn-sm btn-p2" data-mkt-id="${esc(item.id)}" data-player="1" ${state.players[1].budget < item.price || state.players[1].isBot ? 'disabled' : ''
          }>${esc(state.players[1].name)} Al</button>
          </div>`;
      }

      card.innerHTML = `
        <div>
          <div class="market-card-top">
            <span style="font-size:1.65rem">${esc(item.icon)}</span>
            <span class="market-price">$${esc(item.price)}</span>
          </div>
          <h4 style="margin:6px 0 4px">${esc(item.name)}</h4>
          <p style="font-size:0.81rem;color:var(--text-muted)">${esc(item.slot)} • ${esc(item.desc)}</p>
        </div>
        <div>${buttonsHtml}</div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('[data-mkt-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        buyMarketItem(btn.dataset.mktId, Number(btn.dataset.player));
      });
    });
  }

  function buyMarketItem(itemId, playerIdx) {
    if (state.mode === 'online') {
      if (playerIdx === state.online.playerIndex) {
        SOUND.bid(playerIdx);
        sendOnlineAction('market_buy', { itemId });
      }
      return;
    }

    const item = state.marketItems.find((m) => m.id === itemId);
    const player = state.players[playerIdx];
    if (!item || item.soldTo !== null || player.budget < item.price) return;

    player.budget -= item.price;
    player.spent += item.price;
    item.soldTo = playerIdx;
    player.items.push({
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
    SOUND.bid(playerIdx);
    renderMarketScreen();
  }

  function finishMarketStep() {
    if (state.mode === 'online') {
      sendOnlineAction('market_done');
      return;
    }
    proceedToPitchOrVerdict();
  }

  function proceedToPitchOrVerdict() {
    if (state.enablePitch) {
      $('pitch-wait-hint').classList.add('hidden');
      $('btn-submit-to-ai').disabled = false;
      renderPitchScreen();
      showScreen('screen-pitch');
    } else {
      runAiVerdict();
    }
  }

  function renderPitchScreen() {
    const isOnline = state.mode === 'online';
    const myIdx = state.online.playerIndex;

    [0, 1].forEach((idx) => {
      const p = state.players[idx];
      const prefix = idx === 0 ? 'p1' : 'p2';
      $(`pitch-${prefix}-name`).textContent = p.name;
      $(`pitch-${prefix}-budget`).textContent = `Kalan: $${p.budget}`;
      const list = $(`pitch-${prefix}-items`);
      list.innerHTML = p.items.length
        ? p.items.map((it) => `<li>${esc(it.icon)} ${esc(it.name)} ($${esc(it.paidPrice)})</li>`).join('')
        : '<li>Hiç eşya alınmadı</li>';

      const textarea = $(`pitch-${prefix}-text`);
      if (isOnline && idx !== myIdx) {
        textarea.value = p.pitchSubmitted ? '✅ Rakip savunmasını gönderdi.' : '⏳ Rakip savunmasını yazıyor...';
        textarea.disabled = true;
      } else if (p.isBot) {
        textarea.value = `${state.theme.title} için bütçemi ($${p.spent}) en verimli sinerjiye yatırdım!`;
        textarea.disabled = false;
        textarea.readOnly = true;
      } else {
        textarea.value = '';
        textarea.disabled = false;
        textarea.readOnly = false;
      }
    });

    if (isOnline) {
      updateOnlinePitchLock(state.online.roomState);
    }
  }

  function updateOnlinePitchLock(rs) {
    const myIdx = rs.viewerIndex;
    const otherIdx = 1 - myIdx;
    const otherPrefix = otherIdx === 0 ? 'p1' : 'p2';
    const myPrefix = myIdx === 0 ? 'p1' : 'p2';

    $(`pitch-${otherPrefix}-text`).value = rs.players[otherIdx].pitchSubmitted
      ? '✅ Rakip savunmasını gönderdi.'
      : '⏳ Rakip savunmasını yazıyor...';
    $(`pitch-${otherPrefix}-text`).disabled = true;

    const mySubmitted = rs.players[myIdx].pitchSubmitted;
    $(`pitch-${myPrefix}-text`).disabled = mySubmitted;
    $('btn-submit-to-ai').disabled = mySubmitted;
    $('pitch-wait-hint').classList.toggle('hidden', !mySubmitted);
  }

  // ==================== AI VERDICT & CONFETTI ====================
  async function runAiVerdict() {
    if (state.mode === 'online') {
      const myIdx = state.online.playerIndex;
      const myPrefix = myIdx === 0 ? 'p1' : 'p2';
      const text = $(`pitch-${myPrefix}-text`).value.trim();
      sendOnlineAction('pitch_submit', { text });
      return;
    }

    if (state.enablePitch) {
      state.players[0].pitch = $('pitch-p1-text').value.trim();
      state.players[1].pitch = $('pitch-p2-text').value.trim();
    }

    showScreen('screen-verdict');
    $('verdict-loading').classList.remove('hidden');
    $('verdict-content').classList.add('hidden');

    const minWait = new Promise((r) => setTimeout(r, 1000));
    const judgePromise = window.AIJudge.judge(
      {
        players: state.players,
        theme: state.theme,
        budget: state.budget
      },
      state.aiConfig
    );

    const [, verdict] = await Promise.all([minWait, judgePromise]);
    $('btn-rematch').classList.remove('hidden');
    renderVerdict(verdict);
  }

  function renderVerdict(verdict) {
    $('verdict-loading').classList.add('hidden');
    $('verdict-content').classList.remove('hidden');

    $('ai-source-badge').textContent = `🤖 ${verdict.source}`;
    $('verdict-headline').textContent = verdict.verdictHeadline;
    $('verdict-reason').textContent = verdict.finalReason;

    const noticeEl = $('ai-fallback-notice');
    if (verdict.fallbackNotice) {
      noticeEl.textContent = verdict.fallbackNotice;
      noticeEl.classList.remove('hidden');
    } else {
      noticeEl.classList.add('hidden');
    }

    verdict.players.forEach((pEval, idx) => {
      const card = $(`verdict-card-${idx}`);
      const isWinner = verdict.winnerIndex === idx;
      card.classList.toggle('is-winner', isWinner);
      const rawPlayer = state.players[idx];

      const axes = [
        { label: 'Kalite & Güç', val: pEval.scores.quality },
        { label: 'Tema Uyumu & Sinerji', val: pEval.scores.synergy },
        { label: 'Bütçe Zekası', val: pEval.scores.budget },
        { label: 'Yaratıcılık & Sunum', val: pEval.scores.creativity }
      ];

      card.innerHTML = `
        <div class="score-card-head">
          <div>
            <h3>${isWinner ? '👑 ' : ''}${esc(pEval.name)}</h3>
            <span style="font-size:0.82rem;color:var(--text-muted)">
              ${rawPlayer.items.length} eşya • Harcanan: $${esc(rawPlayer.spent)} • Kalan: $${esc(rawPlayer.budget)}
            </span>
          </div>
          <div class="total-score-pill">${esc(pEval.totalScore)}<span style="font-size:0.9rem;color:var(--text-muted)">/100</span></div>
        </div>

        ${axes
          .map(
            (a) => `
          <div class="axis-row">
            <div class="axis-label-row">
              <span>${a.label}</span>
              <strong>${esc(a.val)} / 25</strong>
            </div>
            <div class="axis-bar">
              <div class="axis-fill" style="width:${(Number(a.val) / 25) * 100 || 0}%"></div>
            </div>
          </div>`
          )
          .join('')}

        ${pEval.combos && pEval.combos.length
          ? `<div class="combo-pills">${pEval.combos
            .map((c) => `<span class="combo-pill" title="${esc(c.desc)}">✨ ${esc(c.name)}</span>`)
            .join('')}</div>`
          : ''
        }

        <div class="ai-commentary-box">
          <strong>🤖 Jüri Yorumu:</strong> ${esc(pEval.commentary)}
        </div>

        ${pEval.highlights && pEval.highlights.length
          ? `<ul class="highlights-list">${pEval.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
          : ''
        }

        <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:6px;font-weight:700">Final Çantası:</div>
        <ul class="inventory-list" style="max-height:180px">
          ${rawPlayer.items.length
          ? rawPlayer.items
            .map(
              (it) => `
              <li class="inv-item">
                <div class="inv-item-left">
                  <span>${esc(it.icon)}</span>
                  <div>
                    <div class="inv-item-name">${esc(it.name)}</div>
                    <div class="inv-item-slot">${esc(it.slot)} • ${esc(it.rarity)}</div>
                  </div>
                </div>
                <span class="inv-price">$${esc(it.paidPrice)}</span>
              </li>`
            )
            .join('')
          : '<li class="inv-item"><span class="inv-item-slot">Boş çanta</span></li>'
        }
        </ul>
      `;
    });

    SOUND.victory();
    launchConfetti();
  }

  function launchConfetti() {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#38bdf8', '#fb7185', '#fbbf24', '#34d399', '#a78bfa'];
    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 160) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    $('mode-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      setMode(btn.dataset.mode);
    });

    $('btn-create-room').addEventListener('click', createOnlineRoom);
    $('btn-join-room').addEventListener('click', () => joinOnlineRoom());
    $('btn-copy-invite').addEventListener('click', () => {
      if (!state.online.roomCode) return;
      const url = `${window.location.origin}${window.location.pathname}?room=${state.online.roomCode}`;
      navigator.clipboard?.writeText(url).catch(() => { });
      const btn = $('btn-copy-invite');
      const old = btn.textContent;
      btn.textContent = '✅ Kopyalandı!';
      setTimeout(() => (btn.textContent = old), 1600);
    });

    // Host live settings sync in online waiting room
    ['opt-budget', 'opt-auction-type', 'opt-rounds', 'opt-timer', 'opt-mystery', 'opt-wildcards', 'opt-market', 'opt-pitch'].forEach(
      (id) => {
        $(id).addEventListener('change', syncHostSettingsIfOnline);
      }
    );

    $('btn-random-theme').addEventListener('click', () => {
      const randomTheme = DATA.themes[Math.floor(Math.random() * DATA.themes.length)];
      state.selectedThemeId = randomTheme.id;
      renderThemes();
      syncHostSettingsIfOnline();
    });

    $('custom-theme-title').addEventListener('input', () => {
      updateThemePreview();
      syncHostSettingsIfOnline();
    });

    $('btn-start-game').addEventListener('click', startGame);

    document.querySelectorAll('.btn-bid').forEach((btn) => {
      btn.addEventListener('click', () => {
        placeClassicBid(Number(btn.dataset.player), Number(btn.dataset.inc));
      });
    });

    $('p1-pass-btn').addEventListener('click', () => passClassicRound(0));
    $('p2-pass-btn').addEventListener('click', () => passClassicRound(1));
    $('btn-manual-gavel').addEventListener('click', resolveClassicRound);

    $('blind-slider').addEventListener('input', (e) => {
      $('blind-amount-label').textContent = `$${e.target.value}`;
    });
    $('btn-blind-confirm').addEventListener('click', confirmBlindBid);
    $('btn-blind-next').addEventListener('click', startNextRound);

    $('btn-dutch-p1').addEventListener('click', () => claimDutch(0));
    $('btn-dutch-p2').addEventListener('click', () => claimDutch(1));

    $('btn-next-round').addEventListener('click', startNextRound);
    $('btn-finish-market').addEventListener('click', finishMarketStep);
    $('btn-submit-to-ai').addEventListener('click', runAiVerdict);

    $('btn-rematch').addEventListener('click', () => {
      if (state.mode === 'online') {
        sendOnlineAction('rematch', { settings: collectSettingsFromUI(), aiConfig: state.aiConfig });
      } else {
        startGame();
      }
    });

    const returnToLobby = () => {
      clearRoundTimers();
      if (state.mode === 'online') disconnectOnline();
      showScreen('screen-setup');
    };
    $('btn-new-game').addEventListener('click', returnToLobby);
    $('btn-restart').addEventListener('click', returnToLobby);

    $('btn-sound').addEventListener('click', () => {
      const next = !SOUND.isEnabled();
      SOUND.setEnabled(next);
      $('btn-sound').textContent = next ? '🔊 Ses Açık' : '🔇 Ses Kapalı';
    });

    $('btn-ai-settings').addEventListener('click', () => {
      $('ai-provider').value = state.aiConfig.provider || 'local';
      $('ai-api-key').value = state.aiConfig.apiKey || '';
      $('ai-model').value = state.aiConfig.model || '';
      $('ai-key-fields').classList.toggle('hidden', $('ai-provider').value === 'local');
      $('modal-ai').classList.remove('hidden');
    });

    $('ai-provider').addEventListener('change', (e) => {
      $('ai-key-fields').classList.toggle('hidden', e.target.value === 'local');
    });

    $('btn-save-ai').addEventListener('click', () => {
      const provider = $('ai-provider').value;
      saveAiConfig({
        provider,
        apiKey: provider === 'local' ? '' : $('ai-api-key').value.trim(),
        model: provider === 'local' ? '' : $('ai-model').value.trim()
      });
      syncHostSettingsIfOnline();
      $('modal-ai').classList.add('hidden');
    });

    $('btn-rules').addEventListener('click', () => {
      $('modal-rules').classList.remove('hidden');
    });

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => {
        $(el.dataset.closeModal).classList.add('hidden');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (!$('screen-auction').classList.contains('active')) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

      const key = e.key.toLowerCase();
      const isOnline = state.mode === 'online';
      const myIdx = state.online.playerIndex;

      if (state.roundMode === 'classic' && !state.roundEnded) {
        if (!isOnline || myIdx === 0) {
          if (key === 'q') placeClassicBid(0, 1);
          else if (key === 'w') placeClassicBid(0, 2);
          else if (key === 'e') placeClassicBid(0, 3);
          else if (key === 'r') passClassicRound(0);
        }
        if (!isOnline || myIdx === 1) {
          if (key === 'u') placeClassicBid(1, 1);
          else if (key === 'i') placeClassicBid(1, 2);
          else if (key === 'o') placeClassicBid(1, 3);
          else if (key === 'p') passClassicRound(1);
        }
      } else if (state.roundMode === 'dutch' && !state.roundEnded) {
        if (key === 'a' && (!isOnline || myIdx === 0)) claimDutch(0);
        else if (key === 'l' && (!isOnline || myIdx === 1)) claimDutch(1);
      }
    });
  }

  // Init & check ?room=CODE invite URL
  renderThemes();
  bindEvents();
  const params = new URLSearchParams(window.location.search);
  const inviteCode = params.get('room');
  if (inviteCode) {
    setMode('online');
    $('input-room-code').value = inviteCode.toUpperCase();
  } else {
    updateStartButtonState();
  }
})();
