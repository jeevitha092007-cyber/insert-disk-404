// Pure Web Audio API retro workstation synthesizer.
// Zero external assets; safely gated behind user interaction.

let audioCtx = null;
let masterOut = null;
let muted = false;
let tapeTimer = null;
let activityListener = null;

export function subscribeAudioActivity(fn) {
  activityListener = fn;
  return () => {
    if (activityListener === fn) activityListener = null;
  };
}

function notifyActivity() {
  if (!muted && activityListener) {
    activityListener();
  }
}

function ensureAudioGraph() {
  if (muted || typeof window === "undefined") return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtor();
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.15, audioCtx.currentTime);

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.75, audioCtx.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    masterOut = compressor;
  }

  return audioCtx;
}

function withAudio(fn) {
  const ctx = ensureAudioGraph();
  if (!ctx || !masterOut) return;

  if (ctx.state === "running") {
    fn(ctx, masterOut);
    return;
  }

  if (ctx.state === "suspended") {
    ctx
      .resume()
      .then(() => {
        if (!muted && ctx.state === "running") {
          fn(ctx, masterOut);
        }
      })
      .catch(() => {});
  }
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

function tone(freq, duration, type = "square", volume = 0.22, delay = 0, slideTo = null) {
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

      const peakTime = now + Math.min(0.012, duration * 0.2);
      const holdTime = now + Math.max(0.015, duration * 0.45);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, peakTime);
      gain.gain.setValueAtTime(volume, holdTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted browsers
    }
  });
}

function noiseBurst(duration, volume = 0.2, delay = 0, filterFreq = 900) {
  withAudio((ctx, dest) => {
    notifyActivity();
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
      filter.Q.setValueAtTime(1.4, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      src.start(now);
      src.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors
    }
  });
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
  tone(880, 0.1, "square", 0.18, 0);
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
    tone(523.25, 0.1, "square", 0.18, 0);
    tone(783.99, 0.18, "square", 0.18, 0.1);
    return;
  }
  if (level === "hot") {
    tone(740, 0.1, "triangle", 0.24, 0, 840);
    return;
  }
  if (level === "warm") {
    tone(440, 0.09, "triangle", 0.2, 0);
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
  tone(190, 0.13, "sawtooth", 0.2, 0);
  tone(145, 0.18, "sawtooth", 0.2, 0.14);
}

export function playDegauss() {
  tone(115, 0.6, "sawtooth", 0.2, 0, 58);
  tone(230, 0.5, "sine", 0.18, 0.02, 62);
  noiseBurst(0.22, 0.18, 0, 260);
}

export function playRestore() {
  const notes = [392, 493.88, 587.33, 783.99];
  notes.forEach((n, idx) => {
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
  if (!notes || notes.length === 0) return;

  let step = 0;
  const playStep = () => {
    const freq = notes[step % notes.length];
    if (freq > 0) {
      tone(freq, 0.2, "triangle", 0.2, 0);
      tone(freq * 0.5, 0.2, "sine", 0.12, 0);
    }
    if (onStep) onStep(step % notes.length, freq);
    step += 1;
  };

  playStep();
  tapeTimer = setInterval(playStep, 240);
}
