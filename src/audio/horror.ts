type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

let context: AudioContext | null = null;
let master: GainNode | null = null;
let ambienceAudio: HTMLAudioElement | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    master = context.createGain();
    master.gain.value = 0.55;
    master.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

function noiseBuffer(bufferContext: AudioContext, seconds: number) {
  const length = Math.floor(bufferContext.sampleRate * seconds);
  const buffer = bufferContext.createBuffer(1, length, bufferContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  return buffer;
}

function thump(gainScale: number) {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(72, now);
  osc.frequency.exponentialRampToValueAtTime(36, now + 0.2);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainScale, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 0.34);
}

export function playWhisper(pitch = 1) {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const duration = (1.6 + Math.random() * 1.4) / Math.max(0.6, pitch);
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, duration);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 5;
  filter.frequency.setValueAtTime((650 + Math.random() * 500) * pitch, now);
  filter.frequency.linearRampToValueAtTime((1500 + Math.random() * 900) * pitch, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.35);
  gain.gain.linearRampToValueAtTime(0.0001, now + duration);
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.random() * 2 - 1;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(master);
  source.start(now);
  source.stop(now + duration);
}

export function playFootstep() {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const duration = 0.17;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, duration);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 300 + Math.random() * 160;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.05, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  const panner = ctx.createStereoPanner();
  panner.pan.value = (Math.random() * 2 - 1) * 0.35;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(master);
  source.start(now);
  source.stop(now + duration);
}

export function startHorrorAmbience() {
  ensureContext();
  if (!ambienceAudio) {
    ambienceAudio = new Audio(`${import.meta.env.BASE_URL}horror-audio.mp3`);
    ambienceAudio.loop = true;
    ambienceAudio.preload = "auto";
    ambienceAudio.volume = 0.45;
  }
  void ambienceAudio.play().catch(() => {
    // Autoplay may be blocked until a user gesture; the next start call will retry.
  });
}

export function stopHorrorAmbience() {
  if (!ambienceAudio) return;
  ambienceAudio.pause();
  ambienceAudio.currentTime = 0;
}

export function setHeartbeatIntensity(_value: number) {
  // Ambience is driven by the horror-audio.mp3 track.
}

export function playCandyChime() {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const output = master;
  const now = ctx.currentTime;
  [880, 1174.66, 1567.98].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = frequency;
    const start = now + index * 0.055;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.22, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    osc.connect(gain);
    gain.connect(output);
    osc.start(start);
    osc.stop(start + 0.55);
  });
}

export function playGateCreak(opening: boolean) {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const output = master;
  const now = ctx.currentTime;
  const duration = opening ? 1.35 : 0.7;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, duration);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 9;
  filter.frequency.setValueAtTime(opening ? 360 : 540, now);
  filter.frequency.exponentialRampToValueAtTime(opening ? 1500 : 240, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.24, now + 0.09);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  const panner = ctx.createStereoPanner();
  panner.pan.value = opening ? -0.35 : 0.25;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(output);
  source.start(now);
  source.stop(now + duration);

  const latch = ctx.createOscillator();
  const latchGain = ctx.createGain();
  latch.type = "triangle";
  latch.frequency.setValueAtTime(opening ? 210 : 150, now + duration * 0.7);
  latch.frequency.exponentialRampToValueAtTime(72, now + duration * 0.7 + 0.4);
  latchGain.gain.setValueAtTime(0.0001, now + duration * 0.7);
  latchGain.gain.linearRampToValueAtTime(0.2, now + duration * 0.7 + 0.02);
  latchGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.7 + 0.45);
  latch.connect(latchGain);
  latchGain.connect(output);
  latch.start(now + duration * 0.7);
  latch.stop(now + duration * 0.7 + 0.5);
}

export function playVictorySpook() {
  const ctx = ensureContext();
  if (!ctx || !master) return;
  const output = master;
  const now = ctx.currentTime;
  [55, 82.41, 110, 130.81].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = index % 2 === 0 ? "sawtooth" : "sine";
    osc.frequency.setValueAtTime(frequency * 1.5, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.75, now + 2.4);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(gain);
    gain.connect(output);
    osc.start(now);
    osc.stop(now + 2.9);
  });
  thump(0.3);
}
