// Innate Fury • Maré de Aço score and arcade foley. No network, audio files or plugins.
(function () {
  'use strict';
  const TAU = Math.PI * 2, sr = 24000;
  const semis = n => Math.pow(2, n / 12);
  const sin = cycles => Math.sin(TAU * cycles);
  const decay = x => Math.exp(-x);
  let ctx, master, band, clock, next = 0, step = 0, theme = -1;
  let muted = false, paused = false;
  const library = {}, last = {};

  // Render short mono samples only once. Every voice in the score reuses them.
  function sample(key, seconds, fn) {
    const buf = ctx.createBuffer(1, Math.ceil(sr * seconds), sr);
    const data = buf.getChannelData(0);
    let fast = 0, slow = 0, seed = 317;
    for (let i = 0; i < data.length; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const noise = seed / 2147483648;
      fast += .6 * (noise - fast);
      slow += .16 * (noise - slow);
      const fade = Math.min(1, i / 24, (data.length - i - 1) / 240);
      data[i] = fade * fn(i / sr, fast - slow, slow, noise - fast);
    }
    library[key] = buf;
  }

  function makeSamples() {
    // F#2, C4 and C5. Soft attack and bright, short overtones keep melodies clear.
    sample('bass', 1.05, t => {
      const p = 92.499 * t + .2 * (1 - decay(130 * t));
      return (sin(p + .085 * decay(t * 16) * sin(p * 2)) * .61 +
        sin(2 * p) * .33 + sin(3 * p) * .21 + sin(4 * p) * .12 * decay(6 * t)) * decay(t * 2);
    });
    sample('keys', .72, t => {
      const p = 261.626 * t;
      return (.56 * sin(p + .13 * decay(17 * t) * sin(2 * p)) + .24 * sin(p * 1.004)
        + .2 * sin(2 * p) + .1 * sin(4.01 * p) * decay(22 * t)) * decay(6.3 * t);
    });
    sample('lead', 1.4, t => {
      const p = 523.251 * t + .056 * sin(t * 5) * Math.min(1, 4 * t);
      return (.52 * sin(p) + .26 * sin(1.0025 * p) + .17 * sin(3 * p) + .13 * sin(2 * p)
        + .075 * sin(5 * p) * decay(7 * t)) * Math.min(1, t * 190) * decay(2.25 * t);
    });
    sample('kick', .29, (t, n) => {
      const p = 55 * t + 1.95 * (1 - decay(85 * t));
      return (.85 * sin(p) + .35 * sin(2 * p)) * decay(16 * t) + n * decay(220 * t);
    });
    sample('clap', .18, (t, n, w) => {
      const slap = t < .024 ? decay(145 * (t % .008)) : decay((t - .024) * 27);
      return (.8 * n + w) * slap + .28 * sin(186 * t) * decay(t * 35);
    });
    sample('shake', .093, (t, n, w, h) => (h * 1.3 + n * .38) * decay(t * 56));
    sample('rim', .085, (t, n) => (.42 * sin(478 * t) + .3 * sin(838 * t)) * decay(t * 65) + n * decay(225 * t));
    sample('bell', .24, t => (sin(628 * t) * .53 + .22 * sin(887 * t) + .2 * sin(1562 * t)) * decay(t * 18));

    // Impact layers, a glove sweep, a descending skid, and a rising charged strike.
    sample('swing', .15, (t, n, w) => (n * .53 + w) * Math.sin(Math.PI * Math.pow(t / .15, .72)));
    sample('hit', .21, (t, n, w) => {
      const p = 75 * t + 3.28 * (1 - decay(t * 62));
      return (.57 * sin(p) + .21 * sin(2 * p)) * decay(22 * t)
        + (n * .63 + w) * (decay(48 * t) + (t > .015 ? .48 * decay(50 * (t - .015)) : 0));
    });
    sample('crash', .42, (t, n, w) => {
      const p = 52 * t + 2.45 * (1 - decay(t * 52));
      return (.53 * sin(p) + .24 * sin(3 * p)) * decay(t * 12) +
        (.52 * n + w) * (decay(t * 22) + (t > .044 ? .4 * decay((t - .044) * 17) : 0));
    });
    sample('skid', .37, (t, n, w) => (.4 * n + 1.3 * w + .25 * sin(190 * t - 220 * t * t)) * decay(t * 9));
    sample('rise', .26, (t, n, w) => (.21 * sin(216 * t + 1080 * t * t) + w + .38 * n) * decay(t * 11));
    sample('wood', .36, (t, n, w, h) => {
      const snap = t % .039;
      return (.29 * sin(t * 163) + .22 * sin(t * 392) + n * .74 + h * .48) *
        decay(snap * 80 + t * 13) + (.33 * n + w) * decay(t * 11);
    });
    sample('charge', .55, (t, n, w) => {
      const p = 93 * t + t * t * 560;
      return (.23 * sin(p) + .17 * sin(p * 1.5) + w + .31 * n) *
        (.76 + .24 * sin(16 * t)) * Math.sin(Math.PI * Math.pow(t / .55, .57));
    });
    // A hollow mallet and a brass-like pulse, both rooted at C4.
    sample('mallet', .52, t => {
      const p = 261.626 * t;
      return .65 * sin(p) * decay(8 * t) + .29 * sin(4.02 * p) * decay(19 * t)
        + .18 * sin(9.13 * p) * decay(44 * t);
    });
    sample('brass', .7, t => {
      const p = 261.626 * t - .16 * (1 - decay(64 * t));
      const bright = decay(10 * t);
      return (.43 * sin(p) + .27 * sin(1.008 * p) + .25 * sin(2 * p)
        + bright * (.24 * sin(3 * p) + .16 * sin(5 * p))) * Math.min(1, t * 95) * decay(3.6 * t);
    });
    sample('growl', .73, (t, n, w) => {
      const p = 85 * t + 23 * (1 - decay(7 * t)) + .15 * sin(17 * t);
      return (.38 * sin(p) + .24 * sin(1.51 * p) + .27 * sin(3 * p) + .24 * n + .7 * w)
        * (.74 + .26 * sin(12 * t)) * Math.min(1, t * 42) * decay(3.7 * t);
    });
  }

  function voice(key, at, volume, pitch, length, bus) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = library[key];
    source.playbackRate.value = semis(pitch || 0);
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(bus || master);
    if (length) {
      gain.gain.setValueAtTime(volume, at + length);
      gain.gain.linearRampToValueAtTime(0, at + length + .035);
    }
    source.start(at);
    if (length) source.stop(at + length + .038);
  }

  // Each bar contains a bass root, a three-note voicing and a compact lead phrase.
  // Phrase triples are sixteenth-note position, MIDI pitch and duration.
  const songs = [
    { bpm: 104, bars: [
      [38, 57, 60, 65, [2,69,2, 5,72,1, 6,74,3, 11,77,2, 14,76,2]],
      [43, 59, 62, 65, [1,74,2, 4,71,3, 10,67,1, 11,69,3]],
      [36, 55, 59, 64, [0,72,3, 6,67,2, 9,71,1, 10,72,2, 14,76,2]],
      [41, 57, 60, 64, [2,69,5, 11,72,2, 14,67,1]],
      [38, 57, 60, 65, [2,69,2, 5,72,1, 6,74,3, 11,77,2, 14,79,2]],
      [43, 59, 62, 65, [1,77,2, 4,74,3, 10,71,1, 11,74,3]],
      [36, 55, 59, 64, [0,76,3, 6,74,2, 9,71,1, 10,72,4]],
      [45, 55, 61, 64, [3,69,3, 8,67,2, 11,64,2, 14,61,1]]
    ]},
    { bpm: 114, bars: [
      [41, 56, 60, 63, [0,72,2, 3,68,2, 6,70,1, 8,72,3, 13,75,2]],
      [46, 56, 60, 62, [1,74,3, 7,72,1, 8,70,2, 12,65,2]],
      [39, 55, 58, 62, [0,67,2, 3,70,2, 6,72,1, 8,74,3, 13,75,2]],
      [44, 55, 60, 63, [2,72,4, 11,67,2, 14,68,1]],
      [41, 56, 60, 63, [0,72,2, 3,68,2, 6,70,1, 8,72,3, 13,77,2]],
      [46, 56, 60, 62, [1,74,3, 7,72,1, 8,70,2, 12,74,2]],
      [37, 56, 60, 65, [0,77,2, 3,75,2, 6,72,2, 10,68,3]],
      [36, 55, 58, 64, [2,67,2, 6,70,1, 9,72,1, 10,76,3]]
    ]},
    { bpm: 124, bars: [
      [45, 55, 60, 64, [0,76,2, 3,72,1, 6,76,2, 9,79,2, 14,76,1]],
      [41, 57, 60, 64, [2,77,2, 5,76,1, 8,72,4, 14,69,2]],
      [38, 57, 60, 65, [0,74,2, 3,69,1, 6,74,2, 9,77,2, 14,76,1]],
      [40, 56, 59, 62, [2,74,2, 5,71,1, 8,68,4, 14,71,2]],
      [45, 55, 60, 64, [0,76,2, 3,72,1, 6,76,2, 9,79,2, 14,81,1]],
      [41, 57, 60, 64, [2,77,2, 5,76,1, 8,72,4, 14,69,2]],
      [43, 55, 59, 62, [0,71,2, 3,74,1, 6,79,2, 9,77,2, 14,74,1]],
      [40, 56, 59, 62, [2,76,3, 8,71,1, 10,68,1, 12,64,1, 14,68,1]]
    ]},
    { bpm: 134, bars: [
      [38, 57, 60, 65, [0,62,1, 2,69,1, 6,74,3, 10,72,2, 14,69,2]],
      [38, 57, 60, 65, [0,65,1, 2,69,1, 6,77,3, 10,76,2, 14,74,2]],
      [46, 57, 62, 65, [0,70,1, 2,74,1, 6,77,3, 10,81,2, 14,77,2]],
      [36, 55, 58, 64, [0,76,4, 6,72,2, 11,67,2, 14,69,1]],
      [38, 57, 60, 65, [0,62,1, 2,69,1, 6,74,3, 10,72,2, 14,69,2]],
      [41, 57, 60, 65, [0,65,1, 2,69,1, 6,77,3, 10,76,2, 14,74,2]],
      [39, 55, 58, 62, [0,67,1, 2,70,1, 6,75,3, 10,74,2, 14,70,2]],
      [45, 55, 61, 64, [0,73,3, 6,69,2, 10,64,2, 12,67,1, 14,73,1]]
    ]},
    // Intestino • F# minor, a 3+3+2 call answered by the mallet.
    { bpm: 138, bars: [
      [42, 57, 61, 64, [0,73,2, 3,76,2, 6,78,3, 10,76,1, 11,73,2]],
      [38, 57, 61, 66, [0,69,2, 3,73,2, 6,74,3, 10,73,1, 11,69,2]],
      [47, 57, 62, 66, [0,71,2, 3,74,2, 6,78,2, 8,81,2, 11,78,2, 14,74,1]],
      [37, 56, 59, 65, [0,73,4, 7,68,1, 8,71,2, 11,73,2, 14,77,2]],
      [42, 57, 61, 64, [0,73,2, 3,76,2, 6,78,3, 10,81,1, 11,78,2]],
      [45, 56, 61, 64, [0,76,2, 3,73,2, 6,69,3, 10,71,1, 11,73,2]],
      [38, 57, 61, 66, [0,74,2, 3,78,2, 6,81,2, 8,78,2, 11,74,2, 14,73,1]],
      [37, 56, 59, 65, [0,71,3, 6,68,2, 9,65,1, 10,68,2, 13,71,1, 14,73,2]]
    ]},
    // Fígado • E minor, short brass accents and a descending bass line.
    { bpm: 146, bars: [
      [40, 55, 59, 64, [0,76,1, 2,76,1, 4,79,3, 8,76,2, 11,71,1, 12,74,2]],
      [38, 57, 62, 66, [0,74,1, 2,74,1, 4,78,3, 8,74,2, 11,69,1, 12,72,2]],
      [36, 55, 59, 64, [0,72,1, 2,72,1, 4,76,3, 8,79,2, 11,76,1, 12,74,2]],
      [35, 57, 63, 66, [0,75,4, 6,71,2, 9,66,1, 10,69,2, 14,71,2]],
      [40, 55, 59, 64, [0,76,1, 2,76,1, 4,79,3, 8,83,2, 11,79,1, 12,78,2]],
      [43, 59, 62, 67, [0,79,1, 2,79,1, 4,83,3, 8,81,2, 11,79,1, 12,74,2]],
      [45, 55, 60, 64, [0,76,1, 2,76,1, 4,81,3, 8,79,2, 11,76,1, 12,72,2]],
      [35, 57, 63, 66, [0,71,3, 4,69,1, 6,66,2, 8,63,1, 10,66,1, 12,71,1, 14,75,2]]
    ]},
    // Sangue • G minor, doubled downbeats under climbing sixteenth notes.
    { bpm: 154, bars: [
      [43, 58, 62, 65, [0,79,3, 4,74,1, 5,77,1, 6,79,2, 8,82,3, 12,79,2, 14,77,1]],
      [39, 55, 58, 62, [0,79,3, 4,70,1, 5,74,1, 6,75,2, 8,79,3, 12,77,2, 14,75,1]],
      [46, 53, 58, 62, [0,74,3, 4,70,1, 5,72,1, 6,74,2, 8,77,3, 12,74,2, 14,72,1]],
      [38, 57, 60, 66, [0,74,4, 6,72,2, 8,69,2, 10,72,2, 12,74,2, 14,78,2]],
      [43, 58, 62, 65, [0,79,3, 4,74,1, 5,77,1, 6,79,2, 8,82,3, 12,81,2, 14,79,1]],
      [39, 55, 58, 62, [0,82,3, 4,79,1, 5,77,1, 6,75,2, 8,79,3, 12,82,2, 14,79,1]],
      [36, 55, 58, 63, [0,84,3, 4,79,1, 5,77,1, 6,75,2, 8,79,3, 12,75,2, 14,72,1]],
      [38, 57, 60, 66, [0,74,3, 4,69,2, 6,66,2, 8,62,1, 9,66,1, 10,69,1, 11,72,1, 12,74,1, 13,78,1, 14,81,2]]
    ]}
  ];

  function arrange(s, at, d) {
    const i = s % 16, b = (s >> 4) % 8, odd = b % 2;
    const bar = songs[theme].bars[b];
    const play = (key, vol, pitch, len, delay) =>
      voice(key, at + (delay || 0), vol, pitch, len * d, band);
    const rhythm = (...positions) => positions.includes(i);
    const fill = (b === 3 || b === 7) && i >= 12;
    const drive = theme > 1;
    if (theme === 6) {
      if (rhythm(0, 4, 8, 12)) play('kick', i % 8 ? .3 : .4);
      if (rhythm(2, 10)) play('kick', .25, 4);
    } else if (rhythm(0, 8, 11) || (drive ? rhythm(4, 6, 12) : rhythm(odd ? 5 : 6)))
      play('kick', i === 0 ? .38 : .3);
    if (rhythm(4, 12)) play('clap', .245);
    if (fill && rhythm(13, 14, 15)) play('clap', .09 + .04 * (i - 13), i - 12);
    else if (rhythm(3, 7, 10, 14)) play('rim', i === 10 ? .19 : .12, odd ? 3 : 0);
    if (i % 2 === 0 || rhythm(3, 7, 15))
      play('shake', i % 4 === 2 ? .14 : .067, i % 2 ? -3 : 2, 0, .004);
    if (b % 4 === 2 && rhythm(2, 5, 8, 11, 14)) play('bell', .095, i % 2 ? -5 : 0);

    // Partido-alto syncopation over the bass and kick.
    if (odd ? rhythm(2, 4, 7, 10, 14) : rhythm(0, 3, 6, 10, 13)) {
      for (let v = 1; v <= 3; v++) play('keys', .1, bar[v] - 60, i % 2 ? .8 : 1.35, v * .003);
    }
    if (rhythm(0, 3, 6, 8, 11, 14) || (drive && rhythm(2, 10))) {
      const interval = rhythm(3, 11) ? 12 : rhythm(6, 14) ? 7 : 0;
      play('bass', .33, bar[0] + interval - 42, i % 4 ? 1.2 : drive ? 1.55 : 2.4);
    }
    // Counterparts keep the groove moving during the second pass's lead break.
    if (theme === 4 && rhythm(2, 5, 8, 13, 14, 15)) {
      const tone = rhythm(2, 15) ? 1 : rhythm(5, 14) ? 2 : 3;
      play('mallet', i >= 13 ? .22 : .15, bar[tone] - 60 + (i >= 13 ? 12 : 0), 1.5);
    } else if (theme === 5) {
      if (rhythm(0, 2, 4, 7, 10, 12)) {
        play('brass', .16, bar[0] + 12 - 60, i % 4 ? .62 : 1.35);
        play('brass', .1, bar[0] + 19 - 60, i % 4 ? .62 : 1.35);
      }
      if (odd && rhythm(9, 11, 14)) play('kick', .14, 17 - (i - 9));
    } else if (theme === 6) {
      if (i % 2 || s >= 128) {
        const tone = [1, 2, 3, 2, 1, 3, 2, 3][i % 8];
        play('mallet', i % 2 ? .16 : .1, bar[tone] - 48, .8);
      }
      if (rhythm(0, 6, 8, 14)) play('brass', .17, bar[0] - 48, 1.55);
    }
    const phrase = bar[4];
    if (s >= 128 && b < 2) return;
    for (let j = 0; j < phrase.length; j += 3) {
      if (i !== phrase[j]) continue;
      const pitch = phrase[j + 1] - 72;
      play('lead', .18, pitch, phrase[j + 2] * .86);
      play('lead', .039, pitch, phrase[j + 2] * .8, 3 * d);
    }
  }

  function schedule() {
    const d = 15 / songs[theme].bpm;
    if (next < ctx.currentTime) next = ctx.currentTime + .01;
    while (next < ctx.currentTime + .18) {
      arrange(step, next + (step % 2 ? d * .07 : 0), d);
      next += d;
      step = (step + 1) % 256;
    }
  }

  function sync() {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(muted || paused ? 0 : .405, now, .008);
    clearInterval(clock);
    if (band) {
      band.gain.setTargetAtTime(0, now, .023);
      band = null;
    }
    if (muted || paused || theme < 0) return;
    band = ctx.createGain();
    band.gain.value = theme ? .45 : .56;
    band.connect(master);
    next = now + .03;
    schedule();
    clock = setInterval(schedule, 75);
  }

  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC({latencyHint: 'interactive'}); }
      catch (_) { return; }
      master = ctx.createGain();
      // A soft knee keeps several simultaneous hits below full scale.
      const knee = ctx.createWaveShaper(), curve = new Float32Array(1025);
      for (let i = 0; i < curve.length; ++i) {
        const x = (i - 512) / 256, a = Math.abs(x);
        curve[i] = a <= .72 ? x : Math.sign(x) * (.72 + .26 * Math.tanh((a - .72) / .26));
      }
      knee.curve = curve;
      master.connect(knee);
      knee.connect(ctx.destination);
      makeSamples();
      sync();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  // One-shot finale on the music bus. A replay, menu change or mute fades
  // every scheduled note through sync(), including the closing mallet run.
  function victory(t) {
    if (theme >= 0 || band) return;
    band = ctx.createGain();
    band.connect(master);
    const beat = .125;
    const note = (key, i, vol, pitch, beats) =>
      voice(key, t + i * beat, vol, pitch, beats * beat, band);
    for (const [i, root, ...chord] of [
      [0,36,55,60,64], [4,41,57,60,65], [8,38,57,60,65],
      [12,43,55,59,62], [16,36,55,64,67]
    ]) {
      note('kick', i, .34, 0, 2);
      note('bass', i, .33, root - 42, i === 16 ? 8 : 3);
      for (const pitch of chord) note('brass', i, .14, pitch - 60, i === 16 ? 5 : 2);
    }
    for (const [i, pitch, length] of [
      [0,67,1], [1,72,1], [2,76,1.6], [4,77,2.6], [7,76,1],
      [8,74,1.6], [10,69,1], [11,72,1], [12,71,1], [13,74,1],
      [14,79,1], [15,83,1], [16,84,5]
    ]) note('lead', i, .33, pitch - 72, length);
    for (const i of [3, 6, 11, 14, 15]) note('clap', i, .2, 0, 1);
    [72,76,79,81,84,88].forEach((pitch, i) => note('mallet', 17 + i, .27, pitch - 60, 2));
  }

  function play(name) {
    if (!ctx || muted || paused) return;
    const t = ctx.currentTime;
    if (t - last[name] < .046) return;
    last[name] = t;
    const fx = (key, vol, pitch, offset) => voice(key, t + (offset || 0), vol, pitch);
    const arpeggio = (notes, gap, vol) => notes.forEach((pitch, i) =>
      voice('keys', t + i * gap, vol, pitch - 60, i === notes.length - 1 ? .45 : gap * 1.4));
    const r = Math.random() * 2 - 1;
    switch (name) {
      case 'tap':     fx('rim', .44, 7); fx('keys', .18, 14); break;
      case 'swing':   fx('swing', .32, 3 + r); break;
      case 'jab':     fx('hit', .77, 2 + r); break;
      case 'kick':    fx('hit', .83, -3 + r); fx('clap', .33, -3, .012); break;
      case 'smash':   fx('crash', .84, r); fx('hit', .47, 4, .035); break;
      case 'hurt':    fx('hit', .56, -5 + r); fx('skid', .49, r, .035); break;
      case 'jump':    fx('rise', .44, 1 + r); break;
      case 'lift':    fx('wood', .4, 5); fx('rise', .38, 8, .022); break;
      case 'toss':    fx('swing', .75, -6 + r); break;
      case 'danger':  fx('crash', .69, -7); arpeggio([53,48,41], .13, .62); break;
      case 'knife':   fx('swing', .51, 4); fx('bell', .36, 9); break;
      case 'shot':    fx('rise', .45, -4); fx('hit', .44, 10); break;
      case 'friendly':fx('rim', .45, 2); fx('rim', .45, -5, .065); break;
      case 'break':   fx('wood', .92, -5 + r); fx('wood', .54, 6 + r, .052); fx('hit', .5, -9); break;
      case 'special': fx('charge', .65, 0); fx('crash', .62, -1, .21); break;
      case 'pickup':  arpeggio([76, 81, 88], .064, .47); break;
      case 'cytokine':
        fx('rise', .36, 10);
        arpeggio([64, 71, 76, 80, 83, 88], .045, .43);
        fx('mallet', .46, 16, .24); fx('mallet', .31, 23, .315);
        break;
      case 'frenzy':
        fx('growl', .65, 0); fx('kick', .51, -3);
        fx('growl', .61, -5, .17); fx('crash', .48, -4, .18);
        break;
      case 'phago':   fx('rise', .36, -5); fx('rim', .48, 8, .18); break;
      case 'opsonin': fx('bell', .33, 12); break;
      case 'ko':      fx('crash', .68, -5); fx('skid', .52, -4, .09); break;
      case 'win':     arpeggio([60, 64, 67, 72, 76, 74, 79, 84], .104, .53); break;
      case 'victory': victory(t); break;
      case 'lose':    arpeggio([65, 64, 60, 56, 53, 48], .174, .48); break;
      case 'start':   arpeggio([55, 62, 67, 71, 74], .058, .46); break;
      case 'wave':    fx('bell', .42, -8); fx('bell', .42, -3, .115); break;
      case 'revive':  arpeggio([64, 71, 76, 79, 83], .085, .45); break;
    }
  }

  window.SFX = {
    unlock, play,
    music(n) {
      if (!songs[n]) n = -1;
      if (theme !== n) { theme = n; step = 0; sync(); }
    },
    mute(on) { if (muted !== !!on) { muted = !!on; sync(); } },
    pause(on) { if (paused !== !!on) { paused = !!on; sync(); } }
  };
})();
