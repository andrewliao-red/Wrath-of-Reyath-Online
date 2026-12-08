import * as THREE from "three";
import { MapControls } from "three/addons/controls/MapControls.js";
import { gameAudio, ARCHIVE_TRANSITION_LEAD_MS } from "./game-audio.js";

// Keep this patch after the project's existing theme and artist-tuned CSS.
const patchStyles = document.createElement("link");
patchStyles.rel = "stylesheet";
patchStyles.href = new URL("./priority-6-91.css", import.meta.url).href;
document.head.append(patchStyles);

// =====================================================
// ELEMENT SELECTION
// =====================================================

const deckRow = document.querySelector("#deck-row");
const boardViewport = document.querySelector("#board-viewport");
const boardCanvas = document.querySelector("#board-canvas");
const boardWebGL = document.querySelector("#board-webgl");
const boardStatus = document.querySelector("#board-status");
const zoomOutButton = document.querySelector("#zoom-out");
const zoomInButton = document.querySelector("#zoom-in");
const resetViewButton = document.querySelector("#reset-view");
const cameraFollowButton = document.querySelector(
  "#camera-follow-toggle"
);
const soundToggleButton = document.querySelector("#sound-toggle");
const zoomLevel = document.querySelector("#zoom-level");
const inventoryGrid = document.querySelector("#inventory-grid");
const inventoryResizer = document.querySelector("#inventory-resizer");
const dice = document.querySelector("#dice");
const diceStatus = document.querySelector("#dice-status");
const rollButton = document.querySelector("#roll-button");
const loadMessage = document.querySelector("#load-message");
const narrativeLayer = document.querySelector("#narrative-layer");
const narrativeContinueButton = document.querySelector(
  "#narrative-continue"
);
const gameSetupLayer = document.querySelector("#game-setup-layer");
const gameSetupTitle = document.querySelector("#game-setup-title");
const gameSetupDescription = document.querySelector(
  "#game-setup-description"
);
const playerCountControl = document.querySelector(
  ".player-count-control"
);
const playerCountDecreaseButton = document.querySelector(
  "#player-count-decrease"
);
const playerCountIncreaseButton = document.querySelector(
  "#player-count-increase"
);
const playerCountOutput = document.querySelector("#player-count-output");
const characterSelectionGrid = document.querySelector(
  "#character-selection-grid"
);
const gameSetupError = document.querySelector("#game-setup-error");
const startGameButton = document.querySelector("#start-game");
const turnPhaseLabel = document.querySelector("#turn-phase-label");
const remainingMovesLabel = document.querySelector("#remaining-moves");
const finishMovementButton = document.querySelector("#finish-movement");
const autoplayToggleButton = document.querySelector("#autoplay-toggle");
const characterAbilityButton = document.querySelector(
  "#character-ability"
);
const turnTransitionLayer = document.querySelector(
  "#turn-transition-layer"
);
const turnTransitionKicker = document.querySelector(
  "#turn-transition-kicker"
);
const turnTransitionTitle = document.querySelector(
  "#turn-transition-title"
);
const turnTransitionMessage = document.querySelector(
  "#turn-transition-message"
);
const reyathHealthFill = document.querySelector("#reyath-health-fill");
const reyathHealthValue = document.querySelector("#reyath-health-value");
const reyathStateValue = document.querySelector("#reyath-state-value");
const reyathHud = document.querySelector(".reyath-hud");
const boardEventLog = document.querySelector("#board-event-log");
const encounterLayer = document.querySelector("#encounter-layer");
const encounterKicker = document.querySelector("#encounter-kicker");
const encounterTitle = document.querySelector("#encounter-title");
const encounterContext = document.querySelector("#encounter-context");
const encounterDice = document.querySelector("#encounter-dice");
const encounterRoll = document.querySelector("#encounter-roll");
const encounterRollButton = document.querySelector(
  "#encounter-roll-button"
);
const encounterMessage = document.querySelector("#encounter-message");
const gameOverLayer = document.querySelector("#game-over-layer");
const gameOverKicker = document.querySelector("#game-over-kicker");
const gameOverTitle = document.querySelector("#game-over-title");
const gameOverMessage = document.querySelector("#game-over-message");
const restartGameButton = document.querySelector("#restart-game");
const tutorialLayer = document.querySelector("#tutorial-layer");
const tutorialPanel = document.querySelector("#tutorial-panel");
const tutorialProgress = document.querySelector("#tutorial-progress");
const tutorialTitle = document.querySelector("#tutorial-title");
const tutorialDescription = document.querySelector(
  "#tutorial-description"
);
const tutorialHint = document.querySelector("#tutorial-hint");
const tutorialContinueButton = document.querySelector(
  "#tutorial-continue"
);
const tutorialCompleteActions = document.querySelector(
  "#tutorial-complete-actions"
);
const tutorialStartMatchButton = document.querySelector(
  "#tutorial-start-match"
);
const tutorialRestartButton = document.querySelector(
  "#tutorial-restart"
);
const preGameHome = document.querySelector("#pre-game-home");
const archivePage = document.querySelector("#archive-page");
const aboutPage = document.querySelector("#about-page");
const homePlayButton = document.querySelector("#home-play");
const homeTutorialButton = document.querySelector("#home-tutorial");
const homeArchiveButton = document.querySelector("#home-archive");
const homeAboutButton = document.querySelector("#home-about");
const preGameBackButtons = document.querySelectorAll(
  "[data-pre-game-back]"
);
const archiveTabs = document.querySelectorAll("[data-archive-tab]");
const archivePanels = document.querySelectorAll("[data-archive-panel]");
const archiveCharacters = document.querySelector("#archive-characters");
const archiveDecks = document.querySelector("#archive-decks");
const archiveCardBrowser = document.querySelector(
  "#archive-card-browser"
);
const archiveLocations = document.querySelector("#archive-locations");
const archiveWeather = document.querySelector("#archive-weather");
const abilityLayer = document.querySelector("#ability-layer");
const abilityKicker = document.querySelector("#ability-kicker");
const abilityTitle = document.querySelector("#ability-title");
const abilityDescription = document.querySelector("#ability-description");
const abilityContent = document.querySelector("#ability-content");
const abilityTimingGame = document.querySelector("#ability-timing-game");
const abilityTimingCursor = document.querySelector(
  "#ability-timing-cursor"
);
const abilityTimingAction = document.querySelector(
  "#ability-timing-action"
);
const abilityCloseButton = document.querySelector("#ability-close");
const abilityResult = document.querySelector("#ability-result");

// =====================================================
// FALLBACK DATA
// =====================================================

const fallbackCardTexture = {
  source: "procedural",
  pattern: "linen",
  base: "#111111",
  line: "#353535",
  accent: "#737373",
  scale: 10
};

const DEFAULT_IDLE_FRAME_DURATION = 250;
const PROJECTED_LIGHTBOX_HOLD_DURATION = 3000;
const DEFAULT_REYATH_PRIORITY_LOCATION_IDS = [13, 4, 12];

const INVENTORY_UI_ROOT =
  "pictures-textures-assets/inventory/inventory-ui";
const INVENTORY_CHARACTER_UI_ROOT =
  "pictures-textures-assets/inventory/character-ui";
const INVENTORY_ICON_PATHS = {
  heart: `${INVENTORY_UI_ROOT}/heart-point.png`,
  armor: `${INVENTORY_UI_ROOT}/armor-point.png`,
  card: `${INVENTORY_UI_ROOT}/backpack-card-icon.png`,
  notice: `${INVENTORY_UI_ROOT}/effect-notice.png`
};
const CHARACTER_INVENTORY_ICONS = {
  "Baron Scorch": `${INVENTORY_CHARACTER_UI_ROOT}/baron-inventory.png`,
  "Elf Archer": `${INVENTORY_CHARACTER_UI_ROOT}/archer-inventory.png`,
  "Khaos Agent": `${INVENTORY_CHARACTER_UI_ROOT}/khaos-inventory.png`,
  "Jaune Knight": `${INVENTORY_CHARACTER_UI_ROOT}/knight-inventory.png`,
  "Harry Wizard": `${INVENTORY_CHARACTER_UI_ROOT}/wizard-inventory.png`
};
const CHARACTER_KITS = {
  "Baron Scorch": "baron",
  "Harry Wizard": "harry",
  "Elf Archer": "elf",
  "Khaos Agent": "khaos",
  "Jaune Knight": "knight"
};

const idleAnimationLibrary = {
  "baronscorch.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/baron-scorch-oc/idle-baron/baron-idle-1.png",
      "pictures-textures-assets/characters/baron-scorch-oc/idle-baron/baron-idle-2.png",
      "pictures-textures-assets/characters/baron-scorch-oc/idle-baron/baron-idle-3.png"
    ]
  },
  "elf-archer.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/elf-oc/idle-elf/elf-idle-1.png",
      "pictures-textures-assets/characters/elf-oc/idle-elf/elf-idle-2.png",
      "pictures-textures-assets/characters/elf-oc/idle-elf/elf-idle-3.png"
    ]
  },
  "harrywizard.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/hari-wizard-oc/idle-hari/wizard-idle-1.png",
      "pictures-textures-assets/characters/hari-wizard-oc/idle-hari/wizard-idle-2.png",
      "pictures-textures-assets/characters/hari-wizard-oc/idle-hari/wizard-idle-3.png"
    ]
  },
  "noobsaibot.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/khaos-agent-oc/idle-khaos/noob-idle-1.png",
      "pictures-textures-assets/characters/khaos-agent-oc/idle-khaos/noob-idle-2.png",
      "pictures-textures-assets/characters/khaos-agent-oc/idle-khaos/noob-idle-3.png"
    ]
  },
  "jauneknight.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/knight-oc/idle-knight/knight-idle-1.png",
      "pictures-textures-assets/characters/knight-oc/idle-knight/knight-idle-2.png",
      "pictures-textures-assets/characters/knight-oc/idle-knight/knight-idle-3.png",
      "pictures-textures-assets/characters/knight-oc/idle-knight/knight-idle04.png"
    ]
  },
  "reyath.png": {
    frameDuration: DEFAULT_IDLE_FRAME_DURATION,
    frames: [
      "pictures-textures-assets/characters/reyath/idle-reyath/reyath-1.png",
      "pictures-textures-assets/characters/reyath/idle-reyath/reyath-2.png",
      "pictures-textures-assets/characters/reyath/idle-reyath/reyath-3.png",
      "pictures-textures-assets/characters/reyath/idle-reyath/reyath-4.png",
      "pictures-textures-assets/characters/reyath/idle-reyath/reyath-5.png"
    ]
  }
};

/*
  Per-character display scale defaults.

  Any player can override this value by adding a positive `scale` number to
  their entry in assets.json. The filename fallback keeps the Knight slightly
  larger even if the scale property is omitted from the JSON data.
*/
const defaultCharacterScales = {
  "jauneknight.png": 1.2
};

function getSpriteFileName(spritePath = "") {
  return spritePath.split("/").pop()?.toLowerCase() ?? "";
}

function getCharacterScale(playerData = {}) {
  const configuredScale = Number(playerData.scale);

  if (Number.isFinite(configuredScale) && configuredScale > 0) {
    return configuredScale;
  }

  return defaultCharacterScales[
    getSpriteFileName(playerData.sprite)
  ] ?? 1;
}

function getIdleAnimationConfig(spriteData = {}) {
  const configuredAnimation =
    spriteData.animations?.idle ?? spriteData.idleAnimation;
  const fallbackAnimation =
    idleAnimationLibrary[getSpriteFileName(spriteData.sprite)];
  const animation = configuredAnimation ?? fallbackAnimation;

  if (!animation || !Array.isArray(animation.frames)) return null;

  const frames = animation.frames.filter(
    (framePath) => typeof framePath === "string" && framePath.length > 0
  );

  if (frames.length === 0) return null;

  return {
    frameDuration: Math.max(
      100,
      Number(animation.frameDuration) || DEFAULT_IDLE_FRAME_DURATION
    ),
    frames
  };
}

// =====================================================
// PRIORITY 6.36 — PRE-GAME HOME, ARCHIVE + ABOUT
// =====================================================

const archiveAnimationTimers = new Set();

// Enhance real buttons only after their idle PNG loads. Missing artwork leaves
// the native text, focus behavior and game actions intact.
const buttonArtFiles = new Map();
const boundButtonArt = new WeakMap();

// First use the spellings in the artwork folder; also accept the shorter
// ui/player-select path and the alternate add-pressed filename.
const playerSelectArt = {
  add: { idle: ["add-idle.png"], pressed: ["add-pressed-1.png", "add-pressed.png"] },
  subtract: { idle: ["subtract-idle.png"], pressed: ["subtract-pressed.png"] },
  "continue-tutorial": {
    idle: ["startdattutorial-buttonidle.png"], hover: ["startdattutorial-buttonhover.png"]
  },
  "count-1": { idle: ["1player-buttonidle.png"] },
  "count-2": { idle: ["2players-buttonidle.png"] },
  "count-3": { idle: ["3players-buttonidle.png"] },
  "count-4": { idle: ["4players-buttonidle.png"] }
};

function loadArtFile(path) {
  if (!buttonArtFiles.has(path)) {
    buttonArtFiles.set(path, new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve({
        url: `url("${image.src}")`,
        ratio: image.naturalWidth / image.naturalHeight
      });
      image.onerror = () => resolve(null);
      image.src = path;
    }));
  }
  return buttonArtFiles.get(path);
}

async function loadButtonArt(key, state) {
  if (Object.hasOwn(playerSelectArt, key)) {
    for (const dir of ["ui/buttons/player-select", "ui/player-select"]) {
      for (const file of playerSelectArt[key][state]) {
        const art = await loadArtFile(`pictures-textures-assets/${dir}/${file}`);
        if (art) return art;
      }
    }
    return null;
  }
  const stem = key === "about" && state === "pressed" ? "aboutbutton" : key;
  return loadArtFile(`pictures-textures-assets/ui/buttons/${state}/${stem}-${state}.png`);
}

function setButtonArt(button, key) {
  if (boundButtonArt.get(button) === key) return;
  boundButtonArt.set(button, key);
  button.dataset.buttonArt = key;
  button.removeAttribute("data-art-ready");
  button.style.removeProperty("--art-pressed");
  button.style.removeProperty("--art-hover");
  const states = Object.hasOwn(playerSelectArt, key)
    ? Object.keys(playerSelectArt[key]) : ["idle", "pressed"];
  for (const state of states) {
    loadButtonArt(key, state).then((art) => {
      // The setup button can switch between match and tutorial while loading.
      if (!art || boundButtonArt.get(button) !== key) return;
      button.style.setProperty(`--art-${state}`, art.url);
      if (state === "idle") {
        button.style.setProperty("--art-ratio", String(art.ratio));
        button.setAttribute("data-art-ready", "");
      }
    });
  }
}

function setPreGamePage(pageName = "home") {
  cancelArchiveTransition();
  const pages = {
    home: preGameHome,
    archive: archivePage,
    about: aboutPage
  };

  Object.values(pages).forEach((page) => {
    if (page) page.hidden = true;
  });

  const nextPage = pages[pageName] ?? preGameHome;
  if (!nextPage) return;
  if (pageName === "archive") gameAudio.prepare("transition", "flip");

  nextPage.hidden = false;
  nextPage.scrollTop = 0;

  if (pageName === "home") {
    window.setTimeout(() => homePlayButton?.focus(), 0);
  } else {
    window.setTimeout(
      () => nextPage.querySelector("button")?.focus(),
      0
    );
  }
}

function enterGameFromHome() {
  tutorialRequested = false;
  configureSetupExperience();
  [preGameHome, archivePage, aboutPage].forEach((page) => {
    if (page) page.hidden = true;
  });
  narrativeLayer.hidden = false;
  narrativeContinueButton?.focus();

  requestAnimationFrame(() => {
    resizeThreeBoard();
    resizeDiceRenderer();
  });
}

function enterTutorialFromHome() {
  tutorialRequested = true;
  setupPlayerCount = 1;
  setupControlSelections = ["human"];
  configureSetupExperience();
  renderCharacterSelection();

  [preGameHome, archivePage, aboutPage].forEach((page) => {
    if (page) page.hidden = true;
  });
  narrativeLayer.hidden = true;
  gameSetupLayer.hidden = false;
  startGameButton?.focus();

  requestAnimationFrame(() => {
    resizeThreeBoard();
    resizeDiceRenderer();
  });
}

function configureSetupExperience() {
  if (gameSetupTitle) {
    gameSetupTitle.textContent = tutorialRequested
      ? "Choose your tutorial character"
      : "Choose your players";
  }
  if (gameSetupDescription) {
    gameSetupDescription.textContent = tutorialRequested
      ? "Choose one character for a guided practice round. Tutorial progress will not carry into a match."
      : "Select 1–4 characters. Mark each character as Player or Bot before starting.";
  }
  if (playerCountControl) {
    playerCountControl.hidden = tutorialRequested;
  }
  if (startGameButton) {
    startGameButton.textContent = tutorialRequested
      ? "Start tutorial"
      : "Start game";
    setButtonArt(startGameButton, tutorialRequested ? "tutorial" : "startgame");
  }
}

let archiveTimer = null, pendingArchiveTab = null;
function cancelArchiveTransition() {
  window.clearTimeout(archiveTimer);
  archiveTimer = null;
  pendingArchiveTab = null;
  gameAudio.stop("transition");
}

function requestArchiveTab(tab) {
  const name = tab.dataset.archiveTab;
  if (name === pendingArchiveTab) return;
  cancelArchiveTransition();
  if (tab.getAttribute("aria-pressed") === "true") return;
  if (!gameAudio.enabled) { setArchiveTab(name); return; }
  pendingArchiveTab = name;
  let started = false;
  const commit = () => {
    if (!started) gameAudio.stop("transition");
    pendingArchiveTab = null;
    archiveTimer = null;
    if (!archivePage.hidden) setArchiveTab(name);
  };
  // Even a missing/blocked file must never strand the user on a tab.
  archiveTimer = window.setTimeout(commit, ARCHIVE_TRANSITION_LEAD_MS);
  gameAudio.effect("transition", () => {
    if (pendingArchiveTab !== name) return;
    started = true;
    window.clearTimeout(archiveTimer);
    archiveTimer = window.setTimeout(commit, ARCHIVE_TRANSITION_LEAD_MS);
  });
}

function setArchiveTab(tabName = "characters") {
  archiveTabs.forEach((tab) => {
    const isActive = tab.dataset.archiveTab === tabName;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });

  archivePanels.forEach((panel) => {
    const isActive = panel.dataset.archivePanel === tabName;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });
}

function createArchiveImage(source, altText, className = "") {
  const image = document.createElement("img");
  image.src = source ?? "";
  image.alt = altText;
  if (className) image.className = className;
  image.loading = "lazy";
  return image;
}

function animateArchivePortrait(image, spriteData = {}) {
  const animation = getIdleAnimationConfig(spriteData);

  if (!animation) {
    image.src = spriteData.sprite ?? "";
    return;
  }

  let frameIndex = 0;
  image.src = animation.frames[frameIndex];

  const timer = window.setInterval(() => {
    frameIndex = (frameIndex + 1) % animation.frames.length;
    image.src = animation.frames[frameIndex];
  }, animation.frameDuration);

  archiveAnimationTimers.add(timer);
}

function renderArchiveCharacters(data) {
  if (!archiveCharacters) return;

  archiveAnimationTimers.forEach((timer) => window.clearInterval(timer));
  archiveAnimationTimers.clear();
  archiveCharacters.replaceChildren();

  const roster = [
    ...(data.players ?? []).map((player) => ({
      ...player,
      archiveType: "Playable character"
    })),
    {
      ...(data.reyath ?? {}),
      characterName: data.reyath?.name ?? "Reyath",
      archiveType: "The pursuing entity",
      isReyath: true
    }
  ];

  roster.forEach((character) => {
    const card = document.createElement("article");
    card.className = "archive-character-card";

    const portrait = document.createElement("div");
    portrait.className = "archive-character-portrait";

    if (character.isReyath && character.magicCircle?.sprite) {
      const circle = createArchiveImage(
        character.magicCircle.sprite,
        "",
        "archive-magic-circle"
      );
      circle.setAttribute("aria-hidden", "true");
      portrait.append(circle);
    }

    const image = createArchiveImage(
      character.sprite,
      `${character.characterName ?? character.name} animated portrait`
    );
    image.addEventListener("error", () => {
      if (image.src.endsWith(character.sprite ?? "")) return;
      image.src = character.sprite ?? "";
    });
    animateArchivePortrait(image, character);
    portrait.append(image);

    const copy = document.createElement("div");
    copy.className = "archive-character-copy";
    const type = document.createElement("small");
    type.textContent = character.archiveType;
    const name = document.createElement("h3");
    name.textContent = character.characterName ?? character.name;
    copy.append(type, name);

    card.append(portrait, copy);
    archiveCharacters.append(card);
  });
}

function getArchiveCardEffects(data, deck, cardData) {
  return data?.rules?.priority2?.cardEffects?.[deck.id]?.[cardData.id]
    ?? cardData.effects
    ?? [];
}

function describeArchiveCardEffect(effect = {}) {
  const amount = Number(effect.amount) || 0;
  const turns = Number(effect.durationTurns) || 0;
  const turnLabel = (turns || 1) === 1 ? "turn" : "turns";
  const moveLabel = Math.abs(amount) === 1 ? "tile move" : "tile moves";

  switch (effect.type) {
    case "health":
      return amount >= 0
        ? `Restore ${amount} health (up to the player's maximum).`
        : `Lose ${Math.abs(amount)} health.`;
    case "armor":
      return amount >= 0
        ? `Gain ${amount} armor point${amount === 1 ? "" : "s"}.`
        : `Lose ${Math.abs(amount)} armor point${Math.abs(amount) === 1 ? "" : "s"}.`;
    case "set-armor":
      return `Set the affected player's armor to ${amount}.`;
    case "player-movement":
      return `Grant the player ${amount} immediate ${moveLabel}.`;
    case "movement":
      return effect.target === "reyath"
        ? `Grant Reyath ${amount} immediate ${moveLabel}.`
        : `Grant the player ${amount} immediate ${moveLabel}.`;
    case "reyath-movement":
      return `Grant Reyath ${amount} immediate ${moveLabel}.`;
    case "movement-multiplier":
      return `${amount}× movement for ${turns || 1} ${turnLabel}${effect.starts === "next" ? ", starting next turn" : ""}.`;
    case "bonus-roll-movement":
      return `Roll ${effect.successRolls?.join(" or ") ?? "the required result"} to gain ${amount} extra ${moveLabel}.`;
    case "hearing-damage":
      return `Deal ${amount} hearing damage unless the defensive roll succeeds.`;
    case "notice":
      return `${amount >= 0 ? "Gain" : "Lose"} ${Math.abs(amount)} Reyath notice point${Math.abs(amount) === 1 ? "" : "s"}.`;
    case "status":
      if (effect.status === "damage-boost") {
        return `Gain a +${amount} one-use damage buff for up to ${turns} ${turnLabel}.`;
      }
      return `Apply ${formatArchiveName(effect.status ?? "status")} for ${turns || 1} ${turnLabel}.`;
    case "inventory-slots":
      return `Increase inventory capacity by ${amount} card slot${amount === 1 ? "" : "s"}.`;
    case "perk":
      return `Unlock perk: ${formatArchiveName(effect.perk ?? "unknown perk")}.`;
    case "reyath-stun":
      return `Reyath loses its next ${turns || 1} turn${turns === 1 ? "" : "s"}.`;
    case "set-weather":
      return `Change the active weather to ${formatArchiveName(effect.weather ?? "normal")}.`;
    case "strong-winds":
      return "Move every player to the opposite side of the road.";
    case "skip-turns":
      return `The player cannot move for the next ${amount} turn${amount === 1 ? "" : "s"}.`;
    case "block-draw":
      return `Discard the next draw from ${effect.decks?.map(formatArchiveName).join(" or ") ?? "the listed deck"}.`;
    case "draw-card":
      return `Immediately draw a card from ${formatArchiveName(effect.deck ?? "another deck")}.`;
    case "monster-teleport":
      return `Teleport Reyath to the ${formatArchiveName(effect.destination ?? "target location")}.`;
    case "reyath-movement-mode":
      return `Set Reyath movement behavior to ${formatArchiveName(effect.mode ?? "hunt")}.`;
    case "reyath-attack": {
      const dodge = effect.dodgeThreshold
        ? ` Players roll ${effect.dodgeThreshold} or higher to dodge.`
        : "";
      return `Attack the ${formatArchiveName(effect.pattern ?? "target area")} for ${Number(effect.damage) || 0} damage.${dodge}`;
    }
    case "destroy-reyath-location":
      return "Attempt to demolish Reyath's current location tile; a protected Hollow is saved for last.";
    default:
      return `${formatArchiveName(effect.type ?? "card effect")} is resolved by the game.`;
  }
}

function getArchiveDeckAccent(deckNumber) {
  return ({
    1: "var(--healing)",
    2: "var(--armor)",
    3: "var(--weather)",
    4: "var(--health)",
    5: "var(--tutorial)",
    6: "var(--reyath)"
  })[Number(deckNumber)] ?? "var(--gold)";
}

function renderArchiveDeckCards(deck, data) {
  if (!archiveCardBrowser) return;
  if (archiveDecks?.querySelector(".archive-deck.is-active")?.dataset.deckId !== deck.id) {
    gameAudio.effect("flip");
  }

  archiveDecks?.querySelectorAll(".archive-deck").forEach((button) => {
    button.classList.toggle(
      "is-active",
      button.dataset.deckId === deck.id
    );
  });

  archiveCardBrowser.replaceChildren();

  const header = document.createElement("header");
  const title = document.createElement("h3");
  title.textContent = `Deck ${deck.code} — ${deck.name}`;
  const count = document.createElement("span");
  count.textContent = `${deck.cards?.length ?? 0} cards`;
  header.append(title, count);

  const grid = document.createElement("div");
  grid.className = "archive-card-grid";

  (deck.cards ?? []).forEach((cardData) => {
    const entry = document.createElement("article");
    entry.className = "archive-card-entry";
    entry.tabIndex = 0;
    entry.style.setProperty(
      "--archive-card-accent",
      getArchiveDeckAccent(deck.number)
    );
    const imageStage = document.createElement("div");
    imageStage.className = "archive-card-image-stage";
    const image = createArchiveImage(
      `${deck.folder}/${cardData.file}`,
      `${cardData.name} card`
    );
    image.style.transform = `rotate(${Number(deck.faceRotation) || 0}deg)`;
    const name = document.createElement("strong");
    name.textContent = cardData.name;

    const tooltip = document.createElement("aside");
    const tooltipId = `archive-${deck.id}-${cardData.id}-tooltip`;
    tooltip.id = tooltipId;
    tooltip.className = "archive-card-tooltip";
    tooltip.setAttribute("role", "tooltip");
    entry.setAttribute("aria-describedby", tooltipId);

    const tooltipKicker = document.createElement("small");
    tooltipKicker.textContent = `Deck ${deck.code} · ${deck.name}`;
    const tooltipTitle = document.createElement("b");
    tooltipTitle.textContent = cardData.name;
    const effectList = document.createElement("ul");
    const effects = getArchiveCardEffects(data, deck, cardData);
    effects.forEach((effect) => {
      const item = document.createElement("li");
      item.textContent = describeArchiveCardEffect(effect);
      effectList.append(item);
    });

    if (effects.length === 0) {
      const item = document.createElement("li");
      item.textContent = "No immediate gameplay effect is configured.";
      effectList.append(item);
    }

    const resolution = document.createElement("em");
    resolution.textContent =
      Number(deck.number) === 4 || deck.resolution === "automatic" || deck.storable === false
        ? "Resolves automatically · cannot be stored"
        : "May be used immediately or stored";
    tooltip.append(tooltipKicker, tooltipTitle, effectList, resolution);
    imageStage.append(image);
    entry.append(imageStage, name, tooltip);
    grid.append(entry);
  });

  archiveCardBrowser.append(header, grid);
}

function renderArchiveDecks(data) {
  if (!archiveDecks || !archiveCardBrowser) return;
  archiveDecks.replaceChildren();
  archiveCardBrowser.innerHTML =
    "<p>Select one of the numbered decks above.</p>";

  (data.decks ?? []).forEach((deck) => {
    const button = document.createElement("button");
    button.className = "archive-deck";
    button.type = "button";
    button.dataset.deckId = deck.id;
    button.setAttribute(
      "aria-label",
      `Open Deck ${deck.code}: ${deck.name}`
    );

    const image = createArchiveImage(
      deck.backImage,
      `Number side for Deck ${deck.code}`
    );
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = `Deck ${deck.code}`;
    const category = document.createElement("small");
    category.textContent = deck.name;
    copy.append(name, category);
    button.append(image, copy);
    button.addEventListener("click", () => renderArchiveDeckCards(deck, data));
    archiveDecks.append(button);
  });
}

function renderArchiveLocations(data) {
  if (!archiveLocations) return;
  archiveLocations.replaceChildren();

  const textureLibrary = data.textures?.board?.locations ?? {};
  (data.board?.locations ?? []).forEach((location) => {
    const texture = textureLibrary[location.texture] ?? {};
    const entry = document.createElement("article");
    entry.className = "archive-tile-entry";
    const image = createArchiveImage(
      texture.url,
      `${location.name} location tile`
    );
    const name = document.createElement("strong");
    name.textContent = location.name;
    entry.append(image, name);
    archiveLocations.append(entry);
  });
}

function formatArchiveName(value = "") {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function renderArchiveWeather(data) {
  if (!archiveWeather) return;
  archiveWeather.replaceChildren();

  const weatherStates = data.textures?.board?.weatherStates ?? {};
  Object.entries(weatherStates).forEach(([stateName, texture]) => {
    const entry = document.createElement("article");
    entry.className = "archive-tile-entry";
    const image = createArchiveImage(
      texture.url,
      `${formatArchiveName(stateName)} weather road tile`
    );
    const name = document.createElement("strong");
    name.textContent = formatArchiveName(stateName);
    entry.append(image, name);
    archiveWeather.append(entry);
  });
}

function renderPreGameArchive(data) {
  renderArchiveCharacters(data);
  renderArchiveDecks(data);
  renderArchiveLocations(data);
  renderArchiveWeather(data);
  setArchiveTab("characters");
}

function preparePixelArtTexture(texture) {
  if (!texture) return texture;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

function loadIdleAnimationFrames(sprite, spriteData = {}) {
  const animation = getIdleAnimationConfig(spriteData);

  sprite.userData.defaultTexture = sprite.material.map;
  sprite.userData.idleFrameDuration =
    animation?.frameDuration ?? DEFAULT_IDLE_FRAME_DURATION;
  sprite.userData.idleAnimationStartedAt = performance.now();
  sprite.userData.idleFrameTextures = animation
    ? new Array(animation.frames.length).fill(null)
    : [];

  if (!animation) return;

  const loader = new THREE.TextureLoader();

  animation.frames.forEach((framePath, frameIndex) => {
    loader.load(
      framePath,
      (loadedTexture) => {
        preparePixelArtTexture(loadedTexture);
        sprite.userData.idleFrameTextures[frameIndex] = loadedTexture;
      },
      undefined,
      () => {
        console.warn(
          `${sprite.name} idle frame could not be loaded: ${framePath}`
        );
      }
    );
  });
}

function setSpriteTexture(sprite, texture) {
  if (!sprite?.material || !texture || sprite.material.map === texture) {
    return;
  }

  sprite.material.map = texture;
  sprite.material.needsUpdate = true;
}

function updateIdleFrameTexture(sprite, time, shouldAnimate) {
  const defaultTexture = sprite?.userData.defaultTexture;
  const frameTextures = sprite?.userData.idleFrameTextures ?? [];

  if (!shouldAnimate || frameTextures.length === 0) {
    setSpriteTexture(sprite, defaultTexture);
    return;
  }

  const elapsed = Math.max(
    0,
    time - (sprite.userData.idleAnimationStartedAt ?? 0)
  );
  const frameDuration =
    sprite.userData.idleFrameDuration ?? DEFAULT_IDLE_FRAME_DURATION;
  const frameIndex =
    Math.floor(elapsed / frameDuration) % frameTextures.length;

  // A frame that is still loading falls back to the original sprite image.
  setSpriteTexture(sprite, frameTextures[frameIndex] ?? defaultTexture);
}

const fallbackData = {
  gameTitle: "Wrath of Reyath",
  textures: {
    cards: {
      food: { ...fallbackCardTexture, pattern: "linen" },
      armor: { ...fallbackCardTexture, pattern: "diagonal" },
      weather: { ...fallbackCardTexture, pattern: "waves" },
      unluckiness: { ...fallbackCardTexture, pattern: "crosshatch" },
      noise: { ...fallbackCardTexture, pattern: "signal" },
      monster: { ...fallbackCardTexture, pattern: "scales" }
    },
    board: {
      location: {
        source: "procedural",
        pattern: "stone",
        base: "#111111",
        line: "#353535",
        accent: "#555555",
        repeat: [2.2, 1.4],
        roughness: 0.92,
        metalness: 0.04
      },
      weather: {
        source: "procedural",
        pattern: "etched-stone",
        base: "#222222",
        line: "#505050",
        accent: "#777777",
        repeat: [5, 1.2],
        roughness: 0.84,
        metalness: 0.06
      },
      base: {
        source: "procedural",
        pattern: "wood",
        base: "#070707",
        line: "#262626",
        accent: "#414141",
        repeat: [3.5, 2.6],
        roughness: 0.96,
        metalness: 0.02
      }
    },
    ui: {}
  },
  decks: [
    { id: "food", name: "Food", code: "FD", texture: "food" },
    { id: "armor", name: "Clothing + Armor", code: "AR", texture: "armor" },
    { id: "weather", name: "Weather", code: "WT", texture: "weather" },
    { id: "unluckiness", name: "Unluckiness", code: "UL", texture: "unluckiness" },
    { id: "noise", name: "Noise", code: "NS", texture: "noise" },
    { id: "monster", name: "Monster", code: "MN", texture: "monster" }
  ],
  board: {
    columns: 4,
    rows: 4,
    weatherLabel: "Current Weather"
  },
  dice: {
    size: 1.6,
    textures: {},
    animation: {
      gravity: -22,
      launchVelocity: 9,
      horizontalVelocity: 1.4,
      restitution: 0.56,
      bounceCount: 3,
      rotationSpeed: 11,
      settleDuration: 450
    }
  },
  players: [
    {
      id: 1,
      name: "Player 1",
      characterName: "Baron Scorch",
      sprite: "pictures-textures-assets/characters/baron-scorch-oc/BaronScorch.png",
      startPosition: { column: 0, row: 4 }
    },
    {
      id: 2,
      name: "Player 2",
      characterName: "Harry Wizard",
      sprite: "pictures-textures-assets/characters/hari-wizard-oc/HarryWizard.png",
      startPosition: { column: 0, row: 4 }
    },
    {
      id: 3,
      name: "Player 3",
      characterName: "Elf Archer",
      sprite: "pictures-textures-assets/characters/elf-oc/Elf-Archer.png",
      startPosition: { column: 0, row: 4 }
    },
    {
      id: 4,
      name: "Player 4",
      characterName: "Khaos Agent",
      sprite: "pictures-textures-assets/characters/khaos-agent-oc/NoobSaibot.png",
      startPosition: { column: 0, row: 4 }
    },
    {
      id: 5,
      name: "Player 5",
      characterName: "Jaune Knight",
      sprite: "pictures-textures-assets/characters/knight-oc/JauneKnight.png",
      scale: 1.2,
      startPosition: { column: 0, row: 4 }
    }
  ],
  reyath: {
    name: "Reyath",
    sprite: "pictures-textures-assets/characters/reyath/reyath.png",
    magicCircle: {
      sprite: "pictures-textures-assets/characters/reyath/magic-circle.png",
      scale: 0.65,
      rotationDuration: 7500
    },
    startPosition: {
      column: 3,
      row: 4
    },
    scale: 2
  }
};

// =====================================================
// GAME STATE
// =====================================================

let activePlayer = 1;
let loadedGameData = fallbackData;
let currentRound = 1;
let turnPhase = "loading";
let turnTransitioning = false;
let reyathActionInProgress = false;
let queuedReyathMovement = 0;
let queuedReyathAttacks = [];
let reyathMovementMode = "nearest-player";
let reyathPatrolDirection = -1;
let currentReyathIntent = "hunt";
let reyathIntentBag = [];
let strongWindsNextEligibleRound = 1;
let reyathReforming = false;
let pendingTurnCompletion = false;
let gameStarted = false;
let tutorialRequested = false;
let gameOver = false;
let encounterFeedbackActive = false;
let encounterSequenceActive = false;
let encounterSequencePromise = Promise.resolve();
let activeReyathCard = null;
let setupPlayerCount = 4;
let characterRoster = [];
let setupCharacterSelections = [];
let setupControlSelections = [];
let inventoryResizeStartY = 0;
let inventoryResizeStartHeight = 0;
let inventoryPanelHeight = 190;
let currentReyathHealth = 20;
let currentReyathMaxHealth = 20;
let autoplayEnabled = false;
let automationRunId = 0;
let automatedMovementRunning = false;
let tutorialCompletionResolver = null;
const tutorialState = {
  active: false,
  playerId: null,
  step: "inactive",
  firstMoveCompleted: false,
  awaitingContinue: false,
  pendingAction: null
};
const defeatedPlayerIds = new Set();
const reducedMotionQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);
let abilityTimingAnimationFrame = 0;
let abilityTimingStartedAt = 0;
let abilityTimingResolver = null;
const characterAbilityState = new Map();

// Priority 5 uses a second Three.js dice renderer inside the combat
// lightbox. It shares the same textures and result orientation as the
// board dice, but owns an independent animation state.
let encounterDiceRenderer = null;
let encounterDiceScene = null;
let encounterDiceCamera = null;
let encounterDiceMesh = null;
let encounterDiceFloor = null;
let encounterDiceResizeObserver = null;
let encounterDiceAnimationFrame = 0;
let encounterRollRequest = null;

// =====================================================
// THREE.JS DICE STATE
// =====================================================

const DEFAULT_DICE_CONFIG = {
  size: 1.6,
  textures: {},
  animation: {
    gravity: -22,
    launchVelocity: 9,
    horizontalVelocity: 1.4,
    restitution: 0.56,
    bounceCount: 3,
    rotationSpeed: 11,
    settleDuration: 450
  }
};

let diceRenderer = null;
let diceScene = null;
let diceCamera = null;
let diceMesh = null;
let diceFloor = null;
let diceResizeObserver = null;
let diceConfig = DEFAULT_DICE_CONFIG;
let diceState = "loading";
let diceResult = 1;
let diceBounceCounter = 0;
let diceLastFrameTime = 0;
let diceRollStartTime = 0;
let diceSettleStartTime = 0;

const diceVelocity = new THREE.Vector3();
const diceAngularVelocity = new THREE.Vector3();
const diceSettleStartPosition = new THREE.Vector3();
const diceSettleEndPosition = new THREE.Vector3();
const diceSettleStartQuaternion = new THREE.Quaternion();
const diceTargetQuaternion = new THREE.Quaternion();

// =====================================================
// THREE.JS BOARD SETTINGS
// =====================================================

const TILE_WIDTH = 5;
const TILE_DEPTH = 3.25;
const TILE_HEIGHT = 0.34;
const TILE_GAP = 0.28;
const BASE_HEIGHT = 0.34;

const CAMERA_FOV = 32;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 200;
const CAMERA_START_POSITION = new THREE.Vector3(0, 26, 27);
const CAMERA_FOLLOW_DURATION = 620;
const MAX_CAMERA_ZOOM_PERCENT = 300;
const MIN_CAMERA_DISTANCE =
  CAMERA_START_POSITION.length() / (MAX_CAMERA_ZOOM_PERCENT / 100);
const MAX_CAMERA_DISTANCE = 65;
const ZOOM_FACTOR = 0.85;
const PAN_STEP = 1.2;
const GIZMO_MIN_SIZE = 76;
const GIZMO_MAX_SIZE = 112;
const GIZMO_MARGIN = 12;

let renderer;
let scene;
let camera;
let controls;
let cameraFollowEnabled = true;
let cameraFollowSuspended = false;
let cameraFollowAnimationId = 0;
let boardGroup;
let weatherRoadTile = null;
let weatherTextureStates = {};
let hoveredTile = null;
let gizmoScene;
let gizmoCamera;
let defaultCameraDistance = CAMERA_START_POSITION.length();

const interactiveTiles = [];
const locationTilesById = new Map();
const locationTilesByCoordinate = new Map();
const destroyedLocationIds = new Set();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

// =====================================================
// PLAYER SPRITE SETTINGS
// =====================================================

const PLAYER_SPRITE_HEIGHT = 2.2; // controls sprite size
const PLAYER_MOVE_DURATION = reducedMotionQuery.matches ? 1 : 280;
const PLAYER_JUMP_HEIGHT = reducedMotionQuery.matches ? 0 : 1.1;

let playerSprite = null;
let reyathSprite = null;
let reyathMagicCircleSprite = null;
let playerMoving = false;
let activePlayerMovement = 0;
let reyathState = "dormant";

let playerPosition = {
  column: 0,
  row: 4
};

const playerSprites = new Map();
const playerGainEffects = new Map();
const gainIcons = new Map();
let gainHaloMap = null;
const playerPositions = new Map();
const playerMovementBudgets = new Map();

const reyathPosition = {
  column: 3,
  row: 0
};

const reyathHollowPosition = {
  column: 3,
  row: 0
};

const boardMovementPoints = new Map();

// =====================================================
// DATA LOADING
// =====================================================

async function loadGameData() {
  try {
    const response = await fetch("assets.json");

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn(
      "assets.json could not be loaded. Using fallback layout data.",
      error
    );

    loadMessage.hidden = false;
    loadMessage.textContent =
      "Preview note: fallback data is active. Run the project through a local server to load assets.json.";

    return fallbackData;
  }
}

// =====================================================
// DECKS
// =====================================================

function createCardBackground(texture = fallbackCardTexture) {
  const base = texture.base ?? "#111111";
  const line = texture.line ?? "#353535";
  const accent = texture.accent ?? "#737373";
  const scale = Math.max(4, Number(texture.scale) || 10);

  if (texture.source === "image" && texture.url) {
    return {
      color: base,
      image: `url("${texture.url}")`,
      size: "cover"
    };
  }

  const patterns = {
    linen: {
      image: `
        repeating-linear-gradient(
          0deg,
          transparent 0 ${scale - 1}px,
          ${line} ${scale - 1}px ${scale}px
        ),
        repeating-linear-gradient(
          90deg,
          transparent 0 ${scale - 1}px,
          ${line} ${scale - 1}px ${scale}px
        )
      `,
      size: `${scale}px ${scale}px`
    },
    diagonal: {
      image: `repeating-linear-gradient(
        135deg,
        transparent 0 ${scale}px,
        ${line} ${scale}px ${scale + 2}px,
        transparent ${scale + 2}px ${scale * 2}px
      )`,
      size: `${scale * 2}px ${scale * 2}px`
    },
    waves: {
      image: `repeating-radial-gradient(
        ellipse at 50% -10%,
        transparent 0 ${scale}px,
        ${line} ${scale}px ${scale + 2}px,
        transparent ${scale + 2}px ${scale * 2}px
      )`,
      size: `${scale * 2}px ${scale * 2}px`
    },
    crosshatch: {
      image: `
        repeating-linear-gradient(
          45deg,
          transparent 0 ${scale}px,
          ${line} ${scale}px ${scale + 1}px
        ),
        repeating-linear-gradient(
          -45deg,
          transparent 0 ${scale}px,
          ${accent} ${scale}px ${scale + 1}px
        )
      `,
      size: `${scale * 2}px ${scale * 2}px`
    },
    signal: {
      image: `
        repeating-linear-gradient(
          90deg,
          transparent 0 ${scale - 2}px,
          ${line} ${scale - 2}px ${scale}px
        ),
        linear-gradient(
          180deg,
          transparent 44%,
          ${accent} 47% 53%,
          transparent 56%
        )
      `,
      size: `${scale}px ${scale}px, 100% 100%`
    },
    scales: {
      image: `
        radial-gradient(
          circle at 50% 100%,
          transparent 0 45%,
          ${line} 47% 52%,
          transparent 54%
        )
      `,
      size: `${scale}px ${scale}px`
    }
  };

  return {
    color: base,
    ...(patterns[texture.pattern] ?? patterns.linen)
  };
}

function renderDecks(decks, cardTextures = {}) {
  deckRow.replaceChildren();

  decks.forEach((deck) => {
    const card = document.createElement("article");
    const texture = cardTextures[deck.texture] ?? fallbackCardTexture;
    const background = createCardBackground(texture);

    card.className = "deck-card";
    card.dataset.deck = deck.id;
    card.dataset.texture = deck.texture ?? "default";
    card.setAttribute("role", "img");
    card.setAttribute(
      "aria-label",
      `${deck.name}, Deck ${deck.code}`
    );
    card.style.setProperty("--deck-base", background.color);
    card.style.setProperty(
      "--deck-texture",
      deck.backImage
        ? `url("${deck.backImage}")`
        : background.image
    );
    card.style.setProperty(
      "--deck-texture-size",
      deck.backImage ? "cover" : background.size
    );
    deckRow.append(card);
  });
}

// =====================================================
// THREE.JS LABELS
// =====================================================

function createLabelTexture(title, subtitle, isWeather = false) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 1024;
  labelCanvas.height = 512;

  const context = labelCanvas.getContext("2d");
  context.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
  context.textAlign = "center";
  context.textBaseline = "middle";

  context.fillStyle = isWeather ? "#ffffff" : "#d8d8d8";
  context.font = "700 62px Cinzel, Georgia, serif";
  context.fillText(title.toUpperCase(), 512, 190);

  context.fillStyle = isWeather ? "#bdbdbd" : "#ffffff";
  context.font = isWeather
    ? "700 88px Cinzel, Georgia, serif"
    : "700 126px Cinzel, Georgia, serif";
  context.fillText(subtitle.toUpperCase(), 512, 315);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy()
  );
  texture.needsUpdate = true;

  return texture;
}

function createLabelPlane(title, subtitle, width, depth, isWeather = false) {
  const geometry = new THREE.PlaneGeometry(width, depth);
  const material = new THREE.MeshBasicMaterial({
    map: createLabelTexture(title, subtitle, isWeather),
    transparent: true,
    depthWrite: false,
    toneMapped: false
  });

  const label = new THREE.Mesh(geometry, material);
  label.rotation.x = -Math.PI / 2;
  label.position.y = TILE_HEIGHT / 2 + 0.012;
  label.renderOrder = 3;

  return label;
}

function addTileEdges(mesh, geometry, color = 0xffffff) {
  const edgeGeometry = new THREE.EdgesGeometry(geometry);
  const edgeMaterial = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.72
  });

  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  mesh.add(edges);
  mesh.userData.edges = edges;
}

// =====================================================
// ORIENTATION GIZMO
// =====================================================

function createAxisLabelSprite(label, color) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 128;
  labelCanvas.height = 128;

  const context = labelCanvas.getContext("2d");
  context.clearRect(0, 0, 128, 128);
  context.beginPath();
  context.arc(64, 64, 52, 0, Math.PI * 2);
  context.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
  context.fill();

  context.fillStyle = "#ffffff";
  context.font = "700 64px Cinzel, Georgia, serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, 64, 67);

  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    toneMapped: false
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.48, 0.48, 0.48);
  sprite.renderOrder = 10;

  return sprite;
}

function createGizmoAxis(direction, color, label) {
  const axisGroup = new THREE.Group();
  const axisLength = 1.3;
  const negativeLength = 0.62;

  const positiveGeometry = new THREE.CylinderGeometry(
    0.035,
    0.035,
    axisLength,
    12
  );
  const positiveMaterial = new THREE.MeshBasicMaterial({ color });
  const positiveAxis = new THREE.Mesh(positiveGeometry, positiveMaterial);
  positiveAxis.position.copy(direction).multiplyScalar(axisLength / 2);
  positiveAxis.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction
  );
  axisGroup.add(positiveAxis);

  const negativeDirection = direction.clone().negate();
  const negativeGeometry = new THREE.CylinderGeometry(
    0.022,
    0.022,
    negativeLength,
    10
  );
  const negativeMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.28
  });
  const negativeAxis = new THREE.Mesh(negativeGeometry, negativeMaterial);
  negativeAxis.position.copy(negativeDirection).multiplyScalar(
    negativeLength / 2
  );
  negativeAxis.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    negativeDirection
  );
  axisGroup.add(negativeAxis);

  const endpoint = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 18, 12),
    new THREE.MeshBasicMaterial({ color })
  );
  endpoint.position.copy(direction).multiplyScalar(axisLength);
  axisGroup.add(endpoint);

  const labelSprite = createAxisLabelSprite(label, color);
  labelSprite.position.copy(direction).multiplyScalar(axisLength + 0.34);
  axisGroup.add(labelSprite);

  return axisGroup;
}

function initializeOrientationGizmo() {
  gizmoScene = new THREE.Scene();

  gizmoCamera = new THREE.OrthographicCamera(
    -2.25,
    2.25,
    2.25,
    -2.25,
    0.1,
    20
  );

  const backdrop = new THREE.Sprite(
    new THREE.SpriteMaterial({
      color: 0x050505,
      transparent: true,
      opacity: 0.72,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
  );
  backdrop.scale.set(4.1, 4.1, 1);
  backdrop.renderOrder = -10;
  gizmoScene.add(backdrop);

  const centerSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0xd0d0d0,
      transparent: true,
      opacity: 0.88
    })
  );
  gizmoScene.add(centerSphere);

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide
  });

  const xyRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.04, 0.012, 8, 64),
    ringMaterial
  );
  gizmoScene.add(xyRing);

  const xzRing = xyRing.clone();
  xzRing.rotation.x = Math.PI / 2;
  gizmoScene.add(xzRing);

  const yzRing = xyRing.clone();
  yzRing.rotation.y = Math.PI / 2;
  gizmoScene.add(yzRing);

  gizmoScene.add(
    createGizmoAxis(new THREE.Vector3(1, 0, 0), 0xe74c3c, "X"),
    createGizmoAxis(new THREE.Vector3(0, 1, 0), 0x52c878, "Y"),
    createGizmoAxis(new THREE.Vector3(0, 0, 1), 0x4287f5, "Z")
  );
}

function getGizmoViewport() {
  const width = Math.max(1, boardCanvas.clientWidth);
  const height = Math.max(1, boardCanvas.clientHeight);
  const size = Math.round(
    Math.min(
      GIZMO_MAX_SIZE,
      Math.max(GIZMO_MIN_SIZE, Math.min(width, height) * 0.22)
    )
  );

  return {
    size,
    x: width - size - GIZMO_MARGIN,
    y: height - size - GIZMO_MARGIN
  };
}

function renderOrientationGizmo() {
  if (!gizmoScene || !gizmoCamera || !camera || !controls) return;

  const width = Math.max(1, boardCanvas.clientWidth);
  const height = Math.max(1, boardCanvas.clientHeight);
  const viewport = getGizmoViewport();

  const cameraDirection = camera.position
    .clone()
    .sub(controls.target)
    .normalize();

  gizmoCamera.position.copy(cameraDirection.multiplyScalar(6));
  gizmoCamera.up.copy(camera.up);
  gizmoCamera.lookAt(0, 0, 0);
  gizmoCamera.updateMatrixWorld();

  renderer.clearDepth();
  renderer.setScissorTest(true);
  renderer.setScissor(
    viewport.x,
    viewport.y,
    viewport.size,
    viewport.size
  );
  renderer.setViewport(
    viewport.x,
    viewport.y,
    viewport.size,
    viewport.size
  );
  renderer.render(gizmoScene, gizmoCamera);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, width, height);
}

// =====================================================
// DATA-DRIVEN THREE.JS TEXTURES
// =====================================================

function createSeededRandom(seedText = "texture") {
  let seed = 2166136261;

  for (const character of seedText) {
    seed ^= character.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }

  return () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function drawSurfaceNoise(context, random, accent, amount = 900) {
  context.save();
  context.fillStyle = accent;
  context.globalAlpha = 0.13;

  for (let index = 0; index < amount; index += 1) {
    const size = random() > 0.9 ? 2 : 1;
    const x = Math.floor(random() * context.canvas.width);
    const y = Math.floor(random() * context.canvas.height);
    context.fillRect(x, y, size, size);
  }

  context.restore();
}

function drawStoneTexture(context, config, random, etched = false) {
  const { width, height } = context.canvas;
  const line = config.line ?? "#353535";
  const accent = config.accent ?? "#555555";

  context.lineWidth = etched ? 3 : 2;
  context.strokeStyle = line;
  context.globalAlpha = etched ? 0.7 : 0.48;

  for (let index = 0; index < 28; index += 1) {
    const centerX = random() * width;
    const centerY = random() * height;
    const radius = 18 + random() * 72;
    const points = 5 + Math.floor(random() * 4);

    context.beginPath();

    for (let point = 0; point < points; point += 1) {
      const angle = (point / points) * Math.PI * 2;
      const variation = radius * (0.66 + random() * 0.42);
      const x = centerX + Math.cos(angle) * variation;
      const y = centerY + Math.sin(angle) * variation;

      if (point === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    context.closePath();
    context.stroke();
  }

  context.globalAlpha = 0.3;
  context.strokeStyle = accent;

  const lineCount = etched ? 22 : 10;

  for (let index = 0; index < lineCount; index += 1) {
    const startX = random() * width;
    const startY = random() * height;

    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(
      startX + (random() - 0.5) * 150,
      startY + (random() - 0.5) * 150
    );
    context.stroke();
  }

  context.globalAlpha = 1;
  drawSurfaceNoise(context, random, accent, etched ? 1250 : 900);
}

function drawWoodTexture(context, config, random) {
  const { width, height } = context.canvas;
  const line = config.line ?? "#262626";
  const accent = config.accent ?? "#414141";

  context.lineWidth = 2;

  for (let row = 0; row < height; row += 14) {
    context.beginPath();
    context.strokeStyle = row % 28 === 0 ? accent : line;
    context.globalAlpha = row % 28 === 0 ? 0.32 : 0.48;

    for (let x = -20; x <= width + 20; x += 12) {
      const y = row + Math.sin((x + row) * 0.035) * 4;

      if (x === -20) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    context.stroke();
  }

  context.globalAlpha = 0.24;
  context.strokeStyle = accent;

  for (let index = 0; index < 14; index += 1) {
    const x = random() * width;
    const y = random() * height;
    const radiusX = 10 + random() * 26;
    const radiusY = 4 + random() * 9;

    context.beginPath();
    context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    context.stroke();
  }

  context.globalAlpha = 1;
  drawSurfaceNoise(context, random, accent, 650);
}

function createProceduralBoardTexture(config = {}) {
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 512;
  textureCanvas.height = 512;

  const context = textureCanvas.getContext("2d");
  const pattern = config.pattern ?? "stone";
  const random = createSeededRandom(
    `${pattern}-${config.base}-${config.line}-${config.accent}`
  );

  context.fillStyle = config.base ?? "#111111";
  context.fillRect(0, 0, textureCanvas.width, textureCanvas.height);

  if (pattern === "wood") {
    drawWoodTexture(context, config, random);
  } else {
    drawStoneTexture(
      context,
      config,
      random,
      pattern === "etched-stone"
    );
  }

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  const repeat = Array.isArray(config.repeat)
    ? config.repeat
    : [1, 1];

  texture.repeat.set(
    Number(repeat[0]) || 1,
    Number(repeat[1]) || 1
  );

  texture.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy()
  );

  texture.needsUpdate = true;

  return texture;
}

function createBoardTexture(config = {}) {
  if (config.source === "image" && config.url) {
    const texture = new THREE.TextureLoader().load(config.url);
    const repeat = Array.isArray(config.repeat)
      ? config.repeat
      : [1, 1];

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(
      Number(repeat[0]) || 1,
      Number(repeat[1]) || 1
    );

    return texture;
  }

  return createProceduralBoardTexture(config);
}

function createBoardMaterial(config = {}, fallbackColor = 0x111111) {
  const hasTextureConfiguration = Object.keys(config).length > 0;

  return new THREE.MeshStandardMaterial({
    color: hasTextureConfiguration ? 0xffffff : fallbackColor,
    map: hasTextureConfiguration ? createBoardTexture(config) : null,
    emissive: 0x000000,
    roughness: Number(config.roughness ?? 0.9),
    metalness: Number(config.metalness ?? 0.04)
  });
}

// =====================================================
// THREE.JS BOARD GEOMETRY
// =====================================================

function createLocationTile(
  number,
  x,
  z,
  textureConfig,
  column,
  visualRow,
  locationName = ""
) {
  const geometry = new THREE.BoxGeometry(
    TILE_WIDTH,
    TILE_HEIGHT,
    TILE_DEPTH
  );

  const material = createBoardMaterial(textureConfig, 0x080808);

  const tile = new THREE.Mesh(geometry, material);
  tile.position.set(x, TILE_HEIGHT / 2 + 0.02, z);
  tile.castShadow = true;
  tile.receiveShadow = true;
  tile.userData.label = locationName ||
    `Board space ${String(number).padStart(2, "0")}`;
  tile.userData.isWeather = false;
  tile.userData.locationId = number;
  tile.userData.boardColumn = column;
  tile.userData.boardRow = visualRow;
  tile.userData.destroyed = false;
  tile.userData.isHollow = false;
  tile.userData.baseEmissive = 0x000000;

  addTileEdges(tile, geometry);

  interactiveTiles.push(tile);
  locationTilesById.set(number, tile);
  locationTilesByCoordinate.set(
    `${column}-${visualRow}`,
    tile
  );
  boardGroup.add(tile);
}

function createWeatherTile(label, width, z, textureConfig) {
  const geometry = new THREE.BoxGeometry(
    width,
    TILE_HEIGHT,
    TILE_DEPTH
  );

  const material = createBoardMaterial(textureConfig, 0x242424);

  const weatherTile = new THREE.Mesh(geometry, material);
  weatherTile.position.set(0, TILE_HEIGHT / 2 + 0.02, z);
  weatherTile.castShadow = true;
  weatherTile.receiveShadow = true;
  weatherTile.userData.label = `Weather road: ${label}`;
  weatherTile.userData.isWeather = true;
  weatherTile.userData.baseEmissive = 0x000000;

  addTileEdges(weatherTile, geometry);

  interactiveTiles.push(weatherTile);
  boardGroup.add(weatherTile);
  weatherRoadTile = weatherTile;
}

function updateWeatherRoadTexture(textureName = "normal") {
  if (!weatherRoadTile) return;

  const textureConfig =
    weatherTextureStates[textureName] ??
    weatherTextureStates.normal ??
    loadedGameData.textures?.board?.weather;

  if (!textureConfig) return;

  const previousMaterial = weatherRoadTile.material;
  const nextMaterial = createBoardMaterial(textureConfig, 0x242424);
  weatherRoadTile.material = nextMaterial;
  weatherRoadTile.userData.weatherTexture = textureName;
  weatherRoadTile.userData.baseEmissive = 0x000000;
  weatherRoadTile.userData.transitionStartedAt = performance.now();
  previousMaterial?.map?.dispose?.();
  previousMaterial?.dispose?.();
}

// =====================================================
// PLAYER SPRITE
// =====================================================

function getMovementPoint(column, row) {
  return boardMovementPoints.get(
    `${column}-${row}`
  );
}

function getPlayerDisplayPoint(playerId, column, row) {
  const point = getMovementPoint(column, row)?.clone();

  if (!point) return null;

  const offsets = {
    1: [-0.34, -0.22],
    2: [0.34, -0.22],
    3: [-0.34, 0.22],
    4: [0.34, 0.22]
  };
  const [xOffset, zOffset] = offsets[playerId] ?? [0, 0];

  point.x += xOffset;
  point.z += zOffset;

  /*
    Keep differently scaled characters planted on the board surface. Without
    this adjustment, enlarging a sprite would make its lower edge sink into
    the tile because every movement point uses the default sprite height.
  */
  const characterScale =
    playerSprites.get(Number(playerId))?.userData.characterScale ?? 1;
  point.y +=
    (PLAYER_SPRITE_HEIGHT * (characterScale - 1)) / 2;

  return point;
}

function createPlayerSprite(playerData = {}) {
  if (!playerData.sprite) {
    console.warn(
      `${playerData.name ?? "A player"} does not have a sprite image.`
    );

    return;
  }

  const playerId = Number(playerData.id) || 1;
  const characterScale = getCharacterScale(playerData);
  const characterHeight = PLAYER_SPRITE_HEIGHT * characterScale;
  const textureLoader = new THREE.TextureLoader();
  let sprite = null;

  const texture = textureLoader.load(
    playerData.sprite,
    (loadedTexture) => {
      /*
        Keep pixel-art sprites sharp instead of
        allowing Three.js to blur the image.
      */

      loadedTexture.magFilter =
        THREE.NearestFilter;

      loadedTexture.minFilter =
        THREE.NearestFilter;

      loadedTexture.colorSpace =
        THREE.SRGBColorSpace;

      const imageWidth =
        loadedTexture.image?.width || 1;

      const imageHeight =
        loadedTexture.image?.height || 1;

      const aspectRatio =
        imageWidth / imageHeight;

      sprite?.scale.set(
          characterHeight * aspectRatio,
          characterHeight,
          1
        );
      if (sprite) {
        sprite.userData.baseScale = sprite.scale.clone();
      }
    },

    undefined,

    (error) => {
      console.error(
        `${playerData.name ?? "The player"} sprite could not be loaded.`,
        error
      );
    }
  );

  texture.colorSpace =
    THREE.SRGBColorSpace;

  texture.magFilter =
    THREE.NearestFilter;

  texture.minFilter =
    THREE.NearestFilter;

  const material =
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.05,
      depthWrite: false,
      toneMapped: false
    });

  sprite = new THREE.Sprite(material);
  sprite.name = playerData.name ?? `Player ${playerId}`;
  sprite.userData.playerId = playerId;
  sprite.userData.characterScale = characterScale;
  sprite.scale.set(
    characterHeight,
    characterHeight,
    1
  );
  sprite.renderOrder = 10 + playerId;

  /*
    Idle frames deliberately inherit the world-space scale calculated from
    the original full-size portrait. Their smaller pixel dimensions therefore
    never make the character appear one-quarter as large on the board.
  */
  loadIdleAnimationFrames(sprite, playerData);

  const startPosition =
    playerData.startPosition ?? {
      column: 0,
      row: 4
    };

  const position = {
    column:
    THREE.MathUtils.clamp(
      startPosition.column ?? 0,
      0,
      3
    ),
    row:
    THREE.MathUtils.clamp(
      startPosition.row ?? 4,
      0,
      4
    )
  };

  playerSprites.set(playerId, sprite);
  playerPositions.set(playerId, position);
  playerMovementBudgets.set(playerId, 0);

  const startingPoint =
    getPlayerDisplayPoint(
      playerId,
      position.column,
      position.row
    );

  if (startingPoint) {
    sprite.position.copy(startingPoint);
  }

  rememberSpriteRestPose(sprite, sprite.position.y);

  boardGroup.add(sprite);

  if (playerId === activePlayer) {
    playerSprite = sprite;
    playerPosition = position;
  }
}

// =====================================================
// REYATH SPRITE
// =====================================================

function getPositiveCssNumber(propertyName, fallback = 1) {
  const rawValue = getComputedStyle(
    document.documentElement
  ).getPropertyValue(propertyName);
  const parsedValue = Number.parseFloat(rawValue);

  return Number.isFinite(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
}

function createReyathSprite(reyathData = {}) {
  if (!reyathData.sprite) {
    console.warn("Reyath does not have a sprite image.");
    return;
  }

  const sizeMultiplier = Math.max(
    0.1,
    Number(reyathData.scale) || 2
  );
  const reyathWidthMultiplier = getPositiveCssNumber(
    "--reyath-width",
    1
  );
  const reyathHeightMultiplier = getPositiveCssNumber(
    "--reyath-height",
    1
  );
  const reyathBaseHeight =
    PLAYER_SPRITE_HEIGHT * sizeMultiplier;
  const reyathHeight =
    reyathBaseHeight * reyathHeightMultiplier;
  const textureLoader = new THREE.TextureLoader();

  const texture = textureLoader.load(
    reyathData.sprite,
    (loadedTexture) => {
      loadedTexture.magFilter = THREE.NearestFilter;
      loadedTexture.minFilter = THREE.NearestFilter;
      loadedTexture.colorSpace = THREE.SRGBColorSpace;

      const imageWidth = loadedTexture.image?.width || 1;
      const imageHeight = loadedTexture.image?.height || 1;
      const aspectRatio = imageWidth / imageHeight;

      reyathSprite.scale.set(
        reyathBaseHeight * aspectRatio * reyathWidthMultiplier,
        reyathHeight,
        1
      );
      reyathSprite.userData.baseScale = reyathSprite.scale.clone();
    },
    undefined,
    (error) => {
      console.error(
        "The Reyath sprite could not be loaded.",
        error
      );
    }
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.05,
    depthWrite: false,
    toneMapped: false
  });

  reyathSprite = new THREE.Sprite(material);
  reyathSprite.name = reyathData.name ?? "Reyath";
  reyathSprite.scale.set(
    reyathBaseHeight * reyathWidthMultiplier,
    reyathHeight,
    1
  );
  reyathSprite.renderOrder = 11;
  loadIdleAnimationFrames(reyathSprite, reyathData);

  const magicCircleData = reyathData.magicCircle ?? {};
  const magicCirclePath = magicCircleData.sprite ??
    "pictures-textures-assets/characters/reyath/magic-circle.png";
  const magicCircleTexture = textureLoader.load(
    magicCirclePath,
    (loadedTexture) => preparePixelArtTexture(loadedTexture),
    undefined,
    () => {
      console.warn(
        `Reyath magic circle could not be loaded: ${magicCirclePath}`
      );
    }
  );
  preparePixelArtTexture(magicCircleTexture);

  const magicCircleMaterial = new THREE.SpriteMaterial({
    map: magicCircleTexture,
    transparent: true,
    alphaTest: 0.02,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    opacity: 0.92
  });
  const magicCircleScale = Math.max(
    0.1,
    Number(magicCircleData.scale) || 0.65
  );

  reyathMagicCircleSprite = new THREE.Sprite(magicCircleMaterial);
  reyathMagicCircleSprite.name = "Reyath Magic Circle";
  reyathMagicCircleSprite.scale.setScalar(
    reyathHeight * magicCircleScale
  );
  reyathMagicCircleSprite.renderOrder = 10;
  reyathMagicCircleSprite.userData.rotationDuration = Math.max(
    100,
    Number(magicCircleData.rotationDuration) || 7500
  );
  reyathMagicCircleSprite.userData.rotationStartedAt = performance.now();

  const startPosition =
    reyathData.startPosition ?? {
      column: 3,
      row: 0
    };

  const column = THREE.MathUtils.clamp(
    startPosition.column ?? 3,
    0,
    3
  );
  const row = THREE.MathUtils.clamp(
    startPosition.row ?? 0,
    0,
    4
  );

  reyathPosition.column = column;
  reyathPosition.row = row;
  reyathHollowPosition.column = column;
  reyathHollowPosition.row = row;
  reyathState =
    reyathData.state ??
    loadedGameData?.rules?.reyath?.startingState ??
    "dormant";

  reyathSprite.userData.state = reyathState;

  const hollowTile = locationTilesByCoordinate.get(
    `${column}-${row}`
  );

  if (hollowTile) {
    hollowTile.userData.isHollow = true;
  }

  const startingPoint = getMovementPoint(column, row);

  if (startingPoint) {
    reyathSprite.position.copy(startingPoint);

    // The movement grid stores Player 1's center height.
    // Raise Reyath so the larger sprite still rests on the tile.
    reyathSprite.position.y =
      TILE_HEIGHT + 0.02 + reyathHeight / 2;
    reyathMagicCircleSprite.position.copy(reyathSprite.position);
  }

  rememberSpriteRestPose(reyathSprite, reyathSprite.position.y);

  boardGroup.add(reyathMagicCircleSprite, reyathSprite);
}


// =====================================================
// PRIORITY PATCH 6.91 — CUBICAL FIRE + DEBRIS
// =====================================================

const DESTROYED_TILE_FX = {

  // FIRE SETTINGS
  fireCount: 60,
  fireMinSize: 0.10,
  fireMaxSize: 0.60,

  fireMinHeight: 0.45,
  fireMaxHeight: 2.00,

  fireMinDuration: 0.65,
  fireMaxDuration: 1.45,

  fireSpreadX: 1.25,
  fireSpreadZ: 0.80,

  fireSpeed: 1.0,

  fireColors: [
    "#ff2600",
    "#ff4500",
    "#ff7900",
    "#ffae00",
    "#ffe34d"
  ],

  // DEBRIS SETTINGS
  debrisCount: 44,

  debrisMinSize: 0.12,
  debrisMaxSize: 0.34,

  debrisSpreadX: TILE_WIDTH * 0.42,
  debrisSpreadZ: TILE_DEPTH * 0.42,

  debrisColors: [

    // Broken stone
    "#777777",
    "#555555",
    "#999999",

    // Broken wood
    "#59402b",
    "#85603d",
    "#a17b50",

    // Broken walls
    "#9b9287",
    "#6f6860",
    "#494541"

  ]

};

const destroyedTileEffects = new Map();

const destroyedFXDummy = new THREE.Object3D();

const destroyedFXColor = new THREE.Color();


// -----------------------------------------------------
// RANDOM NUMBER HELPER
// -----------------------------------------------------

function destroyedFXRandom(min, max) {

  return min + Math.random() * (max - min);

}


// -----------------------------------------------------
// SHARED CUBE GEOMETRY
// -----------------------------------------------------

const destroyedFXGeometry = new THREE.BoxGeometry(1, 1, 1);

const destroyedFXNormals =
  destroyedFXGeometry.attributes.normal;

const destroyedFXVertexColors = [];


// Give individual cube faces different brightness
// levels so the particles visibly retain their 3D shape.

for (let i = 0; i < destroyedFXNormals.count; i++) {

  const nx = destroyedFXNormals.getX(i);
  const ny = destroyedFXNormals.getY(i);
  const nz = destroyedFXNormals.getZ(i);

  let shade = 0.85;

  if (ny > 0.5) {

    shade = 1.0;

  } else if (ny < -0.5) {

    shade = 0.45;

  } else if (nx > 0.5 || nz < -0.5) {

    shade = 0.65;

  }

  destroyedFXVertexColors.push(
    shade,
    shade,
    shade
  );

}

destroyedFXGeometry.setAttribute(
  "color",
  new THREE.Float32BufferAttribute(
    destroyedFXVertexColors,
    3
  )
);


// -----------------------------------------------------
// PARTICLE MATERIALS
// -----------------------------------------------------

const destroyedFireMaterial =
  new THREE.MeshBasicMaterial({

    color: 0xffffff,
    vertexColors: true,
    toneMapped: false

  });


const destroyedDebrisMaterial =
  new THREE.MeshStandardMaterial({

    color: 0xffffff,
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.0

  });


// -----------------------------------------------------
// CREATE DESTROYED TILE EFFECT
// -----------------------------------------------------

function createDestroyedTileEffect(tile) {

  if (!tile || !boardGroup) return;

  const locationId = tile.userData.locationId;

  if (destroyedTileEffects.has(locationId)) return;

  const config = DESTROYED_TILE_FX;

  const effectGroup = new THREE.Group();

  effectGroup.name = `Destroyed Location FX ${locationId}`;

  // Position the effect directly on top of the tile.

  effectGroup.position.copy(tile.position);

  effectGroup.position.y += TILE_HEIGHT / 2 + 0.015;


  // ---------------------------------------------------
  // FIRE INSTANCED MESH
  // ---------------------------------------------------

  const fireMesh = new THREE.InstancedMesh(

    destroyedFXGeometry,
    destroyedFireMaterial,
    config.fireCount

  );

  fireMesh.name = "Cubical Fire";

  fireMesh.instanceMatrix.setUsage(
    THREE.DynamicDrawUsage
  );

  fireMesh.frustumCulled = false;

  fireMesh.castShadow = false;
  fireMesh.receiveShadow = false;

  const fireParticles = [];


  // Generate individual fire particle properties.

  for (let i = 0; i < config.fireCount; i++) {

    const particle = {

      x: destroyedFXRandom(
        -config.fireSpreadX,
        config.fireSpreadX
      ),

      z: destroyedFXRandom(
        -config.fireSpreadZ,
        config.fireSpreadZ
      ),

      size: destroyedFXRandom(
        config.fireMinSize,
        config.fireMaxSize
      ),

      height: destroyedFXRandom(
        config.fireMinHeight,
        config.fireMaxHeight
      ),

      duration: destroyedFXRandom(
        config.fireMinDuration,
        config.fireMaxDuration
      ),

      phase: Math.random(),

      driftX: destroyedFXRandom(-0.24, 0.24),

      driftZ: destroyedFXRandom(-0.24, 0.24),

      rotation: Math.random() * Math.PI * 2,

      rotationSpeed: destroyedFXRandom(-2.0, 2.0),

      colorOffset: Math.random()

    };

    fireParticles.push(particle);

  }


  // ---------------------------------------------------
  // PERMANENT DEBRIS
  // ---------------------------------------------------

  const debrisMesh = new THREE.InstancedMesh(

    destroyedFXGeometry,
    destroyedDebrisMaterial,
    config.debrisCount

  );

  debrisMesh.name = "Destroyed Location Debris";

  debrisMesh.castShadow = false;
  debrisMesh.receiveShadow = true;

  debrisMesh.frustumCulled = false;


  for (let i = 0; i < config.debrisCount; i++) {

    const size = destroyedFXRandom(
      config.debrisMinSize,
      config.debrisMaxSize
    );

    const x = destroyedFXRandom(
      -config.debrisSpreadX,
      config.debrisSpreadX
    );

    const z = destroyedFXRandom(
      -config.debrisSpreadZ,
      config.debrisSpreadZ
    );

    destroyedFXDummy.position.set(

      x,
      size * 0.58,
      z

    );

    destroyedFXDummy.rotation.set(

      destroyedFXRandom(-0.25, 0.25),
      Math.random() * Math.PI * 2,
      destroyedFXRandom(-0.25, 0.25)

    );

    destroyedFXDummy.scale.setScalar(size);

    destroyedFXDummy.updateMatrix();

    debrisMesh.setMatrixAt(
      i,
      destroyedFXDummy.matrix
    );

    const colorIndex = Math.floor(
      Math.random() * config.debrisColors.length
    );

    destroyedFXColor.set(
      config.debrisColors[colorIndex]
    );

    debrisMesh.setColorAt(
      i,
      destroyedFXColor
    );

  }

  debrisMesh.instanceMatrix.needsUpdate = true;

  if (debrisMesh.instanceColor) {

    debrisMesh.instanceColor.needsUpdate = true;

  }


  // ---------------------------------------------------
  // ADD EFFECT TO BOARD
  // ---------------------------------------------------

  effectGroup.add(debrisMesh);
  effectGroup.add(fireMesh);

  boardGroup.add(effectGroup);

  destroyedTileEffects.set(locationId, {

    group: effectGroup,
    fireMesh,
    debrisMesh,
    fireParticles

  });

}


// -----------------------------------------------------
// UPDATE FIRE ANIMATION
// -----------------------------------------------------

function updateDestroyedTileEffects(time) {

  const config = DESTROYED_TILE_FX;


  // Automatically create effects for demolished tiles.

  destroyedLocationIds.forEach((locationId) => {

    const tile = locationTilesById.get(locationId);

    if (tile && !destroyedTileEffects.has(locationId)) {

      createDestroyedTileEffect(tile);

    }

  });


  // Convert milliseconds to seconds.
  // Reduced-motion users receive stationary fire cubes.

  const seconds = reducedMotionQuery.matches

    ? 0

    : time * 0.001 * config.fireSpeed;


  destroyedTileEffects.forEach((effect) => {

    const fireMesh = effect.fireMesh;

    effect.fireParticles.forEach((particle, index) => {


      // Loop each particle independently.

      const progress = (

        seconds / particle.duration +
        particle.phase

      ) % 1;


      // Slight horizontal movement.

      const swayX = Math.sin(

        progress * Math.PI * 2 +
        particle.rotation

      ) * 0.09;


      const swayZ = Math.cos(

        progress * Math.PI * 2 +
        particle.rotation

      ) * 0.09;


      // Particles rise vertically along the Y axis.

      destroyedFXDummy.position.set(

        particle.x +
        particle.driftX * progress +
        swayX,

        0.09 + progress * particle.height,

        particle.z +
        particle.driftZ * progress +
        swayZ

      );


      // Slowly rotate each individual cube.

      destroyedFXDummy.rotation.set(

        particle.rotation +
        seconds * particle.rotationSpeed * 0.5,

        particle.rotation +
        seconds * particle.rotationSpeed,

        particle.rotation +
        seconds * particle.rotationSpeed * 0.3

      );


      // Cubes shrink as they rise and disappear.

      const size = Math.max(

        0.001,

        particle.size *
        Math.pow(1 - progress, 0.7)

      );

      destroyedFXDummy.scale.setScalar(size);

      destroyedFXDummy.updateMatrix();

      fireMesh.setMatrixAt(
        index,
        destroyedFXDummy.matrix
      );


      // Hot yellow/orange near the base.
      // Darker red toward the top.

      const heat = THREE.MathUtils.clamp(

        1 - progress +
        (particle.colorOffset - 0.5) * 0.65,

        0,
        0.999

      );

      const colorIndex = Math.floor(

        heat * config.fireColors.length

      );

      destroyedFXColor.set(

        config.fireColors[colorIndex]

      );

      fireMesh.setColorAt(
        index,
        destroyedFXColor
      );

    });

    fireMesh.instanceMatrix.needsUpdate = true;

    if (fireMesh.instanceColor) {

      fireMesh.instanceColor.needsUpdate = true;

    }

  });

}


// -----------------------------------------------------
// CLEANUP WHEN THE BOARD IS REBUILT
// -----------------------------------------------------

function clearDestroyedTileEffects() {

  destroyedTileEffects.forEach((effect) => {

    effect.group.removeFromParent();

    effect.fireMesh.dispose();
    effect.debrisMesh.dispose();

  });

  destroyedTileEffects.clear();

}



// =====================================================
// PRIORITY 0 — REYATH + DEMOLITION RULES
// =====================================================

function getLocationTileAt(column, row) {
  return locationTilesByCoordinate.get(`${column}-${row}`);
}

function getPlayersAtPosition(column, row) {
  const occupants = [];

  playerPositions.forEach((position, playerId) => {
    if (
      !defeatedPlayerIds.has(Number(playerId)) &&
      position.column === column &&
      position.row === row
    ) {
      occupants.push({
        id: playerId,
        name: `Player ${playerId}`
      });
    }
  });

  return occupants;
}

function markLocationDestroyed(tile, tintValue = "#A52835") {
  if (!tile || tile.userData.destroyed) return false;

  const material = tile.material.clone();
  const destroyedColor = new THREE.Color(tintValue);

  material.color.lerp(destroyedColor, 0.58);
  material.emissive.copy(destroyedColor).multiplyScalar(0.12);
  material.needsUpdate = true;
  tile.material = material;
  tile.userData.destroyed = true;
  tile.userData.baseEmissive = material.emissive.getHex();
  tile.userData.destroyedAt = performance.now();
  destroyedLocationIds.add(tile.userData.locationId);
  gameAudio.locationDestroyed();

  return true;
}

function getDemolitionRules(overrides = {}) {
  return {
    saveRolls: [1, 2, 3],
    destroyRolls: [4, 5, 6],
    destroyedTint: "#A52835",
    hollowIsIndestructible: false,
    hollowProtectedUntilLast: true,
    ...loadedGameData.rules?.demolition,
    ...overrides
  };
}

function countStandingOutsideHollow() {
  return [...locationTilesById.values()].filter(tile =>
    !tile.userData.isHollow && !tile.userData.destroyed).length;
}

function hollowProtected(tile, rules, standingOutside) {
  return tile.userData.isHollow && (rules.hollowIsIndestructible ||
    (rules.hollowProtectedUntilLast && standingOutside > 0));
}

function resolveDemolitionRequest(detail = {}) {
  const rules = getDemolitionRules(detail.rules);
  const tile = getLocationTileAt(
    reyathPosition.column,
    reyathPosition.row
  );

  if (!tile) {
    detail.message =
      "Demolition had no effect because Reyath is not standing on a location tile.";
    return;
  }

  const remainingCount = countStandingOutsideHollow();
  if (hollowProtected(tile, rules, remainingCount)) {
    detail.message = rules.hollowIsIndestructible
      ? "The Hollow cannot be demolished."
      : `The Hollow is protected while ${remainingCount} other location${remainingCount === 1 ? " remains" : "s remain"}.`;
    window.dispatchEvent(
      new CustomEvent("wrath:demolition-resolved", {
        detail: {
          destroyed: false,
          saved: false,
          protected: true,
          locationId: tile.userData.locationId,
          playerRolls: []
        }
      })
    );
    return;
  }

  if (tile.userData.destroyed) {
    detail.message =
      `${tile.userData.label} was already demolished, so it cannot be destroyed twice.`;
    return;
  }

  const occupants = getPlayersAtPosition(
    reyathPosition.column,
    reyathPosition.row
  );
  const saveRolls = new Set(
    (rules.saveRolls ?? [1, 2, 3]).map(Number)
  );
  const playerRolls = occupants.map((player) => ({
    ...player,
    roll: Math.floor(Math.random() * 6) + 1
  }));
  if (playerRolls.length) gameAudio.effect("dice");
  const successfulSave = playerRolls.find((result) =>
    saveRolls.has(result.roll)
  );

  if (successfulSave) {
    detail.message =
      `${successfulSave.name} rolled ${successfulSave.roll} and saved ${tile.userData.label} from Demolition.`;
    window.dispatchEvent(
      new CustomEvent("wrath:demolition-resolved", {
        detail: {
          destroyed: false,
          saved: true,
          locationId: tile.userData.locationId,
          playerRolls
        }
      })
    );
    return;
  }

  markLocationDestroyed(tile, rules.destroyedTint);

  const failedRollText = playerRolls.length
    ? ` ${playerRolls.map((result) =>
        `${result.name} rolled ${result.roll}`
      ).join("; ")}.`
    : "";

  detail.message =
    `${tile.userData.label} was demolished and remains traversable.${failedRollText}`;

  window.dispatchEvent(
    new CustomEvent("wrath:demolition-resolved", {
      detail: {
        destroyed: true,
        saved: false,
        locationId: tile.userData.locationId,
        playerRolls
      }
    })
  );

  checkForDestroyedBoard();
}

function checkForDestroyedBoard() {
  const allLocations = [...locationTilesById.values()];

  if (
    allLocations.length > 0 &&
    allLocations.every(
      (locationTile) => locationTile.userData.destroyed
    )
  ) {
    window.dispatchEvent(
      new CustomEvent(
        "wrath:all-destructible-locations-destroyed"
      )
    );
  }
}

function setReyathState(nextState) {
  reyathState = nextState;

  if (reyathSprite) {
    reyathSprite.userData.state = nextState;
  }

  window.dispatchEvent(
    new CustomEvent("wrath:reyath-state-change", {
      detail: { state: nextState }
    })
  );
}

function moveReyathToHollow(damage = 1) {
  if (currentReyathHealth > 0 && (reyathPosition.column !== reyathHollowPosition.column ||
      reyathPosition.row !== reyathHollowPosition.row)) gameAudio.effect("move");
  reyathReforming = true;
  reyathPosition.column = reyathHollowPosition.column;
  reyathPosition.row = reyathHollowPosition.row;

  const hollowPoint = getMovementPoint(
    reyathPosition.column,
    reyathPosition.row
  );

  if (reyathSprite && hollowPoint) {
    const start = reyathSprite.position.clone();
    const destination = hollowPoint.clone();
    destination.y =
      TILE_HEIGHT +
      0.02 +
      (reyathSprite.userData.baseScale?.y ?? reyathSprite.scale.y) / 2;
    const startedAt = performance.now();
    const duration = reducedMotionQuery.matches ? 1 : 680;
    reyathSprite.userData.isPathAnimating = true;
    reyathSprite.userData.animationState = "retreating";

    function animateRetreat(time) {
      const progress = Math.min((time - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      reyathSprite.position.lerpVectors(start, destination, eased);
      reyathSprite.position.y +=
        Math.sin(progress * Math.PI) *
        (reducedMotionQuery.matches ? 0 : 1.4);
      reyathSprite.material.opacity = 1 - Math.sin(progress * Math.PI) * 0.58;

      if (progress < 1) {
        requestAnimationFrame(animateRetreat);
        return;
      }

      reyathSprite.position.copy(destination);
      reyathSprite.userData.groundY = destination.y;
      reyathSprite.userData.isPathAnimating = false;
      reyathSprite.userData.animationState = "idle";
      resetSpriteVisuals(reyathSprite, 0.78);
      setReyathState("reforming");
    }

    requestAnimationFrame(animateRetreat);
  } else {
    setReyathState("reforming");
  }

  boardStatus.textContent =
    `Reyath took ${damage} damage, retreated to the Hollow, and is reforming until its next turn.`;
}

// =====================================================
// PLAYER MOVEMENT
// =====================================================

function animatePlayerMovement(
  destinationColumn,
  destinationRow,
  { automated = false } = {}
) {
  if (
    gameOver ||
    encounterSequenceActive ||
    !playerSprite ||
    playerMoving
  ) {
    return;
  }

  const destination =
    getPlayerDisplayPoint(
      activePlayer,
      destinationColumn,
      destinationRow
    );

  if (!destination) {
    return;
  }

  playerMoving = true;
  playerSprite.userData.isPathAnimating = true;
  playerSprite.userData.animationState = "moving";
  playerSprite.userData.animationUntil = 0;
  gameAudio.effect("move");

  const startingPosition =
    playerSprite.position.clone();

  const endingPosition =
    destination.clone();

  const animationStart =
    performance.now();

  const movementDuration = automated
    ? PLAYER_MOVE_DURATION / getAutomationSpeedMultiplier()
    : PLAYER_MOVE_DURATION;

  function animate(currentTime) {
    const elapsed =
      currentTime - animationStart;

    const progress =
      Math.min(
        elapsed / movementDuration,
        1
      );

    /*
      Smooth acceleration and deceleration.
    */

    const easedProgress =
      progress < 0.5
        ? 2 * progress * progress
        : 1 -
          Math.pow(
            -2 * progress + 2,
            2
          ) / 2;

    playerSprite.position.x =
      THREE.MathUtils.lerp(
        startingPosition.x,
        endingPosition.x,
        easedProgress
      );

    playerSprite.position.z =
      THREE.MathUtils.lerp(
        startingPosition.z,
        endingPosition.z,
        easedProgress
      );

    /*
      Create the upward jump arc.
    */

    const jumpOffset =
      Math.sin(progress * Math.PI) *
      PLAYER_JUMP_HEIGHT;

    playerSprite.position.y =
      THREE.MathUtils.lerp(
        startingPosition.y,
        endingPosition.y,
        easedProgress
      ) + jumpOffset;

    followWorldPosition(playerSprite.position);

    if (!reducedMotionQuery.matches) {
      const baseScale =
        playerSprite.userData.baseScale ?? playerSprite.scale;
      const stretch = Math.sin(progress * Math.PI);
      const direction = destinationColumn - playerPosition.column;
      const facing = direction < 0 ? -1 : direction > 0 ? 1 : Math.sign(playerSprite.scale.x) || 1;
      playerSprite.scale.set(
        Math.abs(baseScale.x) * facing * (1 - stretch * 0.08),
        baseScale.y * (1 + stretch * 0.13),
        baseScale.z
      );
    }

    if (progress < 1) {
      requestAnimationFrame(animate);
      return;
    }

    playerSprite.position.copy(
      endingPosition
    );
    playerSprite.userData.groundY = endingPosition.y;
    playerSprite.userData.isPathAnimating = false;
    playerSprite.userData.animationState = "idle";
    resetSpriteVisuals(playerSprite, 1);

    playerPosition.column =
      destinationColumn;

    playerPosition.row =
      destinationRow;

    activePlayerMovement = Math.max(
      0,
      activePlayerMovement - 1
    );
    playerMovementBudgets.set(
      activePlayer,
      activePlayerMovement
    );

    playerMoving = false;
    updateTurnInterface();

    const onWeatherRoad =
      destinationRow === 2;

    boardStatus.textContent =
      onWeatherRoad
        ? `Player ${activePlayer} is on the weather road, position ${destinationColumn + 1}. ${activePlayerMovement} move${activePlayerMovement === 1 ? "" : "s"} remaining.`
        : `Player ${activePlayer} moved to column ${destinationColumn + 1}, row ${destinationRow + 1}. ${activePlayerMovement} move${activePlayerMovement === 1 ? "" : "s"} remaining.`;

    window.dispatchEvent(
      new CustomEvent("wrath:player-step-complete", {
        detail: {
          playerId: activePlayer,
          column: destinationColumn,
          row: destinationRow,
          remainingMoves: activePlayerMovement
        }
      })
    );

    const collidedWithReyath =
      destinationColumn === reyathPosition.column &&
      destinationRow === reyathPosition.row;

    if (collidedWithReyath) {
      queueReyathEncounter({
        playerId: activePlayer,
        reason: "player-entered-reyath-tile",
        column: destinationColumn,
        row: destinationRow
      });
    } else if (
      activePlayerMovement === 0 &&
      !tutorialControlsPlayer()
    ) {
      window.setTimeout(() => {
        completeActivePlayerTurn();
      }, 420);
    }
  }

  requestAnimationFrame(animate);
}

function movePlayer(
  columnChange,
  rowChange,
  { automated = false } = {}
) {
  if (
    !playerSprite ||
    playerMoving ||
    encounterSequenceActive ||
    turnPhase !== "moving" ||
    (isActivePlayerAutomated() && !automated) ||
    (
      tutorialControlsPlayer() &&
      !tutorialActionIsReady("move")
    )
  ) {
    return;
  }

  const isDiagonalMove =
    Math.abs(columnChange) === 1 && Math.abs(rowChange) === 1;
  if (isDiagonalMove && getCharacterKit(activePlayer) !== "khaos") {
    boardStatus.textContent =
      "Only the Khaos Agent can move one tile diagonally.";
    return;
  }

  if (
    Math.abs(columnChange) > 1 ||
    Math.abs(rowChange) > 1 ||
    (columnChange === 0 && rowChange === 0)
  ) {
    return;
  }

  if (activePlayerMovement <= 0) {
    boardStatus.textContent =
      `Player ${activePlayer} has no tile moves remaining.`;
    return;
  }

  const nextColumn =
    playerPosition.column +
    columnChange;

  const nextRow =
    playerPosition.row +
    rowChange;

  /*
    Stop movement outside the 4 × 5 grid.
  */

  const outsideBoard =
    nextColumn < 0 ||
    nextColumn > 3 ||
    nextRow < 0 ||
    nextRow > 4;

  if (outsideBoard) {
    boardStatus.textContent =
      `Player ${activePlayer} cannot move beyond the board.`;

    return;
  }

  const movementPermission = {
    playerId: activePlayer,
    from: {
      column: playerPosition.column,
      row: playerPosition.row
    },
    to: {
      column: nextColumn,
      row: nextRow
    },
    allowed: true,
    reason: ""
  };

  window.dispatchEvent(
    new CustomEvent("wrath:movement-permission-query", {
      detail: movementPermission
    })
  );

  if (!movementPermission.allowed) {
    boardStatus.textContent = movementPermission.reason ||
      `Player ${activePlayer} cannot enter that space.`;
    return;
  }

  const destination =
    getMovementPoint(
      nextColumn,
      nextRow
    );

  if (!destination) {
    console.warn(
      "No movement point was found:",
      {
        column: nextColumn,
        row: nextRow
      }
    );

    boardStatus.textContent =
      `Missing movement point at column ${nextColumn}, row ${nextRow}.`;

    return;
  }

  boardStatus.textContent =
    `Moving Player ${activePlayer} from column ${playerPosition.column}, row ${playerPosition.row} to column ${nextColumn}, row ${nextRow}.`;

  /* Manual WASD/arrow movement resumes tracking immediately, even if the
     player previously dragged the camera into a temporary free view. */
  if (!automated && cameraFollowEnabled) {
    cameraFollowSuspended = false;
    cancelCameraFollowAnimation();
    updateCameraFollowControl();
  }

  animatePlayerMovement(
    nextColumn,
    nextRow,
    { automated }
  );
}

function movePlayersToOppositeSideOfRoad() {
  if ([...playerPositions.values()].some(pos => pos.row !== 2)) gameAudio.effect("move");
  playerPositions.forEach((position, playerId) => {
    const destinationRow = 4 - position.row;
    position.row = destinationRow;

    const sprite = playerSprites.get(playerId);
    const destination = getPlayerDisplayPoint(
      playerId,
      position.column,
      destinationRow
    );

    if (sprite && destination) {
      sprite.position.copy(destination);
      sprite.userData.groundY = destination.y;
      setPlayerAnimationState(playerId, "perk", 720);
    }
  });

  if (playerPositions.has(activePlayer)) {
    playerPosition = playerPositions.get(activePlayer);
    playerSprite = playerSprites.get(activePlayer);
  }

  boardStatus.textContent =
    "Strong Winds moved every player to the opposite side of the weather road.";
}

function getLivingPlayersInLowerRows() {
  return [...playerPositions.entries()]
    .filter(([playerId]) => !defeatedPlayerIds.has(Number(playerId)))
    .filter(([, position]) => position.row === 3 || position.row === 4)
    .map(([playerId, position]) => ({
      playerId: Number(playerId),
      position,
      notice: Number(getPlayerAutomationSnapshot(playerId).notice) || 0
    }));
}

function moveSelectedPlayersToUpperRows(players = []) {
  if (players.length) gameAudio.effect("move");
  players.forEach(({ playerId, position }) => {
    const destinationRow = position.row === 4 ? 0 : 1;
    position.row = destinationRow;

    const sprite = playerSprites.get(playerId);
    const destination = getPlayerDisplayPoint(
      playerId,
      position.column,
      destinationRow
    );

    if (sprite && destination) {
      sprite.position.copy(destination);
      sprite.userData.groundY = destination.y;
      setPlayerAnimationState(playerId, "perk", 720);
    }
  });

  if (playerPositions.has(activePlayer)) {
    playerPosition = playerPositions.get(activePlayer);
    playerSprite = playerSprites.get(activePlayer);
  }
}

async function maybeTriggerAntiCampStrongWinds() {
  const rules = loadedGameData.rules?.reyath?.antiCamping ?? {};
  const threshold = Math.max(3, Number(rules.lowerRowThreshold) || 3);
  const triggerChance = THREE.MathUtils.clamp(
    Number(rules.strongWindsChance) || 0.75,
    0,
    1
  );
  const cooldownRounds = Math.max(
    0,
    Number(rules.strongWindsCooldownRounds) || 2
  );
  const clusteredPlayers = getLivingPlayersInLowerRows();

  if (
    tutorialState.active ||
    currentRound < strongWindsNextEligibleRound ||
    clusteredPlayers.length < threshold ||
    Math.random() >= triggerChance
  ) {
    return false;
  }

  const displacementCount = Math.min(
    clusteredPlayers.length,
    Math.floor(clusteredPlayers.length / 2) + 1
  );
  const displacedPlayers = [...clusteredPlayers]
    .sort((first, second) =>
      first.notice - second.notice ||
      first.playerId - second.playerId
    )
    .slice(0, displacementCount);

  strongWindsNextEligibleRound =
    currentRound + cooldownRounds + 1;

  window.dispatchEvent(
    new CustomEvent("wrath:anti-camp-strong-winds", {
      detail: {
        playerIds: displacedPlayers.map((player) => player.playerId),
        round: currentRound,
        nextEligibleRound: strongWindsNextEligibleRound
      }
    })
  );
  window.dispatchEvent(
    new CustomEvent("wrath:weather-change", {
      detail: {
        weather: "strong-winds",
        texture: "normal",
        source: "anti-camp"
      }
    })
  );

  moveSelectedPlayersToUpperRows(displacedPlayers);

  const playerList = displacedPlayers
    .map(({ playerId }) => `Player ${playerId}`)
    .join(", ");
  const message =
    `${playerList} ${displacedPlayers.length === 1 ? "was" : "were"} blown to the upper side of Thayer Street.`;
  boardStatus.textContent = message;
  appendGameLog(
    `Strong Winds broke up the crowd near the Hollow. ${message}`,
    "damage"
  );

  await showTurnTransition(
    "Strong Winds",
    "The crowd around the Hollow disturbed the weather. A majority of the clustered party is scattered north.",
    1150
  );

  return true;
}

// =====================================================
// GAME SETUP + TURN INTERFACE
// =====================================================

// One mapping for the physical keyboard and the clickable tutorial keycaps.
const MOVE_HINTS = [
  [0, 1, "↑", "Up", "ArrowUp", "KeyW"], [0, -1, "↓", "Down", "ArrowDown", "KeyS"],
  [-1, 0, "←", "Left", "ArrowLeft", "KeyA"], [1, 0, "→", "Right", "ArrowRight", "KeyD"],
  [-1, 1, "↖ Q", "Up-left", "KeyQ"], [1, 1, "↗ E", "Up-right", "KeyE"],
  [-1, -1, "↙ Z", "Down-left", "KeyZ"], [1, -1, "↘ C", "Down-right", "KeyC"]
].map(([columnChange, rowChange, glyph, label, ...codes]) => ({ columnChange, rowChange, glyph, label, codes }));
const MOVEMENT_KEYS = Object.fromEntries(MOVE_HINTS.flatMap(h => h.codes.map(code => [code, h])));
let hintOverlay = null, hintKey = "", hintMarkers = [];
function updateTutorialArrows() {
  if (!gameStarted || gameOver || !tutorialActionIsReady("move") || turnPhase !== "moving" ||
      playerMoving || encounterSequenceActive || activePlayerMovement < 1) {
    if (hintOverlay) hintOverlay.hidden = true;
    hintKey = "";
    return;
  }
  if (!hintOverlay) {
    hintOverlay = document.createElement("div");
    hintOverlay.className = "tutorial-move-hints";
    hintOverlay.setAttribute("role", "group");
    hintOverlay.setAttribute("aria-label", "Available tutorial moves");
    boardCanvas.append(hintOverlay);
  }
  hintOverlay.hidden = false;
  const key = [activePlayer, playerPosition.column, playerPosition.row, activePlayerMovement,
    weatherRoadTile?.userData.weatherTexture].join(":");
  if (hintKey !== key) {
    hintKey = key;
    hintOverlay.replaceChildren();
    hintMarkers = [];
    for (const step of getLegalAutomatedSteps(activePlayer)) {
      const point = getMovementPoint(step.column, step.row);
      const hint = MOVE_HINTS.find(h => h.columnChange === step.columnChange && h.rowChange === step.rowChange);
      if (!point || !hint) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tutorial-move-key";
      button.textContent = hint.glyph;
      button.title = `Move ${hint.label} · ${hint.codes.map(k => k.replace("Key", "")).join(" / ")}`;
      button.setAttribute("aria-label", button.title);
      button.addEventListener("click", () => movePlayer(step.columnChange, step.rowChange));
      hintOverlay.append(button);
      const anchor = point.clone();
      anchor.y = TILE_HEIGHT + 0.27;
      hintMarkers.push({ button, anchor, projected: anchor.clone() });
    }
  }
  for (const { button, anchor, projected } of hintMarkers) {
    projected.copy(anchor).project(camera);
    button.hidden = projected.z < -1 || projected.z > 1;
    button.style.left = `clamp(18px, ${(projected.x + 1) * 50}%, calc(100% - 18px))`;
    button.style.top = `clamp(18px, ${(1 - projected.y) * 50}%, calc(100% - 18px))`;
  }
}

const TUTORIAL_STEPS = {
  waiting: {
    number: 0,
    title: "Tutorial preparing",
    description:
      "The first human-controlled character will complete one guided turn.",
    hint: "Wait for the highlighted player's turn.",
    target: null
  },
  roll: {
    number: 1,
    title: "Roll the dice",
    description:
      "The dice determines which numbered deck supplies your card. Select Roll Dice to begin.",
    hint: "Select Continue Tutorial, then select Roll Dice.",
    target: "roll"
  },
  draw: {
    number: 2,
    title: "Draw a card",
    description:
      "Your dice result selects a deck. Watch the numbered card flip over to reveal its effect.",
    hint: "Select Continue Tutorial to draw and reveal the card.",
    target: "decks"
  },
  card: {
    number: 3,
    title: "Use or store the card",
    description:
      "Use Now applies the full effect. Store keeps the card for later while granting its printed movement now.",
    hint: "Select Continue Tutorial, then choose Store in Inventory or Use Now.",
    target: "card"
  },
  move: {
    number: 4,
    title: "Move your character",
    description:
      "Each marked tile is one legal move. Use an arrow key or WASD, or select the keycap on the tile. Khaos can also move diagonally with Q, E, Z, or C.",
    hint: "Select Continue Tutorial, then follow a marked arrow to move one tile.",
    target: "board"
  },
  finish: {
    number: 5,
    title: "Finish movement",
    description:
      "You may spend every available move or stop early. For this tutorial, end the turn after your first step.",
    hint: "Select Continue Tutorial, then select Finish Movement.",
    target: "finish"
  },
  watch: {
    number: 6,
    title: "Watch the Reyath's turn",
    description:
      "After the party finishes, the Reyath draws from Deck 06, moves, and executes its attack automatically.",
    hint: "Select Continue Tutorial to release the turn and observe the Reyath.",
    target: "board"
  },
  complete: {
    number: 6,
    title: "Tutorial complete",
    description:
      "You completed a full practice turn and witnessed the Reyath respond. Continue to a fresh match setup, or restart the practice round with the same character.",
    hint: "Choose Continue to Game or Restart Tutorial.",
    target: null
  }
};

function getAutomationSpeedMultiplier() {
  return THREE.MathUtils.clamp(
    Number(loadedGameData.rules?.automation?.speedMultiplier) || 1,
    0.1,
    2
  );
}

function clearTutorialTargets() {
  document.querySelectorAll(".tutorial-target").forEach((element) => {
    element.classList.remove("tutorial-target");
  });
}

function getTutorialTarget(targetName) {
  const targets = {
    roll: rollButton,
    decks: deckRow?.querySelector(`[data-deck="deck${String(diceResult).padStart(2, "0")}"]`) ?? deckRow,
    card: document.querySelector(".card-draw-dialog"),
    board: boardViewport,
    finish: finishMovementButton
  };
  return targets[targetName] ?? null;
}

function renderTutorialStep() {
  if (!tutorialLayer || !tutorialPanel) return;
  clearTutorialTargets();

  if (!tutorialState.active) {
    tutorialLayer.hidden = true;
    tutorialPanel.removeAttribute("data-step");
    return;
  }

  const step = TUTORIAL_STEPS[tutorialState.step] ?? TUTORIAL_STEPS.waiting;
  const actionTarget = getTutorialTarget(step.target);

  if (!tutorialState.awaitingContinue) {
    tutorialLayer.hidden = true;
    tutorialPanel.removeAttribute("data-step");
    const targets = step.target === "card"
      ? [...document.querySelectorAll("#card-draw-actions button:not(:disabled)")]
      : [actionTarget].filter(Boolean);
    targets.forEach(target => target.classList.add("tutorial-target"));
    if (["roll", "card", "finish", "board"].includes(step.target) && tutorialState.step !== "watch") {
      requestAnimationFrame(() => {
        if (!tutorialState.awaitingContinue && tutorialState.active) targets[0]?.focus?.({ preventScroll: true });
      });
    }
    return;
  }

  tutorialLayer.hidden = false;
  tutorialPanel.dataset.step = tutorialState.step;
  tutorialProgress.textContent = step.number > 0
    ? `First-turn tutorial · Step ${step.number} of 6`
    : "First-turn tutorial";
  tutorialTitle.textContent = step.title;
  tutorialDescription.textContent = step.description;
  tutorialHint.textContent = step.hint;
  const tutorialIsComplete = tutorialState.step === "complete";
  tutorialContinueButton.hidden = tutorialIsComplete;
  tutorialCompleteActions.hidden = !tutorialIsComplete;

  if (tutorialIsComplete) {
    tutorialStartMatchButton.disabled = false;
    tutorialRestartButton.disabled = false;
    tutorialStartMatchButton.classList.add("tutorial-target");
  } else {
    tutorialContinueButton.textContent = "Continue tutorial";
    tutorialContinueButton.classList.add("tutorial-target");
  }

  requestAnimationFrame(() => {
    if (tutorialIsComplete) {
      tutorialStartMatchButton.focus();
    } else {
      tutorialContinueButton.focus();
    }
  });
}

function setTutorialStep(step, { pendingAction = null } = {}) {
  if (!tutorialState.active || !TUTORIAL_STEPS[step]) return;
  tutorialState.step = step;
  tutorialState.awaitingContinue = true;
  tutorialState.pendingAction = pendingAction;
  renderTutorialStep();
  updateTurnInterface();
}

function tutorialActionIsReady(step, playerId = activePlayer) {
  return Boolean(
    tutorialControlsPlayer(playerId) &&
    tutorialState.step === step &&
    !tutorialState.awaitingContinue
  );
}

function continueTutorialStep() {
  if (!tutorialState.active || !tutorialState.awaitingContinue) return;

  if (tutorialState.step === "complete") {
    return;
  }

  const pendingAction = tutorialState.pendingAction;
  tutorialState.pendingAction = null;
  tutorialState.awaitingContinue = false;
  renderTutorialStep();
  updateTurnInterface();
  pendingAction?.();
}

function initializeFirstTurnTutorial() {
  const tutorialPlayer = loadedGameData.players.find(
    (player) => player.controlType === "human"
  );
  tutorialState.active = Boolean(tutorialPlayer);
  tutorialState.playerId = tutorialPlayer?.id ?? null;
  tutorialState.step = tutorialPlayer ? "waiting" : "inactive";
  tutorialState.firstMoveCompleted = false;
  tutorialState.awaitingContinue = false;
  tutorialState.pendingAction = null;
  tutorialCompletionResolver = null;
  renderTutorialStep();
}

function resetFirstTurnTutorial() {
  tutorialState.active = false;
  tutorialState.playerId = null;
  tutorialState.step = "inactive";
  tutorialState.firstMoveCompleted = false;
  tutorialState.awaitingContinue = false;
  tutorialState.pendingAction = null;
  tutorialCompletionResolver = null;
  renderTutorialStep();
}

function tutorialControlsPlayer(playerId = activePlayer) {
  return Boolean(
    tutorialState.active &&
    Number(tutorialState.playerId) === Number(playerId)
  );
}

function waitForTutorialCompletionAcknowledgement() {
  if (!tutorialState.active) {
    return Promise.resolve(false);
  }

  /*
    Reaching the end of Reyath's practice turn is the terminal tutorial
    condition. Do not begin another Player 1 turn even if a previous UI event
    left the tutorial on an unexpected step.
  */
  setTutorialStep("complete");
  return new Promise((resolve) => {
    tutorialCompletionResolver = resolve;
  });
}

function acknowledgeTutorialCompletion(choice) {
  if (!tutorialState.active || tutorialState.step !== "complete") return;
  if (choice !== "play" && choice !== "restart") return;

  tutorialStartMatchButton.disabled = true;
  tutorialRestartButton.disabled = true;
  const resolve = tutorialCompletionResolver;
  tutorialCompletionResolver = null;
  tutorialState.active = false;
  tutorialState.step = "inactive";
  tutorialState.awaitingContinue = false;
  tutorialState.pendingAction = null;
  renderTutorialStep();
  updateTurnInterface();
  appendGameLog("First-turn tutorial completed.", "success");
  resolve?.(choice);
}

async function finishTutorialExperience(choice = "play") {
  const tutorialCharacterName = loadedGameData.players?.[0]?.characterName;
  returnToGameSetup();

  if (choice === "restart") {
    const tutorialCharacter = characterRoster.find(
      (character) => character.characterName === tutorialCharacterName
    ) ?? characterRoster[0];

    tutorialRequested = true;
    setupPlayerCount = 1;
    setupCharacterSelections = tutorialCharacter
      ? [tutorialCharacter]
      : [];
    setupControlSelections = ["human"];
    configureSetupExperience();
    renderCharacterSelection();
    gameSetupLayer.hidden = false;
    diceStatus.textContent = "Restarting the tutorial from its initial state.";
    boardStatus.textContent = "Tutorial reset: Player 1 begins again.";
    await startConfiguredGame();
    return;
  }

  tutorialRequested = false;
  configureSetupExperience();
  [preGameHome, archivePage, aboutPage].forEach((page) => {
    if (page) page.hidden = true;
  });
  gameSetupLayer.hidden = false;
  narrativeLayer.hidden = true;
  diceStatus.textContent = "Tutorial complete. Configure a fresh match.";
  boardStatus.textContent = "Tutorial complete: choose the players for the game.";
  startGameButton?.focus();
}

function getPlayerCountBounds() {
  const playerRules = loadedGameData.rules?.player ?? {};

  return {
    minimum: THREE.MathUtils.clamp(
      Number(playerRules.minPlayers) || 1,
      1,
      4
    ),
    maximum: THREE.MathUtils.clamp(
      Number(playerRules.maxPlayers) || 4,
      1,
      4
    )
  };
}

function getConfiguredPlayer(playerId) {
  return loadedGameData.players?.find(
    (player) => Number(player.id) === Number(playerId)
  ) ?? null;
}

function getCharacterKit(playerOrId) {
  const player = typeof playerOrId === "object"
    ? playerOrId
    : getConfiguredPlayer(playerOrId);
  return player?.abilityKit ??
    CHARACTER_KITS[player?.characterName] ??
    "adventurer";
}

function getCharacterAbilityState(playerId) {
  const id = Number(playerId);
  if (!characterAbilityState.has(id)) {
    characterAbilityState.set(id, {
      lastHealTurn: -1,
      rangedAvailableRound: 1,
      lastShieldTurn: -1,
      teleportAvailableRound: 1
    });
  }
  return characterAbilityState.get(id);
}

function queryCharacterAbilityState() {
  const detail = {
    playerId: Number(activePlayer),
    players: [],
    storedFoodCards: [],
    turnNumber: 0
  };
  window.dispatchEvent(
    new CustomEvent("wrath:character-ability-query", { detail })
  );
  return detail;
}

function isPlayerAutomated(playerId) {
  const player = getConfiguredPlayer(playerId);
  if (tutorialControlsPlayer(playerId)) return false;
  return Boolean(
    player &&
    (
      player.controlType === "bot" ||
      (player.controlType === "human" && autoplayEnabled)
    )
  );
}

function isActivePlayerAutomated() {
  return gameStarted && isPlayerAutomated(activePlayer);
}

function getAutomationThinkDelay(multiplier = 1) {
  if (reducedMotionQuery.matches) return 20;
  const baseDelay = Math.max(
    120,
    Number(loadedGameData.rules?.automation?.thinkDelay) || 420
  );
  return Math.round(
    (baseDelay / getAutomationSpeedMultiplier()) * multiplier
  );
}

function getPlayerAutomationSnapshot(playerId) {
  const detail = {
    playerId: Number(playerId),
    health: 5,
    maxHealth: 5,
    armor: 0,
    maxArmor: 5,
    inventoryCount: 0
  };
  window.dispatchEvent(
    new CustomEvent("wrath:automation-state-query", { detail })
  );
  return detail;
}

function getPlayerAutomationStrategy(playerId) {
  const player = getConfiguredPlayer(playerId);
  const configured =
    loadedGameData.rules?.automation?.strategies?.[
      player?.characterName
    ] ?? {};
  return {
    style: configured.style ?? "balanced",
    preferredAxis: configured.preferredAxis ?? "column",
    finishWhenHealthAtOrBelow: Math.max(
      0,
      Number(configured.finishWhenHealthAtOrBelow) || 0
    ),
    cautionDistance: Math.max(
      0,
      Number(configured.cautionDistance) || 0
    ),
    randomStepChance: THREE.MathUtils.clamp(
      Number(configured.randomStepChance) || 0,
      0,
      1
    )
  };
}

function updateAutoplayControl() {
  if (!autoplayToggleButton) return;
  autoplayToggleButton.disabled =
    !gameStarted || gameOver || tutorialState.active;
  autoplayToggleButton.setAttribute(
    "aria-pressed",
    String(autoplayEnabled)
  );
  autoplayToggleButton.textContent =
    `Autoplay: ${autoplayEnabled ? "On" : "Off"}`;
}

function setAutoplayEnabled(enabled) {
  if (!gameStarted || gameOver || tutorialState.active) return;
  autoplayEnabled = Boolean(enabled);
  automationRunId += 1;
  updateAutoplayControl();
  updateTurnInterface();
  window.dispatchEvent(
    new CustomEvent("wrath:autoplay-change", {
      detail: {
        enabled: autoplayEnabled,
        playerId: activePlayer
      }
    })
  );
  appendGameLog(
    autoplayEnabled
      ? "Autoplay enabled for all human-controlled characters."
      : "Autoplay disabled. Human-controlled characters are manual again."
  );

  if (autoplayEnabled) {
    window.setTimeout(
      () => resumeAutomationForCurrentPhase(),
      getAutomationThinkDelay(0.35)
    );
  }
}

function getPhaseDisplayName() {
  const labels = {
    loading: "Loading",
    setup: "Game setup",
    transitioning: "Changing turns",
    "awaiting-roll": `Player ${activePlayer}: roll dice`,
    rolling: `Player ${activePlayer}: rolling dice`,
    "resolving-card": `Player ${activePlayer}: resolving card`,
    moving: `Player ${activePlayer}: movement`,
    encounter: "Reyath encounter",
    reyath: "Reyath's turn",
    "game-over": "Game over"
  };

  return labels[turnPhase] ?? "Game in progress";
}

function updateTurnInterface() {
  turnPhaseLabel.textContent = getPhaseDisplayName();
  remainingMovesLabel.textContent =
    `Moves: ${Math.max(0, activePlayerMovement)}`;

  finishMovementButton.disabled =
    !gameStarted ||
    gameOver ||
    turnPhase !== "moving" ||
    activePlayerMovement <= 0 ||
    playerMoving ||
    turnTransitioning ||
    pendingTurnCompletion ||
    isActivePlayerAutomated() ||
    (
      tutorialControlsPlayer() &&
      !tutorialActionIsReady("finish")
    );

  rollButton.disabled =
    !gameStarted ||
    gameOver ||
    turnPhase !== "awaiting-roll" ||
    diceState !== "idle" ||
    turnTransitioning ||
    isActivePlayerAutomated() ||
    (
      tutorialControlsPlayer() &&
      !tutorialActionIsReady("roll")
    );

  if (characterAbilityButton) {
    const kit = getCharacterKit(activePlayer);
    const configuredPlayer = getConfiguredPlayer(activePlayer);
    characterAbilityButton.disabled =
      !gameStarted ||
      gameOver ||
      turnPhase !== "moving" ||
      playerMoving ||
      turnTransitioning ||
      encounterSequenceActive ||
      isActivePlayerAutomated() ||
      tutorialState.active ||
      kit === "adventurer";
    characterAbilityButton.textContent = configuredPlayer
      ? `${configuredPlayer.characterName}: Ability`
      : "Character ability";
  }

  updateAutoplayControl();
}

function ensureSetupSelections() {
  const usedIds = new Set();

  for (let index = 0; index < setupPlayerCount; index += 1) {
    const character = setupCharacterSelections[index];

    if (!character || usedIds.has(character.rosterId)) {
      setupCharacterSelections[index] = null;
      continue;
    }

    usedIds.add(character.rosterId);
  }

  for (let index = 0; index < setupPlayerCount; index += 1) {
    if (setupCharacterSelections[index]) continue;

    const availableCharacter = characterRoster.find(
      (character) => !usedIds.has(character.rosterId)
    );

    if (availableCharacter) {
      setupCharacterSelections[index] = availableCharacter;
      usedIds.add(availableCharacter.rosterId);
    }
  }

  for (let index = 0; index < setupPlayerCount; index += 1) {
    if (!setupControlSelections[index]) {
      setupControlSelections[index] = index === 0 ? "human" : "bot";
    }
  }
}

function renderCharacterSelection() {
  ensureSetupSelections();
  characterSelectionGrid.replaceChildren();

  for (let index = 0; index < setupPlayerCount; index += 1) {
    const selectedCharacter = setupCharacterSelections[index];
    const playerNumber = index + 1;
    const card = document.createElement("article");
    card.className = "character-selection-card";

    const controllerToggle = document.createElement("button");
    const controllerType = setupControlSelections[index] ?? "bot";
    controllerToggle.type = "button";
    controllerToggle.className = "controller-type-toggle";
    controllerToggle.dataset.controller = controllerType;
    controllerToggle.textContent = controllerType === "human"
      ? "Player"
      : "Bot";
    controllerToggle.setAttribute(
      "aria-label",
      `Player ${playerNumber} controller: ${controllerType === "human" ? "human player" : "bot"}. Click to change.`
    );
    controllerToggle.disabled = tutorialRequested;
    controllerToggle.addEventListener("click", () => {
      setupControlSelections[index] =
        setupControlSelections[index] === "human" ? "bot" : "human";
      renderCharacterSelection();
    });

    const portrait = document.createElement("img");
    portrait.className = "character-selection-portrait";
    portrait.src = selectedCharacter?.sprite ?? "";
    portrait.alt = selectedCharacter
      ? `${selectedCharacter.characterName} portrait`
      : "Character portrait";

    const label = document.createElement("label");
    label.htmlFor = `player-${playerNumber}-character`;
    label.textContent = `Player ${playerNumber}`;

    const role = document.createElement("p");
    role.className = "character-selection-role";
    role.textContent = selectedCharacter?.role ?? "Adventurer";

    const select = document.createElement("select");
    select.id = `player-${playerNumber}-character`;
    select.dataset.playerIndex = String(index);
    select.setAttribute(
      "aria-label",
      `Choose Player ${playerNumber}'s character`
    );

    characterRoster.forEach((character) => {
      const option = document.createElement("option");
      option.value = character.rosterId;
      option.textContent = character.characterName;
      option.selected =
        character.rosterId === selectedCharacter?.rosterId;
      select.append(option);
    });

    select.addEventListener("change", () => {
      const nextCharacter = characterRoster.find(
        (character) => character.rosterId === select.value
      );

      if (!nextCharacter) return;

      const previousCharacter = setupCharacterSelections[index];
      const duplicateIndex = setupCharacterSelections
        .slice(0, setupPlayerCount)
        .findIndex(
          (character, candidateIndex) =>
            candidateIndex !== index &&
            character?.rosterId === nextCharacter.rosterId
        );

      setupCharacterSelections[index] = nextCharacter;

      if (duplicateIndex >= 0) {
        setupCharacterSelections[duplicateIndex] = previousCharacter;
      }

      gameSetupError.textContent = "";
      renderCharacterSelection();
    });

    card.append(controllerToggle, portrait, role, label, select);
    characterSelectionGrid.append(card);
  }

  playerCountOutput.textContent =
    `${setupPlayerCount} player${setupPlayerCount === 1 ? "" : "s"}`;
  setButtonArt(playerCountOutput, `count-${setupPlayerCount}`);

  const { minimum, maximum } = getPlayerCountBounds();
  playerCountDecreaseButton.disabled = setupPlayerCount <= minimum;
  playerCountIncreaseButton.disabled = setupPlayerCount >= maximum;
}

function changeSetupPlayerCount(amount) {
  if (tutorialRequested) return;
  const { minimum, maximum } = getPlayerCountBounds();
  setupPlayerCount = THREE.MathUtils.clamp(
    setupPlayerCount + amount,
    minimum,
    maximum
  );
  gameSetupError.textContent = "";
  renderCharacterSelection();
}

function configureGameSetup(data) {
  characterRoster = data.players.map((player, index) => ({
    rosterId: `character-${index + 1}`,
    characterName: player.characterName ?? `Character ${index + 1}`,
    sprite: player.sprite,
    role: player.role,
    abilityKit:
      player.abilityKit ?? CHARACTER_KITS[player.characterName],
    inventoryIcon:
      player.inventoryIcon ??
      CHARACTER_INVENTORY_ICONS[player.characterName],
    abilities: player.abilities ?? {},
    scale: getCharacterScale(player),
    startPosition: {
      column: Number(player.startPosition?.column) || 0,
      row: Number(player.startPosition?.row) || 0
    }
  }));

  const { maximum } = getPlayerCountBounds();
  setupPlayerCount = Math.min(maximum, characterRoster.length);
  setupCharacterSelections = characterRoster.slice();
  const defaultHumanPlayers = THREE.MathUtils.clamp(
    Number(data.rules?.automation?.defaultHumanPlayers) || 1,
    0,
    setupPlayerCount
  );
  setupControlSelections = Array.from(
    { length: setupPlayerCount },
    (_, index) => index < defaultHumanPlayers ? "human" : "bot"
  );
  turnPhase = "setup";
  rollButton.disabled = true;
  renderCharacterSelection();
  updateTurnInterface();
}

async function startConfiguredGame() {
  const chosenCharacters = setupCharacterSelections.slice(
    0,
    setupPlayerCount
  );
  const uniqueCharacters = new Set(
    chosenCharacters.map((character) => character?.rosterId)
  );

  if (
    chosenCharacters.some((character) => !character) ||
    uniqueCharacters.size !== chosenCharacters.length
  ) {
    gameSetupError.textContent =
      "Each participating player must use a different character.";
    return;
  }

  startGameButton.disabled = true;
  loadedGameData.players = chosenCharacters.map((character, index) => ({
    id: index + 1,
    name: `Player ${index + 1}`,
    characterName: character.characterName,
    sprite: character.sprite,
    role: character.role,
    abilityKit: character.abilityKit,
    inventoryIcon: character.inventoryIcon,
    abilities: { ...(character.abilities ?? {}) },
    scale: character.scale ?? 1,
    startPosition: { ...character.startPosition },
    controlType: setupControlSelections[index] ?? "bot"
  }));

  gameOver = false;
  defeatedPlayerIds.clear();
  characterAbilityState.clear();
  boardEventLog?.replaceChildren();
  gameOverLayer.hidden = true;

  activePlayer = 1;
  currentRound = 1;
  queuedReyathMovement = 0;
  queuedReyathAttacks = [];
  reyathMovementMode = "nearest-player";
  reyathPatrolDirection = -1;
  currentReyathIntent = "hunt";
  reyathIntentBag = [];
  strongWindsNextEligibleRound = 1;
  reyathReforming = false;
  pendingTurnCompletion = false;
  encounterSequenceActive = false;
  encounterFeedbackActive = false;
  encounterRollRequest = null;
  activeReyathCard = null;
  playerMovementBudgets.clear();
  activePlayerMovement = 0;
  autoplayEnabled = false;
  automationRunId += 1;
  automatedMovementRunning = false;
  currentReyathMaxHealth = Math.max(
    1,
    Number(loadedGameData.reyath?.maxHealth) || 20
  );
  currentReyathHealth = THREE.MathUtils.clamp(
    Number(loadedGameData.reyath?.health) || currentReyathMaxHealth,
    0,
    currentReyathMaxHealth
  );

  if (!renderer || !scene) {
    gameSetupError.textContent =
      "This game requires WebGL for the Three.js board and dice. Enable hardware acceleration or open it in a WebGL-capable browser.";
    startGameButton.disabled = false;
    return;
  }

  buildThreeBoard(
    loadedGameData.board,
    loadedGameData.textures?.board,
    loadedGameData.players,
    loadedGameData.reyath
  );
  renderPlayers(
    loadedGameData.players,
    loadedGameData.textures?.ui
  );

  gameStarted = true;
  gameAudio.scene("match", currentReyathHealth);
  gameAudio.prepare("strongWind", "thunder", "shriek", "win", "lose", "rubble");
  gameSetupLayer.hidden = true;
  if (tutorialRequested) {
    initializeFirstTurnTutorial();
  } else {
    resetFirstTurnTutorial();
  }

  window.dispatchEvent(
    new CustomEvent("wrath:ready", {
      detail: {
        data: loadedGameData,
        playerId: activePlayer
      }
    })
  );

  await beginPlayerTurn(loadedGameData.players[0].id);
}

function returnToGameSetup() {
  clearStormBolts();
  clearPlayerGainEffects();
  gameAudio.scene("menu");
  gameStarted = false;
  gameOver = false;
  turnPhase = "setup";
  turnTransitioning = false;
  pendingTurnCompletion = false;
  encounterSequenceActive = false;
  encounterFeedbackActive = false;
  encounterRollRequest = null;
  activeReyathCard = null;
  queuedReyathMovement = 0;
  queuedReyathAttacks = [];
  currentReyathIntent = "hunt";
  reyathIntentBag = [];
  strongWindsNextEligibleRound = 1;
  reyathReforming = false;
  defeatedPlayerIds.clear();
  playerMovementBudgets.clear();
  activePlayerMovement = 0;
  autoplayEnabled = false;
  automationRunId += 1;
  automatedMovementRunning = false;
  resetFirstTurnTutorial();
  currentReyathMaxHealth = Math.max(
    1,
    Number(loadedGameData.reyath?.maxHealth) || 20
  );
  currentReyathHealth = currentReyathMaxHealth;

  gameOverLayer.hidden = true;
  encounterLayer.hidden = true;
  encounterLayer.classList.remove("is-visible", "is-interactive");
  turnTransitionLayer.hidden = true;
  turnTransitionLayer.classList.remove("is-visible");
  gameSetupLayer.hidden = false;
  startGameButton.disabled = false;
  rollButton.disabled = true;
  finishMovementButton.disabled = true;
  boardEventLog?.replaceChildren();

  const { maximum } = getPlayerCountBounds();
  setupPlayerCount = Math.min(maximum, characterRoster.length);
  setupCharacterSelections = characterRoster.slice();
  setupControlSelections = Array.from(
    { length: setupPlayerCount },
    (_, index) => index === 0 ? "human" : "bot"
  );
  configureSetupExperience();
  renderCharacterSelection();
  diceStatus.textContent = "Choose players to begin a new game.";
  boardStatus.textContent = "Game setup reopened.";
  updateTurnInterface();

  window.dispatchEvent(new CustomEvent("wrath:reset-game"));
}

function finishActivePlayerMovement({ automated = false } = {}) {
  if (
    !gameStarted ||
    turnPhase !== "moving" ||
    playerMoving ||
    encounterSequenceActive ||
    pendingTurnCompletion ||
    (isActivePlayerAutomated() && !automated) ||
    (
      tutorialControlsPlayer() &&
      !tutorialActionIsReady("finish")
    )
  ) {
    return;
  }

  const tutorialFinish = tutorialActionIsReady("finish");

  activePlayerMovement = 0;
  playerMovementBudgets.set(activePlayer, 0);
  updateTurnInterface();

  window.dispatchEvent(
    new CustomEvent("wrath:player-step-complete", {
      detail: {
        playerId: activePlayer,
        column: playerPosition.column,
        row: playerPosition.row,
        remainingMoves: 0,
        finishedEarly: true
      }
    })
  );

  boardStatus.textContent =
    `Player ${activePlayer} finished movement early.`;

  if (tutorialFinish) {
    setTutorialStep("watch", {
      pendingAction: () => completeActivePlayerTurn()
    });
    return;
  }

  completeActivePlayerTurn();
}

function getLegalAutomatedSteps(playerId) {
  const position = playerPositions.get(Number(playerId));
  if (!position) return [];

  const directions = [
    { columnChange: 1, rowChange: 0, axis: "column" },
    { columnChange: -1, rowChange: 0, axis: "column" },
    { columnChange: 0, rowChange: 1, axis: "row" },
    { columnChange: 0, rowChange: -1, axis: "row" }
  ];

  if (getCharacterKit(playerId) === "khaos") {
    directions.push(
      { columnChange: 1, rowChange: 1, axis: "diagonal" },
      { columnChange: -1, rowChange: 1, axis: "diagonal" },
      { columnChange: 1, rowChange: -1, axis: "diagonal" },
      { columnChange: -1, rowChange: -1, axis: "diagonal" }
    );
  }

  return directions
    .map((direction) => ({
      ...direction,
      column: position.column + direction.columnChange,
      row: position.row + direction.rowChange
    }))
    .filter((destination) =>
      destination.column >= 0 &&
      destination.column <= 3 &&
      destination.row >= 0 &&
      destination.row <= 4
    )
    .filter((destination) => {
      const permission = {
        playerId: Number(playerId),
        from: { ...position },
        to: {
          column: destination.column,
          row: destination.row
        },
        allowed: true,
        reason: ""
      };
      window.dispatchEvent(
        new CustomEvent("wrath:movement-permission-query", {
          detail: permission
        })
      );
      return permission.allowed;
    });
}

function chooseAutomatedPlayerStep(playerId) {
  const strategy = getPlayerAutomationStrategy(playerId);
  const legalSteps = getLegalAutomatedSteps(playerId);
  if (legalSteps.length === 0) return null;

  if (Math.random() < strategy.randomStepChance) {
    return legalSteps[Math.floor(Math.random() * legalSteps.length)];
  }

  return legalSteps
    .map((step) => ({
      ...step,
      distance:
        Math.abs(step.column - reyathPosition.column) +
        Math.abs(step.row - reyathPosition.row),
      axisPreference: step.axis === strategy.preferredAxis ? 0 : 1
    }))
    .sort((first, second) =>
      first.distance - second.distance ||
      first.axisPreference - second.axisPreference ||
      first.row - second.row ||
      first.column - second.column
    )[0];
}

function shouldAutomatedPlayerFinishEarly(playerId) {
  const player = getConfiguredPlayer(playerId);
  if (!player || player.controlType !== "bot") return false;

  const strategy = getPlayerAutomationStrategy(playerId);
  if (strategy.finishWhenHealthAtOrBelow <= 0) return false;

  const state = getPlayerAutomationSnapshot(playerId);
  const position = playerPositions.get(Number(playerId));
  if (!position) return false;
  const distanceToReyath =
    Math.abs(position.column - reyathPosition.column) +
    Math.abs(position.row - reyathPosition.row);

  return (
    state.health <= strategy.finishWhenHealthAtOrBelow &&
    state.armor <= 0 &&
    distanceToReyath <= strategy.cautionDistance
  );
}

async function runAutomatedMovementTurn(playerId, runId = automationRunId) {
  if (automatedMovementRunning || !isPlayerAutomated(playerId)) return;
  automatedMovementRunning = true;

  try {
    while (
      !gameOver &&
      runId === automationRunId &&
      Number(activePlayer) === Number(playerId) &&
      isPlayerAutomated(playerId)
    ) {
      while (
        !gameOver &&
        runId === automationRunId &&
        (playerMoving || encounterSequenceActive)
      ) {
        await waitFor(80);
      }

      /*
        A reforming Reyath cannot be challenged. Bots and autoplay players
        acknowledge that state immediately instead of repeatedly trying to
        path into the Hollow and leaving the turn waiting for an encounter
        that is not allowed to begin.
      */
      if (
        reyathReforming &&
        turnPhase === "moving" &&
        !pendingTurnCompletion
      ) {
        boardStatus.textContent =
          `Player ${playerId}'s automated turn recognizes that Reyath is reforming and finishes movement.`;
        appendGameLog(boardStatus.textContent, "neutral");
        finishActivePlayerMovement({ automated: true });
        break;
      }

      if (
        turnPhase !== "moving" ||
        activePlayerMovement <= 0 ||
        pendingTurnCompletion
      ) {
        break;
      }

      if (shouldAutomatedPlayerFinishEarly(playerId)) {
        boardStatus.textContent =
          `Player ${playerId}'s ${getPlayerAutomationStrategy(playerId).style} bot finished movement to avoid a risky encounter.`;
        finishActivePlayerMovement({ automated: true });
        break;
      }

      const step = chooseAutomatedPlayerStep(playerId);
      if (!step) {
        boardStatus.textContent =
          `Player ${playerId}'s bot found no legal movement path.`;
        finishActivePlayerMovement({ automated: true });
        break;
      }

      const previousColumn = playerPosition.column;
      const previousRow = playerPosition.row;
      movePlayer(
        step.columnChange,
        step.rowChange,
        { automated: true }
      );

      while (
        !gameOver &&
        runId === automationRunId &&
        (playerMoving || encounterSequenceActive)
      ) {
        await waitFor(80);
      }

      if (
        playerPosition.column === previousColumn &&
        playerPosition.row === previousRow &&
        turnPhase === "moving"
      ) {
        finishActivePlayerMovement({ automated: true });
        break;
      }

      await waitFor(getAutomationThinkDelay(0.35));
    }
  } finally {
    automatedMovementRunning = false;
    updateTurnInterface();
  }
}

function resumeAutomationForCurrentPhase() {
  if (
    !gameStarted ||
    gameOver ||
    turnTransitioning ||
    !isActivePlayerAutomated()
  ) {
    return;
  }

  const playerId = activePlayer;
  const runId = automationRunId;

  if (turnPhase === "awaiting-roll") {
    rollDice({ automated: true });
    return;
  }

  if (turnPhase === "moving") {
    runAutomatedMovementTurn(playerId, runId);
    return;
  }

  if (turnPhase === "encounter" && encounterRollRequest) {
    handleEncounterRollButton();
  }
}

function getInventoryPanelBounds() {
  return {
    minimum: 110,
    maximum: Math.max(
      150,
      Math.min(420, Math.round(window.innerHeight * 0.46))
    )
  };
}

function setInventoryPanelHeight(nextHeight, persist = true) {
  const { minimum, maximum } = getInventoryPanelBounds();
  inventoryPanelHeight = THREE.MathUtils.clamp(
    Math.round(Number(nextHeight) || minimum),
    minimum,
    maximum
  );

  document.documentElement.style.setProperty(
    "--inventory-panel-height",
    `${inventoryPanelHeight}px`
  );
  inventoryResizer.setAttribute(
    "aria-valuenow",
    String(inventoryPanelHeight)
  );
  inventoryResizer.setAttribute("aria-valuemax", String(maximum));

  if (persist) {
    try {
      localStorage.setItem(
        "wrath-inventory-panel-height",
        String(inventoryPanelHeight)
      );
    } catch {
      // Storage may be unavailable in privacy-restricted previews.
    }
  }

  requestAnimationFrame(() => {
    resizeThreeBoard();
  });
}

function resetInventoryPanelHeight() {
  const defaultHeight = THREE.MathUtils.clamp(
    Math.round(window.innerHeight * 0.22),
    150,
    250
  );
  setInventoryPanelHeight(defaultHeight);
}

function initializeInventoryResizer() {
  let savedHeight = null;

  try {
    savedHeight = Number(
      localStorage.getItem("wrath-inventory-panel-height")
    );
  } catch {
    savedHeight = null;
  }

  if (Number.isFinite(savedHeight) && savedHeight > 0) {
    setInventoryPanelHeight(savedHeight, false);
  } else {
    resetInventoryPanelHeight();
  }
}

function beginInventoryResize(event) {
  if (event.button !== 0) return;

  inventoryResizeStartY = event.clientY;
  inventoryResizeStartHeight = inventoryPanelHeight;
  inventoryResizer.classList.add("is-resizing");
  document.body.classList.add("is-resizing-panels");
  inventoryResizer.setPointerCapture?.(event.pointerId);
  event.preventDefault();
}

function continueInventoryResize(event) {
  if (!inventoryResizer.classList.contains("is-resizing")) return;

  const verticalDifference = inventoryResizeStartY - event.clientY;
  setInventoryPanelHeight(
    inventoryResizeStartHeight + verticalDifference,
    false
  );
}

function finishInventoryResize(event) {
  if (!inventoryResizer.classList.contains("is-resizing")) return;

  inventoryResizer.classList.remove("is-resizing");
  document.body.classList.remove("is-resizing-panels");
  inventoryResizer.releasePointerCapture?.(event.pointerId);
  setInventoryPanelHeight(inventoryPanelHeight, true);
}

function handleInventoryResizerKeyboard(event) {
  const changes = {
    ArrowUp: 18,
    ArrowDown: -18,
    PageUp: 48,
    PageDown: -48
  };

  if (event.code === "Home") {
    event.preventDefault();
    resetInventoryPanelHeight();
    return;
  }

  const change = changes[event.code];

  if (!change) return;

  event.preventDefault();
  setInventoryPanelHeight(inventoryPanelHeight + change);
}

// =====================================================
// TURN ORDER + AUTONOMOUS REYATH
// =====================================================

function waitFor(milliseconds) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

// =====================================================
// PRIORITY 4 — MOTION + PROCEDURAL SOUND
// =====================================================

// Use the same master switch everywhere, including before a match.
const soundControls = [soundToggleButton].filter(Boolean);
for (const host of [
  preGameHome?.querySelector(".home-demo-notice"),
  archivePage?.querySelector(".pre-game-header > div"),
  aboutPage?.querySelector(".pre-game-header > div")
]) {
  if (!host) continue;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "board-control sound-control";
  button.dataset.menuSound = "";
  if (preGameHome?.contains(host)) host.prepend(button, " ");
  else host.append(button);
  soundControls.push(button);
}

function updateSoundControls() {
  for (const button of soundControls) {
    const on = gameAudio.enabled;
    // Integer coordinates keep the horn bell, valve and canister crisp.
    button.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
      <path d="M2 6h7V5h3V3h3v10h-3v-2H9v-1H6v2H4v-2H2zM2 13h7v1h1v7H9v1H2v-1H1v-7h1z"/>
      ${on ? '<path d="M17 6h2v4h-2zM20 3h2v2h-2zM22 5h2v6h-2zM20 11h2v2h-2z"/>'
        : '<path d="M17 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z"/>'}
    </svg>`;
    Object.assign(button.style, { width: "44px", minWidth: "44px", height: "44px",
      padding: "0", display: "inline-grid", placeItems: "center", clipPath: "none" });
    button.title = on ? "Mute sound" : "Unmute sound";
    button.setAttribute("aria-pressed", String(gameAudio.enabled));
    button.setAttribute("aria-label", "Game music and sound effects");
  }
}
function toggleSound() {
  gameAudio.toggle();
  if (gameAudio.enabled) gameAudio.effect("click");
  updateSoundControls();
}
for (const button of soundControls) button.addEventListener("click", toggleSound);
updateSoundControls();

document.addEventListener("click", event => {
  const control = event.target.closest?.("button, [role='button'], .archive-card-entry, .deck-card, .drawn-card");
  if (event.isTrusted && control && !control.matches(":disabled, [aria-disabled='true']") && !soundControls.includes(control)) {
    gameAudio.effect("click");
  }
}, true);

function rememberSpriteRestPose(sprite, groundY = sprite?.position.y ?? 0) {
  if (!sprite) return;
  sprite.userData.baseScale = sprite.scale.clone();
  sprite.userData.groundY = groundY;
  sprite.userData.animationState = sprite.userData.animationState ?? "idle";
  sprite.userData.animationUntil = 0;
  sprite.userData.isPathAnimating = false;
  sprite.userData.animationPhase =
    Number(sprite.userData.playerId ?? 5) * 0.73;
}

function setPlayerAnimationState(playerId, state, duration = 520) {
  const sprite = playerSprites.get(Number(playerId));
  if (!sprite) return;
  sprite.userData.animationState = state;
  sprite.userData.animationUntil = performance.now() + duration;
}

function setReyathAnimationState(state, duration = 650) {
  if (!reyathSprite) return;
  reyathSprite.userData.animationState = state;
  reyathSprite.userData.animationUntil = performance.now() + duration;
}

function resetSpriteVisuals(sprite, opacity = 1) {
  const baseScale = sprite.userData.baseScale ?? sprite.scale;
  const facing = Math.sign(sprite.scale.x) || 1;
  sprite.scale.set(
    Math.abs(baseScale.x) * facing,
    baseScale.y,
    baseScale.z
  );
  sprite.material.color.setHex(0xffffff);
  sprite.material.rotation = 0;
  sprite.material.opacity = opacity;
}

function updatePlayerSpriteAnimation(sprite, playerId, time) {
  if (!sprite?.material) return;

  const defeated = defeatedPlayerIds.has(Number(playerId));
  const defaultOpacity = Number(playerId) === Number(activePlayer) ? 1 : 0.72;
  const phase = sprite.userData.animationPhase ?? 0;
  const stateExpired =
    sprite.userData.animationUntil > 0 &&
    time >= sprite.userData.animationUntil;

  if (stateExpired && !defeated) {
    sprite.userData.animationState = "idle";
    sprite.userData.animationUntil = 0;
  }

  updateIdleFrameTexture(
    sprite,
    time,
    !defeated &&
      !sprite.userData.isPathAnimating &&
      sprite.userData.animationState === "idle"
  );

  if (defeated) {
    resetSpriteVisuals(sprite, 0.2);
    sprite.material.rotation = -0.95;
    sprite.material.color.setHex(0x777777);
    sprite.scale.multiplyScalar(0.82);
    return;
  }

  if (!sprite.userData.isPathAnimating) {
    resetSpriteVisuals(sprite, defaultOpacity);
    const activeBoost = Number(playerId) === Number(activePlayer) ? 1.35 : 1;
    sprite.position.y =
      (sprite.userData.groundY ?? sprite.position.y) +
      Math.sin(time * 0.0032 + phase) * 0.055 * activeBoost;
  }

  const effectProgress = THREE.MathUtils.clamp(
    (sprite.userData.animationUntil - time) / 520,
    0,
    1
  );
  const pulse = Math.sin((1 - effectProgress) * Math.PI * 4);

  if (sprite.userData.animationState === "hurt") {
    sprite.material.color.setHex(0xff6262);
    sprite.scale.x *= 1 + pulse * 0.07;
  } else if (sprite.userData.animationState === "heal") {
    sprite.material.color.setHex(0x69ff70);
    sprite.scale.multiplyScalar(1 + Math.max(0, pulse) * 0.08);
  } else if (sprite.userData.animationState === "armor-gain") {
    sprite.material.color.setHex(0xffee4a);
  } else if (sprite.userData.animationState === "armor") {
    sprite.material.color.setHex(0x83bdff);
  } else if (sprite.userData.animationState === "perk") {
    sprite.material.color.setHex(0xffe766);
    sprite.scale.multiplyScalar(1 + Math.max(0, pulse) * 0.06);
  }
}

function updateReyathSpriteAnimation(time) {
  if (!reyathSprite?.material) return;

  updateIdleFrameTexture(
    reyathSprite,
    time,
    !reyathSprite.userData.isPathAnimating &&
      reyathSprite.userData.animationState === "idle"
  );

  if (reyathSprite.userData.isPathAnimating) return;

  resetSpriteVisuals(reyathSprite, reyathState === "dormant" ? 0.78 : 1);
  const baseY = reyathSprite.userData.groundY ?? reyathSprite.position.y;
  const speed = reyathState === "dormant" ? 0.0018 : 0.004;
  const distance = reyathState === "dormant" ? 0.08 : 0.14;
  reyathSprite.position.y = baseY + Math.sin(time * speed) * distance;

  if (
    reyathSprite.userData.animationUntil > 0 &&
    time >= reyathSprite.userData.animationUntil
  ) {
    reyathSprite.userData.animationState = "idle";
    reyathSprite.userData.animationUntil = 0;
  }

  const state = reyathSprite.userData.animationState;
  if (state === "hurt") {
    reyathSprite.material.color.setHex(0xff4040);
    reyathSprite.scale.multiplyScalar(
      0.93 + Math.sin(time * 0.024) * 0.04
    );
  } else if (state === "attacking") {
    reyathSprite.material.color.setHex(0x8fd7ff);
    reyathSprite.scale.multiplyScalar(
      1.04 + Math.max(0, Math.sin(time * 0.02)) * 0.08
    );
  }
}

function updateReyathMagicCircle(time) {
  if (!reyathMagicCircleSprite?.material || !reyathSprite) return;

  reyathMagicCircleSprite.position.copy(reyathSprite.position);

  const rotationDuration =
    reyathMagicCircleSprite.userData.rotationDuration ?? 7500;
  const elapsed = Math.max(
    0,
    time - (reyathMagicCircleSprite.userData.rotationStartedAt ?? 0)
  );

  // Negative rotation produces a clockwise loop when viewed on screen.
  reyathMagicCircleSprite.material.rotation =
    -((elapsed % rotationDuration) / rotationDuration) * Math.PI * 2;
}

// Cache the artwork, not the animated sprites. Trim only the texture UVs:
// heart-point.png has wider transparent margins than armor-point.png.
function gainIcon(kind) {
  if (gainIcons.has(kind)) return gainIcons.get(kind);
  const map = new THREE.TextureLoader().load(INVENTORY_ICON_PATHS[kind], texture => {
    preparePixelArtTexture(texture);
    const img = texture.image;
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    let rgba;
    try { rgba = ctx.getImageData(0, 0, img.width, img.height).data; }
    catch { return; } // A cross-origin skin can still display untrimmed.
    let left = img.width, top = img.height, right = -1, bottom = -1;
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      if (rgba[(y * img.width + x) * 4 + 3] < 16) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right < left) return;
    const w = right - left + 1, h = bottom - top + 1;
    texture.repeat.set(w / img.width, h / img.height);
    texture.offset.set(left / img.width, (img.height - bottom - 1) / img.height);
    texture.userData.artAspect = w / h;
  });
  gainIcons.set(kind, map);
  return map;
}

function gainHaloTexture() {
  if (gainHaloMap) return gainHaloMap;
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 32 * 32; i++) {
    const radius = Math.hypot(i % 32 - 15.5, Math.floor(i / 32) - 15.5) / 16;
    const alpha = Math.round(255 * Math.max(0, 1 - radius * radius) ** 2);
    pixels.set([255, 255, 255, alpha], i * 4);
  }
  gainHaloMap = preparePixelArtTexture(new THREE.DataTexture(pixels, 32, 32));
  return gainHaloMap;
}

function clearPlayerGainEffects() {
  for (const key of playerGainEffects.keys()) removePlayerGainEffect(key);
}

function removePlayerGainEffect(key) {
  const effect = playerGainEffects.get(key);
  for (const sprite of [effect.icon, effect.halo]) {
    sprite.removeFromParent();
    sprite.material.dispose(); // maps are shared between characters and matches
  }
  playerGainEffects.delete(key);
}

function startPlayerGainEffect(playerId, kind) {
  const pawn = playerSprites.get(Number(playerId));
  if (!gameStarted || gameOver || !pawn?.parent) return;
  const key = playerId + ":" + kind;
  if (playerGainEffects.has(key)) removePlayerGainEffect(key);
  const makeSprite = material => new THREE.Sprite(new THREE.SpriteMaterial({
    transparent: true, toneMapped: false, depthWrite: false, depthTest: false, ...material
  }));
  const icon = makeSprite({ map: gainIcon(kind) });
  const halo = makeSprite({ map: gainHaloTexture(), color: kind === "heart" ? 0x44ff50 : 0xffe825,
    blending: THREE.AdditiveBlending });
  halo.renderOrder = pawn.renderOrder - 0.1;
  icon.renderOrder = 100;
  pawn.parent.add(halo, icon);
  playerGainEffects.set(key, { icon, halo, pawn, playerId, kind, start: performance.now() });
  updatePlayerGainEffects(performance.now());
}

function updatePlayerGainEffects(time) {
  for (const [key, { icon, halo, pawn, playerId, kind, start }] of playerGainEffects) {
    const t = Math.max(0, (time - start) / 1450);
    if (t >= 1 || !pawn.parent || defeatedPlayerIds.has(Number(playerId))) {
      removePlayerGainEffect(key); continue;
    }
    const height = pawn.userData.baseScale?.y || pawn.scale.y;
    const fade = Math.min(1, (1 - t) / 0.6);
    const reduced = reducedMotionQuery.matches;
    const paired = playerGainEffects.has(playerId + (kind === "heart" ? ":armor" : ":heart"));
    const size = height * 0.31;
    const aspect = icon.material.map.userData.artAspect || 1;
    icon.visible = Boolean(icon.material.map.image?.width);
    // Billboard offsets stay above the character even with a top-down camera.
    icon.position.copy(pawn.position);
    icon.scale.set(size * aspect, size, 1);
    icon.center.set(0.5 + (paired ? (kind === "heart" ? 0.64 : -0.64) / aspect : 0),
      0.5 - (0.66 + (reduced ? 0 : 0.48 * t)) * height / size);
    icon.material.opacity = fade;
    halo.position.copy(pawn.position);
    const spread = reduced ? 1 : 1 + 0.1 * t;
    halo.scale.set(height * 1.35 * spread, height * 1.45 * spread, 1);
    halo.material.opacity = 0.95 * (1 - t);
  }
}

function updateBoardAnimationStates(time) {
  updatePlayerGainEffects(time);
  updateReyathMagicCircle(time);

  // Priority Patch 6.91
  updateDestroyedTileEffects(time);

  if (reducedMotionQuery.matches) return;

  playerSprites.forEach((sprite, playerId) => {
    updatePlayerSpriteAnimation(sprite, playerId, time);
  });
  updateReyathSpriteAnimation(time);
  updateReyathMagicCircle(time);

  locationTilesById.forEach((tile) => {
    if (!tile.userData.destroyed || tile === hoveredTile) return;
    const pulse = 0.08 + (Math.sin(time * 0.003 + tile.userData.locationId) + 1) * 0.035;
    tile.material.emissive.setRGB(pulse * 1.8, pulse * 0.18, pulse * 0.18);
  });

  if (weatherRoadTile?.userData.transitionStartedAt) {
    const progress = Math.min(
      (time - weatherRoadTile.userData.transitionStartedAt) / 700,
      1
    );
    const wave = Math.sin(progress * Math.PI);
    weatherRoadTile.scale.y = 1 + wave * 0.18;
    weatherRoadTile.material.emissive.setRGB(
      wave * 0.18,
      wave * 0.24,
      wave * 0.28
    );
    if (progress >= 1) {
      weatherRoadTile.scale.y = 1;
      weatherRoadTile.material.emissive.setHex(
        weatherRoadTile.userData.baseEmissive ?? 0x000000
      );
      weatherRoadTile.userData.transitionStartedAt = 0;
    }
  }
}

function appendGameLog(message, tone = "neutral") {
  if (!boardEventLog || !message) return;

  const entry = document.createElement("li");
  entry.dataset.tone = tone;
  entry.textContent = message;
  entry.classList.add("is-new");
  boardEventLog.append(entry);

  window.setTimeout(() => entry.classList.remove("is-new"), 320);

  while (boardEventLog.children.length > 4) {
    boardEventLog.firstElementChild?.remove();
  }
}

function updateReyathHud(detail = {}) {
  const health = Math.max(0, Number(detail.health) || 0);
  const maxHealth = Math.max(1, Number(detail.maxHealth) || 20);
  currentReyathHealth = health;
  if (gameStarted && !gameOver) gameAudio.health(health);
  currentReyathMaxHealth = maxHealth;
  const percentage = THREE.MathUtils.clamp(
    (health / maxHealth) * 100,
    0,
    100
  );

  reyathHealthFill.style.width = `${percentage}%`;
  reyathHealthValue.textContent = `${health} / ${maxHealth} HP`;
  reyathHealthFill.parentElement?.setAttribute(
    "aria-valuemax",
    String(maxHealth)
  );
  reyathHealthFill.parentElement?.setAttribute(
    "aria-valuenow",
    String(health)
  );

  if (detail.state) {
    reyathStateValue.textContent = detail.state;
  }

  if (Number(detail.damage) > 0) {
    reyathHud.classList.remove("is-damaged");
    requestAnimationFrame(() => reyathHud.classList.add("is-damaged"));
    window.setTimeout(() => reyathHud.classList.remove("is-damaged"), 520);
  }
}

function getEncounterPlayerSuccessChance({
  mode = "combat",
  homeTurf = false
} = {}) {
  if (mode === "combat" && homeTurf) {
    const configuredChance = Number(
      loadedGameData.rules?.reyath?.homeTurfCombat
        ?.playerSuccessChance
    );
    return THREE.MathUtils.clamp(
      Number.isFinite(configuredChance) ? configuredChance : 0.25,
      0,
      1
    );
  }

  const fallbackTiers = [
    { reyathHealth: 20, playerSuccessChance: 0.75 },
    { reyathHealth: 10, playerSuccessChance: 0.6 },
    { reyathHealth: 5, playerSuccessChance: 0.5 }
  ];
  const configuredTiers =
    loadedGameData.rules?.balance?.encounterAdvantage;
  const tiers = (
    Array.isArray(configuredTiers) && configuredTiers.length > 0
      ? configuredTiers
      : fallbackTiers
  )
    .map((tier) => ({
      health: Number(tier.reyathHealth),
      chance: THREE.MathUtils.clamp(
        Number(tier.playerSuccessChance),
        0,
        1
      )
    }))
    .filter(
      (tier) =>
        Number.isFinite(tier.health) &&
        Number.isFinite(tier.chance)
    )
    .sort((first, second) => second.health - first.health);

  if (tiers.length === 0) return 0.5;
  if (currentReyathHealth >= tiers[0].health) {
    return tiers[0].chance;
  }

  for (let index = 0; index < tiers.length - 1; index += 1) {
    const upper = tiers[index];
    const lower = tiers[index + 1];

    if (
      currentReyathHealth <= upper.health &&
      currentReyathHealth >= lower.health
    ) {
      const range = upper.health - lower.health;
      const progress = range > 0
        ? (currentReyathHealth - lower.health) / range
        : 0;
      return THREE.MathUtils.lerp(
        lower.chance,
        upper.chance,
        progress
      );
    }
  }

  return tiers[tiers.length - 1].chance;
}

function rollEncounterDie(
  threshold,
  { mode = "combat", homeTurf = false } = {}
) {
  const successChance = getEncounterPlayerSuccessChance({
    mode,
    homeTurf
  });
  const shouldSucceed = Math.random() < successChance;
  const faces = [1, 2, 3, 4, 5, 6].filter((face) =>
    shouldSucceed ? face >= threshold : face < threshold
  );
  const availableFaces = faces.length > 0
    ? faces
    : [1, 2, 3, 4, 5, 6];
  return availableFaces[
    Math.floor(Math.random() * availableFaces.length)
  ];
}

async function showEncounterFeedback({
  kicker = "Reyath encounter",
  title = "Attack resolved",
  roll = null,
  message = "",
  duration = PROJECTED_LIGHTBOX_HOLD_DURATION
} = {}) {
  while (encounterFeedbackActive && !gameOver) {
    await waitFor(80);
  }

  if (gameOver) return;
  encounterFeedbackActive = true;
  encounterKicker.textContent = kicker;
  encounterTitle.textContent = title;
  encounterContext.hidden = true;
  encounterDice.hidden = true;
  encounterRollButton.hidden = true;
  encounterLayer.classList.remove("is-interactive");
  encounterRoll.textContent = roll ?? "—";
  encounterRoll.hidden = roll === null;
  encounterMessage.textContent = message;
  encounterLayer.hidden = false;

  requestAnimationFrame(() => {
    encounterLayer.classList.add("is-visible");
  });

  await waitFor(Math.max(PROJECTED_LIGHTBOX_HOLD_DURATION, duration));
  encounterLayer.classList.remove("is-visible", "is-interactive");
  await waitFor(190);
  encounterLayer.hidden = true;
  encounterFeedbackActive = false;
}

async function requestEncounterDiceRoll({
  mode = "combat",
  playerId,
  threshold,
  card = null,
  damage = 0,
  damageBoost = 0,
  homeTurf = false
} = {}) {
  while (encounterFeedbackActive && !gameOver) {
    await waitFor(80);
  }

  if (gameOver) return null;
  encounterFeedbackActive = true;
  const previousFocus = document.activeElement;
  const isCombat = mode === "combat";
  const targetLabel = isCombat
    ? `Roll ${threshold}–6 to hit Reyath`
    : `Roll ${threshold}–6 to dodge`;

  encounterKicker.textContent = isCombat
    ? `Player ${playerId} · Direct combat`
    : `Player ${playerId} · Defensive roll`;
  encounterTitle.textContent = isCombat
    ? "Attack Reyath"
    : card?.name ?? "Dodge Reyath's attack";
  encounterContext.hidden = false;
  const advantagePercent = Math.round(
    getEncounterPlayerSuccessChance({ mode, homeTurf }) * 100
  );
  encounterContext.textContent = isCombat
    ? homeTurf
      ? `${targetLabel}. HOME-TURF DANGER: only one challenger may attack. Player success chance: ${advantagePercent}%; Reyath retaliation chance: ${100 - advantagePercent}%. Every player crowding this tile is exposed if the attack fails.`
      : `${targetLabel}. Successful damage: ${1 + damageBoost}${damageBoost > 0 ? ` (1 base + ${damageBoost} buff)` : ""}. Player success chance: ${advantagePercent}%.`
    : `${targetLabel}. Failed dodge damage: ${damage}. Player success chance: ${advantagePercent}%.`;
  encounterMessage.textContent = "Press Roll Dice when you are ready.";
  encounterRoll.hidden = true;
  encounterDice.hidden = false;
  encounterRollButton.hidden = false;
  encounterRollButton.disabled = false;
  encounterRollButton.textContent = "Roll dice";
  encounterLayer.hidden = false;
  encounterLayer.classList.add("is-interactive");

  await initializeEncounterDiceScene();
  if (encounterDiceMesh) {
    resizeEncounterDiceRenderer();
  } else {
    encounterDice.hidden = true;
    encounterRoll.hidden = false;
    encounterRoll.textContent = "—";
  }

  requestAnimationFrame(() => {
    encounterLayer.classList.add("is-visible");
    encounterRollButton.focus();
  });

  return new Promise((resolve) => {
    encounterRollRequest = async () => {
      encounterRollButton.disabled = true;
      encounterRollButton.textContent = "Rolling…";
      encounterMessage.textContent = `Player ${playerId} is rolling…`;

      const result = rollEncounterDie(threshold, {
        mode,
        homeTurf
      });
      await animateEncounterDiceRoll(result);
      const succeeded = result >= threshold;

      encounterRoll.textContent = String(result);
      encounterMessage.textContent = isCombat
        ? succeeded
          ? `Player ${playerId} rolled ${result} and landed a hit.`
          : `Player ${playerId} rolled ${result} and missed.`
        : succeeded
          ? `Player ${playerId} rolled ${result} and dodged the attack.`
          : `Player ${playerId} rolled ${result} and failed to dodge.`;
      if (!gameOver) gameAudio.effect((isCombat ? result >= 4 : succeeded) ? "win" : "lose");

      await waitFor(PROJECTED_LIGHTBOX_HOLD_DURATION);
      encounterLayer.classList.remove("is-visible", "is-interactive");
      await waitFor(reducedMotionQuery.matches ? 1 : 190);
      encounterLayer.hidden = true;
      encounterRollButton.hidden = true;
      encounterRollButton.disabled = false;
      encounterRollRequest = null;
      encounterFeedbackActive = false;
      previousFocus?.focus?.();
      resolve(result);
    };

    if (isPlayerAutomated(playerId)) {
      window.setTimeout(() => {
        if (encounterRollRequest && isPlayerAutomated(playerId)) {
          handleEncounterRollButton();
        }
      }, getAutomationThinkDelay(0.75));
    }
  });
}

function handleEncounterRollButton() {
  if (!encounterRollRequest || encounterRollButton.disabled) return;
  const startRoll = encounterRollRequest;
  encounterRollRequest = null;
  startRoll();
}

function endGame(outcome, message) {
  if (gameOver) return;

  gameOver = true;
  gameAudio.scene("ended");
  turnPhase = "game-over";
  rollButton.disabled = true;
  finishMovementButton.disabled = true;
  encounterLayer.classList.remove("is-visible", "is-interactive");
  encounterLayer.hidden = true;
  encounterFeedbackActive = false;

  const victory = outcome === "victory";
  gameOverKicker.textContent = victory ? "Victory" : "Defeat";
  gameOverTitle.textContent = victory
    ? "Reyath has been defeated"
    : "The expedition has fallen";
  gameOverMessage.textContent = message;
  gameOverLayer.hidden = false;
  gameAudio.effect("gameOver");
  appendGameLog(message, victory ? "success" : "damage");
  updateTurnInterface();
}

function getLivingPlayersOnReyathTile(detail = {}) {
  const requestedIds = new Set();

  if (Number(detail.playerId)) {
    requestedIds.add(Number(detail.playerId));
  }
  (detail.players ?? []).forEach((player) => {
    const playerId = Number(player?.id ?? player);
    if (playerId) requestedIds.add(playerId);
  });

  const occupants = getPlayersAtPosition(
    reyathPosition.column,
    reyathPosition.row
  );
  occupants.forEach((player) => requestedIds.add(Number(player.id)));

  return [...requestedIds]
    .filter((playerId) => !defeatedPlayerIds.has(playerId))
    .filter((playerId) => !isPlayerStealthed(playerId))
    .filter((playerId) => {
      const position = playerPositions.get(playerId);
      return position &&
        position.column === reyathPosition.column &&
        position.row === reyathPosition.row;
    })
    .sort((first, second) => first - second);
}

function getPlayerCombatProfile(playerId) {
  const detail = {
    playerId: Number(playerId),
    damageBoost: 0
  };
  window.dispatchEvent(
    new CustomEvent("wrath:combat-profile-query", { detail })
  );
  return detail;
}

function getEncounterFailureCard(card = null) {
  const detail = {
    card,
    damage: 0,
    image: "",
    handled: false
  };
  window.dispatchEvent(
    new CustomEvent(
      card
        ? "wrath:encounter-card-evaluate"
        : "wrath:encounter-card-request",
      { detail }
    )
  );
  return detail;
}

function isReyathOnHomeTurf() {
  const currentTile = getLocationTileAt(
    reyathPosition.column,
    reyathPosition.row
  );
  if (!currentTile) return false;

  const configuredRadius = Number(
    loadedGameData.rules?.reyath?.homeTurfCombat?.radius
  );
  const radius = Math.max(
    0,
    Number.isFinite(configuredRadius) ? configuredRadius : 1
  );
  const distanceToHollow =
    Math.abs(reyathPosition.column - reyathHollowPosition.column) +
    Math.abs(reyathPosition.row - reyathHollowPosition.row);

  return distanceToHollow <= radius;
}

async function resolveDirectReyathEncounter(detail = {}) {
  const playerIds = getLivingPlayersOnReyathTile(detail);
  if (playerIds.length === 0 || gameOver) {
    if (
      !gameOver &&
      Number(detail.playerId) === Number(activePlayer) &&
      isPlayerStealthed(activePlayer)
    ) {
      boardStatus.textContent =
        "Stealth concealed the player from Reyath; combat was skipped.";
      appendGameLog(boardStatus.textContent, "success");
      if (activePlayerMovement <= 0 && !pendingTurnCompletion) {
        window.setTimeout(() => completeActivePlayerTurn(), 220);
      }
    }
    return;
  }

  if (reyathReforming) {
    encounterSequenceActive = true;
    boardStatus.textContent =
      "Reyath is reforming inside the Hollow and cannot be attacked again until its next turn.";
    appendGameLog(boardStatus.textContent, "neutral");
    await showEncounterFeedback({
      kicker: "Hollow protection",
      title: "Reyath is reforming",
      roll: null,
      message: boardStatus.textContent,
      duration: 1100
    });
    encounterSequenceActive = false;

    if (
      isActivePlayerAutomated() &&
      turnPhase === "moving" &&
      !pendingTurnCompletion
    ) {
      boardStatus.textContent =
        `Player ${activePlayer}'s automated turn cannot attack a reforming Reyath and finishes movement.`;
      appendGameLog(boardStatus.textContent, "neutral");
      finishActivePlayerMovement({ automated: true });
    }
    return;
  }

  const homeTurfCombat = isReyathOnHomeTurf();
  // Movement can lead directly into melee and a counter can clear the queue.
  // Commit the already-drawn attack on the contact tile, before any defense.
  for (const attack of queuedReyathAttacks) {
    const strike = launchReyathStrike(attack);
    if (gameOver) return;
    await strike.animation;
    if (gameOver) return;
  }
  const initiatingPlayerId = Number(detail.playerId);
  const challengerId = homeTurfCombat
    ? playerIds.includes(initiatingPlayerId)
      ? initiatingPlayerId
      : playerIds[0]
    : null;
  const combatPlayerIds = homeTurfCombat
    ? [challengerId]
    : playerIds;

  encounterSequenceActive = true;
  const previousPhase = turnPhase;
  turnPhase = "encounter";
  gameAudio.activity("melee", true);
  rollButton.disabled = true;
  finishMovementButton.disabled = true;
  updateTurnInterface();

  let totalDamageToReyath = 0;
  let failureCard = activeReyathCard;
  let failureCardDetail = failureCard
    ? getEncounterFailureCard(failureCard)
    : null;
  let retaliationStrike = null;

  appendGameLog(
    homeTurfCombat
      ? `Player ${challengerId} challenges Reyath on its home turf. ${playerIds.length > 1 ? "The remaining players on the tile are exposed to retaliation but cannot combine their attacks." : "Reyath has a 75% retaliation advantage here."}`
      : `${playerIds.map((id) => `Player ${id}`).join(", ")} entered direct combat with Reyath.`,
    "damage"
  );

  for (const playerId of combatPlayerIds) {
    if (gameOver || defeatedPlayerIds.has(playerId)) continue;

    const combatProfile = getPlayerCombatProfile(playerId);
    const damageBoost = Math.max(
      0,
      Number(combatProfile.damageBoost) || 0
    );
    const roll = await requestEncounterDiceRoll({
      mode: "combat",
      playerId,
      threshold: 4,
      damageBoost,
      homeTurf: homeTurfCombat
    });

    if (roll === null || gameOver) break;

    if (roll >= 4) {
      const damage = 1 + damageBoost;
      totalDamageToReyath += damage;
      if (damageBoost > 0) {
        window.dispatchEvent(
          new CustomEvent("wrath:damage-boost-consumed", {
            detail: { playerId, amount: damageBoost }
          })
        );
      }
      appendGameLog(
        `Player ${playerId} rolled ${roll} and dealt ${damage} damage to Reyath.`,
        "success"
      );
      continue;
    }

    if (!failureCardDetail) {
      failureCardDetail = getEncounterFailureCard();
      failureCard = failureCardDetail.card;
    }
    const baseIncomingDamage = Math.max(
      0,
      Number(failureCardDetail?.damage) || 0
    );
    const configuredMinimumDamage = Number(
      loadedGameData.rules?.reyath?.homeTurfCombat
        ?.minimumRetaliationDamage
    );
    const incomingDamage = homeTurfCombat
      ? Math.max(
          Number.isFinite(configuredMinimumDamage)
            ? configuredMinimumDamage
            : 1,
          baseIncomingDamage
        )
      : baseIncomingDamage;
    const cardName = failureCard?.name ?? "Reyath's encounter";
    // A direct melee may draw its own Deck 06 card instead of using the queue.
    // One retaliation can affect several players but only strikes terrain once.
    if (!retaliationStrike && failureCardDetail?.attack) {
      const attack = queuedReyathAttacks.find(item => item.card?.id === failureCard.id)
        ?? { ...failureCardDetail.attack, card: failureCard };
      retaliationStrike = launchReyathStrike(attack);
      if (gameOver) break;
      await retaliationStrike.animation;
      if (gameOver) break;
    }
    const retaliationTargets = homeTurfCombat
      ? playerIds
      : [playerId];

    const retaliationOutcomes = [];
    retaliationTargets.forEach((targetPlayerId) => {
      const retaliationDetail = {
        playerId: targetPlayerId,
        roll,
        damage: incomingDamage,
        damageType:
          failureCardDetail?.damageType ?? "physical",
        card: failureCard,
        homeTurf: homeTurfCombat
      };
      window.dispatchEvent(
        new CustomEvent("wrath:encounter-failure", {
          detail: retaliationDetail
        })
      );
      retaliationOutcomes.push(retaliationDetail);
    });
    const blockedTargets = retaliationOutcomes
      .filter((outcome) => outcome.blocked)
      .map((outcome) => `Player ${outcome.playerId}`);
    const reflectedTargets = retaliationOutcomes
      .filter((outcome) => outcome.reflected)
      .map((outcome) => `Player ${outcome.playerId}`);
    appendGameLog(
      reflectedTargets.length > 0
        ? `${reflectedTargets.join(", ")} reflected ${cardName} back to Reyath.`
        : blockedTargets.length > 0
          ? `${blockedTargets.join(", ")} blocked ${cardName} with a shield.`
      : incomingDamage > 0
        ? homeTurfCombat
          ? `Player ${playerId} rolled ${roll}. ${cardName} retaliated for ${incomingDamage} damage against ${retaliationTargets.map((id) => `Player ${id}`).join(", ")}.`
          : `Player ${playerId} rolled ${roll}. ${cardName} dealt ${incomingDamage} damage.`
        : `Player ${playerId} rolled ${roll}. ${cardName} caused no direct damage.`,
      incomingDamage > 0 ? "damage" : "neutral"
    );
  }

  if (totalDamageToReyath > 0 && !gameOver) {
    window.dispatchEvent(
      new CustomEvent("wrath:encounter-success", {
        detail: {
          playerIds: combatPlayerIds,
          damage: totalDamageToReyath
        }
      })
    );
  }

  gameAudio.activity("melee", false);
  encounterSequenceActive = false;
  if (!gameOver) {
    turnPhase = previousPhase;
    if (previousPhase !== "reyath") {
      turnPhase = activePlayerMovement > 0
        ? "moving"
        : "resolving-card";
    }
    updateTurnInterface();

    if (
      previousPhase !== "reyath" &&
      activePlayerMovement <= 0 &&
      !pendingTurnCompletion
    ) {
      window.setTimeout(() => completeActivePlayerTurn(), 220);
    }
  }
}

function queueReyathEncounter(detail = {}) {
  const queued = encounterSequencePromise.then(() =>
    resolveDirectReyathEncounter(detail)
  );
  encounterSequencePromise = queued.catch((error) => {
    gameAudio.activity("melee", false);
    console.error("Reyath encounter could not resolve.", error);
    encounterSequenceActive = false;
  });
  return queued;
}

function getNextParticipatingPlayer(afterPlayerId) {
  return loadedGameData.players.find((player) =>
    Number(player.id) > Number(afterPlayerId) &&
    !defeatedPlayerIds.has(Number(player.id))
  )?.id ?? null;
}

async function showTurnTransition(
  title,
  message,
  duration = PROJECTED_LIGHTBOX_HOLD_DURATION
) {
  if (turnPhase !== "reyath") gameAudio.accent("turn");
  turnTransitionKicker.textContent = `Round ${currentRound}`;
  turnTransitionTitle.textContent = title;
  turnTransitionMessage.textContent = message;
  turnTransitionLayer.hidden = false;

  requestAnimationFrame(() => {
    turnTransitionLayer.classList.add("is-visible");
  });

  await waitFor(Math.max(PROJECTED_LIGHTBOX_HOLD_DURATION, duration));
  turnTransitionLayer.classList.remove("is-visible");
  await waitFor(220);
  turnTransitionLayer.hidden = true;
}

function activatePlayerPawn(playerId) {
  const position = playerPositions.get(playerId);
  const sprite = playerSprites.get(playerId);

  if (!position || !sprite) return false;

  activePlayer = playerId;
  playerPosition = position;
  playerSprite = sprite;
  activePlayerMovement = Math.max(
    0,
    Number(playerMovementBudgets.get(playerId)) || 0
  );

  playerSprites.forEach((candidate, candidateId) => {
    candidate.material.opacity = candidateId === playerId ? 1 : 0.72;
  });

  renderPlayers(
    loadedGameData.players,
    loadedGameData.textures?.ui
  );

  window.dispatchEvent(
    new CustomEvent("wrath:active-player", {
      detail: { playerId: activePlayer }
    })
  );

  focusCameraOnPlayer(playerId, { resume: true });

  return true;
}

async function beginPlayerTurn(playerId) {
  if (gameOver) return;

  if (defeatedPlayerIds.has(Number(playerId))) {
    const nextPlayer = getNextParticipatingPlayer(playerId);
    if (nextPlayer !== null) {
      await beginPlayerTurn(nextPlayer);
    } else {
      await beginReyathTurn();
    }
    return;
  }
  activeReyathCard = null;
  automationRunId += 1;
  automatedMovementRunning = false;
  turnTransitioning = true;
  turnPhase = "transitioning";
  rollButton.disabled = true;
  activePlayerMovement = 0;
  playerMovementBudgets.set(playerId, 0);
  activatePlayerPawn(playerId);
  updateTurnInterface();

  const turnStart = {
    playerId,
    skipTurn: false,
    message: ""
  };
  window.dispatchEvent(
    new CustomEvent("wrath:player-turn-start-query", {
      detail: turnStart
    })
  );

  if (
    tutorialState.active &&
    Number(playerId) === Number(tutorialState.playerId) &&
    tutorialState.step === "waiting"
  ) {
    setTutorialStep("roll");
  }

  await showTurnTransition(
    `${getConfiguredPlayer(playerId)?.controlType === "bot" ? "Bot Player" : "Player"} ${playerId}'s Turn`,
    turnStart.skipTurn
      ? turnStart.message
      : tutorialControlsPlayer(playerId)
        ? "Follow the first-turn tutorial. Each required action unlocks the next step."
      : isPlayerAutomated(playerId)
        ? "Automated strategy will roll, resolve the card, and choose a movement path."
        : "Roll the dice, resolve the card, then use every available tile move."
  );

  turnTransitioning = false;

  if (turnStart.skipTurn) {
    turnPhase = "transitioning";
    diceStatus.textContent = turnStart.message;
    boardStatus.textContent = turnStart.message;
    updateTurnInterface();
    await waitFor(500);
    await completeActivePlayerTurn();
    return;
  }

  turnPhase = "awaiting-roll";
  diceStatus.textContent = isPlayerAutomated(playerId)
    ? `Player ${playerId}: automated turn preparing.`
    : `Player ${playerId}: roll the dice.`;
  boardStatus.textContent = isPlayerAutomated(playerId)
    ? `Player ${playerId}'s automated strategy is evaluating the board.`
    : `Player ${playerId}'s turn.`;
  updateTurnInterface();

  if (isPlayerAutomated(playerId)) {
    const turnDetail = { playerId, usedStoredCard: false };
    window.dispatchEvent(
      new CustomEvent("wrath:automation-turn-start", {
        detail: turnDetail
      })
    );
    const runId = automationRunId;
    window.setTimeout(() => {
      if (
        runId === automationRunId &&
        Number(activePlayer) === Number(playerId)
      ) {
        resumeAutomationForCurrentPhase();
      }
    }, getAutomationThinkDelay(turnDetail.usedStoredCard ? 1.1 : 0.65));
  }
}

function findNearestPlayerToReyath() {
  return [...playerPositions.entries()]
    .filter(([playerId]) => !defeatedPlayerIds.has(Number(playerId)))
    .map(([playerId, position]) => ({
      playerId,
      position,
      distance:
        Math.abs(position.column - reyathPosition.column) +
        Math.abs(position.row - reyathPosition.row)
    }))
    .sort((first, second) =>
      first.distance - second.distance ||
      first.playerId - second.playerId
    )[0] ?? null;
}

function getConfiguredReyathPriorityLocationIds() {
  const configuredIds =
    loadedGameData.rules?.reyath?.demolitionStrategy
      ?.priorityLocationIds;
  const normalizedIds = Array.isArray(configuredIds)
    ? configuredIds
        .map((locationId) => Number(locationId))
        .filter((locationId) => Number.isInteger(locationId))
    : [];

  return normalizedIds.length > 0
    ? [...new Set(normalizedIds)]
    : [...DEFAULT_REYATH_PRIORITY_LOCATION_IDS];
}

function getRemainingPriorityDemolitionTargets() {
  return getConfiguredReyathPriorityLocationIds()
    .map((locationId) => locationTilesById.get(locationId))
    .filter(
      (tile) =>
        tile &&
        !tile.userData.destroyed &&
        !tile.userData.isHollow
    );
}

function refillReyathIntentBag() {
  const configuredBag =
    loadedGameData.rules?.reyath?.demolitionStrategy
      ?.postPriorityIntentBag ??
    loadedGameData.rules?.reyath?.antiCamping?.intentBag;
  const sourceBag = Array.isArray(configuredBag)
    ? configuredBag
        .map((intent) => String(intent).toLowerCase())
        .filter((intent) => intent === "ruin" || intent === "hunt")
    : [];
  const balancedBag =
    sourceBag.length > 0
      ? sourceBag
      : ["ruin", "ruin", "ruin", "hunt", "hunt"];

  reyathIntentBag = [...balancedBag];

  for (let index = reyathIntentBag.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [reyathIntentBag[index], reyathIntentBag[swapIndex]] =
      [reyathIntentBag[swapIndex], reyathIntentBag[index]];
  }
}

function drawReyathIntent() {
  const priorityTargets = getRemainingPriorityDemolitionTargets();

  if (priorityTargets.length > 0) {
    currentReyathIntent = "ruin";
    window.dispatchEvent(
      new CustomEvent("wrath:reyath-intent", {
        detail: {
          intent: currentReyathIntent,
          strategyPhase: "priority-demolition",
          priorityLocationIds: priorityTargets.map(
            (tile) => tile.userData.locationId
          ),
          remainingBag: [...reyathIntentBag],
          round: currentRound
        }
      })
    );
    return currentReyathIntent;
  }

  if (reyathIntentBag.length === 0) {
    refillReyathIntentBag();
  }

  currentReyathIntent = reyathIntentBag.shift() ?? "hunt";
  window.dispatchEvent(
    new CustomEvent("wrath:reyath-intent", {
      detail: {
        intent: currentReyathIntent,
        remainingBag: [...reyathIntentBag],
        round: currentRound
      }
    })
  );
  return currentReyathIntent;
}

function getReyathDemolitionTargets() {
  const intactLocations = [...locationTilesById.values()].filter(
    (tile) => !tile.userData.destroyed
  );
  const intactNonHollowLocations = intactLocations.filter(
    (tile) => !tile.userData.isHollow
  );
  const priorityTargets = getRemainingPriorityDemolitionTargets();

  if (priorityTargets.length > 0) {
    return priorityTargets;
  }

  /*
    The Hollow does not enter the target pool until every other location has
    been demolished. This mirrors the same protection used when Demolition
    resolves, so movement and destruction always agree about the final tile.
  */
  return intactNonHollowLocations.length > 0
    ? intactNonHollowLocations
    : intactLocations.filter((tile) => tile.userData.isHollow);
}

function findStrategicReyathObjective() {
  const nearestPlayer = findNearestPlayerToReyath();

  if (currentReyathIntent === "hunt" && nearestPlayer) {
    return {
      ...nearestPlayer,
      type: "player"
    };
  }

  const locationTargets = getReyathDemolitionTargets();

  if (locationTargets.length === 0) {
    return nearestPlayer
      ? { ...nearestPlayer, type: "player" }
      : null;
  }

  const activePlayers = [...playerPositions.entries()].filter(
    ([playerId]) => !defeatedPlayerIds.has(Number(playerId))
  );

  const rankedLocations = locationTargets.map((tile) => {
    const position = {
      column: tile.userData.boardColumn,
      row: tile.userData.boardRow
    };
    const distance =
      Math.abs(position.column - reyathPosition.column) +
      Math.abs(position.row - reyathPosition.row);
    const occupants = getPlayersAtPosition(
      position.column,
      position.row
    );
    const nearestPlayerDistance = activePlayers.length > 0
      ? Math.min(
          ...activePlayers.map(([, playerPosition]) =>
            Math.abs(playerPosition.column - position.column) +
            Math.abs(playerPosition.row - position.row)
          )
        )
      : 8;

    /*
      A location occupied by players is the ideal target because Reyath can
      threaten the team and prepare a future demolition at the same time.
      Otherwise it chooses a nearby intact tile that also keeps it close to
      the surviving players.
    */
    const score =
      occupants.length * 100 -
      distance * 6 -
      nearestPlayerDistance * 2;

    return {
      type: "location",
      tile,
      locationId: tile.userData.locationId,
      label: tile.userData.label,
      position,
      distance,
      occupants,
      score
    };
  });

  rankedLocations.sort((first, second) =>
    second.score - first.score ||
    first.distance - second.distance ||
    first.locationId - second.locationId
  );

  return rankedLocations[0] ?? null;
}

function chooseReyathStep(targetPosition) {
  const columnDifference =
    targetPosition.column - reyathPosition.column;
  const rowDifference =
    targetPosition.row - reyathPosition.row;

  if (columnDifference === 0 && rowDifference === 0) {
    return null;
  }

  const prioritizeColumns =
    Math.abs(columnDifference) > Math.abs(rowDifference) ||
    (
      Math.abs(columnDifference) === Math.abs(rowDifference) &&
      currentRound % 2 === 0
    );

  if (prioritizeColumns && columnDifference !== 0) {
    return {
      column: reyathPosition.column + Math.sign(columnDifference),
      row: reyathPosition.row
    };
  }

  if (rowDifference !== 0) {
    return {
      column: reyathPosition.column,
      row: reyathPosition.row + Math.sign(rowDifference)
    };
  }

  return {
    column: reyathPosition.column + Math.sign(columnDifference),
    row: reyathPosition.row
  };
}

function animateReyathStep(destination) {
  return new Promise((resolve) => {
    if (!reyathSprite) {
      resolve();
      return;
    }

    const destinationPoint = getMovementPoint(
      destination.column,
      destination.row
    )?.clone();

    if (!destinationPoint) {
      resolve();
      return;
    }

    destinationPoint.y =
      TILE_HEIGHT + 0.02 + reyathSprite.scale.y / 2;

    const start = reyathSprite.position.clone();
    const startTime = performance.now();
    const duration = reducedMotionQuery.matches ? 1 : 380;
    reyathSprite.userData.isPathAnimating = true;
    reyathSprite.userData.animationState = "moving";
    gameAudio.effect("move");

    function animate(time) {
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      reyathSprite.position.lerpVectors(start, destinationPoint, eased);
      reyathSprite.position.y += Math.sin(progress * Math.PI) * 0.38;
      followWorldPosition(reyathSprite.position);

      if (!reducedMotionQuery.matches) {
        const baseScale =
          reyathSprite.userData.baseScale ?? reyathSprite.scale;
        const stretch = Math.sin(progress * Math.PI);
        const direction = destination.column - reyathPosition.column;
        const facing = direction < 0 ? -1 : direction > 0 ? 1 : Math.sign(reyathSprite.scale.x) || 1;
        reyathSprite.scale.set(
          Math.abs(baseScale.x) * facing * (1 - stretch * 0.06),
          baseScale.y * (1 + stretch * 0.1),
          baseScale.z
        );
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
        return;
      }

      reyathSprite.position.copy(destinationPoint);
      reyathSprite.userData.groundY = destinationPoint.y;
      reyathSprite.userData.isPathAnimating = false;
      reyathSprite.userData.animationState = "idle";
      resetSpriteVisuals(reyathSprite, 1);
      reyathPosition.column = destination.column;
      reyathPosition.row = destination.row;

      const atHollow =
        reyathPosition.column === reyathHollowPosition.column &&
        reyathPosition.row === reyathHollowPosition.row;
      setReyathState(atHollow ? "dormant" : "active");

      window.dispatchEvent(
        new CustomEvent("wrath:reyath-position-changed", {
          detail: {
            column: reyathPosition.column,
            row: reyathPosition.row,
            state: reyathState
          }
        })
      );
      resolve();
    }

    requestAnimationFrame(animate);
  });
}

async function moveReyathAutonomously(stepCount) {
  reyathActionInProgress = true;

  for (let step = 0; step < stepCount; step += 1) {
    if (reyathMovementMode === "weather-patrol") {
      let destination;

      if (reyathPosition.row !== 2) {
        destination = {
          column: reyathPosition.column,
          row: reyathPosition.row + Math.sign(2 - reyathPosition.row)
        };
      } else {
        let nextColumn = reyathPosition.column + reyathPatrolDirection;
        if (nextColumn < 0 || nextColumn > 3) {
          reyathPatrolDirection *= -1;
          nextColumn = reyathPosition.column + reyathPatrolDirection;
        }
        destination = {
          column: nextColumn,
          row: 2
        };
      }

      boardStatus.textContent =
        "Reyath is patrolling the weather road.";
      await animateReyathStep(destination);
      await waitFor(130);
      continue;
    }

    const target = findStrategicReyathObjective();

    if (!target) break;

    if (target.distance === 0) {
      const occupants = getPlayersAtPosition(
        reyathPosition.column,
        reyathPosition.row
      );

      if (occupants.length > 0) {
        await queueReyathEncounter({
          players: occupants,
          reason: "reyath-reached-players",
          column: reyathPosition.column,
          row: reyathPosition.row
        });
        boardStatus.textContent =
          `Reyath encountered ${occupants.map((player) => player.name).join(" and ")}.`;
      } else if (target.type === "location") {
        boardStatus.textContent = target.tile.userData.isHollow
          ? "Reyath is guarding the last standing location: The Hollow."
          : `Reyath is holding position on ${target.label}, preparing to demolish it.`;
        appendGameLog(boardStatus.textContent, "damage");
      }
      break;
    }

    const destination = chooseReyathStep(target.position);

    if (!destination) break;

    boardStatus.textContent = target.type === "location"
      ? target.occupants.length > 0
        ? `Reyath is pursuing players on ${target.label}.`
        : `Reyath is advancing toward ${target.label} for demolition.`
      : `Reyath is pursuing Player ${target.playerId}.`;
    await animateReyathStep(destination);

    const occupants = getPlayersAtPosition(
      reyathPosition.column,
      reyathPosition.row
    );

    if (occupants.length > 0) {
      await queueReyathEncounter({
        players: occupants,
        reason: "reyath-reached-players",
        column: reyathPosition.column,
        row: reyathPosition.row
      });
      boardStatus.textContent =
        `Reyath encountered ${occupants.map((player) => player.name).join(" and ")}.`;
      break;
    }

    await waitFor(130);
  }

  reyathActionInProgress = false;
}

function getReyathAttackCoordinates(pattern) {
  const coordinates = [];

  if (pattern === "row") {
    for (let column = 0; column < 4; column += 1) {
      coordinates.push({ column, row: reyathPosition.row });
    }
    return coordinates;
  }

  if (pattern === "column") {
    for (let row = 0; row < 5; row += 1) {
      coordinates.push({ column: reyathPosition.column, row });
    }
    return coordinates;
  }

  const includeDiagonals = pattern === "surrounding-eight";

  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
      const isCenter = rowOffset === 0 && columnOffset === 0;
      const isDiagonal = rowOffset !== 0 && columnOffset !== 0;

      if (!isCenter && isDiagonal && !includeDiagonals) continue;

      const column = reyathPosition.column + columnOffset;
      const row = reyathPosition.row + rowOffset;

      if (column >= 0 && column <= 3 && row >= 0 && row <= 4) {
        coordinates.push({ column, row });
      }
    }
  }

  return coordinates;
}

const boltMaps = new Map();
const stormBolts = new Set();
function boltMap(yellow) {
  const name = yellow ? "lightning-yellow" : "lightning";
  if (!boltMaps.has(name)) {
    const url = new URL(`./pictures-textures-assets/vfx/${name}.png`, import.meta.url);
    boltMaps.set(name, new THREE.TextureLoader().load(url.href, preparePixelArtTexture));
  }
  return boltMaps.get(name);
}

function makeBolt(yellow) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: boltMap(yellow), transparent: true, depthWrite: false, depthTest: false,
    toneMapped: false, rotation: yellow ? 0 : -Math.PI / 12
  }));
  sprite.center.set(0.5, 0.03);
  sprite.renderOrder = 101;
  return sprite;
}
function sizeBolt(sprite, height) {
  const img = sprite.material.map.image;
  sprite.visible = Boolean(img?.width && img?.height);
  if (sprite.visible) sprite.scale.set(height * img.width / img.height, height, 1);
}
function removeStormBolt(fx) {
  fx.sprite.removeFromParent();
  fx.sprite.material.dispose();
  stormBolts.delete(fx);
}
function clearStormBolts() { for (const fx of stormBolts) removeStormBolt(fx); }
function updateStormBolts(time) {
  for (const fx of stormBolts) {
    const t = Math.max(0, (time - fx.start) / 700);
    if (t >= 1 || !fx.pawn.parent) { removeStormBolt(fx); continue; }
    const height = fx.pawn.userData.baseScale?.y || fx.pawn.scale.y;
    fx.sprite.position.copy(fx.pawn.position);
    // Offsets are camera-right and camera-up even when the board is orbited.
    fx.axis.setFromMatrixColumn(camera.matrixWorld, 0);
    fx.sprite.position.addScaledVector(fx.axis, height * 0.27);
    fx.axis.setFromMatrixColumn(camera.matrixWorld, 1);
    fx.sprite.position.addScaledVector(fx.axis, height * 0.38);
    sizeBolt(fx.sprite, height * 0.95);
    fx.sprite.material.opacity = Math.min(1, (1 - t) * 2);
  }
}
window.addEventListener("wrath:storm-impact", ({ detail }) => {
  const pawn = playerSprites.get(Number(detail?.playerId));
  if (!gameStarted || !pawn?.parent || !camera) return;
  const sprite = makeBolt(false);
  pawn.parent.add(sprite);
  stormBolts.add({ sprite, pawn, start: performance.now(), axis: new THREE.Vector3() });
  updateStormBolts(performance.now());
});

function showReyathAttackIndicator(attack, coordinates) {
  return new Promise((resolve) => {
    if (!boardGroup || coordinates.length === 0) {
      resolve();
      return;
    }

    const indicatorGroup = new THREE.Group();
    const color = new THREE.Color(attack.color ?? "#248cff");
    setReyathAnimationState("attacking", 1100);
    const thunderbolt = attack.card?.id === "thunderbolt";
    if (thunderbolt) gameAudio.effect("thunder");
    else if (attack.card?.id === "shriek") gameAudio.effect("shriek");
    else gameAudio.accent("attack");

    coordinates.forEach(({ column, row }) => {
      const point = getMovementPoint(column, row);
      if (!point) return;

      if (thunderbolt) {
        const bolt = makeBolt(true);
        bolt.position.set(point.x, TILE_HEIGHT + 0.18, point.z);
        bolt.userData.telegraphType = "bolt";
        sizeBolt(bolt, 3.6);
        indicatorGroup.add(bolt);
        return;
      }
      const material = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const indicator = new THREE.Mesh(
        new THREE.BoxGeometry(
          TILE_WIDTH * 0.92,
          0.12,
          TILE_DEPTH * 0.88
        ),
        material
      );
      indicator.position.set(point.x, TILE_HEIGHT + 0.18, point.z);
      indicator.userData.telegraphType = "tile";
      indicatorGroup.add(indicator);
    });

    const firstPoint = getMovementPoint(
      coordinates[0].column,
      coordinates[0].row
    );
    const lastPoint = getMovementPoint(
      coordinates.at(-1).column,
      coordinates.at(-1).row
    );

    if (
      firstPoint &&
      lastPoint &&
      (attack.pattern === "row" || attack.pattern === "column")
    ) {
      const rowAttack = attack.pattern === "row";
      const span = rowAttack
        ? Math.abs(lastPoint.x - firstPoint.x) + TILE_WIDTH
        : Math.abs(lastPoint.z - firstPoint.z) + TILE_DEPTH;
      const beamMaterial = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(
          rowAttack ? span : TILE_WIDTH * 0.22,
          1.9,
          rowAttack ? TILE_DEPTH * 0.18 : span
        ),
        beamMaterial
      );
      beam.position.set(
        (firstPoint.x + lastPoint.x) / 2,
        TILE_HEIGHT + 1.05,
        (firstPoint.z + lastPoint.z) / 2
      );
      beam.scale.y = 0.05;
      beam.userData.telegraphType = "beam";
      indicatorGroup.add(beam);
    } else if (!thunderbolt) {
      coordinates.forEach(({ column, row }) => {
        const point = getMovementPoint(column, row);
        if (!point) return;
        const pillarMaterial = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const pillar = new THREE.Mesh(
          new THREE.BoxGeometry(
            TILE_WIDTH * 0.28,
            3.6,
            TILE_DEPTH * 0.28
          ),
          pillarMaterial
        );
        pillar.position.set(point.x, 5.2, point.z);
        pillar.userData.telegraphType = "pillar";
        pillar.userData.targetY = TILE_HEIGHT + 1.85;
        indicatorGroup.add(pillar);
      });
    }

    const owner = boardGroup;
    owner.add(indicatorGroup);
    const startTime = performance.now();
    const still = reducedMotionQuery.matches;
    const duration = still ? (thunderbolt || attack.card?.id === "shriek" ? 450 : 1) : 1050;

    function animateIndicator(time) {
      const progress = Math.min((time - startTime) / duration, 1);
      const pulse = still ? 0.28 : 0.2 + Math.sin(progress * Math.PI * 6) * 0.16;

      indicatorGroup.children.forEach((indicator) => {
        const type = indicator.userData.telegraphType;
        if (type === "bolt") {
          sizeBolt(indicator, 3.6);
          indicator.material.opacity = Math.min(1, (1 - progress) * 3);
          return;
        }
        indicator.material.opacity = Math.max(0.04, pulse) * (1 - progress * 0.72);

        if (type === "tile") {
          indicator.scale.y = still ? 1 : 1 + Math.sin(progress * Math.PI) * 8;
        } else if (type === "beam") {
          indicator.scale.y = still ? 0.75 : Math.max(0.05, Math.sin(progress * Math.PI));
        } else if (type === "pillar") {
          indicator.position.y = THREE.MathUtils.lerp(
            5.2,
            indicator.userData.targetY,
            Math.min(progress * 1.7, 1)
          );
          indicator.scale.y = 0.65 + Math.sin(progress * Math.PI) * 0.45;
        }
      });

      if (progress < 1) {
        requestAnimationFrame(animateIndicator);
        return;
      }

      owner.remove(indicatorGroup);
      if (boardGroup === owner) {
        boardViewport.classList.remove("is-under-attack");
        void boardViewport.offsetWidth;
        boardViewport.classList.add("is-under-attack");
        window.setTimeout(() => boardViewport.classList.remove("is-under-attack"), 380);
      }
      indicatorGroup.children.forEach((indicator) => {
        if (!indicator.isSprite) indicator.geometry.dispose();
        indicator.material.dispose();
      });
      if (boardGroup === owner) setReyathAnimationState("idle", 1);
      resolve();
    }

    requestAnimationFrame(animateIndicator);
  });
}

// Capture the footprint once at impact. Melee, a shield, or a retreat must
// never move the blast to the Hollow or resolve its terrain damage twice.
function launchReyathStrike(attack) {
  if (attack.strike) return attack.strike;
  const coordinates = getReyathAttackCoordinates(attack.pattern);
  const strike = { coordinates, animation: showReyathAttackIndicator(attack, coordinates) };
  attack.strike = strike;
  const rules = getDemolitionRules();
  const standingOutside = countStandingOutsideHollow(); // snapshot before any tile falls
  const fallen = [];
  for (const { column, row } of coordinates) {
    const tile = getLocationTileAt(column, row);
    if (!tile || hollowProtected(tile, rules, standingOutside) ||
        !markLocationDestroyed(tile, rules.destroyedTint)) continue;
    fallen.push(tile.userData.label);
    window.dispatchEvent(new CustomEvent("wrath:demolition-resolved", {
      detail: { destroyed: true, saved: false, locationId: tile.userData.locationId,
        playerRolls: [], source: "reyath-attack", cardId: attack.card?.id }
    }));
  }
  if (fallen.length) {
    appendGameLog(`${attack.card?.name ?? "Reyath"} demolished ${fallen.join(", ")}.`, "damage");
    checkForDestroyedBoard();
  }
  return strike;
}

async function resolveQueuedReyathAttacks() {
  const attacks = queuedReyathAttacks.splice(0);

  for (const attack of attacks) {
    if (gameOver) return;
    const { coordinates, animation } = launchReyathStrike(attack);
    if (gameOver) return;
    const affectedKeys = new Set(
      coordinates.map(({ column, row }) => `${column}-${row}`)
    );
    const playerIds = [...playerPositions.entries()]
      .filter(([playerId]) => !defeatedPlayerIds.has(Number(playerId)))
      .filter(([, position]) =>
        affectedKeys.has(`${position.column}-${position.row}`)
      )
      .map(([playerId]) => playerId);
    const targetPlayerId = findNearestPlayerToReyath()?.playerId ?? null;

    boardStatus.textContent =
      `${attack.card?.name ?? "Reyath"} targets ${attack.pattern}.`;
    await animation;
    if (gameOver) return;

    const manualRolls = [];
    const dodgeThreshold = Math.max(
      0,
      Number(attack.dodgeThreshold) || 0
    );
    const attackDamage = Math.max(0, Number(attack.damage) || 0);

    if (dodgeThreshold > 0 && playerIds.length > 0) {
      encounterSequenceActive = true;
      gameAudio.activity("dodge", true);
      for (const playerId of playerIds) {
        if (gameOver || defeatedPlayerIds.has(Number(playerId))) {
          continue;
        }
        const roll = await requestEncounterDiceRoll({
          mode: "dodge",
          playerId,
          threshold: dodgeThreshold,
          card: attack.card,
          damage: attackDamage
        });
        if (roll === null) continue;
        manualRolls.push({
          playerId: Number(playerId),
          roll,
          dodged: roll >= dodgeThreshold,
          damage: roll >= dodgeThreshold ? 0 : attackDamage
        });
      }
      gameAudio.activity("dodge", false);
      encounterSequenceActive = false;
    }

    const resolution = {
      ...attack,
      playerIds,
      targetPlayerId,
      manualRolls,
      message: ""
    };
    window.dispatchEvent(
      new CustomEvent("wrath:reyath-attack-resolution", {
        detail: resolution
      })
    );
    if (gameOver) return;
    boardStatus.textContent = resolution.message ||
      `${attack.card?.name ?? "Reyath"} resolved.`;

    const defenseRoll = resolution.results?.[0]?.roll ?? null;
    const attackDodged =
      resolution.results?.length > 0 &&
      resolution.results.every((result) => result.dodged);
    appendGameLog(
      resolution.message,
      attackDodged ? "success" : playerIds.length > 0 ? "damage" : "neutral"
    );

    if (dodgeThreshold === 0 || playerIds.length === 0) {
      await showEncounterFeedback({
        kicker: `${attack.pattern.replaceAll("-", " ")} attack`,
        title: attack.card?.name ?? "Reyath attack",
        roll: defenseRoll,
        message: resolution.message,
        duration: 1350
      });
    }
    await waitFor(320);
  }
}

async function runImmediateReyathHazard() {
  const steps = queuedReyathMovement;
  queuedReyathMovement = 0;

  if (steps <= 0 && queuedReyathAttacks.length === 0) return;

  await showTurnTransition(
    "Immediate Reyath Hazard",
    steps > 0
      ? `Reyath gains ${steps} immediate tile move${steps === 1 ? "" : "s"}.`
      : "Reyath is preparing an immediate attack.",
    850
  );
  if (steps > 0) {
    await moveReyathAutonomously(steps);
  }
  await resolveQueuedReyathAttacks();
  reyathMovementMode = "nearest-player";
}

function drawReyathTurnCard() {
  return new Promise((resolve) => {
    const currentTile = getLocationTileAt(
      reyathPosition.column,
      reyathPosition.row
    );
    const otherIntactLocations = [...locationTilesById.values()]
      .filter((tile) => !tile.userData.isHollow)
      .filter((tile) => !tile.userData.destroyed);
    const canDemolishCurrentTile = Boolean(
      currentTile &&
      !currentTile.userData.destroyed &&
      (
        !currentTile.userData.isHollow ||
        otherIntactLocations.length === 0
      )
    );
    const drawDetail = {
      handled: false,
      complete: resolve,
      intent: currentReyathIntent,
      canDemolishCurrentTile,
      currentLocationId: currentTile?.userData.locationId ?? null
    };

    window.dispatchEvent(
      new CustomEvent("wrath:reyath-card-draw", {
        detail: drawDetail
      })
    );

    if (!drawDetail.handled) {
      resolve({ resolved: false });
    }
  });
}

async function beginReyathTurn() {
  if (gameOver) return;

  if (reyathReforming) {
    reyathReforming = false;
    const atHollow =
      reyathPosition.column === reyathHollowPosition.column &&
      reyathPosition.row === reyathHollowPosition.row;
    setReyathState(atHollow ? "dormant" : "active");
    if (reyathSprite?.material) {
      reyathSprite.material.opacity = 1;
    }
    appendGameLog(
      "Reyath finished reforming and can be challenged again.",
      "neutral"
    );
  }

  turnTransitioning = true;
  turnPhase = "reyath";
  gameAudio.activity("turn", true);
  rollButton.disabled = true;
  updateTurnInterface();
  playerSprites.forEach((sprite) => {
    sprite.material.opacity = 0.72;
  });
  renderPlayers(
    loadedGameData.players,
    loadedGameData.textures?.ui
  );
  focusCameraOnReyath({ resume: true });

  await showTurnTransition(
    "Reyath's Turn",
    "Reyath will draw from Deck 06 and execute the revealed card."
  );

  await maybeTriggerAntiCampStrongWinds();

  const reyathTurnStart = {
    skipTurn: false,
    message: ""
  };
  window.dispatchEvent(
    new CustomEvent("wrath:reyath-turn-start-query", {
      detail: reyathTurnStart
    })
  );

  if (reyathTurnStart.skipTurn) {
    boardStatus.textContent = reyathTurnStart.message;
    diceStatus.textContent = reyathTurnStart.message;
    await waitFor(700);
    gameAudio.activity("turn", false);
    const tutorialChoice =
      await waitForTutorialCompletionAcknowledgement();

    if (tutorialChoice) {
      await finishTutorialExperience(tutorialChoice);
      return;
    }

    currentRound += 1;
    pendingTurnCompletion = false;
    turnTransitioning = false;
    await beginPlayerTurn(1);
    return;
  }

  const intent = drawReyathIntent();
  const priorityTargets = getRemainingPriorityDemolitionTargets();
  boardStatus.textContent = priorityTargets.length > 0
    ? `Reyath's priority is Ruin: ${priorityTargets
        .map((tile) => tile.userData.label)
        .join(", ")} ${priorityTargets.length === 1 ? "remains" : "remain"}.`
    : intent === "ruin"
      ? "Reyath's intent is Ruin: it will prioritize an intact location."
      : "Reyath's intent is Hunt: it will prioritize the surviving players.";
  diceStatus.textContent =
    `Reyath intent: ${intent === "ruin" ? "Ruin" : "Hunt"}.`;
  appendGameLog(boardStatus.textContent, intent === "ruin" ? "damage" : "neutral");

  boardStatus.textContent = "Reyath is drawing from Deck 06.";
  await drawReyathTurnCard();
  if (gameOver) return;

  const cardMovement = Math.max(0, queuedReyathMovement);
  queuedReyathMovement = 0;

  if (cardMovement > 0) {
    await moveReyathAutonomously(cardMovement);
  } else {
    boardStatus.textContent =
      "Reyath's card resolved without additional movement.";
  }

  await resolveQueuedReyathAttacks();
  reyathMovementMode = "nearest-player";

  if (gameOver) return;
  await waitFor(420);
  if (gameOver) return;
  gameAudio.activity("turn", false);
  const tutorialChoice =
    await waitForTutorialCompletionAcknowledgement();

  if (tutorialChoice) {
    await finishTutorialExperience(tutorialChoice);
    return;
  }

  currentRound += 1;
  pendingTurnCompletion = false;
  turnTransitioning = false;
  await beginPlayerTurn(1);
}

function applyHollowCampingNotice(playerId) {
  if (tutorialState.active) return 0;

  const position = playerPositions.get(Number(playerId));
  if (!position) return 0;

  const rules = loadedGameData.rules?.reyath?.antiCamping ?? {};
  const distanceToHollow =
    Math.abs(position.column - reyathHollowPosition.column) +
    Math.abs(position.row - reyathHollowPosition.row);
  const nearbyLivingPlayers = [...playerPositions.entries()]
    .filter(([candidateId]) =>
      !defeatedPlayerIds.has(Number(candidateId))
    )
    .filter(([, candidatePosition]) =>
      Math.abs(candidatePosition.column - reyathHollowPosition.column) +
      Math.abs(candidatePosition.row - reyathHollowPosition.row) <= 1
    );

  let amount = 0;
  let reason = "";

  if (distanceToHollow === 0) {
    amount = Math.max(0, Number(rules.hollowNoticePenalty) || 2);
    reason = "ending a turn inside the Hollow";
  } else if (
    distanceToHollow === 1 &&
    nearbyLivingPlayers.length >= 3
  ) {
    amount = Math.max(0, Number(rules.adjacentNoticePenalty) || 1);
    reason = "crowding around the Hollow";
  }

  if (amount <= 0) return 0;

  const noticeRequest = {
    playerId: Number(playerId),
    amount,
    reason,
    applied: false,
    notice: null
  };
  window.dispatchEvent(
    new CustomEvent("wrath:notice-change-request", {
      detail: noticeRequest
    })
  );

  if (noticeRequest.applied) {
    appendGameLog(
      `Player ${playerId} gained ${amount} notice for ${reason}.`,
      "damage"
    );
  }

  return noticeRequest.applied ? amount : 0;
}

async function completeActivePlayerTurn() {
  if (
    gameOver ||
    encounterSequenceActive ||
    pendingTurnCompletion ||
    turnTransitioning ||
    playerMoving ||
    turnPhase === "reyath"
  ) {
    return;
  }

  pendingTurnCompletion = true;
  turnPhase = "transitioning";
  rollButton.disabled = true;
  updateTurnInterface();

  applyHollowCampingNotice(activePlayer);

  window.dispatchEvent(
    new CustomEvent("wrath:player-turn-ended", {
      detail: { playerId: activePlayer }
    })
  );

  if (queuedReyathMovement > 0 || queuedReyathAttacks.length > 0) {
    await runImmediateReyathHazard();
    if (gameOver) return;
  }

  const nextPlayer = getNextParticipatingPlayer(activePlayer);

  if (nextPlayer !== null) {
    pendingTurnCompletion = false;
    await beginPlayerTurn(nextPlayer);
    return;
  }

  await beginReyathTurn();
}

function buildThreeBoard(
  board,
  boardTextures = {},
  players = [],
  reyathData = {}
)
{
  // Priority Patch 6.91
  clearDestroyedTileEffects();

  clearPlayerGainEffects();
  gainIcon("heart");
  clearStormBolts();
  boltMap(false);
  boltMap(true);
  gainIcon("armor");
  if (boardGroup) {
    scene.remove(boardGroup);
  }

  boardGroup = new THREE.Group();
  boardGroup.name = "Wrath of Reyath Board";
  interactiveTiles.length = 0;
  locationTilesById.clear();
  locationTilesByCoordinate.clear();
  destroyedLocationIds.clear();
  weatherRoadTile = null;
  weatherTextureStates = boardTextures.weatherStates ?? {};
  reyathMagicCircleSprite = null;
  playerSprites.clear();
  playerPositions.clear();
  playerMovementBudgets.clear();

  const visualRows = board.rows + 1;
  const totalWidth =
    board.columns * TILE_WIDTH +
    (board.columns - 1) * TILE_GAP;
  const totalDepth =
    visualRows * TILE_DEPTH +
    (visualRows - 1) * TILE_GAP;

  const baseGeometry = new THREE.BoxGeometry(
    totalWidth + 0.8,
    BASE_HEIGHT,
    totalDepth + 0.8
  );
  const baseMaterial = createBoardMaterial(boardTextures.base, 0x050505);
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = -BASE_HEIGHT / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  addTileEdges(base, baseGeometry, 0x555555);
  boardGroup.add(base);

  const rowZ = (visualRow) =>
    ((visualRows - 1) / 2 - visualRow) *
    (TILE_DEPTH + TILE_GAP);

  const columnX = (column) =>
    (column - (board.columns - 1) / 2) *
    (TILE_WIDTH + TILE_GAP);

    /*
    Create a 4 × 5 navigation grid.

    Row 2 represents four invisible movement
    positions running across the weather road.
    */

    boardMovementPoints.clear();

    const playerGroundHeight =
    TILE_HEIGHT +
    0.02 +
    PLAYER_SPRITE_HEIGHT / 2;

    for (
    let movementRow = 0;
    movementRow < visualRows;
    movementRow += 1
    ) {
    for (
        let movementColumn = 0;
        movementColumn < board.columns;
        movementColumn += 1
    ) {
        boardMovementPoints.set(
        `${movementColumn}-${movementRow}`,

        new THREE.Vector3(
            columnX(movementColumn),
            playerGroundHeight,
            rowZ(movementRow)
        )
        );
    }
    }

    let tileNumber = 1;

for (let row = 0; row < board.rows; row += 1) {
  const visualRow = row >= 2 ? row + 1 : row;

  for (
    let column = 0;
    column < board.columns;
    column += 1
  ) {
    /*
      Find the JSON information associated with
      the current numbered location tile.
    */

    const locationData =
      board.locations?.find(
        (location) =>
          location.id === tileNumber
      );

    /*
      If this location has a texture name,
      retrieve its full texture configuration
      from textures.board.locations.
    */

    const customTexture =
      locationData?.texture
        ? boardTextures.locations?.[
            locationData.texture
          ]
        : null;

    /*
      Use the custom image texture when one exists.

      Otherwise, fall back to the default procedural
      stone texture at textures.board.location.
    */

    const textureConfig =
      customTexture ??
      boardTextures.location;

    createLocationTile(
      tileNumber,
      columnX(column),
      rowZ(visualRow),
      textureConfig,
      column,
      visualRow,
      locationData?.name
    );

    tileNumber += 1;
  }
}

  createWeatherTile(
    board.weatherLabel,
    totalWidth,
    rowZ(2),
    boardTextures.weather
  );

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(totalWidth + 7, totalDepth + 7),
    new THREE.ShadowMaterial({
      color: 0x000000,
      opacity: 0.42
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -BASE_HEIGHT - 0.02;
  shadow.receiveShadow = true;
  boardGroup.add(shadow);

  players.forEach((player) => {
    createPlayerSprite(player);
  });
  createReyathSprite(reyathData);
  scene.add(boardGroup);
  boardStatus.textContent =
    `Three-dimensional board ready with ${board.columns * board.rows} locations and one weather road.`;
}

// =====================================================
// THREE.JS SCENE
// =====================================================

function initializeThreeScene(
  board,
  boardTextures = {},
  players = [],
  reyathData = {}
) {
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: boardWebGL,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (error) {
    console.error("WebGL could not be initialized.", error);
    loadMessage.hidden = false;
    loadMessage.textContent =
      "The 3D board could not start because WebGL is unavailable in this browser.";
    boardStatus.textContent = "The three-dimensional board is unavailable.";
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101010);
  scene.fog = new THREE.Fog(0x101010, 38, 78);

  const initialWidth = Math.max(1, boardCanvas.clientWidth);
  const initialHeight = Math.max(1, boardCanvas.clientHeight);

  camera = new THREE.PerspectiveCamera(
    CAMERA_FOV,
    initialWidth / initialHeight,
    CAMERA_NEAR,
    CAMERA_FAR
  );
  camera.position.copy(CAMERA_START_POSITION);

  const hemisphereLight = new THREE.HemisphereLight(
    0xffffff,
    0x111111,
    1.65
  );
  scene.add(hemisphereLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
  keyLight.position.set(-10, 20, 14);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -24;
  keyLight.shadow.camera.right = 24;
  keyLight.shadow.camera.top = 24;
  keyLight.shadow.camera.bottom = -24;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7d7d7d, 1.2);
  rimLight.position.set(14, 9, -16);
  scene.add(rimLight);

  controls = new MapControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.minDistance = MIN_CAMERA_DISTANCE;
  controls.maxDistance = MAX_CAMERA_DISTANCE;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
  controls.mouseButtons.MIDDLE = THREE.MOUSE.ROTATE;
  controls.mouseButtons.RIGHT = THREE.MOUSE.ROTATE;
  controls.update();
  defaultCameraDistance = camera.position.distanceTo(controls.target);
  controls.saveState();

  initializeOrientationGizmo();
  buildThreeBoard(
    board,
    boardTextures,
    players,
    reyathData
  );
  resizeThreeBoard();
  updateZoomInterface();

  controls.addEventListener("change", updateZoomInterface);
  controls.addEventListener("start", () => {
    cancelCameraFollowAnimation();
    cameraFollowSuspended = cameraFollowEnabled;
    updateCameraFollowControl();
    boardViewport.classList.add("is-dragging");
  });
  controls.addEventListener("end", () => {
    boardViewport.classList.remove("is-dragging");
  });
  renderer.domElement.addEventListener("pointermove", handleTileHover);
  renderer.domElement.addEventListener("pointerleave", clearTileHover);
  renderer.domElement.addEventListener("pointerdown", () => {
    boardViewport.focus({ preventScroll: true });
  });
  renderer.domElement.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  renderer.setAnimationLoop((time) => {
    controls.update();
    updateStormBolts(time);
    updateBoardAnimationStates(time);
    renderer.setScissorTest(false);
    renderer.setViewport(
      0,
      0,
      boardCanvas.clientWidth,
      boardCanvas.clientHeight
    );
    renderer.clear(true, true, true);
    renderer.render(scene, camera);
    updateTutorialArrows();
    renderOrientationGizmo();
  });
  updateCameraFollowControl();
}

// =====================================================
// RESIZING
// =====================================================

function resizeThreeBoard() {
  if (!renderer || !camera) return;

  const width = Math.max(1, boardCanvas.clientWidth);
  const height = Math.max(1, boardCanvas.clientHeight);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
}

// =====================================================
// TILE HOVER — NO TILE SELECTION
// =====================================================

function setHoveredTile(tile) {
  if (hoveredTile === tile) return;

  clearTileHover();
  hoveredTile = tile;

  if (!hoveredTile) return;

  hoveredTile.material.emissive.setHex(
    hoveredTile.userData.destroyed
      ? 0x5a1010
      : hoveredTile.userData.isWeather
        ? 0x242424
        : 0x202020
  );
  hoveredTile.userData.edges.material.opacity = 1;
  boardStatus.textContent = hoveredTile.userData.label;
}

function clearTileHover() {
  if (!hoveredTile) return;

  hoveredTile.material.emissive.setHex(
    hoveredTile.userData.baseEmissive ?? 0x000000
  );
  hoveredTile.userData.edges.material.opacity = 0.72;
  hoveredTile = null;
}

function handleTileHover(event) {
  if (!camera || interactiveTiles.length === 0) return;

  const rect = renderer.domElement.getBoundingClientRect();
  const gizmoViewport = getGizmoViewport();
  const localX = event.clientX - rect.left;
  const localY = event.clientY - rect.top;

  const isOverGizmo =
    localX >= gizmoViewport.x &&
    localX <= gizmoViewport.x + gizmoViewport.size &&
    localY >= GIZMO_MARGIN &&
    localY <= GIZMO_MARGIN + gizmoViewport.size;

  if (isOverGizmo) {
    clearTileHover();
    boardStatus.textContent = "Board orientation axis.";
    return;
  }

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const intersections = raycaster.intersectObjects(interactiveTiles, false);

  setHoveredTile(intersections[0]?.object ?? null);
}

// =====================================================
// CAMERA CONTROLS
// =====================================================

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function updateZoomInterface() {
  if (!camera || !controls) return;

  const distance = camera.position.distanceTo(controls.target);
  const zoomPercent = Math.round(
    (defaultCameraDistance / distance) * 100
  );

  zoomLevel.textContent = `${zoomPercent}%`;
  zoomOutButton.disabled = distance >= MAX_CAMERA_DISTANCE - 0.01;
  zoomInButton.disabled = distance <= MIN_CAMERA_DISTANCE + 0.01;
}

function setCameraDistance(nextDistance) {
  if (!camera || !controls) return;

  const distance = clamp(
    nextDistance,
    MIN_CAMERA_DISTANCE,
    MAX_CAMERA_DISTANCE
  );
  const direction = camera.position
    .clone()
    .sub(controls.target)
    .normalize();

  camera.position.copy(
    controls.target.clone().add(direction.multiplyScalar(distance))
  );
  controls.update();
  updateZoomInterface();
}

function zoomCamera(direction) {
  if (!camera || !controls) return;

  const currentDistance = camera.position.distanceTo(controls.target);
  const nextDistance = direction > 0
    ? currentDistance * ZOOM_FACTOR
    : currentDistance / ZOOM_FACTOR;

  setCameraDistance(nextDistance);
}

function updateCameraFollowControl() {
  if (!cameraFollowButton) return;
  cameraFollowButton.setAttribute(
    "aria-pressed",
    String(cameraFollowEnabled)
  );
  cameraFollowButton.setAttribute(
    "aria-label",
    cameraFollowEnabled
      ? "Disable active-turn camera tracking"
      : "Enable active-turn camera tracking"
  );
  cameraFollowButton.textContent = !cameraFollowEnabled
    ? "Camera: Free"
    : cameraFollowSuspended
      ? "Camera: Next turn"
      : "Camera: Follow";
}

function cancelCameraFollowAnimation() {
  cameraFollowAnimationId += 1;
}

function followWorldPosition(worldPosition) {
  if (
    !camera ||
    !controls ||
    !cameraFollowEnabled ||
    cameraFollowSuspended ||
    !worldPosition
  ) {
    return;
  }

  const nextTarget = new THREE.Vector3(
    worldPosition.x,
    0.25,
    worldPosition.z
  );
  const shift = nextTarget.clone().sub(controls.target);
  camera.position.add(shift);
  controls.target.copy(nextTarget);
  controls.update();
}

function focusCameraOnWorldPosition(
  worldPosition,
  { resume = false, duration = CAMERA_FOLLOW_DURATION } = {}
) {
  if (!camera || !controls || !cameraFollowEnabled || !worldPosition) {
    return;
  }

  if (resume) cameraFollowSuspended = false;
  if (cameraFollowSuspended) return;

  const animationId = ++cameraFollowAnimationId;
  const startPosition = camera.position.clone();
  const startTarget = controls.target.clone();
  const endTarget = new THREE.Vector3(
    worldPosition.x,
    0.25,
    worldPosition.z
  );
  const endPosition = startPosition
    .clone()
    .add(endTarget.clone().sub(startTarget));
  const startedAt = performance.now();
  const actualDuration = reducedMotionQuery.matches ? 1 : duration;

  updateCameraFollowControl();

  function animate(time) {
    if (animationId !== cameraFollowAnimationId) return;
    const progress = Math.min((time - startedAt) / actualDuration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(startPosition, endPosition, eased);
    controls.target.lerpVectors(startTarget, endTarget, eased);
    controls.update();

    if (progress < 1) requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

function focusCameraOnPlayer(playerId, options = {}) {
  const position = playerPositions.get(Number(playerId));
  const point = position
    ? getMovementPoint(position.column, position.row)
    : null;
  focusCameraOnWorldPosition(point, options);
}

function focusCameraOnReyath(options = {}) {
  const point = getMovementPoint(
    reyathPosition.column,
    reyathPosition.row
  );
  focusCameraOnWorldPosition(point, options);
}

function setCameraFollowEnabled(enabled) {
  cameraFollowEnabled = Boolean(enabled);
  cameraFollowSuspended = false;
  cancelCameraFollowAnimation();
  updateCameraFollowControl();

  if (!cameraFollowEnabled || !gameStarted) return;
  if (turnPhase === "reyath") {
    focusCameraOnReyath({ resume: true });
  } else {
    focusCameraOnPlayer(activePlayer, { resume: true });
  }
}

function resetBoardView() {
  if (!controls) return;

  cancelCameraFollowAnimation();
  cameraFollowSuspended = cameraFollowEnabled;
  controls.reset();
  clearTileHover();
  updateZoomInterface();
  updateCameraFollowControl();
  boardStatus.textContent = "Three-dimensional board view reset.";
}

function panCamera(horizontal, forwardAmount) {
  if (!camera || !controls) return;

  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
  right.y = 0;
  right.normalize();

  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  const movement = right
    .multiplyScalar(horizontal)
    .add(forward.multiplyScalar(forwardAmount));

  camera.position.add(movement);
  controls.target.add(movement);
  controls.update();
}

function handleGameKeyboard(event) {
  const activeElement =
    document.activeElement;

  const isTyping =
    activeElement?.matches(
      "input, textarea, select"
    );

  if (isTyping) {
    return;
  }

  if (!gameStarted) {
    return;
  }

  /*
    Shift + Arrow controls the camera.

    This is checked first so camera controls and
    player movement cannot trigger simultaneously.
  */

  if (event.shiftKey) {
    const cameraActions = {
      ArrowLeft: () =>
        panCamera(-PAN_STEP, 0),

      ArrowRight: () =>
        panCamera(PAN_STEP, 0),

      ArrowUp: () =>
        panCamera(0, PAN_STEP),

      ArrowDown: () =>
        panCamera(0, -PAN_STEP)
    };

    const cameraAction =
      cameraActions[event.code];

    if (cameraAction) {
      event.preventDefault();
      event.stopPropagation();
      cameraAction();
    }

    return;
  }

  /*
    Use event.code instead of event.key.

    This reads the physical keyboard key and is
    more reliable for WASD and arrow controls.
  */

  const movement = MOVEMENT_KEYS[event.code];

  if (movement) {
    const diagonal =
      Math.abs(movement.columnChange) === 1 &&
      Math.abs(movement.rowChange) === 1;
    if (diagonal && getCharacterKit(activePlayer) !== "khaos") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    movePlayer(
      movement.columnChange,
      movement.rowChange
    );

    return;
  }

  /*
    Remaining camera controls.
  */

  if (
    event.code === "Equal" ||
    event.code === "NumpadAdd"
  ) {
    event.preventDefault();
    zoomCamera(1);
    return;
  }

  if (
    event.code === "Minus" ||
    event.code === "NumpadSubtract"
  ) {
    event.preventDefault();
    zoomCamera(-1);
    return;
  }

  if (
    event.code === "Digit0" ||
    event.code === "Numpad0"
  ) {
    event.preventDefault();
    resetBoardView();
  }
}

// =====================================================
// CHARACTER ABILITIES
// =====================================================

function isPlayerStealthed(playerId) {
  const detail = {
    playerId: Number(playerId),
    stealthed: false
  };
  window.dispatchEvent(
    new CustomEvent("wrath:stealth-query", { detail })
  );
  return Boolean(detail.stealthed);
}

function closeCharacterAbility() {
  if (!abilityLayer) return;
  cancelAnimationFrame(abilityTimingAnimationFrame);
  abilityTimingAnimationFrame = 0;
  abilityTimingResolver = null;
  abilityLayer.hidden = true;
  abilityTimingGame.hidden = true;
  abilityContent.replaceChildren();
  abilityResult.textContent = "";
  characterAbilityButton?.focus();
}

function addAbilityAction(label, callback, { disabled = false, portrait = null, parent = abilityContent } = {}) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "ability-action-button";
  button.textContent = label;
  if (portrait) {
    const src = getConfiguredPlayer(portrait.id)?.inventoryIcon || CHARACTER_INVENTORY_ICONS[portrait.characterName];
    if (src) {
      const image = document.createElement("img");
      image.className = "ability-portrait";
      image.alt = ""; // The character name is already in the visible label.
      image.src = src;
      image.addEventListener("error", () => image.remove(), { once: true });
      button.prepend(image);
      button.classList.add("ability-with-portrait");
    }
  }
  button.disabled = disabled;
  button.addEventListener("click", callback);
  parent.append(button);
  return button;
}

function beginAbilityTimingGame({ label = "Release", speed = 1, resolve }) {
  cancelAnimationFrame(abilityTimingAnimationFrame);
  abilityTimingGame.hidden = false;
  abilityTimingAction.textContent = label;
  abilityTimingStartedAt = performance.now();
  abilityTimingResolver = resolve;

  function animate(time) {
    const elapsed = (time - abilityTimingStartedAt) / 1000;
    const position = (Math.sin(elapsed * Math.PI * 1.7 * speed) + 1) / 2;
    abilityTimingCursor.style.left = `calc(${position * 100}% - 3px)`;
    abilityTimingCursor.dataset.position = String(position);
    abilityTimingAnimationFrame = requestAnimationFrame(animate);
  }

  abilityTimingAnimationFrame = requestAnimationFrame(animate);
}

function resolveAbilityTimingGame() {
  if (!abilityTimingResolver) return;
  cancelAnimationFrame(abilityTimingAnimationFrame);
  const position = Number(abilityTimingCursor.dataset.position) || 0;
  const success = position >= 0.42 && position <= 0.58;
  const resolver = abilityTimingResolver;
  abilityTimingResolver = null;
  abilityTimingGame.hidden = true;
  resolver(success, position);
}

function makeTeleportCircle(position) {
  const material = new THREE.MeshBasicMaterial({
    color: 0x43ff83,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    material
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.copy(position);
  mesh.position.y = 0.3;
  mesh.scale.setScalar(0.15);
  mesh.renderOrder = 20;
  boardGroup.add(mesh);
  return mesh;
}

function animateKhaosTeleport(destinationColumn, destinationRow) {
  const playerId = Number(activePlayer);
  const sprite = playerSprites.get(playerId);
  const position = playerPositions.get(playerId);
  const destination = getPlayerDisplayPoint(
    playerId,
    destinationColumn,
    destinationRow
  );
  if (!sprite || !position || !destination) return;

  const sourceCircle = makeTeleportCircle(sprite.position);
  const destinationCircle = makeTeleportCircle(destination);
  const baseScale = sprite.userData.baseScale?.clone() ?? sprite.scale.clone();
  const startedAt = performance.now();
  const duration = reducedMotionQuery.matches ? 1 : 900;
  playerMoving = true;
  setPlayerAnimationState(playerId, "perk", duration);

  function animate(time) {
    const progress = Math.min((time - startedAt) / duration, 1);
    const firstHalf = Math.min(progress * 2, 1);
    const secondHalf = Math.max((progress - 0.5) * 2, 0);

    sourceCircle.scale.setScalar(0.15 + firstHalf * 1.35);
    sourceCircle.material.opacity = Math.sin(firstHalf * Math.PI) * 0.9;
    destinationCircle.scale.setScalar(0.15 + secondHalf * 1.35);
    destinationCircle.material.opacity = Math.sin(secondHalf * Math.PI) * 0.9;

    if (progress < 0.5) {
      sprite.scale.set(baseScale.x, baseScale.y * (1 - firstHalf), 1);
      sprite.position.y =
        (sprite.userData.groundY ?? sprite.position.y) - firstHalf * 0.7;
    } else {
      if (position.column !== destinationColumn || position.row !== destinationRow) {
        gameAudio.effect("move");
        position.column = destinationColumn;
        position.row = destinationRow;
        sprite.position.copy(destination);
        sprite.userData.groundY = destination.y;
      }
      sprite.scale.set(baseScale.x, baseScale.y * secondHalf, 1);
      sprite.position.y = destination.y - (1 - secondHalf) * 0.7;
      followWorldPosition(sprite.position);
    }

    if (progress < 1) {
      requestAnimationFrame(animate);
      return;
    }

    sourceCircle.geometry.dispose();
    sourceCircle.material.dispose();
    destinationCircle.geometry.dispose();
    destinationCircle.material.dispose();
    boardGroup.remove(sourceCircle, destinationCircle);
    sprite.scale.copy(baseScale);
    sprite.position.copy(destination);
    sprite.userData.groundY = destination.y;
    playerPosition = position;
    playerSprite = sprite;
    activePlayerMovement = Math.max(0, activePlayerMovement - 1);
    playerMovementBudgets.set(playerId, activePlayerMovement);
    playerMoving = false;
    updateTurnInterface();
    window.dispatchEvent(
      new CustomEvent("wrath:player-step-complete", {
        detail: {
          playerId,
          column: destinationColumn,
          row: destinationRow,
          remainingMoves: activePlayerMovement,
          teleport: true
        }
      })
    );
    appendGameLog(
      `Khaos Agent teleported to column ${destinationColumn + 1}, row ${destinationRow + 1}.`,
      "success"
    );
    if (
      destinationColumn === reyathPosition.column &&
      destinationRow === reyathPosition.row
    ) {
      queueReyathEncounter({
        playerId,
        reason: "khaos-teleported-to-reyath",
        column: destinationColumn,
        row: destinationRow
      });
    } else if (activePlayerMovement === 0) {
      window.setTimeout(() => completeActivePlayerTurn(), 420);
    }
  }

  requestAnimationFrame(animate);
}

function openHarryAbility(snapshot, turnNumber) {
  abilityTitle.textContent = "Healer's choice";
  abilityDescription.textContent =
    "Heal one teammate, prepare one counter, or give a stored Deck 01 card to another player. Only one healing target can be chosen at a time.";
  const state = getCharacterAbilityState(activePlayer);
  const healUsed = state.lastHealTurn === turnNumber;

  snapshot.players
    .filter((player) => !player.defeated)
    .forEach((player) => {
      addAbilityAction(
        player.id === activePlayer
          ? `Heal self · ${player.characterName} +1 HP`
          : `Heal P${player.id} · ${player.characterName} +1 HP`,
        () => {
          const detail = {
            healerId: activePlayer,
            targetPlayerId: player.id,
            amount: 1,
            applied: false,
            message: ""
          };
          window.dispatchEvent(
            new CustomEvent("wrath:character-heal-request", { detail })
          );
          if (detail.applied) state.lastHealTurn = turnNumber;
          abilityResult.textContent = detail.message;
          updateTurnInterface();
        },
        { disabled: healUsed || player.health >= player.maxHealth, portrait: player }
      );
    });

  addAbilityAction("Prepare damage counter · Harry Wizard", () => {
    const detail = { playerId: activePlayer, applied: false, message: "" };
    window.dispatchEvent(
      new CustomEvent("wrath:harry-counter-request", { detail })
    );
    abilityResult.textContent = detail.message;
  }, { portrait: snapshot.players.find(player => player.id === activePlayer) });

  snapshot.storedFoodCards.forEach((storedCard) => {
    snapshot.players
      .filter((player) => player.id !== activePlayer && !player.defeated)
      .forEach((player) => {
        addAbilityAction(
          `Give ${storedCard.name} to P${player.id} · ${player.characterName}`,
          () => {
            const detail = {
              playerId: activePlayer,
              targetPlayerId: player.id,
              slotIndex: storedCard.slotIndex,
              applied: false,
              message: ""
            };
            window.dispatchEvent(
              new CustomEvent("wrath:food-card-transfer-request", { detail })
            );
            abilityResult.textContent = detail.message;
          }, { portrait: player }
        );
      });
  });
}

function openElfAbility() {
  abilityTitle.textContent = "Recon shot";
  abilityDescription.textContent =
    "Shoot once every two rounds. Line up with Reyath in the same row or column, within three tiles, then release in the green zone.";
  const state = getCharacterAbilityState(activePlayer);
  const distance =
    Math.abs(playerPosition.column - reyathPosition.column) +
    Math.abs(playerPosition.row - reyathPosition.row);
  const aligned =
    playerPosition.column === reyathPosition.column ||
    playerPosition.row === reyathPosition.row;
  const available =
    currentRound >= state.rangedAvailableRound &&
    aligned &&
    distance > 0 &&
    distance <= 3 &&
    !reyathReforming;

  addAbilityAction("Draw bow", () => {
    abilityContent.replaceChildren();
    beginAbilityTimingGame({
      label: "Release arrow",
      speed: 0.75,
      resolve: (success) => {
        state.rangedAvailableRound = currentRound + 2;
        if (success) {
          window.dispatchEvent(
            new CustomEvent("wrath:encounter-success", {
              detail: {
                playerIds: [activePlayer],
                damage: 1,
                source: "elf-ranged-shot"
              }
            })
          );
          abilityResult.textContent =
            "Direct hit. Reyath takes 1 damage and retreats to the Hollow.";
          appendGameLog("Elf Archer landed a ranged hit on Reyath.", "success");
        } else {
          abilityResult.textContent = `The arrow missed. Recon Shot returns in round ${state.rangedAvailableRound}.`;
          appendGameLog("Elf Archer's ranged shot missed.", "neutral");
        }
        updateTurnInterface();
      }
    });
  }, { disabled: !available });

  if (!available) {
    abilityResult.textContent = reyathReforming
      ? "Reyath is reforming and cannot be targeted."
      : currentRound < state.rangedAvailableRound
        ? `Recon Shot returns in round ${state.rangedAvailableRound}.`
        : "Move into the same row or column, no more than three tiles away.";
  }
}

function openKhaosAbility() {
  abilityTitle.textContent = "Shadow gate";
  abilityDescription.textContent =
    "Spend one movement point to teleport to any board tile. Shadow Gate recharges for three rounds after use. Q, E, Z, and C also move diagonally one tile.";
  const state = getCharacterAbilityState(activePlayer);
  const available =
    activePlayerMovement > 0 &&
    currentRound >= state.teleportAvailableRound;

  const grid = document.createElement("div");
  grid.className = "shadow-gate-map";
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Teleport map, four columns by five rows. The weather road is the middle row.");
  abilityContent.append(grid);
  // Increasing rows are Up/W on the actual board; keep that orientation here.
  for (let row = 4; row >= 0; row--) {
    for (let column = 0; column < 4; column += 1) {
      const here = column === playerPosition.column && row === playerPosition.row;
      const tile = getLocationTileAt(column, row)?.userData;
      const road = row === 2;
      const targetName = road ? "Weather road" : tile?.isHollow ? "The Hollow" : tile?.label || "Location";
      const marker = here ? "You" : column === reyathPosition.column && row === reyathPosition.row ? "Reyath" : "";
      const label = `C${column + 1} · R${row + 1}`;
      const button = addAbilityAction(label,
        () => {
          state.teleportAvailableRound = currentRound + 3;
          closeCharacterAbility();
          animateKhaosTeleport(column, row);
        },
        { parent: grid, disabled: here || !available || !getMovementPoint(column, row) }
      );
      const caption = document.createElement("small");
      caption.textContent = [marker, targetName, tile?.destroyed ? "Ruins" : ""].filter(Boolean).join(" · ");
      button.append(caption);
      button.classList.toggle("is-road", road);
      if (here) button.setAttribute("aria-current", "location");
    }
  }

  if (!available) {
    abilityResult.textContent = activePlayerMovement <= 0
      ? "Shadow Gate needs at least one movement point."
      : `Shadow Gate will recharge in round ${state.teleportAvailableRound}.`;
  }
}

function openKnightAbility(turnNumber) {
  abilityTitle.textContent = "Shield guard";
  abilityDescription.textContent =
    "Raise the shield when the moving marker crosses the green guard zone. A successful guard blocks the next Reyath hit.";
  const state = getCharacterAbilityState(activePlayer);
  addAbilityAction("Raise shield", () => {
    abilityContent.replaceChildren();
    beginAbilityTimingGame({
      label: "Block",
      resolve: (success) => {
        state.lastShieldTurn = turnNumber;
        const detail = {
          playerId: activePlayer,
          success,
          applied: false,
          message: ""
        };
        window.dispatchEvent(
          new CustomEvent("wrath:knight-shield-request", { detail })
        );
        abilityResult.textContent = detail.message;
        updateTurnInterface();
      }
    });
  }, { disabled: state.lastShieldTurn === turnNumber });
}

function openCharacterAbility() {
  if (!abilityLayer || characterAbilityButton?.disabled) return;
  const player = getConfiguredPlayer(activePlayer);
  const kit = getCharacterKit(player);
  const snapshot = queryCharacterAbilityState();
  const turnNumber = Number(snapshot.turnNumber) || currentRound;

  abilityLayer.hidden = false;
  abilityTimingGame.hidden = true;
  abilityContent.replaceChildren();
  abilityResult.textContent = "";
  abilityKicker.textContent = `${player?.characterName ?? "Character"} · ${player?.role ?? kit}`;

  if (kit === "harry") {
    openHarryAbility(snapshot, turnNumber);
  } else if (kit === "elf") {
    openElfAbility();
  } else if (kit === "khaos") {
    openKhaosAbility();
  } else if (kit === "knight") {
    openKnightAbility(turnNumber);
  } else {
    abilityTitle.textContent = "Living flame";
    abilityDescription.textContent =
      "Baron Scorch has a passive increased chance to draw damage buffs. Successful hits erupt in fire particles.";
    abilityResult.textContent = "This ability is always active.";
  }

  abilityCloseButton.focus();
}

function spawnBaronFireParticles(playerId) {
  if (
    getCharacterKit(playerId) !== "baron" ||
    !reyathSprite ||
    !boardGroup
  ) {
    return;
  }

  const colors = [0xd93645, 0xff6a00, 0xffd52f, 0xffffff];
  const particles = Array.from({ length: 18 }, (_, index) => {
    const geometry = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    const material = new THREE.MeshBasicMaterial({
      color: colors[index % colors.length],
      transparent: true
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.copy(reyathSprite.position);
    cube.userData.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 3,
      1.4 + Math.random() * 2.4,
      (Math.random() - 0.5) * 3
    );
    boardGroup.add(cube);
    return cube;
  });
  const startedAt = performance.now();

  function animate(time) {
    const elapsed = (time - startedAt) / 1000;
    particles.forEach((cube) => {
      cube.position.addScaledVector(cube.userData.velocity, 0.016);
      cube.userData.velocity.y -= 3.6 * 0.016;
      cube.rotation.x += 0.13;
      cube.rotation.y += 0.17;
      cube.material.opacity = Math.max(0, 1 - elapsed / 0.85);
    });
    if (elapsed < 0.85) {
      requestAnimationFrame(animate);
      return;
    }
    particles.forEach((cube) => {
      boardGroup.remove(cube);
      cube.geometry.dispose();
      cube.material.dispose();
    });
  }
  requestAnimationFrame(animate);
}

// =====================================================
// PLAYER INVENTORIES
// =====================================================

function renderPlayers(players, uiTextures = {}) {
  inventoryGrid.replaceChildren();

  players.forEach((player) => {
    const inventory = document.createElement("article");
    inventory.className = "inventory-card";
    inventory.dataset.player = player.id;

    if (defeatedPlayerIds.has(Number(player.id))) {
      inventory.classList.add("is-defeated");
    }

    if (
      gameStarted &&
      player.id === activePlayer &&
      turnPhase !== "reyath"
    ) {
      inventory.classList.add("is-active");
    }

    const initialMaxHealth = Math.max(
      5,
      Number(player.abilities?.maxHealth) ||
        (getCharacterKit(player) === "knight" ? 7 : 5)
    );
    const healthPoints = Array.from(
      { length: initialMaxHealth },
      (_, index) => `
        <span
          class="stat-point health-point is-filled"
          aria-label="Health point ${index + 1}"
        ><img src="${INVENTORY_ICON_PATHS.heart}" alt=""></span>
      `
    ).join("");

    const armorPoints = Array.from(
      { length: 5 },
      (_, index) => `
        <span
          class="stat-point armor-point"
          aria-label="Armor point ${index + 1}"
        ><img src="${INVENTORY_ICON_PATHS.armor}" alt=""></span>
      `
    ).join("");

    const perkSlots = Array.from(
      { length: 6 },
      (_, index) => `
        <div
          class="perk-slot"
          aria-label="Locked perk slot ${index + 1}"
        >
          <span class="perk-fallback">${index + 1}</span>
        </div>
      `
    ).join("");

    inventory.setAttribute(
      "aria-label",
      `${player.name} inventory. Health, armor, card slots, perks, and notice level.`
    );

    inventory.innerHTML = `
      <div class="inventory-card__meta">
        <div>
          <p class="inventory-card__label">Inventory ${player.id}</p>
          <h3>${player.name}</h3>
        </div>
        <div class="inventory-meta-stats">
          <span class="inventory-card__status">
            ${
              defeatedPlayerIds.has(Number(player.id))
                ? "Defeated"
                : gameStarted &&
                  player.id === activePlayer &&
                  turnPhase !== "reyath"
                  ? "Active"
                  : "Waiting"
            }
          </span>
          <span class="notice-count">Notice: 0</span>
        </div>
      </div>

      <div class="notice-meter" aria-label="Notice level 0">
        <span class="notice-meter__fill"></span>
        <img class="notice-meter__icon" src="${INVENTORY_ICON_PATHS.notice}" alt="">
        <span class="notice-meter__value">0</span>
      </div>

      <div
        class="player-condition-list"
        aria-label="Active conditions"
      ></div>

      <div class="inventory-interface" aria-hidden="true">
        <div class="character-slot">
          ${
            (player.inventoryIcon || CHARACTER_INVENTORY_ICONS[player.characterName])
              ? `<img class="inventory-character-image" src="${player.inventoryIcon ?? CHARACTER_INVENTORY_ICONS[player.characterName]}" alt="${player.characterName} inventory portrait">`
              : "<span>Character</span>"
          }
        </div>

        <div class="inventory-stats">
          <div class="stat-row health-row">
            <span class="stat-row__label">HP</span>
            <div class="stat-track">${healthPoints}</div>
            <span class="stat-count">${initialMaxHealth}</span>
          </div>

          <div class="stat-row armor-row">
            <span class="stat-row__label">AR</span>
            <div class="stat-track">${armorPoints}</div>
            <span class="stat-count">5</span>
          </div>
        </div>

        <div class="inventory-lower">
          <div class="card-slots" aria-label="Two card slots">
            <div class="inventory-card-slot">
              <img class="card-slot-placeholder" src="${INVENTORY_ICON_PATHS.card}" alt="Empty card slot">
            </div>
            <div class="inventory-card-slot">
              <img class="card-slot-placeholder" src="${INVENTORY_ICON_PATHS.card}" alt="Empty card slot">
            </div>
          </div>

          <div class="perk-slots" aria-label="Six perk slots">
            ${perkSlots}
          </div>
        </div>
      </div>
    `;

    inventoryGrid.append(inventory);
  });
}

// =====================================================
// DICE
// =====================================================

function createFallbackDiceFaceTexture(value) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;

  const context = canvas.getContext("2d");
  const pipLayouts = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]]
  };

  context.fillStyle = "#f4f4f4";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "#111111";
  context.lineWidth = 10;
  context.strokeRect(6, 6, 244, 244);
  context.fillStyle = "#111111";

  pipLayouts[value].forEach(([x, y]) => {
    context.beginPath();
    context.arc(x * canvas.width, y * canvas.height, 20, 0, Math.PI * 2);
    context.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

async function loadDiceFaceTexture(
  value,
  source,
  targetRenderer = diceRenderer
) {
  if (!source) {
    return createFallbackDiceFaceTexture(value);
  }

  try {
    const texture = await new THREE.TextureLoader().loadAsync(source);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = Math.min(
      8,
      targetRenderer?.capabilities?.getMaxAnisotropy?.() ?? 1
    );
    return texture;
  } catch (error) {
    console.warn(`Could not load dice face ${value}: ${source}`, error);
    return createFallbackDiceFaceTexture(value);
  }
}

function getDiceTargetQuaternion(result) {
  const rotations = {
    1: [0, 0, 0],
    2: [-Math.PI / 2, 0, 0],
    3: [0, 0, Math.PI / 2],
    4: [0, 0, -Math.PI / 2],
    5: [Math.PI / 2, 0, 0],
    6: [Math.PI, 0, 0]
  };

  const [x, y, z] = rotations[result];
  const faceOrientation = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(x, y, z, "XYZ")
  );
  const quarterTurn = Math.floor(Math.random() * 4) * (Math.PI / 2);
  const heading = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    quarterTurn
  );

  return heading.multiply(faceOrientation).normalize();
}

function resizeEncounterDiceRenderer() {
  if (
    !encounterDiceRenderer ||
    !encounterDiceCamera ||
    !encounterDice
  ) {
    return;
  }

  const width = Math.max(1, encounterDice.clientWidth);
  const height = Math.max(1, encounterDice.clientHeight);
  encounterDiceRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
  encounterDiceRenderer.setSize(width, height, false);
  encounterDiceCamera.aspect = width / height;
  encounterDiceCamera.updateProjectionMatrix();
}

async function initializeEncounterDiceScene() {
  if (!encounterDice || encounterDiceRenderer) return;

  try {
    encounterDiceScene = new THREE.Scene();
    encounterDiceScene.background = new THREE.Color(0x101010);

    encounterDiceCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    encounterDiceCamera.position.set(4.8, 3.7, 5.8);
    encounterDiceCamera.lookAt(0, 0.75, 0);

    encounterDiceRenderer = new THREE.WebGLRenderer({ antialias: true });
    encounterDiceRenderer.outputColorSpace = THREE.SRGBColorSpace;
    encounterDiceRenderer.shadowMap.enabled = true;
    encounterDiceRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    encounterDiceRenderer.domElement.setAttribute("aria-hidden", "true");
    encounterDice.replaceChildren(encounterDiceRenderer.domElement);

    encounterDiceScene.add(
      new THREE.HemisphereLight(0xffffff, 0x252525, 2.4)
    );
    const keyLight = new THREE.DirectionalLight(0xffffff, 4.2);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    encounterDiceScene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9db5ff, 1.1);
    fillLight.position.set(-4, 2, -3);
    encounterDiceScene.add(fillLight);

    encounterDiceFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshStandardMaterial({
        color: 0x181818,
        roughness: 0.95,
        metalness: 0
      })
    );
    encounterDiceFloor.rotation.x = -Math.PI / 2;
    encounterDiceFloor.receiveShadow = true;
    encounterDiceScene.add(encounterDiceFloor);

    const textureSources = diceConfig.textures ?? {};
    const textures = await Promise.all(
      [1, 2, 3, 4, 5, 6].map((value) =>
        loadDiceFaceTexture(
          value,
          textureSources[String(value)] ?? textureSources[value],
          encounterDiceRenderer
        )
      )
    );
    const faceMaterials = textures.map((texture) =>
      new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.42,
        metalness: 0.05
      })
    );
    const materials = [
      faceMaterials[2],
      faceMaterials[3],
      faceMaterials[0],
      faceMaterials[5],
      faceMaterials[1],
      faceMaterials[4]
    ];

    encounterDiceMesh = new THREE.Mesh(
      new THREE.BoxGeometry(
        diceConfig.size,
        diceConfig.size,
        diceConfig.size,
        2,
        2,
        2
      ),
      materials
    );
    encounterDiceMesh.position.set(0, diceConfig.size / 2, 0);
    encounterDiceMesh.castShadow = true;
    encounterDiceScene.add(encounterDiceMesh);

    encounterDiceResizeObserver = new ResizeObserver(
      resizeEncounterDiceRenderer
    );
    encounterDiceResizeObserver.observe(encounterDice);
    resizeEncounterDiceRenderer();

    const renderEncounterDice = () => {
      if (
        encounterDiceRenderer &&
        encounterDiceScene &&
        encounterDiceCamera
      ) {
        encounterDiceRenderer.render(
          encounterDiceScene,
          encounterDiceCamera
        );
        encounterDiceAnimationFrame = requestAnimationFrame(
          renderEncounterDice
        );
      }
    };
    renderEncounterDice();
  } catch (error) {
    console.warn("Encounter dice could not initialize.", error);
    encounterDiceRenderer = null;
    encounterDiceScene = null;
    encounterDiceCamera = null;
    encounterDiceMesh = null;
  }
}

function animateEncounterDiceRoll(result) {
  gameAudio.effect("dice");
  if (!encounterDiceMesh) {
    return waitFor(reducedMotionQuery.matches ? 1 : 520);
  }

  const size = diceConfig.size;
  const targetQuaternion = getDiceTargetQuaternion(result);
  const startedAt = performance.now();
  const duration = reducedMotionQuery.matches ? 1 : 1150;
  let settlingQuaternion = null;

  encounterDiceMesh.position.set(
    THREE.MathUtils.randFloat(-0.25, 0.25),
    size / 2,
    THREE.MathUtils.randFloat(-0.18, 0.18)
  );
  encounterDiceMesh.quaternion.setFromEuler(
    new THREE.Euler(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    )
  );

  return new Promise((resolve) => {
    function animate(time) {
      const progress = Math.min((time - startedAt) / duration, 1);
      const flightProgress = Math.min(progress / 0.7, 1);
      const bounceProgress = Math.max(0, (progress - 0.7) / 0.3);

      encounterDiceMesh.position.y =
        size / 2 +
        Math.sin(flightProgress * Math.PI) * 2.25 +
        Math.abs(Math.sin(bounceProgress * Math.PI * 3)) *
          (1 - bounceProgress) * 0.42;
      encounterDiceMesh.position.x =
        Math.sin(progress * Math.PI * 2) * (1 - progress) * 0.42;
      encounterDiceMesh.position.z =
        Math.cos(progress * Math.PI * 2) * (1 - progress) * 0.26;

      if (progress < 0.72) {
        encounterDiceMesh.rotateX(0.17);
        encounterDiceMesh.rotateY(0.21);
        encounterDiceMesh.rotateZ(0.12);
      } else {
        if (!settlingQuaternion) {
          settlingQuaternion = encounterDiceMesh.quaternion.clone();
        }
        const settleProgress = THREE.MathUtils.clamp(
          (progress - 0.72) / 0.28,
          0,
          1
        );
        encounterDiceMesh.quaternion.slerpQuaternions(
          settlingQuaternion,
          targetQuaternion,
          1 - Math.pow(1 - settleProgress, 3)
        );
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
        return;
      }

      encounterDiceMesh.position.set(0, size / 2, 0);
      encounterDiceMesh.quaternion.copy(targetQuaternion);
      resolve();
    }

    requestAnimationFrame(animate);
  });
}

function resizeDiceRenderer() {
  if (!diceRenderer || !diceCamera || !dice) return;

  const width = Math.max(1, dice.clientWidth);
  const height = Math.max(1, dice.clientHeight);
  diceRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  diceRenderer.setSize(width, height, false);
  diceCamera.aspect = width / height;
  diceCamera.updateProjectionMatrix();
}

async function initializeDiceScene(customConfig = {}) {
  if (!dice || !rollButton || !diceStatus) return;

  diceConfig = {
    ...DEFAULT_DICE_CONFIG,
    ...customConfig,
    textures: {
      ...DEFAULT_DICE_CONFIG.textures,
      ...(customConfig.textures ?? {})
    },
    animation: {
      ...DEFAULT_DICE_CONFIG.animation,
      ...(customConfig.animation ?? {})
    }
  };

  rollButton.disabled = true;
  diceStatus.textContent = "Preparing 3D dice…";

  dice.style.position = "relative";
  dice.style.display = "block";
  dice.style.width = "clamp(88px, 7vw, 116px)";
  dice.style.minWidth = "88px";
  dice.style.height = "clamp(88px, 7vw, 116px)";
  dice.style.padding = "0";
  dice.style.overflow = "hidden";
  dice.style.background = "#101010";
  dice.style.color = "transparent";

  diceScene = new THREE.Scene();
  diceScene.background = new THREE.Color(0x101010);

  diceCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  diceCamera.position.set(4.8, 3.7, 5.8);
  diceCamera.lookAt(0, 0.75, 0);

  diceRenderer = new THREE.WebGLRenderer({ antialias: true });
  diceRenderer.outputColorSpace = THREE.SRGBColorSpace;
  diceRenderer.shadowMap.enabled = true;
  diceRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
  diceRenderer.domElement.style.display = "block";
  diceRenderer.domElement.style.width = "100%";
  diceRenderer.domElement.style.height = "100%";
  diceRenderer.domElement.setAttribute("aria-hidden", "true");
  dice.replaceChildren(diceRenderer.domElement);

  const ambientLight = new THREE.HemisphereLight(0xffffff, 0x252525, 2.4);
  diceScene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 4.2);
  keyLight.position.set(4, 7, 5);
  keyLight.castShadow = true;
  diceScene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x9db5ff, 1.1);
  fillLight.position.set(-4, 2, -3);
  diceScene.add(fillLight);

  diceFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshStandardMaterial({
      color: 0x181818,
      roughness: 0.95,
      metalness: 0
    })
  );
  diceFloor.rotation.x = -Math.PI / 2;
  diceFloor.receiveShadow = true;
  diceScene.add(diceFloor);

  const textureSources = diceConfig.textures;
  const textures = await Promise.all(
    [1, 2, 3, 4, 5, 6].map((value) =>
      loadDiceFaceTexture(
        value,
        textureSources[String(value)] ?? textureSources[value]
      )
    )
  );

  const faceMaterials = textures.map((texture) =>
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.42,
      metalness: 0.05
    })
  );

  // BoxGeometry material order: right, left, top, bottom, front, back.
  const materials = [
    faceMaterials[2],
    faceMaterials[3],
    faceMaterials[0],
    faceMaterials[5],
    faceMaterials[1],
    faceMaterials[4]
  ];

  diceMesh = new THREE.Mesh(
    new THREE.BoxGeometry(
      diceConfig.size,
      diceConfig.size,
      diceConfig.size,
      2,
      2,
      2
    ),
    materials
  );
  diceMesh.position.set(0, diceConfig.size / 2, 0);
  diceMesh.castShadow = true;
  diceScene.add(diceMesh);

  diceResizeObserver?.disconnect();
  diceResizeObserver = new ResizeObserver(resizeDiceRenderer);
  diceResizeObserver.observe(dice);
  resizeDiceRenderer();

  diceState = "idle";
  dice.dataset.state = "idle";
  dice.setAttribute("aria-label", "3D dice. Current result: 1");
  diceStatus.textContent = "Ready to roll.";
  rollButton.disabled = false;
  diceLastFrameTime = performance.now();
  requestAnimationFrame(updateDiceAnimation);
}

function startDiceSettle(time) {
  if (!diceMesh || diceState === "settling") return;

  diceState = "settling";
  diceSettleStartTime = time;
  diceSettleStartPosition.copy(diceMesh.position);
  diceSettleEndPosition.set(0, diceConfig.size / 2, 0);
  diceSettleStartQuaternion.copy(diceMesh.quaternion);
  diceVelocity.set(0, 0, 0);
  diceAngularVelocity.set(0, 0, 0);
}

function finishDiceRoll() {
  diceMesh.position.copy(diceSettleEndPosition);
  diceMesh.quaternion.copy(diceTargetQuaternion);
  diceState = "idle";
  dice.dataset.state = "idle";
  dice.setAttribute("aria-label", `3D dice result: ${diceResult}`);
  diceStatus.textContent = `Player ${activePlayer} rolled ${diceResult}.`;
  turnPhase = "resolving-card";
  updateTurnInterface();

  const dispatchDiceResult = () => {
    window.dispatchEvent(
      new CustomEvent("wrath:dice-result", {
        detail: {
          result: diceResult,
          playerId: activePlayer
        }
      })
    );
  };

  if (tutorialControlsPlayer() && tutorialState.step === "roll") {
    setTutorialStep("draw", {
      pendingAction: dispatchDiceResult
    });
    return;
  }

  dispatchDiceResult();
}

function updateDicePhysics(time, deltaTime) {
  const animation = diceConfig.animation;
  const floorHeight = diceConfig.size / 2;
  const horizontalLimit = 1.45;

  diceVelocity.y += animation.gravity * deltaTime;
  diceMesh.position.addScaledVector(diceVelocity, deltaTime);

  const rotationStep = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(
      diceAngularVelocity.x * deltaTime,
      diceAngularVelocity.y * deltaTime,
      diceAngularVelocity.z * deltaTime,
      "XYZ"
    )
  );
  diceMesh.quaternion.multiply(rotationStep).normalize();

  ["x", "z"].forEach((axis) => {
    if (Math.abs(diceMesh.position[axis]) > horizontalLimit) {
      diceMesh.position[axis] = THREE.MathUtils.clamp(
        diceMesh.position[axis],
        -horizontalLimit,
        horizontalLimit
      );
      diceVelocity[axis] *= -0.62;
    }
  });

  if (diceMesh.position.y <= floorHeight && diceVelocity.y < 0) {
    diceMesh.position.y = floorHeight;

    if (diceBounceCounter < animation.bounceCount) {
      diceBounceCounter += 1;
      diceVelocity.y = Math.max(
        1.25,
        Math.abs(diceVelocity.y) * animation.restitution
      );
      diceVelocity.x *= 0.72;
      diceVelocity.z *= 0.72;
      diceAngularVelocity.multiplyScalar(0.78);
    } else {
      startDiceSettle(time);
    }
  }

  if (time - diceRollStartTime > 5000) {
    startDiceSettle(time);
  }
}

function updateDiceSettle(time) {
  const duration = Math.max(1, diceConfig.animation.settleDuration);
  const progress = THREE.MathUtils.clamp(
    (time - diceSettleStartTime) / duration,
    0,
    1
  );
  const easedProgress = 1 - Math.pow(1 - progress, 3);

  diceMesh.position.lerpVectors(
    diceSettleStartPosition,
    diceSettleEndPosition,
    easedProgress
  );
  diceMesh.quaternion.slerpQuaternions(
    diceSettleStartQuaternion,
    diceTargetQuaternion,
    easedProgress
  );

  if (progress >= 1) {
    finishDiceRoll();
  }
}

function updateDiceAnimation(time) {
  if (!diceRenderer || !diceScene || !diceCamera) return;

  const deltaTime = Math.min((time - diceLastFrameTime) / 1000, 0.034);
  diceLastFrameTime = time;

  if (diceState === "rolling") {
    updateDicePhysics(time, deltaTime);
  } else if (diceState === "settling") {
    updateDiceSettle(time);
  }

  diceRenderer.render(diceScene, diceCamera);
  requestAnimationFrame(updateDiceAnimation);
}

function rollWeightedPlayerDeck() {
  const configuredWeights =
    loadedGameData.rules?.balance?.playerDeckRollWeights ?? {};
  const entries = [1, 2, 3, 4, 5, 6].map((face) => ({
    face,
    weight: Math.max(
      0,
      Number(configuredWeights[String(face)]) ||
        (face <= 3 ? 3 : 1)
    )
  }));
  const totalWeight = entries.reduce(
    (total, entry) => total + entry.weight,
    0
  );

  if (totalWeight <= 0) {
    return Math.floor(Math.random() * 6) + 1;
  }

  let drawPosition = Math.random() * totalWeight;
  for (const entry of entries) {
    drawPosition -= entry.weight;
    if (drawPosition < 0) return entry.face;
  }

  return entries[entries.length - 1].face;
}

function rollDice({ automated = false } = {}) {
  if (
    !gameStarted ||
    diceState !== "idle" ||
    !diceMesh ||
    turnPhase !== "awaiting-roll" ||
    turnTransitioning ||
    (isActivePlayerAutomated() && !automated) ||
    (
      tutorialControlsPlayer() &&
      !tutorialActionIsReady("roll")
    )
  ) {
    return;
  }

  const tutorialRoll =
    tutorialActionIsReady("roll");
  diceResult = tutorialRoll ? 1 : rollWeightedPlayerDeck();
  gameAudio.effect("dice");
  diceTargetQuaternion.copy(getDiceTargetQuaternion(diceResult));
  diceBounceCounter = 0;
  diceRollStartTime = performance.now();
  diceState = "rolling";
  turnPhase = "rolling";
  updateTurnInterface();

  dice.dataset.state = "rolling";
  diceStatus.textContent = `Player ${activePlayer} is rolling…`;
  dice.setAttribute("aria-label", "3D dice rolling");
  rollButton.disabled = true;

  diceMesh.position.set(
    THREE.MathUtils.randFloat(-0.32, 0.32),
    diceConfig.size / 2 + 0.02,
    THREE.MathUtils.randFloat(-0.22, 0.22)
  );
  diceMesh.quaternion.setFromEuler(
    new THREE.Euler(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    )
  );

  const horizontalVelocity = diceConfig.animation.horizontalVelocity;
  diceVelocity.set(
    THREE.MathUtils.randFloatSpread(horizontalVelocity * 2),
    diceConfig.animation.launchVelocity,
    THREE.MathUtils.randFloatSpread(horizontalVelocity * 2)
  );

  const spin = diceConfig.animation.rotationSpeed;
  diceAngularVelocity.set(
    THREE.MathUtils.randFloat(spin * 0.72, spin),
    THREE.MathUtils.randFloat(spin * 0.72, spin),
    THREE.MathUtils.randFloat(spin * 0.72, spin)
  );
}

// =====================================================
// INITIALIZATION
// =====================================================

async function initializeGame() {
  const data = await loadGameData();
  loadedGameData = data;
  renderPreGameArchive(data);
  const initialPlayerLimit = THREE.MathUtils.clamp(
    Number(data.rules?.player?.maxPlayers) || 4,
    1,
    4
  );

  renderDecks(data.decks, data.textures?.cards);
  renderPlayers(
    data.players.slice(0, initialPlayerLimit),
    data.textures?.ui
  );
  initializeThreeScene(
    data.board,
    data.textures?.board,
    [],
    data.reyath
  );
  configureGameSetup(data);
  await initializeDiceScene(data.dice);
}

document.querySelectorAll("button[data-button-art]").forEach((button) => {
  setButtonArt(button, button.dataset.buttonArt);
  // :active handles pointer/touch; explicitly mirror a held activation key.
  const release = () => button.removeAttribute("data-key-held");
  button.addEventListener("keydown", (event) => {
    if (!button.disabled && (event.key === " " || event.key === "Enter")) {
      button.setAttribute("data-key-held", "");
    }
  });
  button.addEventListener("keyup", release);
  button.addEventListener("blur", release);
});
homePlayButton?.addEventListener("click", enterGameFromHome);
homeTutorialButton?.addEventListener("click", enterTutorialFromHome);
homeArchiveButton?.addEventListener("click", () => {
  setPreGamePage("archive");
});
homeAboutButton?.addEventListener("click", () => {
  setPreGamePage("about");
});
preGameBackButtons.forEach((button) => {
  button.addEventListener("click", () => setPreGamePage("home"));
});
archiveTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    requestArchiveTab(tab);
  });
});

rollButton.addEventListener("click", () => rollDice());
cameraFollowButton?.addEventListener("click", () => {
  setCameraFollowEnabled(!cameraFollowEnabled);
});
narrativeContinueButton?.addEventListener("click", () => {
  tutorialRequested = false;
  configureSetupExperience();
  narrativeLayer.hidden = true;
  gameSetupLayer.hidden = false;
  startGameButton.focus();
});
playerCountDecreaseButton.addEventListener("click", () => {
  changeSetupPlayerCount(-1);
});
playerCountIncreaseButton.addEventListener("click", () => {
  changeSetupPlayerCount(1);
});
startGameButton.addEventListener("click", startConfiguredGame);
finishMovementButton.addEventListener(
  "click",
  () => finishActivePlayerMovement()
);
autoplayToggleButton?.addEventListener("click", () => {
  setAutoplayEnabled(!autoplayEnabled);
});
tutorialContinueButton?.addEventListener(
  "click",
  continueTutorialStep
);
tutorialStartMatchButton?.addEventListener("click", () => {
  acknowledgeTutorialCompletion("play");
});
tutorialRestartButton?.addEventListener("click", () => {
  acknowledgeTutorialCompletion("restart");
});
restartGameButton.addEventListener("click", returnToGameSetup);
encounterRollButton.addEventListener(
  "click",
  handleEncounterRollButton
);

window.addEventListener("wrath:player-movement", (event) => {
  if (Number(event.detail?.playerId) !== Number(activePlayer)) return;

  activePlayerMovement = Math.max(
    0,
    Number(event.detail?.total) || 0
  );
  playerMovementBudgets.set(
    activePlayer,
    activePlayerMovement
  );
  turnPhase = activePlayerMovement > 0
    ? "moving"
    : "resolving-card";
  rollButton.disabled = true;
  updateTurnInterface();
  boardStatus.textContent =
    `Player ${activePlayer} may move ${activePlayerMovement} tile${activePlayerMovement === 1 ? "" : "s"}.`;
});

window.addEventListener("wrath:automation-query", (event) => {
  if (!event.detail) return;
  const player = getConfiguredPlayer(event.detail.playerId);
  event.detail.controlType = player?.controlType ?? "human";
  event.detail.autoplay = Boolean(
    player?.controlType === "human" && autoplayEnabled
  );
  event.detail.automated = Boolean(
    player?.controlType === "bot" || event.detail.autoplay
  );
});

window.addEventListener("wrath:tutorial-card-query", (event) => {
  if (
    !event.detail ||
    !tutorialControlsPlayer(event.detail.playerId)
  ) {
    return;
  }
  event.detail.deckNumber = 1;
  event.detail.cardId = "pizza";
});

window.addEventListener("wrath:card-choice-required", (event) => {
  if (tutorialControlsPlayer(event.detail?.playerId)) {
    setTutorialStep("card");
  }
});

window.addEventListener("wrath:card-used", (event) => {
  if (tutorialControlsPlayer(event.detail?.playerId)) {
    setTutorialStep("move");
  }
});

window.addEventListener("wrath:card-stored", (event) => {
  if (tutorialControlsPlayer(event.detail?.playerId)) {
    setTutorialStep("move");
  }
});

window.addEventListener("wrath:player-step-complete", (event) => {
  if (
    tutorialControlsPlayer(event.detail?.playerId) &&
    tutorialState.step === "move" &&
    !event.detail?.finishedEarly
  ) {
    tutorialState.firstMoveCompleted = true;
    setTutorialStep("finish");
  }
});

window.addEventListener("wrath:reyath-movement", (event) => {
  queuedReyathMovement += Math.max(
    0,
    Number(event.detail?.amount) || 0
  );
});

window.addEventListener("wrath:reyath-attack", (event) => {
  if (!event.detail) return;
  queuedReyathAttacks.push({ ...event.detail });
});

window.addEventListener("wrath:reyath-movement-mode", (event) => {
  reyathMovementMode = event.detail?.mode ?? "nearest-player";
});

window.addEventListener("wrath:weather-change", (event) => {
  updateWeatherRoadTexture(event.detail?.texture ?? "normal");
  gameAudio.weather(event.detail?.texture ?? "normal");
  if (event.detail?.weather === "strong-winds") gameAudio.effect("strongWind");
  else if (event.detail?.weather !== "thunder-storm") gameAudio.accent("weather");
  boardStatus.textContent =
    `Weather changed to ${event.detail?.weather ?? "normal"}.`;
  appendGameLog(boardStatus.textContent, "neutral");
});

window.addEventListener("wrath:strong-winds", () => {
  movePlayersToOppositeSideOfRoad();
});

window.addEventListener("wrath:card-draw-closed", (event) => {
  if (Number(event.detail?.deck?.number) === 6) {
    activeReyathCard = event.detail?.card ?? null;
  }
  if (event.detail?.source === "reyath-turn") {
    if (event.detail?.message) {
      appendGameLog(event.detail.message);
    }
    updateTurnInterface();
    return;
  }

  rollButton.disabled = true;

  if (event.detail?.message) {
    appendGameLog(event.detail.message);
  }

  if (activePlayerMovement > 0) {
    turnPhase = "moving";
    diceStatus.textContent =
      `Player ${activePlayer}: ${activePlayerMovement} move${activePlayerMovement === 1 ? "" : "s"} remaining.`;
    updateTurnInterface();
    if (isActivePlayerAutomated()) {
      window.setTimeout(
        () => resumeAutomationForCurrentPhase(),
        getAutomationThinkDelay(0.55)
      );
    }
    return;
  }

  updateTurnInterface();

  window.setTimeout(() => {
    completeActivePlayerTurn();
  }, 260);
});

window.addEventListener("wrath:reyath-target-query", (event) => {
  if (!event.detail) return;

  const candidates = [...playerPositions.entries()]
    .filter(([playerId]) => !defeatedPlayerIds.has(Number(playerId)))
    .filter(([playerId]) => !isPlayerStealthed(Number(playerId)))
    .map(([playerId, position]) => ({
      playerId,
      distance:
        Math.abs(position.column - reyathPosition.column) +
        Math.abs(position.row - reyathPosition.row)
    }))
    .sort((first, second) =>
      first.distance - second.distance ||
      first.playerId - second.playerId
    );

  event.detail.playerIds = event.detail.mode === "proximate"
    ? candidates
        .filter((candidate) => candidate.distance <= 1)
        .slice(0, 1)
        .map((candidate) => candidate.playerId)
    : candidates.slice(0, 1).map((candidate) => candidate.playerId);
});

window.addEventListener("wrath:reyath-teleport-request", (event) => {
  if (!event.detail) return;

  if (event.detail.destination === "demolition-target") {
    const objective = findStrategicReyathObjective();

    if (!objective?.position) {
      event.detail.message =
        "Reyath found no intact location to teleport toward.";
      return;
    }

    window.dispatchEvent(
      new CustomEvent("wrath:reyath-position", {
        detail: {
          column: objective.position.column,
          row: objective.position.row
        }
      })
    );

    event.detail.resolved = true;
    event.detail.message = objective.locationId
      ? `Reyath teleported to Location ${objective.locationId} to prepare a demolition.`
      : "Reyath teleported toward an intact location.";

    getPlayersAtPosition(
      objective.position.column,
      objective.position.row
    ).forEach((occupant) => {
      window.dispatchEvent(
        new CustomEvent("wrath:reyath-encounter", {
          detail: {
            playerId: occupant.id,
            column: objective.position.column,
            row: objective.position.row,
            reason: "monster-teleport"
          }
        })
      );
    });
    return;
  }

  const requestedPlayerId = Number(event.detail.targetPlayerId);
  const requestedPosition = playerPositions.get(requestedPlayerId);
  const target = requestedPosition
    ? {
        playerId: requestedPlayerId,
        position: requestedPosition
      }
    : findNearestPlayerToReyath();

  if (!target) {
    event.detail.message = "Reyath found no player to teleport toward.";
    return;
  }

  window.dispatchEvent(
    new CustomEvent("wrath:reyath-position", {
      detail: {
        column: target.position.column,
        row: target.position.row
      }
    })
  );

  event.detail.resolved = true;
  event.detail.message =
    `Reyath teleported to Player ${target.playerId}'s tile.`;

  window.dispatchEvent(
    new CustomEvent("wrath:reyath-encounter", {
      detail: {
        playerId: target.playerId,
        column: target.position.column,
        row: target.position.row,
        reason: "monster-teleport"
      }
    })
  );
});

window.addEventListener("wrath:demolition-request", (event) => {
  resolveDemolitionRequest(event.detail);
});

window.addEventListener("wrath:reyath-retreat", (event) => {
  queuedReyathMovement = 0;
  queuedReyathAttacks = [];
  reyathMovementMode = "nearest-player";
  moveReyathToHollow(Math.max(0, Number(event.detail?.damage) || 0));
});

window.addEventListener("wrath:reyath-position", (event) => {
  const column = THREE.MathUtils.clamp(
    Number(event.detail?.column) || 0,
    0,
    3
  );
  const row = THREE.MathUtils.clamp(
    Number(event.detail?.row) || 0,
    0,
    4
  );

  if (column !== reyathPosition.column || row !== reyathPosition.row) gameAudio.effect("move");
  reyathPosition.column = column;
  reyathPosition.row = row;

  const destination = getMovementPoint(column, row);

  if (reyathSprite && destination) {
    reyathSprite.position.copy(destination);
    reyathSprite.position.y =
      TILE_HEIGHT + 0.02 + reyathSprite.scale.y / 2;
    reyathSprite.userData.groundY = reyathSprite.position.y;
    setReyathAnimationState("attacking", 620);
  }

  if (turnPhase === "reyath") {
    focusCameraOnWorldPosition(destination, { duration: 360 });
  }

  const atHollow =
    column === reyathHollowPosition.column &&
    row === reyathHollowPosition.row;

  setReyathState(
    reyathReforming
      ? "reforming"
      : atHollow
        ? "dormant"
        : "active"
  );
});

window.addEventListener("wrath:noise-triggered", (event) => {
  const awayFromHollow =
    reyathPosition.column !== reyathHollowPosition.column ||
    reyathPosition.row !== reyathHollowPosition.row;
  const accepted = reyathState === "active" && awayFromHollow;

  if (event.detail) {
    event.detail.accepted = accepted;
    event.detail.message = accepted
      ? "The active Reyath detected the noise."
      : "The noise had no attraction effect while Reyath was dormant in the Hollow.";
  }
});

window.addEventListener("wrath:game-state-updated", (event) => {
  const reyath = event.detail?.reyath;
  if (reyath) {
    updateReyathHud(reyath);
  }
});

window.addEventListener("wrath:reyath-health-change", (event) => {
  const previousHealth = currentReyathHealth;
  updateReyathHud(event.detail);
  setReyathAnimationState("hurt", 720);
  if (gameStarted && !gameOver && currentReyathHealth < previousHealth) {
    gameAudio.effect(currentReyathHealth === 0 ? "reyathDeath" : "hurt");
  }
  appendGameLog(
    `Reyath lost ${event.detail?.damage ?? 0} health and retreated to the Hollow.`,
    "success"
  );
});

window.addEventListener("wrath:reyath-state-change", (event) => {
  const state = event.detail?.state ?? "dormant";
  reyathStateValue.textContent = state;
});

window.addEventListener("wrath:player-stat-change", (event) => {
  const detail = event.detail ?? {};
  // Count an armor-absorbed hit as damage, but never double up when HP and AR
  // change together. A lethal hit has its own player-defeated cue.
  if (detail.healthDelta < 0 || detail.armorDelta < 0) {
    if (!detail.player?.defeated) gameAudio.effect("damage");
  }
  if (detail.healthDelta > 0 || detail.armorDelta > 0) gameAudio.effect("heal");
  if (detail.healthDelta > 0) startPlayerGainEffect(detail.playerId, "heart");
  if (detail.armorDelta > 0) startPlayerGainEffect(detail.playerId, "armor");
  const inventory = document.querySelector(
    `.inventory-card[data-player="${detail.playerId}"]`
  );

  if (detail.healthDelta) {
    const damaged = detail.healthDelta < 0;
    setPlayerAnimationState(
      detail.playerId,
      damaged ? "hurt" : "heal",
      620
    );
    inventory?.classList.remove("is-damaged", "is-healed");
    requestAnimationFrame(() => {
      inventory?.classList.add(damaged ? "is-damaged" : "is-healed");
    });
    window.setTimeout(() => {
      inventory?.classList.remove("is-damaged", "is-healed");
    }, damaged ? 720 : 960);
    appendGameLog(
      `Player ${detail.playerId} ${damaged ? "lost" : "gained"} ${Math.abs(detail.healthDelta)} health.`,
      damaged ? "damage" : "success"
    );
  }

  if (detail.armorDelta) {
    setPlayerAnimationState(detail.playerId, detail.armorDelta > 0 ? "armor-gain" : "armor", 620);
    inventory?.classList.remove("is-armored");
    requestAnimationFrame(() => inventory?.classList.add("is-armored"));
    window.setTimeout(() => inventory?.classList.remove("is-armored"), 620);
    appendGameLog(
      `Player ${detail.playerId} ${detail.armorDelta < 0 ? "lost" : "gained"} ${Math.abs(detail.armorDelta)} armor.`
    );
  }

  if (detail.noticeDelta) {
    inventory?.classList.remove("is-noticed");
    requestAnimationFrame(() => inventory?.classList.add("is-noticed"));
    window.setTimeout(() => inventory?.classList.remove("is-noticed"), 620);
    appendGameLog(
      `Player ${detail.playerId} notice ${detail.noticeDelta > 0 ? "+" : ""}${detail.noticeDelta}.`
    );
  }

  if (detail.perksAdded?.length) {
    setPlayerAnimationState(detail.playerId, "perk", 780);
    inventory?.classList.remove("is-perk-updated");
    requestAnimationFrame(() => {
      inventory?.classList.add("is-perk-updated");
    });
    window.setTimeout(() => {
      inventory?.classList.remove("is-perk-updated");
    }, 720);
    appendGameLog(
      `Player ${detail.playerId} unlocked ${detail.perksAdded.join(", ")}.`,
      "success"
    );
  }

  if (detail.statusesAdded?.length) {
    setPlayerAnimationState(detail.playerId, "perk", 620);
  }
});

window.addEventListener("wrath:status-expired", (event) => {
  appendGameLog(
    `Player ${event.detail?.playerId}'s ${event.detail?.label ?? "condition"} expired.`
  );
});

window.addEventListener("wrath:encounter-success", (event) => {
  (event.detail?.playerIds ?? []).forEach((playerId) => {
    spawnBaronFireParticles(Number(playerId));
  });
});

window.addEventListener("wrath:player-defeated", (event) => {
  const playerId = Number(event.detail?.playerId);
  defeatedPlayerIds.add(playerId);
  playerMovementBudgets.set(playerId, 0);

  const sprite = playerSprites.get(playerId);
  if (sprite) {
    sprite.userData.animationState = "defeated";
    sprite.userData.animationUntil = 0;
    sprite.material.opacity = 0.2;
  }

  gameAudio.effect("playerDeath");

  if (playerId === activePlayer) {
    activePlayerMovement = 0;
    turnPhase = "resolving-card";
    updateTurnInterface();
  }

  appendGameLog(`Player ${playerId} has been defeated.`, "damage");
});

window.addEventListener("wrath:reyath-encounter", (event) => {
  if (
    gameOver ||
    event.detail?.reason === "monster-teleport" ||
    queuedReyathAttacks.length > 0
  ) {
    return;
  }
  const promise = queueReyathEncounter(event.detail ?? {});
  if (event.detail) {
    event.detail.promise = promise;
  }
});

window.addEventListener("wrath:all-destructible-locations-destroyed", () => {
  endGame(
    "defeat",
    "Every destructible location has been demolished. Reyath has destroyed the board."
  );
});

window.addEventListener("wrath:game-over", (event) => {
  endGame(
    event.detail?.outcome ?? "defeat",
    event.detail?.message ?? "The game has ended."
  );
});

zoomOutButton.addEventListener("click", () => {
  zoomCamera(-1);
});

zoomInButton.addEventListener("click", () => {
  zoomCamera(1);
});

resetViewButton.addEventListener("click", resetBoardView);
characterAbilityButton?.addEventListener("click", openCharacterAbility);
abilityCloseButton?.addEventListener("click", closeCharacterAbility);
abilityTimingAction?.addEventListener("click", resolveAbilityTimingGame);
inventoryResizer.addEventListener("pointerdown", beginInventoryResize);
inventoryResizer.addEventListener("pointermove", continueInventoryResize);
inventoryResizer.addEventListener("pointerup", finishInventoryResize);
inventoryResizer.addEventListener("pointercancel", finishInventoryResize);
inventoryResizer.addEventListener("dblclick", resetInventoryPanelHeight);
inventoryResizer.addEventListener(
  "keydown",
  handleInventoryResizerKeyboard
);
window.addEventListener("resize", () => {
  setInventoryPanelHeight(inventoryPanelHeight, false);
});
window.addEventListener(
  "keydown",
  (event) => {
    if (event.key !== "Escape") {
      return;
    }

    if (abilityLayer && !abilityLayer.hidden) {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeCharacterAbility();
      return;
    }

    if (archivePage?.hidden && aboutPage?.hidden) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    setPreGamePage("home");
  },
  { capture: true }
);
window.addEventListener("keydown", handleGameKeyboard, {capture: true});
const boardResizeObserver = new ResizeObserver(resizeThreeBoard);
boardResizeObserver.observe(boardCanvas);

initializeInventoryResizer();
initializeGame();
setPreGamePage("home");

