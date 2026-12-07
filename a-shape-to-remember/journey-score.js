// A single loop per chapter group lets the melody carry across neighboring scenes.
const themes = {
  river: 'journey', node: 'journey', tonsil: 'journey',
  recognition: 'challenge', garden: 'challenge',
  marrow: 'memory', recall: 'memory'
};

export function createScore(context, destination, level) {
  const volume = context.createGain(), focus = context.createGain();
  volume.connect(focus); focus.connect(destination);
  let playing = null, loading = null, retryAfter = 0;
  const fade = 1.2;

  function fadeOut(seconds) {
    if (!playing) return;
    const {source, gain} = playing;
    playing = null;
    level(gain.gain, 0, context.currentTime, seconds);
    source.stop(context.currentTime + seconds + .02);
  }

  function reset() {
    loading?.controller.abort(); loading = null; retryAfter = 0;
    fadeOut(.16);
  }

  async function scene(stage) {
    const theme = themes[stage];
    if (loading && theme !== loading.theme) {
      loading.controller.abort(); loading = null; retryAfter = 0;
    }
    if (!theme) { fadeOut(.28); return; }
    if (playing?.theme === theme || loading || Date.now() < retryAfter) return;
    const request = {theme, controller: new AbortController()};
    loading = request;
    try {
      const url = new URL('./audio/' + theme + '.mp3', import.meta.url);
      const response = await fetch(url, {signal: request.controller.signal});
      if (!response.ok) throw new Error('Soundtrack unavailable');
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (loading !== request) return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer; source.loop = true;
      source.connect(gain); gain.connect(volume);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      const duration = playing ? fade : .38;
      fadeOut(duration);
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(1, context.currentTime + duration);
      source.start();
      playing = {theme, source, gain};
    } catch {
      if (loading === request) retryAfter = Date.now() + 15000;
    } finally {
      if (loading === request) loading = null;
    }
  }

  return {
    scene, reset,
    volume(value) { level(volume.gain, value, context.currentTime, .08); },
    focus(active) { level(focus.gain, active ? .61 : 1, context.currentTime, .24); }
  };
}
