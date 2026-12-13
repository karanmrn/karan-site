// Original, deterministic sound beds. Run with node scripts/ambience.mjs and
// ffmpeg. Sum resonant bands offline so the browser only mixes decoded loops.
import { execFileSync } from "node:child_process";
const rate = 24000,
  length = rate * 20,
  tau = Math.PI * 2;
let seed = 177;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const bed = new Float32Array(length);
function scatter(start, seconds, signal) {
  for (let i = 0; i < seconds * rate; i++) {
    const t = i / rate;
    bed[(Math.floor(start * rate) + i) % length] += signal(t, t / seconds);
  }
}
function ping(start, hz, duration, strength, sweep = 0) {
  scatter(
    start,
    duration,
    (t, u) =>
      Math.sin(tau * t * (hz + sweep * t)) *
      Math.exp(-6 * u) *
      Math.min(1, t * 800) *
      strength,
  );
}
function band(hz, decay) {
  const r = Math.exp(-1 / (rate * decay)),
    a = 2 * r * Math.cos((tau * hz) / rate);
  let x = 0,
    y = 0;
  return (v) => {
    const z = v + a * x - r * r * y;
    y = x;
    x = z;
    return z;
  };
}
function write(name) {
  let power = 0;
  for (const x of bed) power += x * x;
  const gain = 0.111 / Math.sqrt(power / bed.length);
  for (let i = 0; i < length; i++) bed[i] = Math.tanh(bed[i] * gain);
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "f32le",
      "-ar",
      String(rate),
      "-ac",
      "1",
      "-i",
      "pipe:0",
      "-b:a",
      "64k",
      "public/audio/" + name + ".mp3",
    ],
    { input: Buffer.from(bed.buffer) },
  );
  bed.fill(0);
}
// Thames. Low swell, irregular surges up the steps, and rising bubble tones.
for (let i = 0; i < 135; i++) {
  let low = 0,
    high = 0;
  const gain = 0.1 + rand() ** 3;
  scatter(rand() * 20, 0.36 + rand() * 3.6, (_, u) => {
    low += 0.066 * (rand() - 0.5 - low);
    high += 0.34 * (rand() - 0.5 - high);
    return (low + high * 0.17) * Math.sin(u * Math.PI) ** 2 * gain;
  });
}
for (let i = 0; i < 1000; i++)
  ping(
    rand() * 20,
    290 + rand() ** 2 * 1770,
    0.025 + rand() * 0.145,
    rand() ** 3 * 0.17,
    rand() * 4300,
  );
write("water");
// The bar. Overlapping, unintelligible vowel formants, room tails and glass.
const vowels = [
  [510, 1540],
  [390, 1050],
  [680, 1220],
  [330, 2160],
  [520, 1870],
  [620, 1130],
];
for (let voice = 0; voice < 36; voice++) {
  const hz = 88 + rand() * 128;
  let phase = 0;
  for (let start = rand() * 1.7; start < 20;) {
    const phrase = 2 + Math.floor(rand() * 8),
      gain = 0.2 + rand() * 0.6;
    for (let j = 0; j < phrase; j++) {
      const [a, b] = vowels[Math.floor(rand() * vowels.length)];
      const f1 = band(a, 0.003),
        f2 = band(b, 0.002),
        pitch = hz * (0.86 + rand() * 0.36);
      const len = 0.095 + rand() * 0.23;
      scatter(start, len, (t, u) => {
        phase +=
          (pitch * (1 + 0.051 * Math.sin(4 * u) - (0.1 * j) / phrase)) / rate;
        const pulse = phase >= 1 ? 1 : 0;
        phase %= 1;
        const v = pulse + 0.048 * (rand() - 0.5);
        return (f1(v) + 0.69 * f2(v)) * Math.sin(Math.PI * u) ** 1.4 * gain;
      });
      start += len * 0.89;
    }
    start += 0.3 + rand() * 2;
  }
}
for (let i = 0; i < 14; i++) {
  const t = rand() * 20,
    f = 670 + rand() * 1100;
  for (const k of [1, 1.97, 2.66]) ping(t, f * k, 0.39, 5 / k);
  ping(t + 0.047, f * 1.06, 0.22, 4);
}
for (const delay of [937, 1847, 2833, 3779])
  for (let j = delay; j < length; j++) bed[j] += bed[j - delay] * 0.22;
write("bar");
// Raindrops on a sill. Each drop excites the glass for a few milliseconds.
for (let i = 0; i < 4800; i++) {
  const f = 600 + rand() * 4600;
  const resonate = band(f, 0.003);
  const gain = 0.03 + rand() ** 6 * 0.3;
  scatter(
    rand() * 20,
    0.038,
    (t, u) => resonate(rand() - 0.5) * Math.exp(-5 * u) * gain,
  );
}
write("rain");
