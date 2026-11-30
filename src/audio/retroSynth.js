// INSERT DISK 404 — Retro Workstation Audio Engine
// Web Audio API. No external audio assets required.

let audioCtx = null;
let compressor = null;
let masterGain = null;
let muted = false;
let volume = 0.65;
let tapeTimer = null;
let activityListener = null;

export function subscribeAudioActivity(fn) {
  activityListener = fn;
  return () => {
    if (activityListener === fn) activityListener = null;
  };
}

function notifyActivity() {
  if (!muted && activityListener) activityListener();
}

function ensureAudioGraph() {
  if (typeof window === "undefined") return null;

  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtor();

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.15;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : volume;

    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }

  return audioCtx;
}

// Call this directly from a user click or key interaction.
export async function unlockSynth() {
  if (muted) return false;

  const ctx = ensureAudioGraph();
  if (!ctx) return false;

  try {
    if (ctx.state !== "running") {
      await ctx.resume();
    }

    return ctx.state === "running";
  } catch (error) {
    console.warn("Audio unlock failed:", error);
    return false;
  }
}

export function setSynthMuted(nextMuted) {
  muted = Boolean(nextMuted);

  if (muted) {
    stopTapeLoop();
  }

  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(
      muted ? 0 : volume,
      audioCtx.currentTime,
      0.025
    );
  }
}

export function isSynthMuted() {
  return muted;
}

export function setSynthVolume(nextVolume) {
  volume = Math.max(0, Math.min(1, Number(nextVolume)));

  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(
      muted ? 0 : volume,
      audioCtx.currentTime,
      0.025
    );
  }
}

export function getSynthVolume() {
  return volume;
}

function withAudio(fn) {
  if (muted) return;

  const ctx = ensureAudioGraph();
  if (!ctx) return;

  if (ctx.state === "running") {
    fn(ctx, compressor);
  } else if (ctx.state === "suspended") {
    ctx.resume()
      .then(() => {
        if (!muted && ctx.state === "running") {
          fn(ctx, compressor);
        }
      })
      .catch(error => console.warn("Audio playback failed:", error));
  }
}

function tone(freq, duration, type = "square", vol = 0.22, delay = 0, slideTo = null) {
  if (!freq) return;

  withAudio((ctx, dest) => {
    notifyActivity();

    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(20, slideTo),
          now + duration
        );
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (error) {
      console.warn("Tone error:", error);
    }
  });
}

function noiseBurst(duration, vol = 0.2, delay = 0, filterFreq = 900) {
  withAudio((ctx, dest) => {
    notifyActivity();

    try {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const now = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      src.start(now);
      src.stop(now + duration + 0.02);
    } catch (error) {
      console.warn("Noise error:", error);
    }
  });
}

// Diagnostic sound: use after clicking a button.
export function playTestSound() {
  tone(523.25, 0.15, "triangle", 0.3);
  tone(783.99, 0.2, "triangle", 0.3, 0.18);
}

export function playClick() {
  tone(860, 0.055, "triangle", 0.2, 0, 460);
}

export function playKeyTick() {
  noiseBurst(0.025, 0.14, 0, 1700);
  tone(1040, 0.035, "triangle", 0.12, 0, 580);
}

export function playHeadMove() {
  tone(360, 0.04, "triangle", 0.12, 0, 280);
}

export function playBoot() {
  tone(880, 0.1, "square", 0.18);
  tone(1174.66, 0.12, "square", 0.16, 0.11);
}

export function playInsert() {
  noiseBurst(0.075, 0.28, 0, 520);
  tone(175, 0.08, "triangle", 0.26, 0.02, 95);
  tone(120, 0.065, "sawtooth", 0.15, 0.12, 165);
  tone(160, 0.065, "sawtooth", 0.15, 0.2, 130);
  tone(210, 0.075, "square", 0.14, 0.28, 260);
}

export function playEject() {
  noiseBurst(0.08, 0.24, 0, 750);
  tone(300, 0.09, "triangle", 0.22, 0, 140);
}

export function playNotch() {
  tone(660, 0.06, "square", 0.18, 0, 1020);
}

export function playScan(level) {
  if (level === "found") {
    tone(523.25, 0.1, "square", 0.18);
    tone(783.99, 0.18, "square", 0.18, 0.1);
    return;
  }

  if (level === "hot") {
    tone(740, 0.1, "triangle", 0.24, 0, 840);
    return;
  }

  if (level === "warm") {
    tone(440, 0.09, "triangle", 0.2);
    return;
  }

  if (level === "bad") {
    noiseBurst(0.13, 0.26, 0, 380);
    tone(140, 0.14, "sawtooth", 0.18, 0, 85);
    return;
  }

  tone(230, 0.08, "sine", 0.18, 0, 185);
}

export function playError() {
  tone(190, 0.13, "sawtooth", 0.2);
  tone(145, 0.18, "sawtooth", 0.2, 0.14);
}

export function playDegauss() {
  tone(115, 0.6, "sawtooth", 0.2, 0, 58);
  tone(230, 0.5, "sine", 0.18, 0.02, 62);
  noiseBurst(0.22, 0.18, 0, 260);
}

export function playRestore() {
  [392, 493.88, 587.33, 783.99].forEach((n, idx) => {
    tone(n, 0.26, "triangle", 0.22, idx * 0.09);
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

  if (!notes || !notes.length || muted) return;

  let step = 0;

  const playStep = () => {
    if (muted) {
      stopTapeLoop();
      return;
    }

    const freq = notes[step % notes.length];

    if (freq > 0) {
      tone(freq, 0.2, "triangle", 0.2);
      tone(freq * 0.5, 0.2, "sine", 0.12);
    }

    if (onStep) onStep(step % notes.length, freq);
    step++;
  };

  playStep();
  tapeTimer = setInterval(playStep, 240);
}