// All sounds are short, locally synthesized, mono effects. The game owns the mute preference.
(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const buffers = new Map(), last = new Map();
  let ctx, master, muted = false, voices = 0, amount = 0, stream, rustle, fadeTimer;
  const rate = 24000, tau = Math.PI * 2;
  let seed = 71137;
  function noise() {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    return seed / 2147483648;
  }

  // Bake each effect once. No JS work runs on the audio thread or per grain during play.
  function bake(name) {
    if (buffers.has(name)) return buffers.get(name);
    const sand = name === 'sand';
    const seconds = sand ? 2.21 : name === 'win' ? .85 : .52;
    const len = Math.ceil(seconds * rate), overlap = sand ? 2400 : 0;
    const buffer = ctx.createBuffer(1, len, rate);
    const out = buffer.getChannelData(0);
    function layer(at, duration, level, sample, attack = .004, decay = 2) {
      const start = Math.round(at * rate), n = Math.min(len - start, Math.floor(duration * rate));
      for (let i = 0; i < n; i++) {
        const t = i / rate, u = i / n;
        out[start + i] += level * Math.min(1, t / attack) * (1-u) ** decay * sample(t,u);
      }
    }
    function pop(at, duration, from, to, level, attack, decay) {
      layer(at, duration, level, (t,u) => Math.sin(tau * t * (from + (to-from) * u / 2)), attack, decay);
    }
    function brush(at, duration, level, softness = .32, attack = .007) {
      let a = 0, b = 0;
      layer(at, duration, level, () => {
        a += softness * (noise() - a);
        b += .08 * (a - b);
        return a - b;
      }, attack);
    }
    function coin(at, pitch, level) {
      pop(at, .31, pitch, pitch*.985, level, .002, 3.8);
      pop(at, .16, pitch*2.17, pitch*2.14, level*.29, .002, 4);
      brush(at, .034, level*.65, .6, .002);
    }
    switch (name) {
      case 'go': // Wheels rolling out with a soft spring motor
        brush(0, .27, .19, .19, .028);
        pop(0, .28, 108, 300, .095, .029, 1.5);
        pop(.012, .21, 221, 485, .043, .032, 1.5);
        break;
      case 'block':
        pop(0, .19, 225, 59, .23, .003, 2.7);
        pop(.052, .13, 151, 90, .085);
        brush(0, .065, .12, .18, .002);
        break;
      case 'park':
        pop(0, .105, 458, 219, .122);
        pop(.038, .11, 621, 537, .075);
        brush(0, .047, .13, .38, .002);
        break;
      case 'full':
        coin(0, 1250, .084);
        coin(.047, 1735, .061);
        brush(.05, .28, .11, .21, .035);
        break;
      case 'win':
        brush(0, .47, .23, .27, .086);
        pop(.051, .26, 174, 80, .11);
        for (let i = 0; i < 11; i++) coin(.078 + i*.035 + noise()*.013, 1640 + noise()*610, .045);
        break;
      case 'lose':
        pop(0, .44, 286, 58, .16, .014, 1.4);
        brush(.062, .4, .105, .14, .03);
        break;
      case 'tool':
        brush(0, .32, .2, .41, .083);
        pop(.026, .24, 238, 984, .085, .047, 1.6);
        break;
      case 'tap':
        pop(0, .075, 735, 395, .098, .002);
        brush(0, .04, .077, .56, .002);
        break;
      case 'sand': {
        // Tiny impacts over a fine hiss. Crossfade the tail back into the first 100 ms.
        let fast = 0, slow = 0, grain = 0;
        for (let i = 0; i < len + overlap; i++) {
          if (noise() > .925) grain = .3 + .22*noise();
          grain *= .86;
          fast += .62 * (noise() - fast);
          slow += .2 * (fast - slow);
          const v = (fast - slow) * (.13 + grain);
          if (i < len) out[i] = v;
          else {
            const j = i - len, mix = j / overlap * Math.PI / 2;
            out[j] = v * Math.cos(mix) + out[j] * Math.sin(mix);
          }
        }
        break;
      }
      default: return null;
    }
    buffers.set(name, buffer);
    return buffer;
  }
  function unlock() {
    if (!AC || muted) return;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = .69;
        master.connect(ctx.destination);
        // Start a silent frame inside the user's gesture for iOS Safari.
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        silent.connect(master);
        silent.start();
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
    } catch (_) { /* Sound is optional. */ }
  }
  function play(name) {
    if (!master || muted || ctx.state !== 'running' || document.hidden || voices >= 9 || name === 'sand') return;
    const t = ctx.currentTime;
    if (t - (last.get(name) ?? -1) < .031) return;
    const buffer = bake(name);
    if (!buffer) return;
    last.set(name, t);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(master);
    src.onended = () => { src.disconnect(); voices--; };
    src.start();
    voices++;
  }
  function flow(n) {
    if (!master) return;
    n = !muted && !document.hidden && ctx.state === 'running' ? Math.min(1, Math.max(0, +n || 0)) : 0;
    if (!n && !amount || n && amount && Math.abs(n - amount) < .015) return;
    amount = n;
    if (n && !stream) {
      rustle = ctx.createGain();
      rustle.gain.value = 0;
      rustle.connect(master);
      stream = ctx.createBufferSource();
      stream.buffer = bake('sand');
      stream.loop = true;
      stream.connect(rustle);
      stream.start();
    }
    if (!stream) return;
    rustle.gain.setTargetAtTime(.43 * Math.sqrt(n), ctx.currentTime, n ? .035 : .026);
    if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
    if (!n) fadeTimer = setTimeout(() => {
      stream.stop();
      stream.disconnect();
      rustle.disconnect();
      stream = rustle = fadeTimer = null;
    }, 220);
  }
  function mute(value) {
    muted = !!value;
    if (muted) flow(0);
    if (master) master.gain.setTargetAtTime(muted ? 0 : .69, ctx.currentTime, .008);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flow(0); });
  window.fx = {unlock, mute, play, flow};
})();
