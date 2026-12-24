// PROPERTY STUDIO AI — PRESET LIBRARY
// 19 Categories × 500 Presets per Category

const MOTIONS = [
  "slow-push-in",
  "slow-pull-out",
  "pan-left",
  "pan-right",
  "tilt-up",
  "tilt-down",
  "parallax-depth",
  "orbit-left",
  "orbit-right",
  "handheld-drift"
];

const TRANSITIONS = [
  "cross-dissolve",
  "whip-pan",
  "zoom-blur",
  "light-leak",
  "film-burn",
  "radial-wipe",
  "vertical-wipe",
  "match-cut",
  "flash-cut",
  "soft-focus"
];

const LOOKS = [
  { id: "warm-cinema", label: "Warm Cinema", contrast: 1.08, saturation: 1.08 },
  { id: "clean-luxe", label: "Clean Luxury", contrast: 1.12, saturation: 0.96 },
  { id: "moody", label: "Moody", contrast: 1.2, saturation: 0.82 },
  { id: "vibrant", label: "Vibrant", contrast: 1.08, saturation: 1.3 },
  { id: "soft-film", label: "Soft Film", contrast: 0.96, saturation: 0.92 }
];

const CATEGORY_CONFIG = {
  wedding: { label: "Wedding", accent: "#f2c9bd", font: "serif", pace: "slow" },
  "real-estate": { label: "Real Estate", accent: "#d8bd86", font: "modern", pace: "medium" },
  restaurant: { label: "Restaurant", accent: "#ffb36b", font: "bold", pace: "fast" },
  cafe: { label: "Cafe", accent: "#c99b72", font: "rounded", pace: "medium" },
  hotel: { label: "Hotel", accent: "#d9c18c", font: "serif", pace: "slow" },
  office: { label: "Office", accent: "#8fc5e8", font: "modern", pace: "medium" },
  retail: { label: "Retail", accent: "#f3a1b8", font: "bold", pace: "fast" },
  fashion: { label: "Fashion", accent: "#f0d7dc", font: "editorial", pace: "fast" },
  beauty: { label: "Beauty", accent: "#e9a8c2", font: "editorial", pace: "slow" },
  fitness: { label: "Fitness", accent: "#b6e36b", font: "bold", pace: "fast" },
  education: { label: "Education", accent: "#f2c45e", font: "rounded", pace: "medium" },
  travel: { label: "Travel", accent: "#80d2d0", font: "editorial", pace: "medium" },
  event: { label: "Event", accent: "#d4b5ff", font: "bold", pace: "fast" },
  automotive: { label: "Automotive", accent: "#9db6d8", font: "modern", pace: "fast" },
  jewellery: { label: "Jewellery", accent: "#e8d08b", font: "serif", pace: "slow" },
  electronics: { label: "Electronics", accent: "#75d5e8", font: "modern", pace: "fast" },
  food: { label: "Food", accent: "#ff9c64", font: "rounded", pace: "fast" },
  healthcare: { label: "Healthcare", accent: "#8bd6c3", font: "modern", pace: "slow" },
  construction: { label: "Construction", accent: "#f0b65d", font: "bold", pace: "medium" }
};

const TEXT_ENTRANCES = [
  "fade-up",
  "tracking-reveal",
  "mask-wipe",
  "scale-pop",
  "type-on"
];

const VFX = [
  "none",
  "floating-dust",
  "bokeh",
  "light-rays",
  "spark-particles"
];

const SOUND_CUES = [
  "soft-whoosh",
  "cinematic-hit",
  "riser",
  "sparkle",
  "none"
];

function buildCategoryPresets(category) {
  const config = CATEGORY_CONFIG[category];
  const presets = [];

  for (let motion = 0; motion < MOTIONS.length; motion++) {
    for (let transition = 0; transition < TRANSITIONS.length; transition++) {
      for (let look = 0; look < LOOKS.length; look++) {
        const index = presets.length;
        const lookStyle = LOOKS[look];

        presets.push({
          id: `${category}-${String(index + 1).padStart(3, "0")}`,
          name: `${config.label} ${String(index + 1).padStart(3, "0")}`,

          category,

          motion: MOTIONS[motion],
          transition: TRANSITIONS[transition],

          look: lookStyle.id,
          contrast: lookStyle.contrast,
          saturation: lookStyle.saturation,

          textEntrance:
            TEXT_ENTRANCES[
              (motion + transition + look) % TEXT_ENTRANCES.length
            ],

          typography: config.font,
          accent: config.accent,

          vfx: VFX[
            (motion * 2 + transition + look) % VFX.length
          ],

          soundCue: SOUND_CUES[
            (motion + transition * 2 + look) % SOUND_CUES.length
          ],

          pace: config.pace,

          durationSeconds:
            config.pace === "fast" ? 12 :
            config.pace === "slow" ? 24 : 18,

          aspectRatio: "9:16"
        });
      }
    }
  }

  return presets;
}

export const PRESET_CATEGORIES = Object.entries(
  CATEGORY_CONFIG
).map(([id, config]) => ({
  id,
  name: config.label,
  photoPresetCount: 500,
  videoPresetCount: 500
}));

export const PRESET_LIBRARY = Object.fromEntries(
  Object.keys(CATEGORY_CONFIG).map(category => [
    category,
    buildCategoryPresets(category)
  ])
);

export function getPresets(category = "wedding", type = "video") {
  const presets =
    PRESET_LIBRARY[category] || PRESET_LIBRARY.wedding;

  return presets.map(preset => ({
    ...preset,
    mediaType: type
  }));
}

export function getPresetById(category, presetId) {
  return (
    PRESET_LIBRARY[category] || []
  ).find(preset => preset.id === presetId) || null;
}
