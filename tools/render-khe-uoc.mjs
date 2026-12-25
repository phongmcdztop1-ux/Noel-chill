// bun tools/render-khe-uoc.mjs <mcp-music-studio source directory> [ffmpeg]
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { KHE_UOC_FILM as film } from '../assets/khe-uoc-data.js';

const studio = file => import(pathToFileURL(resolve(process.argv[2], 'src', file + '.ts')).href);
const { drawScore } = await studio('score/read');
const { arrange } = await studio('score/arrange');
const { soundsOf } = await studio('score/sounds');
const { audioBufferToWavBytesAsync } = await studio('wav-encoder');
const { score } = drawScore(readFileSync('tools/khe-uoc.abc', 'utf8'), 900);
const notes = soundsOf(arrange(score, {}));
const programs = [...new Set(notes.map(n => n.program))];
console.log(score.voices.map(v => v.bars.length), 'bars;', notes.length, 'notes; programs:', programs);
if (score.voices.some(v => v.bars.length !== film.lines.length) || programs.length !== 5) throw Error('Unexpected arrangement');

// Original additive instruments. Studio supplies the performed pitches, times and dynamics.
const sr = 44100, length = Math.round(sr * film.duration), tau = 2 * Math.PI;
const stereo = [new Float32Array(length), new Float32Array(length)];
const { exp, sin, min, max } = Math;
// level, pan, attack, release, decay, detune in cents
const parts = {
  0: [.44, -.32, .005, .42, 2.35, [0]],
  8: [.16, .53, .003, .85, 2.1, [0]],
  42: [.30, .12, .13, .22, .24, [0]],
  48: [.07, .2, .28, .45, .08, [-6, 4]],
  53: [.24, 0, .09, .25, .26, [-5, 3]],
};
for (const note of notes) {
  const { program, pitch, hold, gain, at } = note;
  const [level, pan, attack, release, decay, cents] = parts[program];
  for (const offset of cents) {
    const hz = 440 * 2 ** ((pitch + offset / 100 - 69) / 12);
    const start = Math.round(sr * (at + film.lines[0].at + offset * .002));
    const end = min(length - start, Math.ceil((hold + release) * sr));
    const side = pan + offset * .065;
    // Vowel resonances for the airy upper voices, softer 'oo' moving towards 'ah'.
    const vowel = at < 8 ? 470 : at < 24 ? 740 : 550;
    const bell = x => exp(-x * x);
    const resonance = Array.from({length: 9}, (_, k) =>
      (.24 + bell(((k + 1) * hz - vowel) / 205) + .48 * bell(((k + 1) * hz - 1120) / 160)) / (k + 1));
    let phase = 0;
    for (let i = 0; i < end; i++) {
      const t = i / sr, env = min(1, t / attack) * exp(-t * decay) * max(0, 1 - max(0, t - hold) / release) ** 2;
      const vibrato = program >= 42 ? .0035 * min(1, t * 5) * sin(tau * (5 + offset / 20) * t) : 0;
      phase += tau * hz * (1 + vibrato) / sr;
      const p = phase;
      let sample = 0;
      if (program === 53) {
        for (let k = 0; k < resonance.length; k++) sample += resonance[k] * sin((k + 1) * p);
      } else if (program === 8) {
        sample = sin(p) + .42 * exp(-4*t) * sin(2.76*p) + .21 * exp(-9*t) * sin(5.41*p);
      } else if (program === 0) {
        sample = sin(p) + exp(-3*t) * (.5*sin(2.002*p) + .22*sin(3.009*p) + .09*sin(4.022*p));
      } else {
        sample = sin(p) + .46*sin(2*p) + .24*sin(3*p) + .10*sin(4*p) + .06*sin(5*p);
      }
      const s = level * gain * env * sample;
      stereo[0][start+i] += s * (1-side);
      stereo[1][start+i] += s * (1+side);
    }
  }
}
let peak = 0;
for (const [channel, data] of stereo.entries()) {
  for (const delay of [1837, 2539, 3491, 5251, 7591, 11003]) {
    const lag = delay + channel * 277;
    for (let i = lag; i < length; i++) data[i] += .128 * data[i-lag];
  }
  for (let i = 0; i < length; i++) {
    data[i] *= min(1, (length-i)/sr/1.05);
    peak = max(peak, Math.abs(data[i]));
  }
}
if (!(peak > 0)) throw Error('Invalid samples');
for (const data of stereo) for (let i = 0; i < length; i++) data[i] *= .83 / peak;
const input = await audioBufferToWavBytesAsync({ length, sampleRate: sr, numberOfChannels: 2, getChannelData: i => stereo[i] }, async () => {});
execFileSync(process.argv[3] || 'ffmpeg', ['-loglevel','error','-y','-i','pipe:0','-codec:a','libmp3lame','-b:a','160k','assets/audio/khe-uoc.mp3'], { input });
writeFileSync('assets/audio/khe-uoc.lrc', film.lines.map(({ at, text }) => `[00:${at.toFixed(2).padStart(5,'0')}]${text}\n`).join(''));
