window.AIJudge = (() => {
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function evaluatePlayerLocally(player, theme, startingBudget) {
    const items = player.items || [];
    const spent = player.spent || 0;
    const remaining = player.budget || 0;
    const pitch = (player.pitch || '').trim();

    if (items.length === 0) {
      return {
        name: player.name,
        totalScore: 8,
        scores: {
          quality: 0,
          synergy: 0,
          budget: 6,
          creativity: pitch ? 2 : 0
        },
        combos: [],
        highlights: ['Hiçbir eşya alınamadı — cüzdan dolu ama eller boş!'],
        commentary: `${player.name} tüm açık arttırmayı kenardan izledi ve tek bir eşya bile almadan $${remaining} ile eve döndü. Bütçe korumak güzel ama ortada kurulmuş bir şey yok!`
      };
    }

    // 1. Quality (0 - 25)
    const avgPower = items.reduce((sum, it) => sum + (it.power || 65), 0) / items.length;
    const legendaryCount = items.filter((it) => it.rarity === 'Efsanevi').length;
    const trollCount = items.filter((it) => it.rarity === 'Riskli').length;
    const countFactor = Math.min(1, items.length / 4);
    let quality = (avgPower / 100) * 20 * (0.55 + 0.45 * countFactor) + legendaryCount * 2.2 - trollCount * 3.5;
    quality = clamp(quality, 3, 25);

    // 2. Synergy & Theme Fit (0 - 25)
    const uniqueSlots = new Set(items.map((it) => it.slot));
    const slotTarget = Math.max(3, (theme.idealSlots || []).length || 4);
    const slotCoverage = Math.min(1, uniqueSlots.size / slotTarget);

    const allTags = new Set();
    items.forEach((it) => (it.tags || []).forEach((t) => allTags.add(t)));

    const detectedCombos = [];
    let comboBonus = 0;
    (theme.combos || []).forEach((combo) => {
      const matched = combo.tags.filter((t) => allTags.has(t)).length;
      if (matched >= 2) {
        const isFull = matched === combo.tags.length;
        detectedCombos.push({
          name: combo.name,
          full: isFull,
          desc: isFull ? combo.desc : `Kısmi uyum (${matched}/${combo.tags.length})`
        });
        comboBonus += isFull ? 6.5 : 3;
      }
    });

    // Tag repetition synergy (same theme cluster)
    const tagCounts = {};
    items.forEach((it) => (it.tags || []).forEach((t) => {
      if (t !== 'troll') tagCounts[t] = (tagCounts[t] || 0) + 1;
    }));
    const clusterHits = Object.values(tagCounts).filter((c) => c >= 2).length;

    let synergy = slotCoverage * 14 + comboBonus + Math.min(4, clusterHits * 1.6) - trollCount * 2;
    synergy = clamp(synergy, 2, 25);

    // 3. Budget IQ (0 - 25)
    let valueRatioSum = 0;
    let bestSteal = null;
    let worstOverpay = null;

    items.forEach((it) => {
      const paid = Math.max(1, it.paidPrice || 1);
      const fair = Math.max(1, it.baseValue || 3);
      const diff = fair - paid;
      const ratio = fair / paid;
      valueRatioSum += Math.min(2.0, ratio);
      if (!bestSteal || diff > bestSteal.diff) {
        bestSteal = { name: it.name, diff, paid, fair };
      }
      if (!worstOverpay || diff < worstOverpay.diff) {
        worstOverpay = { name: it.name, diff, paid, fair };
      }
    });

    const avgValueScore = (valueRatioSum / items.length) * 11;
    const spendRatio = spent / Math.max(1, startingBudget);
    // Ideal spend is 80%-100% of budget
    let efficiency = spendRatio >= 0.8 ? 11 : spendRatio * 11;
    if (remaining > startingBudget * 0.45) efficiency -= 4;

    let budget = avgValueScore + efficiency;
    budget = clamp(budget, 4, 25);

    // 4. Creativity & Pitch (0 - 25)
    const mysteryItems = items.filter((it) => it.fromMysteryBox).length;
    const marketItems = items.filter((it) => it.fromMarket).length;
    let pitchPoints = 0;
    if (pitch.length >= 12) {
      pitchPoints += 4;
      if (pitch.length >= 45) pitchPoints += 3;
      const lowerPitch = pitch.toLowerCase();
      const mentionsItem = items.some((it) =>
        it.name
          .toLowerCase()
          .split(' ')
          .some((w) => w.length > 3 && lowerPitch.includes(w))
      );
      if (mentionsItem) pitchPoints += 3;
    }

    let creativity = 9 + Math.min(5, items.length * 1.1) + mysteryItems * 2.5 + marketItems * 1.2 + pitchPoints;
    if (trollCount > 0 && items.length >= 3) creativity += 1.5; // comic relief
    creativity = clamp(creativity, 4, 25);

    const totalScore = quality + synergy + budget + creativity;

    const highlights = [];
    if (bestSteal && bestSteal.diff >= 1) {
      highlights.push(`🔥 Fırsat Avcısı: "${bestSteal.name}" sadece $${bestSteal.paid}'a alındı!`);
    }
    if (worstOverpay && worstOverpay.diff <= -3) {
      highlights.push(`💸 Pahalı Tutku: "${worstOverpay.name}" için $${worstOverpay.paid} ödendi.`);
    }
    if (uniqueSlots.size >= 4) {
      highlights.push(`🧩 Dengeli Kurulum: ${uniqueSlots.size} farklı kategoriyi doldurdu.`);
    }
    if (trollCount > 0) {
      highlights.push(`🤡 Riskli/Troll Seçim: ${trollCount} adet tuzak eşya koleksiyona sızdı.`);
    }
    if (pitch.length >= 20) {
      highlights.push(`🎤 İkna Edici Savunma: Jüriye güçlü bir hikaye sundu.`);
    }

    // Commentary generation
    const tones = [];
    if (totalScore >= 82) {
      tones.push(`${player.name}, "${theme.title}" temasında adeta ustalık dersi verdi!`);
    } else if (totalScore >= 65) {
      tones.push(`${player.name}, akıllı hamlelerle güçlü ve rekabetçi bir kombinasyon kurdu.`);
    } else if (totalScore >= 45) {
      tones.push(`${player.name}, bütçeyi idare etmeye çalışsa da bazı kritik boşluklar bıraktı.`);
    } else {
      tones.push(`${player.name} biraz kaotik bir açık arttırma geçirdi ve jüriyi şaşkına çevirdi.`);
    }

    if (detectedCombos.length > 0) {
      tones.push(`Özellikle "${detectedCombos[0].name}" sinerjisi jüriden ekstra alkış aldı.`);
    } else if (uniqueSlots.size <= 2 && items.length >= 3) {
      tones.push(`Aynı kategoride yığılma olması genel uyumu biraz zayıflattı.`);
    }

    if (remaining >= Math.ceil(startingBudget * 0.35)) {
      tones.push(`Elinde $${remaining} gibi ciddi bir nakit kalması "keşke daha cesur teklif verseydi" dedirtti.`);
    } else if (remaining <= 2) {
      tones.push(`Bütçesinin neredeyse tamamını ($${spent}) masaya koyarak tam verim hedefledi.`);
    }

    return {
      name: player.name,
      totalScore,
      scores: { quality, synergy, budget, creativity },
      combos: detectedCombos,
      highlights,
      commentary: tones.join(' ')
    };
  }

  function judgeLocally(gameState) {
    const { players, theme, budget } = gameState;
    const p1 = evaluatePlayerLocally(players[0], theme, budget);
    const p2 = evaluatePlayerLocally(players[1], theme, budget);

    let winnerIndex = -1;
    let marginText = '';

    if (p1.totalScore > p2.totalScore) {
      winnerIndex = 0;
    } else if (p2.totalScore > p1.totalScore) {
      winnerIndex = 1;
    } else {
      // Tie-breaker: more items, or higher remaining budget
      if (players[0].items.length !== players[1].items.length) {
        winnerIndex = players[0].items.length > players[1].items.length ? 0 : 1;
        marginText = 'Puanlar eşit çıktı ancak daha fazla eşya çeşitliliğiyle kıl payı öne geçti!';
      } else if (players[0].budget !== players[1].budget) {
        winnerIndex = players[0].budget > players[1].budget ? 0 : 1;
        marginText = 'Puanlar başa baş gitti, artan bütçe avantajıyla ipi göğüsledi!';
      } else {
        winnerIndex = -1;
      }
    }

    const diff = Math.abs(p1.totalScore - p2.totalScore);
    let verdictHeadline = '';
    let finalReason = '';

    if (winnerIndex === -1) {
      verdictHeadline = 'İNANILMAZ BERABERLİK!';
      finalReason =
        'İki oyuncu da aynı bütçeyle birbirine tamamen denk şaheserler ortaya çıkardı. Jüri iki tarafı da şampiyon ilan ediyor!';
    } else {
      const winner = players[winnerIndex];
      const loser = players[1 - winnerIndex];
      const wEval = winnerIndex === 0 ? p1 : p2;
      const lEval = winnerIndex === 0 ? p2 : p1;

      if (diff >= 18) {
        verdictHeadline = `${winner.name} EZİCİ ÜSTÜNLÜKLE KAZANDI!`;
      } else if (diff >= 7) {
        verdictHeadline = `${winner.name} NET BİR ZAFER ALDI!`;
      } else {
        verdictHeadline = `${winner.name} KIL PAYI ŞAMPİYON OLDU!`;
      }

      if (marginText) {
        finalReason = marginText;
      } else {
        const bestAxis = Object.entries(wEval.scores).sort((a, b) => b[1] - a[1])[0][0];
        const axisNames = {
          quality: 'eşya kalitesi ve gücü',
          synergy: 'tema uyumu ve sinerji',
          budget: 'bütçe zekası ve fiyat/performans',
          creativity: 'yaratıcılık ve sunum'
        };
        finalReason = `${winner.name}, özellikle ${axisNames[bestAxis]} alanındaki üstünlüğüyle ${loser.name}'i ${wEval.totalScore} - ${lEval.totalScore} mağlup etti.`;
      }
    }

    return {
      source: 'Dahili Akıllı AI Jüri',
      winnerIndex,
      verdictHeadline,
      finalReason,
      players: [p1, p2]
    };
  }

  function buildLlmPrompt(gameState) {
    const { players, theme, budget } = gameState;
    const formatPlayer = (p) => {
      const list = p.items.length
        ? p.items
            .map(
              (it) =>
                `- ${it.name} (Kategori: ${it.slot}, Nadirlik: ${it.rarity}, Ödenen: $${it.paidPrice}, Tahmini Değer: $${it.baseValue})`
            )
            .join('\n')
        : '- Hiç eşya almadı';
      return `Oyuncu: ${p.name}
Başlangıç Bütçesi: $${budget} | Harcanan: $${p.spent} | Kalan: $${p.budget}
Aldığı Eşyalar:
${list}
Oyuncunun Savunması / Hikayesi: "${p.pitch || 'Savunma yazmadı.'}"`;
    };

    return `20 Dolar Challenge Açık Arttırma Oyunu Final Değerlendirmesi!
Tema: ${theme.title} (${theme.subtitle})
İdeal Kategoriler: ${(theme.idealSlots || []).join(', ')}

${formatPlayer(players[0])}

---

${formatPlayer(players[1])}

Görev: İki oyuncunun topladığı eşyaları temaya uygunluk, sinerji/uyum, fiyat-performans zekası, yaratıcılık ve kendi savunmalarına göre adil, esprili ve keskin bir jüri gibi puanla ve kazananı seç.
ÖNEMLİ: Yanıtın SADECE aşağıdaki yapıda geçerli bir JSON objesi olsun:
{
  "winnerIndex": 0 veya 1 (beraberlikte -1),
  "verdictHeadline": "Kısa çarpıcı Türkçe başlık",
  "finalReason": "Kazananın neden kazandığını açıklayan 2-3 cümlelik net jüri kararı",
  "players": [
    {
      "name": "${players[0].name}",
      "scores": { "quality": 0-25, "synergy": 0-25, "budget": 0-25, "creativity": 0-25 },
      "combos": [{ "name": "Sinerji adı", "full": true, "desc": "Kısa açıklama" }],
      "highlights": ["Kısa madde 1", "Kısa madde 2"],
      "commentary": "Oyuncu 1 için 2-3 cümlelik esprili Türkçe jüri yorumu"
    },
    {
      "name": "${players[1].name}",
      "scores": { "quality": 0-25, "synergy": 0-25, "budget": 0-25, "creativity": 0-25 },
      "combos": [{ "name": "Sinerji adı", "full": true, "desc": "Kısa açıklama" }],
      "highlights": ["Kısa madde 1", "Kısa madde 2"],
      "commentary": "Oyuncu 2 için 2-3 cümlelik esprili Türkçe jüri yorumu"
    }
  ]
}`;
  }

  function normalizeLlmResult(raw, gameState, providerLabel) {
    if (!raw || !Array.isArray(raw.players) || raw.players.length < 2) {
      throw new Error('Eksik LLM jüri verisi');
    }
    const normalizedPlayers = raw.players.slice(0, 2).map((p, idx) => {
      const s = p.scores || {};
      const quality = clamp(Number(s.quality) || 12, 0, 25);
      const synergy = clamp(Number(s.synergy) || 12, 0, 25);
      const budget = clamp(Number(s.budget) || 12, 0, 25);
      const creativity = clamp(Number(s.creativity) || 12, 0, 25);
      return {
        name: gameState.players[idx].name,
        scores: { quality, synergy, budget, creativity },
        totalScore: quality + synergy + budget + creativity,
        combos: Array.isArray(p.combos) ? p.combos.slice(0, 3) : [],
        highlights: Array.isArray(p.highlights) ? p.highlights.slice(0, 4) : [],
        commentary: p.commentary || 'Jüri yorumu oluşturuldu.'
      };
    });

    let winnerIndex = Number(raw.winnerIndex);
    if (![0, 1, -1].includes(winnerIndex)) {
      winnerIndex =
        normalizedPlayers[0].totalScore === normalizedPlayers[1].totalScore
          ? -1
          : normalizedPlayers[0].totalScore > normalizedPlayers[1].totalScore
          ? 0
          : 1;
    }

    return {
      source: providerLabel,
      winnerIndex,
      verdictHeadline: raw.verdictHeadline || 'YAPAY ZEKA KARARINI VERDİ!',
      finalReason: raw.finalReason || '',
      players: normalizedPlayers
    };
  }

  async function judge(gameState, aiConfig) {
    const apiKey = (aiConfig && aiConfig.apiKey || '').trim();
    if (!apiKey) {
      return judgeLocally(gameState);
    }

    const provider = aiConfig.provider || 'gemini';
    const model = (aiConfig.model || '').trim();
    const prompt = buildLlmPrompt(gameState);
    const label = provider === 'openai' ? `OpenAI (${model || 'gpt-4o-mini'})` : `Gemini (${model || 'gemini-2.5-flash'})`;

    try {
      // Prefer local server proxy if served over HTTP
      if (window.location.protocol.startsWith('http')) {
        const res = await fetch('/api/ai-judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider, apiKey, model, prompt })
        });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Sunucu AI hatası');
        return normalizeLlmResult(payload.result, gameState, label);
      }

      // Direct fallback for file:// usage (Gemini supports browser CORS)
      if (provider === 'gemini') {
        const targetModel = model || 'gemini-2.5-flash';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            targetModel
          )}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.75, responseMimeType: 'application/json' }
            })
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || 'Gemini hatası');
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return normalizeLlmResult(JSON.parse(text), gameState, label);
      }

      throw new Error('OpenAI için uygulamayı npm start ile çalıştırın.');
    } catch (err) {
      const localResult = judgeLocally(gameState);
      localResult.fallbackNotice = `Harici AI bağlantısı başarısız oldu (${err.message}), Dahili Akıllı AI Jüri devreye girdi.`;
      return localResult;
    }
  }

  return { judge, judgeLocally, buildLlmPrompt, normalizeLlmResult };
})();

