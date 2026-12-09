window.GameSound = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    bid(playerIndex) {
      const base = playerIndex === 0 ? 520 : 620;
      tone(base, 0.1, 'triangle', 0.13, 0);
      tone(base * 1.25, 0.12, 'triangle', 0.1, 0.06);
    },
    tick() {
      tone(880, 0.05, 'sine', 0.06, 0);
    },
    gavel() {
      tone(150, 0.18, 'square', 0.15, 0);
      tone(110, 0.22, 'sawtooth', 0.12, 0.08);
      tone(587, 0.16, 'triangle', 0.12, 0.18);
    },
    pass() {
      tone(300, 0.12, 'sine', 0.09, 0);
      tone(220, 0.16, 'sine', 0.08, 0.08);
    },
    mystery() {
      [440, 554, 659, 880].forEach((f, idx) => {
        tone(f, 0.16, 'triangle', 0.11, idx * 0.08);
      });
    },
    wildcard() {
      tone(660, 0.1, 'sawtooth', 0.09, 0);
      tone(990, 0.18, 'triangle', 0.12, 0.08);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        tone(n, 0.28, 'triangle', 0.14, idx * 0.11);
      });
    }
  };
})();

