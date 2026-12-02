// Sound: every effect and the bass loop are synthesized with WebAudio,
// so the game ships no audio files and plays fully offline.

export function makeAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let beat = 0;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, freq) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t);
  }

  const bassLine = [55, 55, 82.4, 55, 65.4, 55, 98, 73.4];
  function startMusic() {
    if (!ensure() || musicTimer) return;
    musicTimer = setInterval(() => {
      if (muted) return;
      tone(bassLine[beat % bassLine.length], 0.22, 'triangle', 0.10);
      if (beat % 4 === 2) tone(220, 0.08, 'square', 0.02);
      beat += 1;
    }, 240);
  }
  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    unlock() { ensure(); },
    setMuted(v) { muted = v; if (master) master.gain.value = v ? 0 : 0.5; },
    isMuted() { return muted; },
    startMusic, stopMusic,
    paddle() { tone(240, 0.06, 'square', 0.08, 320); },
    wall() { tone(180, 0.05, 'square', 0.05); },
    brick(combo) { tone(340 + Math.min(combo, 12) * 40, 0.07, 'triangle', 0.12); noise(0.05, 0.05, 2400); },
    crack() { noise(0.04, 0.07, 1800); },
    dynamite() { noise(0.35, 0.22, 500); tone(90, 0.3, 'sine', 0.16, 40); },
    charm() { tone(660, 0.09, 'sine', 0.12); setTimeout(() => tone(880, 0.12, 'sine', 0.12), 70); },
    launch() { tone(420, 0.1, 'sawtooth', 0.06, 760); },
    lose() { tone(320, 0.4, 'sawtooth', 0.10, 60); },
    quake() { noise(0.6, 0.25, 220); tone(48, 0.55, 'sine', 0.2, 30); },
    bossHit() { tone(140, 0.08, 'square', 0.1, 90); },
    bossDown() { noise(0.5, 0.2, 700); tone(520, 0.2, 'triangle', 0.12, 1040); },
    clear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.1), i * 90)); },
    over() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 160)); },
  };
}
