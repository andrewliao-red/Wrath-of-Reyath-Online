// Patch 6.8. Paths are relative to this module, including on GitHub Pages.
const MUSIC = new URL("./music/", import.meta.url);
export const ARCHIVE_TRANSITION_LEAD_MS = 2000;
const MIX = { music: 0.20, turn: 0.25, breath: 0.38, effect: 0.85 };
const WEATHER_VOLUME = 0.55;
const FILES = {
  click: "button-click.mp3", flip: "card-flip.mp3", move: "move-tile.mp3",
  transition: "transition.mp3", dice: "dice/dice-roll.mp3",
  strongWind: "../strong-wind.mp3", thunder: "../thunder.mp3",
  flooded: "../weather-flood.mp3", rainy: "../weather-rain.mp3", rubble: "location-destroy.mp3",
  shriek: "reyath/banshee-scream.mp3",
  win: "dice/roll-win.mp3", lose: "dice/roll-lose.mp3",
  gameOver: "players/game-over.mp3", heal: "players/heal.mp3",
  damage: "players/player-damage.mp3", playerDeath: "players/player-death.mp3",
  reyathDeath: "reyath/reyath-death.ogg", turn: "reyath/reyath-turn.mp3"
};
for (let i = 1; i <= 4; i++) FILES["breath" + i] = "reyath/reyath-breathing" + i + ".ogg";
for (let i = 1; i <= 3; i++) FILES["hurt" + i] = "reyath/reyath-hurt" + i + ".ogg";

// Stream the long score with one reusable element. Short effects share decoded
// buffers and a single audio context so later bot turns don't need new gestures.
const score = new Audio();
score.loop = true;
score.volume = MIX.music;
let enabled = true;
try { enabled = localStorage.getItem("wrath-sound-enabled") !== "false"; } catch {}
let scene = "menu", hp = 20, track = "", playPending = false, hidden = document.hidden;
let context = null, hurtIndex = 0, breathIndex = 0;
const activities = new Set(), voices = new Map(), buffers = new Map(), warned = new Set();
const accents = new Set();
const allowed = () => enabled && !hidden;
const liveReyath = () => scene === "match" && hp > 0;

function warn(file) {
  if (warned.has(file)) return;
  warned.add(file);
  console.warn("Wrath audio unavailable:", file);
}
score.addEventListener("error", () => { if (track) warn(track); });

function updateScore(retry = false) {
  const next = scene === "menu" ? "homepage.mp3" : liveReyath()
    ? "sound/reyath/reyath-" + (hp <= 5 ? 5 : hp <= 10 ? 10 : 20) + "hp.mp3" : "";
  if (next !== track) {
    score.pause();
    track = next;
    playPending = false;
    if (next) score.src = new URL(next, MUSIC).href;
    else { score.removeAttribute("src"); score.load(); }
    retry = true;
  }
  if (!allowed()) { score.pause(); return; }
  if (!track || !retry || !score.paused || playPending) return;
  playPending = true;
  const requested = track;
  score.play().catch(error => {
    if (error.name !== "NotAllowedError" && error.name !== "AbortError") warn(requested);
  }).finally(() => { if (track === requested) playPending = false; });
}

function stopVoice(key) {
  const voice = voices.get(key);
  if (!voice) return;
  voices.delete(key); // Invalidates pending fetch/decode callbacks as well.
  if (voice.source) {
    voice.source.onended = null;
    voice.source.stop();
    voice.source.disconnect();
    voice.gain.disconnect();
  }
}

function silenceAccents() {
  for (const source of accents) source.stop();
  accents.clear();
}

function bufferFor(cue) {
  if (!buffers.has(cue)) {
    const file = new URL("sound/" + FILES[cue], MUSIC);
    buffers.set(cue, fetch(file).then(response => {
      if (!response.ok) throw Error(String(response.status));
      return response.arrayBuffer();
    }).then(bytes => context.decodeAudioData(bytes)).catch(() => {
      warn(file.pathname);
      return null;
    }));
  }
  return buffers.get(cue);
}

function playVoice(key, cue, volume, { loop = false, done, started, delay = 0 } = {}) {
  if (!allowed() || !context || !FILES[cue]) return;
  stopVoice(key); // Bounded polyphony; rapid clicks don't create an audio backlog.
  const voice = {};
  voices.set(key, voice);
  bufferFor(cue).then(buffer => {
    if (voices.get(key) !== voice) return;
    if (!buffer || !allowed() || context.state !== "running") {
      voices.delete(key);
      if (!buffer && allowed()) done?.(false);
      return;
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    voice.source = source;
    voice.gain = gain;
    gain.gain.value = volume;
    source.buffer = buffer;
    source.loop = loop;
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
      if (voices.get(key) !== voice) return;
      voices.delete(key);
      source.disconnect();
      gain.disconnect();
      done?.(true);
    };
    source.start(context.currentTime + delay);
    started?.();
  });
}

let missedBreaths = 0, turnUnavailable = false;
let weatherCue = "", rubbleCount = 0;
const unavailableWeather = new Set();
function nextBreath() {
  if (missedBreaths >= 4 || !allowed() || !liveReyath() || !activities.size) return;
  breathIndex = breathIndex % 4 + 1;
  playVoice("breath", "breath" + breathIndex, MIX.breath, { done(ok) {
    missedBreaths = ok ? 0 : missedBreaths + 1;
    nextBreath();
  } });
}
function syncAmbience() {
  const active = allowed() && liveReyath() && context?.state === "running";
  if (active && weatherCue && !unavailableWeather.has(weatherCue)) {
    if (!voices.has("weather")) {
      const cue = weatherCue;
      playVoice("weather", cue, WEATHER_VOLUME, { loop: true, done(ok) { if (!ok) unavailableWeather.add(cue); } });
    }
  } else stopVoice("weather");
  if (active && activities.has("turn")) {
    if (!voices.has("turn") && !turnUnavailable) {
      playVoice("turn", "turn", MIX.turn, { loop: true, done(ok) { turnUnavailable = !ok; } });
    }
  } else stopVoice("turn");
  if (active && activities.size) {
    if (!voices.has("breath")) nextBreath();
  } else stopVoice("breath");
}

function unlock() {
  if (!allowed()) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!context && AudioCtx) {
    try {
      context = new AudioCtx();
      context.addEventListener("statechange", syncAmbience);
    } catch { /* A browser without Web Audio can still stream the score. */ }
  }
  if (context && context.state !== "running") context.resume().then(syncAmbience).catch(() => {});
  updateScore(true);
}
// A fresh visit may block audible playback. Retry inside a real gesture, never
// on a timer. Capture phase also covers buttons that rerender on activation.
for (const name of ["pointerdown", "keydown", "click"]) {
  document.addEventListener(name, event => { if (event.isTrusted) unlock(); }, true);
}
function setHidden(value) {
  hidden = value;
  if (hidden) {
    for (const key of [...voices.keys()]) stopVoice(key);
    silenceAccents();
  }
  updateScore(true);
  if (!hidden) unlock();
  syncAmbience();
}
document.addEventListener("visibilitychange", () => setHidden(document.hidden));
window.addEventListener("pagehide", () => setHidden(true));
window.addEventListener("pageshow", () => setHidden(document.hidden));

export const gameAudio = {
  get enabled() { return enabled; },
  prepare(...cues) {
    if (allowed() && context) cues.forEach(cue => { if (FILES[cue]) bufferFor(cue); });
  },
  toggle() {
    enabled = !enabled;
    try { localStorage.setItem("wrath-sound-enabled", String(enabled)); } catch {}
    if (!enabled) {
      for (const key of [...voices.keys()]) stopVoice(key);
      silenceAccents();
    }
    else unlock();
    updateScore(true);
    syncAmbience();
  },
  scene(next, health = 20) {
    if (scene !== next) {
      weatherCue = "";
      if (next !== "ended") rubbleCount = 0;
      silenceAccents();
      for (const key of [...voices.keys()]) {
        // A final blow may trigger death and game-over in the same event stack.
        if (key === "click" || (next === "ended" &&
          (key.startsWith("rubble:") || ["reyathDeath", "playerDeath", "thunder", "shriek"].includes(key)))) continue;
        stopVoice(key);
      }
      activities.clear();
      hurtIndex = breathIndex = missedBreaths = 0;
    }
    scene = next;
    hp = health;
    updateScore(true);
    syncAmbience();
  },
  health(value) {
    hp = value;
    updateScore();
    syncAmbience();
  },
  weather(texture) {
    const next = texture === "rainy" || texture === "flooded" ? texture : "";
    if (next !== weatherCue) { stopVoice("weather"); weatherCue = next; }
    syncAmbience();
  },
  locationDestroyed() {
    if (!allowed() || scene !== "match" || !context || ++rubbleCount !== 1) return;
    // A single blast can ruin several tiles in the same frame. Let each tile
    // sound, but stagger and attenuate the pile-up. Never delay gameplay.
    queueMicrotask(() => {
      const count = rubbleCount;
      rubbleCount = 0;
      if (scene === "menu") return;
      for (let i = 0; i < count; i++) {
        playVoice("rubble:" + i, "rubble", MIX.effect / Math.sqrt(count), { delay: i * 0.045 });
      }
    });
  },
  activity(name, active) {
    if (active && liveReyath()) activities.add(name);
    else activities.delete(name);
    syncAmbience();
  },
  effect(cue, started) {
    if (!allowed() || !context) return;
    if (scene === "ended" && !["click", "gameOver", "playerDeath", "reyathDeath"].includes(cue)) return;
    if (scene === "menu" && !["click", "flip", "transition"].includes(cue)) return;
    if (cue === "hurt") {
      hurtIndex = hurtIndex % 3 + 1;
      playVoice("hurt", "hurt" + hurtIndex, MIX.effect);
    } else playVoice(cue, cue, MIX.effect, { started });
  },
  // Preserve the original synthetic UI accents where there is no replacement file.
  accent(name) {
    if (!allowed() || scene !== "match" || context?.state !== "running") return;
    const [from, to, duration, type] = {
      turn: [220, 440, 0.2, "sine"], weather: [240, 120, 0.5, "sine"],
      attack: [95, 42, 0.42, "sawtooth"]
    }[name];
    const source = context.createOscillator(), gain = context.createGain();
    const t = context.currentTime;
    source.type = type;
    source.frequency.setValueAtTime(from, t);
    source.frequency.exponentialRampToValueAtTime(to, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.028, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(gain); gain.connect(context.destination);
    accents.add(source);
    source.onended = () => { accents.delete(source); source.disconnect(); gain.disconnect(); };
    source.start(t); source.stop(t + duration);
  },
  stop: stopVoice
};
updateScore(true);
