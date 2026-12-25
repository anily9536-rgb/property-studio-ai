
// PROPERTY STUDIO AI — ADVANCED CINEMATIC PRESET LIBRARY
// 19 categories × 500 presets = 9,500 unique preset combinations.
// Existing editor-compatible fields are preserved.

const ANIMATIONS = [
  "speed-slide-return",
  "particle-assemble",
  "flying-paper-3d",
  "blur-swap-cinematic",
  "three-part-reassemble"
];

const FAMILIES = [
  "speed-motion",
  "particle-simulation",
  "flying-paper",
  "blur-swap",
  "split-reassemble",
  "cinematic-depth"
];

const CAMERA = [
  "slow-push-in", "slow-pull-out", "pan-left", "pan-right",
  "tilt-up", "tilt-down", "orbit-left", "orbit-right",
  "dolly-in", "dolly-out", "crane-up", "crane-down",
  "tracking-shot", "arc-shot", "dynamic-zoom", "whip-pan",
  "handheld-drift", "parallax-depth"
];

const TRANSITIONS = [
  "cross-dissolve", "whip-pan", "zoom-blur", "light-leak",
  "film-burn", "radial-wipe", "vertical-wipe", "match-cut",
  "flash-cut", "soft-focus", "glitch-cut", "rgb-split",
  "spin-blur", "mask-reveal", "motion-blur", "luma-fade",
  "push-slide", "prism-wipe", "speed-blur"
];

const PARTICLES = [
  "floating-dust", "gold-particles", "spark-particles",
  "bokeh", "confetti", "motion-streaks", "light-particles",
  "cinematic-dust", "glowing-particles", "particle-burst",
  "particle-trail", "particle-spiral"
];

const LIGHTING = [
  "light-rays", "lens-flare", "glow", "soft-haze",
  "light-leak", "volumetric-rays", "golden-glow",
  "blue-glow", "cinematic-haze", "anamorphic-flare",
  "backlight", "rim-light"
];

const LOOKS = [
  "warm-cinema", "clean-luxe", "moody", "vibrant",
  "soft-film", "dark-cinematic", "natural",
  "editorial", "high-contrast"
];

const SPEED_RAMPS = [
  "constant", "slow-fast-slow", "fast-slow",
  "slow-fast", "impact-ramp", "ease-in-out",
  "reverse-ramp", "velocity-pulse"
];

const TEXT_ANIMATIONS = [
  "fade-up", "tracking-reveal", "mask-wipe",
  "scale-pop", "type-on", "split-reveal",
  "blur-in", "kinetic-slide", "character-stagger",
  "word-by-word", "glitch-reveal", "cinematic-fade"
];

const TEXT_EFFECTS = [
  "clean", "soft-shadow", "neon-glow", "gold-foil",
  "gradient-fill", "outline", "chrome", "emboss",
  "blur-shadow", "light-sweep", "3d-depth"
];

const PHOTO_MOVEMENTS = [
  "ken-burns-in", "ken-burns-out", "pan-horizontal",
  "pan-vertical", "parallax", "3d-zoom",
  "depth-drift", "focus-pull", "diagonal-drift",
  "static-reveal"
];

const CATEGORIES = {
  wedding: {
    label: "Wedding", pace: "slow", font: "serif",
    accent: "#f2c9bd"
  },
  "real-estate": {
    label: "Real Estate", pace: "medium", font: "modern",
    accent: "#d8bd86"
  },
  restaurant: {
    label: "Restaurant", pace: "fast", font: "bold",
    accent: "#ffb36b"
  },
  cafe: {
    label: "Cafe", pace: "medium", font: "rounded",
    accent: "#c99b72"
  },
  hotel: {
    label: "Hotel", pace: "slow", font: "serif",
    accent: "#d9c18c"
  },
  office: {
    label: "Office", pace: "medium", font: "modern",
    accent: "#8fc5e8"
  },
  retail: {
    label: "Retail", pace: "fast", font: "bold",
    accent: "#f3a1b8"
  },
  fashion: {
    label: "Fashion", pace: "fast", font: "editorial",
    accent: "#f0d7dc"
  },
  beauty: {
    label: "Beauty", pace: "slow", font: "editorial",
    accent: "#e9a8c2"
  },
  fitness: {
    label: "Fitness", pace: "fast", font: "bold",
    accent: "#b6e36b"
  },
  education: {
    label: "Education", pace: "medium", font: "rounded",
    accent: "#f2c45e"
  },
  travel: {
    label: "Travel", pace: "medium", font: "editorial",
    accent: "#80d2d0"
  },
  event: {
    label: "Event", pace: "fast", font: "bold",
    accent: "#d4b5ff"
  },
  automotive: {
    label: "Automotive", pace: "fast", font: "modern",
    accent: "#9db6d8"
  },
  jewellery: {
    label: "Jewellery", pace: "slow", font: "serif",
    accent: "#e8d08b"
  },
  electronics: {
    label: "Electronics", pace: "fast", font: "modern",
    accent: "#75d5e8"
  },
  food: {
    label: "Food", pace: "fast", font: "rounded",
    accent: "#ff9c64"
  },
  healthcare: {
    label: "Healthcare", pace: "slow", font: "modern",
    accent: "#8bd6c3"
  },
  construction: {
    label: "Construction", pace: "medium", font: "bold",
    accent: "#f0b65d"
  }
};

const SPEEDS = [0.5, 0.65, 0.75, 0.85, 1, 1.15, 1.25, 1.5, 1.75, 2];
const INTENSITIES = ["subtle", "balanced", "strong", "extreme"];
const DIRECTIONS = ["left", "right", "up", "down", "diagonal"];
const DEPTHS = ["shallow", "medium", "deep", "ultra"];
const DURATIONS = [8, 10, 12, 15, 18, 20, 24, 30];

function pick(list, index, offset = 0) {
  return list[((index * 37) + offset * 17 + Math.floor(index / 7)) % list.length];
}

function buildPreset(category, config, index, seed) {
  const familyIndex = index % FAMILIES.length;
  const animationIndex = index % ANIMATIONS.length;

  const family = FAMILIES[familyIndex];
  const animation = ANIMATIONS[animationIndex];

  const camera = pick(CAMERA, index, seed);
  const transition = pick(TRANSITIONS, index + 11, seed);
  const particle = pick(PARTICLES, index + 23, seed);
  const lighting = pick(LIGHTING, index + 31, seed);
  const look = pick(LOOKS, index + 43, seed);
  const speedRamp = pick(SPEED_RAMPS, index + 53, seed);
  const textAnimation = pick(TEXT_ANIMATIONS, index + 61, seed);
  const textEffect = pick(TEXT_EFFECTS, index + 71, seed);
  const photoMovement = pick(PHOTO_MOVEMENTS, index + 83, seed);

  const speed = pick(SPEEDS, index, seed);
  const intensity = pick(INTENSITIES, index, seed);
  const direction = pick(DIRECTIONS, index, seed);
  const depth = pick(DEPTHS, index, seed);
  const duration = pick(DURATIONS, index, seed);

  const particleMode =
    family === "particle-simulation"
      ? "assemble-disintegrate"
      : pick(["floating", "burst", "trail", "none"], index, seed);

  const splitMode =
    family === "split-reassemble"
      ? pick(["vertical-3", "horizontal-3", "3d-panels", "exchange", "explode"], index, seed)
      : "none";

  const lightingMode =
    family === "cinematic-depth"
      ? "volumetric"
      : lighting;

  return {
    id: `${category}-${String(index + 1).padStart(3, "0")}`,
    name: `${config.label} ${String(index + 1).padStart(3, "0")} · ${family}`,
    category,
    presetNumber: index + 1,

    // Existing renderer compatibility
    motion: camera,
    cameraMovement: camera,
    transition,
    look,
    textEntrance: textAnimation,
    textAnimation,
    typography: config.font,
    accent: config.accent,
    vfx: particle,
    soundCue: "none",
    photoMovement,
    photoCrop: "smart-center",
    photoFix: "auto",

    // New animation engine settings
    animationFamily: family,
    animationEffect: animation,
    animationDirection: direction,
    animationIntensity: intensity,
    animationSpeed: speed,
    animationDuration: duration,

    // Particle simulation
    particleMode,
    particleStyle: particle,
    particleDensity: 40 + ((index * 13) % 160),
    particleSpeed: speed,
    particleBeatSync: index % 2 === 0,

    // 3D photo and depth
    depthMode: depth,
    depthAmount: 10 + ((index * 7) % 45),
    cameraPerspective: 700 + ((index * 19) % 1000),
    cameraRotation: ((index * 11) % 31) - 15,

    // Lighting and VFX
    lightingMode,
    lightingIntensity: 0.3 + ((index * 7) % 70) / 100,
    lightingColor: config.accent,
    motionBlur: index % 3 !== 0,
    glowEnabled: index % 2 === 0,

    // Split and panel animation
    splitMode,
    splitGap: 8 + ((index * 5) % 45),
    panelRotation: ((index * 9) % 25) - 12,

    // Other creative controls
    speedRamp,
    speedMultiplier: speed,
    glitch: pick(["none", "rgb-split", "digital-noise", "scan-lines"], index, seed),
    textEffect,
    pace: config.pace,
    durationSeconds: duration,
    aspectRatio: "9:16",
    mediaType: "video"
  };
}

function buildCategoryPresets(category, config, seed) {
  return Array.from({ length: 500 }, (_, index) =>
    buildPreset(category, config, index, seed)
  );
}

export const PRESET_CATEGORIES = Object.entries(CATEGORIES).map(
  ([id, config]) => ({
    id,
    name: config.label,
    photoPresetCount: 500,
    videoPresetCount: 500
  })
);

export const PRESET_LIBRARY = Object.fromEntries(
  Object.entries(CATEGORIES).map(([category, config], index) => [
    category,
    buildCategoryPresets(category, config, index + 1)
  ])
);

export function getPresets(category = "wedding", type = "video") {
  const presets = PRESET_LIBRARY[category] || PRESET_LIBRARY.wedding;
  return presets.map(preset => ({
    ...preset,
    mediaType: type
  }));
}

export function getPresetById(category, presetId) {
  return (
    PRESET_LIBRARY[category] || PRESET_LIBRARY.wedding
  ).find(preset => preset.id === presetId) || null;
}
