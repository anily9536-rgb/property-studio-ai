
// PROPERTY STUDIO AI — 190 ANIMATION STYLES
// 19 categories × 500 presets = 9,500 presets

const ANIMATION_GROUPS = [
  "Slow Motion & Speed Control",
  "Professional Camera & Cinematic Movements",
  "Smooth & Professional Transitions",
  "Text & Typography Animations",
  "UI / Web & Motion Graphics",
  "3D & Particle Animations",
  "Real Estate & Luxury Property",
  "Business & Product Showcase",
  "Smooth & Slow-Motion Photo Motion",
  "Modern Reels & Social Media Transitions",
  "Corporate, Agency & Testimonial"
];

const ANIMATION_NAMES = `
Optical Flow
Speed Ramping
Twixtor Slow-Mo
Frame Blending
Time Remapping
Bullet Time
Phantom Flex Slow-Mo
Velocity Curve
Ease-In / Ease-Out Slow
Micro-Stutter Slow
Ghosting / Echo Trail
Motion Blur Slow-Mo
Freeze Frame Transition
Reverse Slow-Mo
Subtle Drift
Dolly Zoom (Vertigo Effect)
Slow Pan (Left / Right)
Slow Tilt (Up / Down)
Ken Burns Effect
Crane / Jib Shot
Parallax Scroll
Whip Pan (Smooth)
Push-In / Pull-Out
Orbit / Arc Shot
Handheld Micro-Shake
Rack Focus
Dutch Angle Tilt
Tracking Shot
Pedestal Up/Down
Zolly (Zoom + Dolly)
Cross Dissolve
Dip to Black / White
Luma Fade
Morph Cut
Linear Wipe
Iris / Radial Wipe
Push Slide
Liquid / Wave Warp
Zoom Blur Transition
Film Burn / Light Leak
Page Peel
Split Screen Slide
Glitch (Subtle / Clean)
Glass / Prism Refraction
Match Cut
Fade Up / Fade Down
Typewriter Effect
Mask Reveal
Tracking Expand
Kinetic Typography
Drop-In Bounce (Subtle)
Glitch Reveal
Lower Third Slide
Blur-In / Focus Text
3D Flip Text
Wave Text
Stroke / Outline Draw
Highlight Marker Sweep
Scramble / Decode Text
Flipboard / Airport Split-Flap
Cubic Bezier Ease
Spring Physics
Floating / Hover Levitation
Skeleton Shimmer
Glassmorphism Blur
Accordion Expand
Card Flip
Ripple Effect
Pulse / Heartbeat (Subtle)
Liquid Fill
Path Morphing (SVG)
Parallax Tilt (3D Card)
Staggered List Fade
Elastic Snap
Neumorphic Press
Bokeh Particles Drift
Smoke / Fog Wisps
Turbulent Displace
Cloth Simulation (Slow Wind)
Fluid / Water Ripples
Low-Poly Mesh Wave
Exploded View
Turntable Rotation
Shatter (Slow-Mo)
Dust Motes in Light
Ribbon / Silk Flow
Origami Fold
Volumetric Light Rays
Magnetic Attraction
Zero-Gravity Float
2.5D Parallax Push-In
3D Photo Cutout Pop
Dolly Zoom Room Reveal
Architectural Blueprint Sketch-to-Photo
Sunbeam / Golden Hour Light Sweep
Window Reflection Glide
Drone Ascent Simulation
Floor-to-Ceiling Tilt
3D Perspective Tilt (Left/Right)
Depth-of-Field Rack Focus
Curtain Reveal Slide
Split-Screen Before/After Wipe
Miniature Tilt-Shift Blur
Horizon Level Pan
Corner Pin 3D Warp
Sky Replacement Drift
Water Ripple Pool Shimmer
Night-to-Day Lighting Fade
Keyhole / Archway Zoom-Through
Floating Floorplan Overlay
360-Degree Turntable Spin
Hero Product Levitation
Pedestal Rise
Glossy Light Sheen / Glint
Podium Drop with Soft Shadow
3D Card Flip (Front to Back)
Macro Detail Zoom-In
Pop-Out 3D Frame
Carousel / Coverflow Slide
Accordion Fold Out
Origami Unfold
Magnifying Glass Hover
Shadow Stretch & Shift
Bento Grid Tile Pop
Polaroid Photo Drop
Magazine Page Flip
Billboard / Mockup Zoom
Color Splash / Selective Color Reveal
Price Tag Swing / Pendulum
Radial Burst Showcase
Slow Zoom In (Subtle 105%)
Slow Zoom Out (115% to 100%)
Gentle Drift Left
Gentle Drift Right
Diagonal Pan (Bottom-Left to Top-Right)
Diagonal Pan (Top-Right to Bottom-Left)
Breathing / Pulse Scale
Pendulum Swing (Subtle)
Floating Buoyancy
Swaying Breeze
Ease-In Out Quad Zoom
Cinematic Black Bar Reveal (Letterbox)
Vignette Focus Tighten
Soft Focus Blur-Out
Dreamy Glow Fade
Film Grain & Vintage Flicker
Slow Shutter Trail
Micro-Panning Loop
Horizon Roll (Slow 2-degree tilt)
Elastic Settle
Seamless Pan Left/Right
Whip Zoom In (Match Cut)
Whip Zoom Out
Spin Blur 90-Degree
Glassmorphism Slide
Film Strip Roll
Venetian Blinds Wipe
Checkerboard / Grid Dissolve
Clock Wipe (Clockwise)
Brush Stroke Paint Reveal
Ink Bleed / Watercolor Spread
Torn Paper Edge Slide
Geometric Triangle Mask
Circle Expand from Center
Diamond Reveal
Split Shutter (Top & Bottom)
Vertical Barn Doors
Kaleidoscope Mirror Flip
RGB Split / Chromatic Aberration Glitch
VHS Tracking Slide
Clean Mask Reveal (Left to Right)
Minimalist Line Wipe
Floating UI Frame Slide
Duotone Color Shift
Halftone Dot Reveal
Pixelate to Clear
Venetian Horizontal Split
Layered Collage Drop
Frosted Glass Unblur
Spotlight Sweep
Corner Fold Peel
Slide & Fade Stagger
3D Cube Rotation
Cylinder / Carousel Wrap
Domino Tile Flip
Ribbon Unravel
Shutter Click Flash
Slide Projector Click
Blueprint Grid Overlay Fade
Dynamic Crop Resize
`.trim().split("\n").map(name => name.trim()).filter(Boolean);

const ANIMATION_STYLES = ANIMATION_NAMES.map((name, index) => {
  const groupIndex =
    index < 15 ? 0 :
    index < 30 ? 1 :
    index < 45 ? 2 :
    index < 60 ? 3 :
    index < 75 ? 4 :
    index < 90 ? 5 :
    index < 110 ? 6 :
    index < 130 ? 7 :
    index < 150 ? 8 :
    index < 170 ? 9 : 10;

  const id = name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return {
    number: index + 1,
    id,
    name,
    group: ANIMATION_GROUPS[groupIndex]
  };
});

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
  return list[
    ((index * 37) + offset * 17 + Math.floor(index / 7)) % list.length
  ];
}

function buildPreset(category, config, index, seed) {
  const family = pick(FAMILIES, index, seed);
  const animationStyle = ANIMATION_STYLES[
    (index * 37 + seed * 17) % ANIMATION_STYLES.length
  ];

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

  return {
    id: `${category}-${String(index + 1).padStart(3, "0")}`,
    name: `${config.label} ${String(index + 1).padStart(3, "0")} · ${animationStyle.name}`,
    category,
    presetNumber: index + 1,

    animationNumber: animationStyle.number,
    animationName: animationStyle.name,
    animationGroup: animationStyle.group,
    animationEffect: animationStyle.id,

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

    animationFamily: family,
    animationDirection: direction,
    animationIntensity: intensity,
    animationSpeed: speed,
    animationDuration: duration,

    particleMode,
    particleStyle: particle,
    particleDensity: 40 + ((index * 13) % 160),
    particleSpeed: speed,
    particleBeatSync: index % 2 === 0,

    depthMode: depth,
    depthAmount: 10 + ((index * 7) % 45),
    cameraPerspective: 700 + ((index * 19) % 1000),
    cameraRotation: ((index * 11) % 31) - 15,

    lightingMode: lighting,
    lightingIntensity: 0.3 + ((index * 7) % 70) / 100,
    lightingColor: config.accent,
    motionBlur: index % 3 !== 0,
    glowEnabled: index % 2 === 0,

    splitMode,
    splitGap: 8 + ((index * 5) % 45),
    panelRotation: ((index * 9) % 25) - 12,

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

export function getAnimationStyles() {
  return ANIMATION_STYLES;
}

export function getAnimationStyleById(animationId) {
  return ANIMATION_STYLES.find(style => style.id === animationId) || null;
}
