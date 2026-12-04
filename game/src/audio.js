// Tiny WebAudio sound effects, generated in code — no audio files.
export function createSoundFX() {
  let ctx = null;
  let muted = false;
  function ensureContext() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function blip(freq, duration, type, gainValue) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + duration);
  }
  return {
    scan() { blip(880, 0.18, "sine", 0.07); setTimeout(() => blip(1320, 0.22, "sine", 0.06), 90); },
    relic() { blip(523, 0.2, "triangle", 0.09); setTimeout(() => blip(784, 0.25, "triangle", 0.09), 120); setTimeout(() => blip(1046, 0.35, "triangle", 0.08), 260); },
    mine() { blip(220, 0.1, "square", 0.03); },
    dock() { blip(392, 0.15, "sine", 0.07); setTimeout(() => blip(587, 0.2, "sine", 0.06), 110); },
    alarm() { blip(180, 0.3, "sawtooth", 0.05); },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ensureContext(); },
  };
}
