const fs = require('fs');
const path = require('path');

function createWavBuffer(sampleRate, samples) {
  const numChannels = 1;
  const bytesPerSample = 2; // 16-bit
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // BitsPerSample

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  // Write samples
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const intSample = s < 0 ? s * 0x8000 : s * 0x7FFF;
    buffer.writeInt16LE(Math.floor(intSample), 44 + i * 2);
  }

  return buffer;
}

const sampleRate = 44100;
const rawDir = path.resolve(__dirname, '../android/app/src/main/res/raw');

// 1. alarm_default: Melodic Arpeggio Beep (2 seconds loop)
function generateDefault() {
  const duration = 2.0;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);
  const notes = [659.25, 880.0, 1046.5, 1318.5]; // E5, A5, C6, E6
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.floor((t * 8) % 4);
    const noteTime = (t * 8) % 1;
    if (noteTime < 0.6) {
      const freq = notes[noteIdx];
      const env = Math.exp(-noteTime * 4);
      samples[i] = (Math.sin(2 * Math.PI * freq * t) * 0.7 + Math.sin(4 * Math.PI * freq * t) * 0.2) * env;
    }
  }
  return createWavBuffer(sampleRate, samples);
}

// 2. alarm_digital: Fast Synth Dual Pulse (1.5 seconds loop)
function generateDigital() {
  const duration = 1.5;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const beat = (t * 4) % 1;
    if (beat < 0.4) {
      const freq1 = 1200;
      const freq2 = 1800;
      const env = Math.exp(-beat * 6);
      const wave = (Math.sin(2 * Math.PI * freq1 * t) + Math.sin(2 * Math.PI * freq2 * t)) * 0.45;
      samples[i] = wave * env;
    }
  }
  return createWavBuffer(sampleRate, samples);
}

// 3. alarm_gentle: Warm Ambient Sine Chime (3 seconds loop)
function generateGentle() {
  const duration = 3.0;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);
  const chords = [523.25, 659.25, 783.99, 1046.5]; // C Major
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    let sum = 0;
    for (let c = 0; c < chords.length; c++) {
      const startTime = c * 0.35;
      if (t >= startTime) {
        const chimeT = t - startTime;
        const env = Math.exp(-chimeT * 1.8);
        sum += Math.sin(2 * Math.PI * chords[c] * chimeT) * env * 0.22;
      }
    }
    samples[i] = sum;
  }
  return createWavBuffer(sampleRate, samples);
}

// 4. alarm_intense: Urgent Cyberpunk Incident Klaxon (1.2 seconds loop)
function generateIntense() {
  const duration = 1.2;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const sub = (t * 2) % 1;
    const freq = sub < 0.5 ? 950 : 1350;
    const pulse = Math.sin(2 * Math.PI * freq * t);
    const clipped = Math.max(-0.8, Math.min(0.8, pulse * 1.6));
    samples[i] = clipped * 0.7;
  }
  return createWavBuffer(sampleRate, samples);
}

// 5. alarm_classic: Mechanical Clock Bell Ring (1.5 seconds loop)
function generateClassic() {
  const duration = 1.5;
  const total = Math.floor(sampleRate * duration);
  const samples = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const strike = (t * 6) % 1;
    if (strike < 0.5) {
      const env = Math.exp(-strike * 7);
      const ring = Math.sin(2 * Math.PI * 2200 * t) * 0.5 + Math.sin(2 * Math.PI * 2280 * t) * 0.5;
      samples[i] = ring * env * 0.75;
    }
  }
  return createWavBuffer(sampleRate, samples);
}

if (!fs.existsSync(rawDir)) {
  fs.mkdirSync(rawDir, { recursive: true });
}

fs.writeFileSync(path.join(rawDir, 'alarm_default.wav'), generateDefault());
fs.writeFileSync(path.join(rawDir, 'alarm_digital.wav'), generateDigital());
fs.writeFileSync(path.join(rawDir, 'alarm_gentle.wav'), generateGentle());
fs.writeFileSync(path.join(rawDir, 'alarm_intense.wav'), generateIntense());
fs.writeFileSync(path.join(rawDir, 'alarm_classic.wav'), generateClassic());

console.log('Successfully generated all 5 alarm wav files in', rawDir);
