// Pure Web Audio API retro workstation synthesizer.
// Zero external assets; safely gated behind user interaction.

let audioCtx = null;
let muted = false;
let tapeTimer = null;

function getCtx() {
  if (muted || typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSynthMuted(nextMuted) {
  muted = Boolean(nextMuted);
  if (muted) {
    stopTapeLoop();
  }
}

export function isSynthMuted() {
  return muted;
}

function tone(freq, duration, type = "square", volume = 0.05, delay = 0, slideTo = null) {
  const ctx = getCtx();
  if (!ctx || !freq) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Ignore audio errors on restricted browsers
  }
}

function noiseBurst(duration, volume = 0.04, delay = 0, filterFreq = 900) {
  const ctx = getCtx();
  if (!ctx) return;

  try {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.01);
  } catch {
    // Ignore audio errors
  }
}

export function playClick() {
  tone(920, 0.03, "triangle", 0.035, 0, 480);
}

export function playBoot() {
  tone(880, 0.09, "square", 0.045, 0);
}

export function playInsert() {
  noiseBurst(0.055, 0.08, 0, 520);
  tone(160, 0.06, "triangle", 0.06, 0.02, 95);
  tone(110, 0.045, "sawtooth", 0.03, 0.11, 145);
  tone(145, 0.045, "sawtooth", 0.03, 0.17, 120);
  tone(190, 0.05, "square", 0.025, 0.23, 240);
}

export function playEject() {
  noiseBurst(0.06, 0.07, 0, 750);
  tone(280, 0.07, "triangle", 0.05, 0, 140);
}

export function playNotch() {
  tone(640, 0.035, "square", 0.04, 0, 980);
}

export function playScan(level) {
  if (level === "found") {
    tone(523.25, 0.08, "square", 0.045, 0);
    tone(783.99, 0.14, "square", 0.045, 0.08);
    return;
  }
  if (level === "hot") {
    tone(740, 0.07, "triangle", 0.05, 0, 820);
    return;
  }
  if (level === "warm") {
    tone(440, 0.07, "triangle", 0.04, 0);
    return;
  }
  if (level === "bad") {
    noiseBurst(0.11, 0.07, 0, 380);
    tone(130, 0.11, "sawtooth", 0.04, 0, 85);
    return;
  }
  tone(210, 0.06, "sine", 0.035, 0, 175);
}

export function playError() {
  tone(180, 0.12, "sawtooth", 0.045, 0);
  tone(140, 0.16, "sawtooth", 0.045, 0.13);
}

export function playDegauss() {
  tone(110, 0.55, "sawtooth", 0.05, 0, 58);
  tone(220, 0.45, "sine", 0.04, 0.02, 62);
  noiseBurst(0.18, 0.04, 0, 260);
}

export function playRestore() {
  const notes = [392, 493.88, 587.33, 783.99];
  notes.forEach((n, idx) => {
    tone(n, 0.22, "triangle", 0.05, idx * 0.09);
  });
}

export function stopTapeLoop() {
  if (tapeTimer) {
    clearInterval(tapeTimer);
    tapeTimer = null;
  }
}

export function startTapeLoop(notes, onStep) {
  stopTapeLoop();
  if (!notes || notes.length === 0) return;

  let step = 0;
  const playStep = () => {
    const freq = notes[step % notes.length];
    if (freq > 0) {
      tone(freq, 0.19, "triangle", 0.045, 0);
      tone(freq * 0.5, 0.19, "sine", 0.025, 0);
    }
    if (onStep) onStep(step % notes.length, freq);
    step += 1;
  };

  playStep();
  tapeTimer = setInterval(playStep, 240);
}
