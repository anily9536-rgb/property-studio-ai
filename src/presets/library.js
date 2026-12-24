
// PROPERTY STUDIO AI — CATEGORY-SPECIFIC PRESET ENGINE
// 19 business categories × 500 presets = 9,500 preset combinations

const BANKS = {
  motion: [
    "slow-push-in", "slow-pull-out", "pan-left", "pan-right",
    "tilt-up", "tilt-down", "orbit-left", "orbit-right",
    "parallax-depth", "handheld-drift", "dolly-in", "dolly-out",
    "crane-up", "crane-down", "arc-shot", "tracking-shot",
    "whip-pan", "macro-push", "reveal-zoom", "dynamic-zoom"
  ],
  transition: [
    "cross-dissolve", "whip-pan", "zoom-blur", "light-leak",
    "film-burn", "radial-wipe", "vertical-wipe", "match-cut",
    "flash-cut", "soft-focus", "glitch-cut", "rgb-split",
    "spin-blur", "film-gate", "mask-reveal", "motion-blur",
    "luma-fade", "push-slide", "prism-wipe", "speed-blur"
  ],
  speedRamp: [
    "constant", "slow-fast-slow", "fast-slow", "slow-fast",
    "impact-ramp", "ease-in-out", "reverse-ramp", "velocity-pulse"
  ],
  glitch: [
    "none", "rgb-split", "digital-noise", "scan-lines",
    "pixel-sort", "datamosh", "signal-break", "chromatic-shift"
  ],
  vfx: [
    "none", "floating-dust", "bokeh", "light-rays",
    "spark-particles", "lens-flare", "light-leak",
    "film-grain", "glow", "motion-streaks",
    "confetti", "soft-haze", "gold-particles"
  ],
  textAnimation: [
    "fade-up", "tracking-reveal", "mask-wipe", "scale-pop",
    "type-on", "split-reveal", "blur-in", "kinetic-slide",
    "character-stagger", "word-by-word", "glitch-reveal",
    "cinematic-fade"
  ],
  textEffect: [
    "clean", "soft-shadow", "neon-glow", "gold-foil",
    "gradient-fill", "outline", "chrome", "emboss",
    "blur-shadow", "light-sweep", "3d-depth"
  ],
  photoMovement: [
    "ken-burns-in", "ken-burns-out", "pan-horizontal",
    "pan-vertical", "parallax", "3d-zoom",
    "depth-drift", "focus-pull", "diagonal-drift",
    "static-reveal"
  ],
  photoCrop: [
    "smart-center", "face-focus", "subject-focus",
    "wide-cover", "vertical-cover", "cinematic-letterbox",
    "top-focus", "bottom-focus", "full-frame"
  ],
  photoFix: [
    "auto", "brighten", "shadow-recovery", "detail-enhance",
    "warm-balance", "cool-balance", "skin-natural",
    "architecture-correct", "food-enhance", "product-clean"
  ]
};

const LOOKS = [
  "warm-cinema", "clean-luxe", "moody",
  "vibrant", "soft-film", "dark-cinematic",
  "natural", "editorial", "high-contrast"
];

const CATEGORIES = {
  wedding: {
    label: "Wedding", pace: "slow", font: "serif",
    accent: "#f2c9bd",
    motion: ["slow-push-in","orbit-left","parallax-depth","crane-up","dolly-in","arc-shot"],
    transition: ["cross-dissolve","film-burn","light-leak","soft-focus","prism-wipe","match-cut"],
    vfx: ["bokeh","gold-particles","light-rays","soft-haze","lens-flare"],
    text: ["cinematic-fade","tracking-reveal","split-reveal","character-stagger"],
    photo: ["ken-burns-in","parallax","3d-zoom","focus-pull"],
    crop: ["smart-center","face-focus","cinematic-letterbox"],
    fix: ["auto","skin-natural","warm-balance","shadow-recovery"]
  },
  "real-estate": {
    label: "Real Estate", pace: "medium", font: "modern",
    accent: "#d8bd86",
    motion: ["dolly-in","dolly-out","crane-up","crane-down","tracking-shot","slow-push-in","pan-left"],
    transition: ["match-cut","cross-dissolve","push-slide","mask-reveal","zoom-blur"],
    vfx: ["lens-flare","soft-haze","light-rays","film-grain"],
    text: ["kinetic-slide","tracking-reveal","fade-up","mask-wipe"],
    photo: ["ken-burns-in","pan-horizontal","parallax","focus-pull"],
    crop: ["wide-cover","smart-center","vertical-cover","full-frame"],
    fix: ["architecture-correct","shadow-recovery","brighten","detail-enhance"]
  },
  restaurant: {
    label: "Restaurant", pace: "fast", font: "bold",
    accent: "#ffb36b",
    motion: ["macro-push","dynamic-zoom","tracking-shot","pan-left","dolly-in"],
    transition: ["whip-pan","flash-cut","speed-blur","zoom-blur","match-cut"],
    vfx: ["glow","light-rays","motion-streaks","lens-flare"],
    text: ["kinetic-slide","scale-pop","word-by-word","character-stagger"],
    photo: ["3d-zoom","ken-burns-in","focus-pull","diagonal-drift"],
    crop: ["subject-focus","smart-center","full-frame"],
    fix: ["food-enhance","brighten","detail-enhance","warm-balance"]
  },
  cafe: {
    label: "Cafe", pace: "medium", font: "rounded",
    accent: "#c99b72",
    motion: ["slow-push-in","macro-push","pan-horizontal","focus-pull","handheld-drift"],
    transition: ["cross-dissolve","light-leak","soft-focus","match-cut"],
    vfx: ["soft-haze","floating-dust","bokeh","film-grain"],
    text: ["fade-up","tracking-reveal","type-on","split-reveal"],
    photo: ["ken-burns-in","focus-pull","depth-drift","parallax"],
    crop: ["smart-center","subject-focus","full-frame"],
    fix: ["warm-balance","food-enhance","brighten","auto"]
  },
  hotel: {
    label: "Hotel", pace: "slow", font: "serif",
    accent: "#d9c18c",
    motion: ["dolly-in","crane-up","slow-pull-out","arc-shot","tracking-shot"],
    transition: ["cross-dissolve","mask-reveal","light-leak","prism-wipe"],
    vfx: ["soft-haze","lens-flare","light-rays","bokeh"],
    text: ["cinematic-fade","tracking-reveal","mask-wipe"],
    photo: ["parallax","ken-burns-out","3d-zoom","pan-horizontal"],
    crop: ["wide-cover","cinematic-letterbox","smart-center"],
    fix: ["architecture-correct","shadow-recovery","warm-balance"]
  },
  office: {
    label: "Office", pace: "medium", font: "modern",
    accent: "#8fc5e8",
    motion: ["tracking-shot","dolly-in","pan-left","crane-up","slow-push-in"],
    transition: ["match-cut","push-slide","cross-dissolve","mask-reveal"],
    vfx: ["none","light-rays","film-grain","soft-haze"],
    text: ["kinetic-slide","fade-up","tracking-reveal","type-on"],
    photo: ["pan-horizontal","ken-burns-in","parallax","static-reveal"],
    crop: ["wide-cover","smart-center","full-frame"],
    fix: ["architecture-correct","auto","detail-enhance"]
  },
  retail: {
    label: "Retail", pace: "fast", font: "bold",
    accent: "#f3a1b8",
    motion: ["dynamic-zoom","whip-pan","tracking-shot","macro-push","pan-right"],
    transition: ["flash-cut","whip-pan","glitch-cut","spin-blur","push-slide"],
    vfx: ["glow","motion-streaks","confetti","lens-flare"],
    text: ["scale-pop","kinetic-slide","glitch-reveal","word-by-word"],
    photo: ["3d-zoom","diagonal-drift","ken-burns-in","parallax"],
    crop: ["subject-focus","smart-center","vertical-cover"],
    fix: ["product-clean","brighten","detail-enhance"]
  },
  fashion: {
    label: "Fashion", pace: "fast", font: "editorial",
    accent: "#f0d7dc",
    motion: ["arc-shot","tracking-shot","orbit-left","slow-push-in","whip-pan"],
    transition: ["flash-cut","prism-wipe","rgb-split","film-burn","spin-blur"],
    vfx: ["lens-flare","glow","light-leak","motion-streaks"],
    text: ["tracking-reveal","split-reveal","glitch-reveal","mask-wipe"],
    photo: ["3d-zoom","parallax","diagonal-drift","focus-pull"],
    crop: ["face-focus","subject-focus","cinematic-letterbox"],
    fix: ["skin-natural","detail-enhance","auto"]
  },
  beauty: {
    label: "Beauty", pace: "slow", font: "editorial",
    accent: "#e9a8c2",
    motion: ["macro-push","slow-push-in","focus-pull","orbit-left","parallax-depth"],
    transition: ["soft-focus","cross-dissolve","light-leak","prism-wipe"],
    vfx: ["glow","bokeh","soft-haze","lens-flare"],
    text: ["fade-up","tracking-reveal","mask-wipe","cinematic-fade"],
    photo: ["focus-pull","ken-burns-in","3d-zoom","depth-drift"],
    crop: ["face-focus","smart-center","subject-focus"],
    fix: ["skin-natural","brighten","detail-enhance","warm-balance"]
  },
  fitness: {
    label: "Fitness", pace: "fast", font: "bold",
    accent: "#b6e36b",
    motion: ["tracking-shot","dynamic-zoom","handheld-drift","whip-pan","dolly-in"],
    transition: ["glitch-cut","flash-cut","whip-pan","speed-blur","impact-cut"],
    vfx: ["motion-streaks","glow","digital-noise","spark-particles"],
    text: ["kinetic-slide","scale-pop","glitch-reveal","character-stagger"],
    photo: ["3d-zoom","diagonal-drift","parallax","ken-burns-in"],
    crop: ["subject-focus","vertical-cover","smart-center"],
    fix: ["detail-enhance","contrast-boost","brighten"]
  },
  education: {
    label: "Education", pace: "medium", font: "rounded",
    accent: "#f2c45e",
    motion: ["slow-push-in","pan-horizontal","dolly-in","crane-up"],
    transition: ["push-slide","mask-reveal","cross-dissolve","match-cut"],
    vfx: ["none","light-rays","floating-dust","soft-haze"],
    text: ["type-on","word-by-word","fade-up","kinetic-slide"],
    photo: ["pan-horizontal","ken-burns-in","static-reveal","parallax"],
    crop: ["smart-center","wide-cover","full-frame"],
    fix: ["brighten","detail-enhance","auto"]
  },
  travel: {
    label: "Travel", pace: "medium", font: "editorial",
    accent: "#80d2d0",
    motion: ["crane-up","orbit-left","tracking-shot","pan-left","dolly-out","parallax-depth"],
    transition: ["whip-pan","cross-dissolve","film-burn","match-cut","luma-fade"],
    vfx: ["light-rays","lens-flare","soft-haze","film-grain"],
    text: ["tracking-reveal","cinematic-fade","mask-wipe","fade-up"],
    photo: ["parallax","ken-burns-out","pan-horizontal","3d-zoom"],
    crop: ["wide-cover","cinematic-letterbox","smart-center"],
    fix: ["auto","shadow-recovery","warm-balance","detail-enhance"]
  },
  event: {
    label: "Event", pace: "fast", font: "bold",
    accent: "#d4b5ff",
    motion: ["whip-pan","tracking-shot","dynamic-zoom","orbit-right","handheld-drift"],
    transition: ["flash-cut","glitch-cut","spin-blur","whip-pan","film-burn"],
    vfx: ["confetti","spark-particles","light-rays","motion-streaks"],
    text: ["scale-pop","kinetic-slide","word-by-word","glitch-reveal"],
    photo: ["3d-zoom","diagonal-drift","parallax","ken-burns-in"],
    crop: ["subject-focus","vertical-cover","smart-center"],
    fix: ["brighten","vibrant","detail-enhance"]
  },
  automotive: {
    label: "Automotive", pace: "fast", font: "modern",
    accent: "#9db6d8",
    motion: ["tracking-shot","dolly-in","arc-shot","whip-pan","dynamic-zoom"],
    transition: ["speed-blur","glitch-cut","flash-cut","match-cut","rgb-split"],
    vfx: ["motion-streaks","lens-flare","glow","digital-noise"],
    text: ["kinetic-slide","tracking-reveal","glitch-reveal","scale-pop"],
    photo: ["3d-zoom","pan-horizontal","parallax","diagonal-drift"],
    crop: ["wide-cover","subject-focus","cinematic-letterbox"],
    fix: ["detail-enhance","contrast-boost","cool-balance"]
  },
  jewellery: {
    label: "Jewellery", pace: "slow", font: "serif",
    accent: "#e8d08b",
    motion: ["macro-push","slow-push-in","orbit-left","focus-pull","parallax-depth"],
    transition: ["prism-wipe","soft-focus","light-leak","cross-dissolve"],
    vfx: ["gold-particles","lens-flare","glow","bokeh","light-rays"],
    text: ["tracking-reveal","cinematic-fade","mask-wipe","fade-up"],
    photo: ["macro-push","3d-zoom","focus-pull","ken-burns-in"],
    crop: ["subject-focus","smart-center","full-frame"],
    fix: ["product-clean","detail-enhance","brighten"]
  },
  electronics: {
    label: "Electronics", pace: "fast", font: "modern",
    accent: "#75d5e8",
    motion: ["dynamic-zoom","tracking-shot","dolly-in","pan-right","arc-shot"],
    transition: ["glitch-cut","rgb-split","digital-wipe","flash-cut","zoom-blur"],
    vfx: ["digital-noise","scan-lines","glow","motion-streaks"],
    text: ["glitch-reveal","kinetic-slide","type-on","scale-pop"],
    photo: ["3d-zoom","parallax","pan-horizontal","focus-pull"],
    crop: ["product-focus","smart-center","full-frame"],
    fix: ["product-clean","detail-enhance","cool-balance"]
  },
  food: {
    label: "Food", pace: "fast", font: "rounded",
    accent: "#ff9c64",
    motion: ["macro-push","focus-pull","dynamic-zoom","pan-left","slow-push-in"],
    transition: ["whip-pan","match-cut","flash-cut","zoom-blur","push-slide"],
    vfx: ["glow","soft-haze","light-rays","motion-streaks"],
    text: ["scale-pop","word-by-word","kinetic-slide","fade-up"],
    photo: ["macro-push","ken-burns-in","focus-pull","3d-zoom"],
    crop: ["subject-focus","smart-center","full-frame"],
    fix: ["food-enhance","warm-balance","brighten","detail-enhance"]
  },
  healthcare: {
    label: "Healthcare", pace: "slow", font: "modern",
    accent: "#8bd6c3",
    motion: ["slow-push-in","pan-horizontal","dolly-in","crane-up"],
    transition: ["cross-dissolve","soft-focus","mask-reveal","luma-fade"],
    vfx: ["none","soft-haze","light-rays","glow"],
    text: ["fade-up","type-on","tracking-reveal","word-by-word"],
    photo: ["static-reveal","ken-burns-in","pan-horizontal","parallax"],
    crop: ["smart-center","wide-cover","full-frame"],
    fix: ["brighten","auto","detail-enhance","cool-balance"]
  },
  construction: {
    label: "Construction", pace: "medium", font: "bold",
    accent: "#f0b65d",
    motion: ["crane-up","crane-down","tracking-shot","dolly-in","pan-left"],
    transition: ["match-cut","push-slide","whip-pan","cross-dissolve"],
    vfx: ["light-rays","film-grain","motion-streaks","none"],
    text: ["kinetic-slide","tracking-reveal","type-on","mask-wipe"],
    photo: ["pan-horizontal","ken-burns-in","parallax","3d-zoom"],
    crop: ["wide-cover","smart-center","full-frame"],
    fix: ["architecture-correct","shadow-recovery","detail-enhance"]
  }
};

const TEXT_STYLES = [
  "clean", "soft-shadow", "neon-glow", "gold-foil",
  "gradient-fill", "outline", "chrome", "emboss",
  "blur-shadow", "light-sweep", "3d-depth"
];

const SPEED_VALUES = [0.5, 0.65, 0.75, 0.85, 1, 1.15, 1.25, 1.5, 1.75, 2];

function pick(list, index, seed) {
  return list[(index * 7 + seed * 3 + Math.floor(index / list.length)) % list.length];
}

function buildCategoryPresets(category, config, seed) {
  return Array.from({ length: 500 }, (_, i) => {
    const motion = pick(config.motion, i, seed);
    const transition = pick(config.transition, i + 11, seed);
    const speedRamp = pick(BANKS.speedRamp, i + 23, seed);
    const glitch = pick(BANKS.glitch, i + 37, seed);
    const vfx = pick(config.vfx, i + 41, seed);
    const textAnimation = pick(config.text, i + 53, seed);
    const textEffect = pick(TEXT_STYLES, i + 67, seed);
    const photoMovement = pick(config.photo, i + 79, seed);
    const photoCrop = pick(config.crop, i + 89, seed);
    const photoFix = pick(config.fix, i + 97, seed);
    const look = pick(LOOKS, i + 107, seed);

    return {
      id: `${category}-${String(i + 1).padStart(3, "0")}`,
      name: `${config.label} ${String(i + 1).padStart(3, "0")}`,
      category,
      presetNumber: i + 1,

      // Existing renderer compatibility
      motion,
      transition,
      look,
      textEntrance: textAnimation,
      typography: config.font,
      accent: config.accent,
      vfx,
      soundCue: "none",

      // New editing engine settings
      cameraMovement: motion,
      speedRamp,
      speedMultiplier: SPEED_VALUES[(i * 3 + seed) % SPEED_VALUES.length],
      glitch,
      textAnimation,
      textEffect,
      photoMovement,
      photoCrop,
      photoFix,

      // Timing and business style
      pace: config.pace,
      durationSeconds:
        config.pace === "fast" ? 12 :
        config.pace === "slow" ? 24 : 18,
      aspectRatio: "9:16",
      mediaType: "video"
    };
  });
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
  const presets =
    PRESET_LIBRARY[category] || PRESET_LIBRARY.wedding;

  return presets.map((preset) => ({
    ...preset,
    mediaType: type
  }));
}

export function getPresetById(category, presetId) {
  return (
    PRESET_LIBRARY[category] || PRESET_LIBRARY.wedding
  ).find((preset) => preset.id === presetId) || null;
}
