
import React from "react";
import {
  AbsoluteFill,
  Img,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing
} from "remotion";
import { Video } from "@remotion/media";

import { PRESET_LIBRARY } from "../presets/library.js";
import {
  getEffectsProfile,
  getEngineMotion,
  getEngineColorFilter,
  getEngineTransitionStyle,
  getEngineTitleStyle,
  getEngineSpeedRate,
  getEngineVfxStyle
} from "./engine/effectsEngine.js";

const FPS_DEFAULT = 30;

const PARTICLES = Array.from({ length: 48 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 61) % 100}%`,
  delay: i * 7,
  size: 2 + (i % 5) * 2
}));

const LYRIC_FONTS = [
  "Georgia, serif",
  "'Trebuchet MS', sans-serif",
  "'Arial Black', sans-serif",
  "'Courier New', monospace",
  "Impact, sans-serif",
  "Palatino Linotype, serif",
  "Verdana, sans-serif",
  "Times New Roman, serif",
  "Tahoma, sans-serif",
  "Garamond, serif",
  "Arial, sans-serif",
  "Comic Sans MS, cursive"
];

const LYRIC_ANIMATIONS = [
  "pop", "rise", "type", "glow", "bounce", "zoom",
  "blur", "flip", "slide", "tracking", "wave", "soft"
];

const LYRIC_COLORS = [
  "#ffffff", "#ffe2a0", "#f5d47a", "#aeeaff",
  "#ffb7d5", "#d7c1ff", "#b8ffd9", "#ffdfbd",
  "#e7f0ff", "#f6f0d0", "#ff9d9d", "#c8fff5"
];

const LOOK_FILTERS = {
  "warm-cinema": "contrast(1.08) saturate(1.08) sepia(.12)",
  "clean-luxe": "contrast(1.12) saturate(.96) brightness(1.04)",
  moody: "contrast(1.2) saturate(.82) brightness(.86)",
  vibrant: "contrast(1.08) saturate(1.3)",
  "soft-film": "contrast(.96) saturate(.92) brightness(1.06)",
  "dark-cinematic": "contrast(1.2) saturate(.85) brightness(.78)",
  natural: "contrast(1.02) saturate(1.02)",
  editorial: "contrast(1.12) saturate(.9)",
  "high-contrast": "contrast(1.35) saturate(1.08)"
};

const FIX_FILTERS = {
  auto: "contrast(1.04) saturate(1.04)",
  brighten: "brightness(1.16)",
  "shadow-recovery": "brightness(1.12) contrast(.94)",
  "detail-enhance": "contrast(1.16) saturate(1.06)",
  "warm-balance": "sepia(.13) saturate(1.12)",
  "cool-balance": "saturate(.94) hue-rotate(8deg)",
  "skin-natural": "brightness(1.05) saturate(.94)",
  "architecture-correct": "contrast(1.12) saturate(.94)",
  "food-enhance": "saturate(1.3) contrast(1.08)",
  "product-clean": "brightness(1.08) contrast(1.12)",
  "contrast-boost": "contrast(1.28)",
  vibrant: "saturate(1.35) contrast(1.08)"
};

function stableHash(value = "") {
  return String(value).split("").reduce(
    (hash, char) => ((hash * 31) + char.charCodeAt(0)) >>> 0,
    7
  );
}

function findPreset(presetId) {
  for (const presets of Object.values(PRESET_LIBRARY || {})) {
    if (!Array.isArray(presets)) continue;
    const match = presets.find(item => item.id === presetId);
    if (match) return match;
  }

  return (
    PRESET_LIBRARY?.wedding?.[0] ||
    Object.values(PRESET_LIBRARY || {}).find(
      value => Array.isArray(value) && value.length
    )?.[0] ||
    {}
  );
}

function getCropPosition(crop) {
  const positions = {
    "face-focus": "50% 30%",
    "top-focus": "50% 20%",
    "bottom-focus": "50% 80%",
    "wide-cover": "50% 50%",
    "vertical-cover": "50% 50%",
    "cinematic-letterbox": "50% 50%",
    "subject-focus": "50% 45%",
    "product-focus": "50% 50%",
    "smart-center": "50% 50%",
    "full-frame": "50% 50%"
  };

  return positions[crop] || "50% 50%";
}

function getBeatMotion(beatData, seconds, bpm) {
  const beats = beatData?.beats;

  if (!Array.isArray(beats) || !beats.length) {
    return { pulse: 0, strongBeat: 0, beatPhase: 0, intensity: 0 };
  }

  let nearestDistance = Infinity;
  let nearestBeat = null;

  for (const beat of beats) {
    const distance = Math.abs(seconds - beat);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestBeat = beat;
    }

    if (beat > seconds + 0.5) break;
  }

  const safeBpm = Math.max(60, Math.min(180, bpm || 110));
  const beatDuration = 60 / safeBpm;
  const decay = Math.exp(
    -nearestDistance / Math.max(0.08, beatDuration * 0.24)
  );

  const pulse =
    nearestDistance < beatDuration * 0.28 ? Math.max(0, decay) : 0;

  const energy = Math.max(
    0,
    Math.min(1, Number(beatData.energy || 0.12) * 4)
  );

  const intensity =
    safeBpm >= 125 ? 1 : safeBpm <= 85 ? 0.55 : 0.78;

  const strongBeat =
    nearestBeat !== null && nearestDistance < 0.065
      ? pulse * intensity
      : 0;

  return {
    pulse: pulse * intensity,
    strongBeat,
    beatPhase:
      nearestBeat === null
        ? 0
        : (seconds - nearestBeat) / beatDuration,
    intensity: Math.max(0.4, Math.min(1, intensity + energy * 0.15))
  };
}

function getActiveLyric(lyrics, seconds, offset) {
  if (!Array.isArray(lyrics) || !lyrics.length) return null;

  const time = seconds - Number(offset || 0);

  return lyrics.find(item => {
    const start = Number(item.start);
    const end = Number(item.end);

    return (
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      time >= start &&
      time < end
    );
  }) || null;
}

function LyricOverlay({
  lyric,
  presetId,
  frame,
  fps,
  accent,
  beatPulse
}) {
  if (!lyric) return null;

  const hash = stableHash(presetId || "default");
  const font = LYRIC_FONTS[hash % LYRIC_FONTS.length];
  const animation =
    LYRIC_ANIMATIONS[Math.floor(hash / 7) % LYRIC_ANIMATIONS.length];
  const color =
    LYRIC_COLORS[Math.floor(hash / 13) % LYRIC_COLORS.length];

  const startFrame = Math.max(0, Number(lyric.entryFrame || 0));
  const localFrame = Math.max(0, frame - startFrame);

  const progress = interpolate(
    localFrame,
    [0, Math.max(1, Math.round(fps * 0.3))],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  let translateY = 0;
  let scale = 1;
  let rotateX = 0;
  let opacity = progress;
  let blur = 0;
  let letterSpacing = 1;

  switch (animation) {
    case "pop":
      scale = interpolate(progress, [0, 0.7, 1], [0.3, 1.2, 1]);
      break;
    case "rise":
      translateY = interpolate(progress, [0, 1], [65, 0]);
      break;
    case "type":
      scale = interpolate(progress, [0, 1], [0.85, 1]);
      letterSpacing = interpolate(progress, [0, 1], [12, 1]);
      break;
    case "glow":
      blur = interpolate(progress, [0, 1], [12, 0]);
      break;
    case "bounce":
      translateY = interpolate(progress, [0, 0.65, 1], [55, -12, 0]);
      break;
    case "zoom":
      scale = interpolate(progress, [0, 1], [0.1, 1]);
      break;
    case "blur":
      blur = interpolate(progress, [0, 1], [24, 0]);
      scale = interpolate(progress, [0, 1], [1.15, 1]);
      break;
    case "flip":
      rotateX = interpolate(progress, [0, 1], [85, 0]);
      break;
    case "slide":
      scale = interpolate(progress, [0, 1], [0.6, 1]);
      break;
    case "tracking":
      letterSpacing = interpolate(progress, [0, 1], [22, 1]);
      break;
    case "wave":
      translateY = Math.sin(localFrame / 2) * 7 * progress;
      break;
    default:
      blur = interpolate(progress, [0, 1], [8, 0]);
  }

  const pulseScale = 1 + Math.max(0, beatPulse || 0) * 0.055;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 34,
        paddingBottom: 105,
        pointerEvents: "none"
      }}
    >
      <div
        style={{
          maxWidth: "94%",
          padding: "13px 24px",
          borderRadius: 18,
          background:
            animation === "soft"
              ? "rgba(0,0,0,.18)"
              : "rgba(0,0,0,.32)",

function LyricOverlay({
  lyric,
  presetId,
  frame,
  fps,
  accent,
  beatPulse
}) {
  if (!lyric) return null;

  const hash = stableHash(
    `${presetId || "default"}-${lyric.start}-${lyric.word || lyric.text || ""}`
  );

  const font = LYRIC_FONTS[hash % LYRIC_FONTS.length];

  const animationList = [
    "zoom",
    "pop",
    "bounce",
    "rise",
    "flicker",
    "glitch",
    "blur",
    "flip",
    "tracking",
    "wave",
    "soft",
    "speed-ramp"
  ];

  const animation =
    lyric.animation && lyric.animation !== "auto"
      ? lyric.animation
      : animationList[hash % animationList.length];

  const color =
    LYRIC_COLORS[Math.floor(hash / 13) % LYRIC_COLORS.length];

  const startFrame = Math.max(0, Number(lyric.entryFrame || 0));
  const localFrame = Math.max(0, frame - startFrame);

  const duration = Math.max(1, Math.round(fps * 0.38));

  const progress = interpolate(
    localFrame,
    [0, duration],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }
  );

  let translateY = 0;
  let translateX = 0;
  let scale = 1;
  let rotateX = 0;
  let rotateY = 0;
  let rotateZ = 0;
  let opacity = progress;
  let blur = 0;
  let letterSpacing = 1;

  switch (animation) {
    case "zoom":
      scale = interpolate(progress, [0, 1], [0.15, 1]);
      break;

    case "pop":
      scale = interpolate(progress, [0, 0.65, 1], [0.25, 1.22, 1]);
      break;

    case "bounce":
      translateY = interpolate(
        progress,
        [0, 0.55, 0.8, 1],
        [65, -18, 7, 0]
      );
      break;

    case "rise":
      translateY = interpolate(progress, [0, 1], [75, 0]);
      break;

    case "flicker":
      opacity =
        progress *
        (localFrame < 12
          ? (localFrame % 3 === 0 ? 0.35 : 1)
          : 1);
      break;

    case "glitch":
      translateX =
        localFrame < 12
          ? Math.sin(localFrame * 8) * (12 - localFrame)
          : 0;
      rotateZ =
        localFrame < 8
          ? Math.sin(localFrame * 5) * 3
          : 0;
      break;

    case "blur":
      blur = interpolate(progress, [0, 1], [24, 0]);
      scale = interpolate(progress, [0, 1], [1.2, 1]);
      break;

    case "flip":
      rotateX = interpolate(progress, [0, 1], [90, 0]);
      break;

    case "tracking":
      letterSpacing = interpolate(progress, [0, 1], [24, 1]);
      scale = interpolate(progress, [0, 1], [0.9, 1]);
      break;

    case "wave":
      translateY = Math.sin(localFrame / 2) * 8 * progress;
      break;

    case "speed-ramp":
      scale = interpolate(
        progress,
        [0, 0.25, 0.55, 1],
        [0.3, 1.3, 0.94, 1]
      );
      break;

    case "soft":
    default:
      blur = interpolate(progress, [0, 1], [10, 0]);
      scale = interpolate(progress, [0, 1], [0.94, 1]);
      break;
  }

  const pulseScale = 1 + Math.max(0, beatPulse || 0) * 0.055;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 34,
        paddingBottom: 105,
        pointerEvents: "none"
      }}
    >
      <div
        style={{
          maxWidth: "94%",
          padding: "13px 24px",
          borderRadius: 18,
          background: "rgba(0,0,0,.32)",
          opacity,
          transform:
            `translate(${translateX}px, ${translateY}px) ` +
            `scale(${scale * pulseScale}) ` +
            `rotateX(${rotateX}deg) ` +
            `rotateY(${rotateY}deg) ` +
            `rotateZ(${rotateZ}deg)`,
          filter: `blur(${blur}px)`,
          color,
          fontFamily: font,
          fontSize: 48,
          fontWeight: 800,
          letterSpacing,
          lineHeight: 1.18,
          textAlign: "center",
          textShadow: `0 3px 8px #000, 0 0 18px ${accent || color}`,
          transformStyle: "preserve-3d",
          overflowWrap: "anywhere"
        }}
      >
        {lyric.word || lyric.text || ""}
      </div>
    </AbsoluteFill>
  );
}


export function WeddingFilm({
  photo,
  videoUrl = "",
  trimStartSeconds = 0,
  trimEndSeconds = 0,
  title = "Your Story",
  subtitle = "",
  presetId,
  beatData = null,
  sequenceStartSeconds = 0,
  lyrics = [],
  lyricsEnabled = true,
  lyricsOffset = 0
}) {
  const frame = useCurrentFrame();
  const { durationInFrames, fps = FPS_DEFAULT } = useVideoConfig();

  const preset = findPreset(presetId);
  const effectsProfile = getEffectsProfile(preset);
  const safeTitle = String(title || "");

  const progress = frame / Math.max(1, durationInFrames);
  const motionProgress = Easing.inOut(Easing.ease)(progress);

  const sequenceStart = Number(sequenceStartSeconds || 0);
  const absoluteSeconds = sequenceStart + frame / fps;

  const beat = getBeatMotion(beatData, absoluteSeconds, beatData?.bpm);

  const hasBeatSync =
    Boolean(beatData?.analyzed) &&
    Array.isArray(beatData?.beats) &&
    beatData.beats.length > 0;

  const activeLyric = lyricsEnabled
    ? getActiveLyric(lyrics, absoluteSeconds, lyricsOffset)
    : null;

  const lyricStart = activeLyric
    ? Number(activeLyric.start) + Number(lyricsOffset || 0)
    : 0;

  const lyricEntryFrame = activeLyric
    ? Math.max(0, Math.round((lyricStart - sequenceStart) * fps))
    : 0;

  const lyricWithEntry = activeLyric
    ? { ...activeLyric, entryFrame: lyricEntryFrame }
    : null;

  const hasVideo =
    Boolean(videoUrl) &&
    Number(trimEndSeconds) > Number(trimStartSeconds);

  const videoStartFrame = Math.max(
    0,
    Math.round(Number(trimStartSeconds || 0) * fps)
  );

  const videoEndFrame = Math.max(
    videoStartFrame + 1,
    Math.round(Number(trimEndSeconds || 0) * fps)
  );

  const videoDurationInFrames = Math.max(
    1,
    videoEndFrame - videoStartFrame
  );

  const fadeIn = interpolate(
    frame,
    [0, durationInFrames * 0.06],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const fadeOut = interpolate(
    frame,
    [durationInFrames * 0.94, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  let scale = 1;
  let moveX = 0;
  let moveY = 0;
  let rotate = 0;

  switch (preset.cameraMovement || preset.motion) {
    case "slow-pull-out":
    case "dolly-out":
      scale = interpolate(motionProgress, [0, 1], [1.24, 1]);
      break;
    case "pan-left":
      scale = 1.15;
      moveX = interpolate(motionProgress, [0, 1], [65, -65]);
      break;
    case "pan-right":
      scale = 1.15;
      moveX = interpolate(motionProgress, [0, 1], [-65, 65]);
      break;
    case "tilt-up":
    case "crane-up":
      scale = 1.15;
      moveY = interpolate(motionProgress, [0, 1], [65, -65]);
      break;
    case "tilt-down":
    case "crane-down":
      scale = 1.15;
      moveY = interpolate(motionProgress, [0, 1], [-65, 65]);
      break;
    case "orbit-left":
    case "arc-shot":
      scale = 1.2;
      moveX = interpolate(motionProgress, [0, 1], [45, -45]);
      moveY = interpolate(motionProgress, [0, 1], [18, -18]);
      rotate = interpolate(motionProgress, [0, 1], [1.5, -1.5]);
      break;
    case "orbit-right":
      scale = 1.2;
      moveX = interpolate(motionProgress, [0, 1], [-45, 45]);
      moveY = interpolate(motionProgress, [0, 1], [-18, 18]);
      rotate = interpolate(motionProgress, [0, 1], [-1.5, 1.5]);
      break;
    case "handheld-drift":
      scale = 1.13;
      moveX = Math.sin(frame / 13) * 8;
      moveY = Math.cos(frame / 17) * 8;
      rotate = Math.sin(frame / 20) * 0.5;
      break;
    case "parallax-depth":
      scale = interpolate(motionProgress, [0, 1], [1.08, 1.28]);
      moveX = Math.sin(frame / 35) * 15;
      moveY = Math.cos(frame / 40) * 10;
      break;
    case "whip-pan":
      scale = 1.2;
      moveX = interpolate(
        frame % Math.max(1, Math.round(fps * 2)),
        [0, fps, fps * 2],
        [70, -70, 0]
      );
      break;
    case "tracking-shot":
    case "dolly-in":
    case "slow-push-in":
      scale = interpolate(motionProgress, [0, 1], [1, 1.23]);
      break;
    case "macro-push":
      scale = interpolate(motionProgress, [0, 1], [1.15, 1.42]);
      break;
    case "dynamic-zoom":
      scale = interpolate(motionProgress, [0, 0.5, 1], [1, 1.3, 1.12]);
      break;
    case "reveal-zoom":
      scale = interpolate(motionProgress, [0, 1], [1.35, 1]);
      break;
    case "pan-horizontal":
      scale = 1.15;
      moveX = interpolate(motionProgress, [0, 1], [-55, 55]);
      break;
    case "pan-vertical":
      scale = 1.15;
      moveY = interpolate(motionProgress, [0, 1], [45, -45]);
      break;
    case "ken-burns-out":
      scale = interpolate(motionProgress, [0, 1], [1.22, 1.04]);
      break;
    case "static-reveal":
      scale = interpolate(motionProgress, [0, 1], [1.15, 1]);
      break;
    default:
      scale = interpolate(motionProgress, [0, 1], [1, 1.2]);
  }

  const photoMovement = preset.photoMovement;

  if (photoMovement === "ken-burns-out") {
    scale = interpolate(motionProgress, [0, 1], [1.22, 1.02]);
  } else if (photoMovement === "ken-burns-in") {
    scale = interpolate(motionProgress, [0, 1], [1.02, 1.24]);
  } else if (photoMovement === "diagonal-drift") {
    scale = 1.2;
    moveX = interpolate(motionProgress, [0, 1], [-35, 35]);
    moveY = interpolate(motionProgress, [0, 1], [30, -30]);
  } else if (photoMovement === "depth-drift") {
    scale = 1.18;
    moveX = Math.sin(frame / 30) * 18;
    moveY = Math.cos(frame / 35) * 12;
  } else if (photoMovement === "focus-pull") {
    scale = interpolate(motionProgress, [0, 1], [1.3, 1.12]);
  } else if (photoMovement === "3d-zoom") {
    scale = interpolate(motionProgress, [0, 0.5, 1], [1.08, 1.3, 1.16]);
    rotate = Math.sin(progress * Math.PI) * 1.2;
  }

  const engineSpeed = getEngineSpeedRate(effectsProfile, frame, 1);
  const engineProgress = Math.min(
    1,
    Math.max(0, motionProgress * engineSpeed)
  );

  const engineMotion = getEngineMotion(
    effectsProfile,
    frame,
    engineProgress
  );

  moveX += engineMotion.x * 0.22;
  moveY += engineMotion.y * 0.22;
  scale *= 1 + (engineMotion.scale - 1) * 0.22;
  rotate += engineMotion.rotate * 0.22;

  const cameraPulse = hasBeatSync ? beat.pulse * 0.085 : 0;
  scale += cameraPulse;

  if (hasBeatSync) {
    moveX += Math.sin(absoluteSeconds * 17) * beat.strongBeat * 9;
    moveY += Math.cos(absoluteSeconds * 19) * beat.strongBeat * 7;
    rotate += Math.sin(absoluteSeconds * 13) * beat.strongBeat * 0.35;
  }

  const lookFilter = LOOK_FILTERS[preset.look] || "none";
  const fixFilter = FIX_FILTERS[preset.photoFix] || "none";

  const beatBrightness = hasBeatSync
    ? 1 + beat.strongBeat * 0.09
    : 1;

  const engineColorFilter = getEngineColorFilter(effectsProfile);

  const imageFilter =
    `${lookFilter} ${fixFilter} ${engineColorFilter} brightness(${beatBrightness})`;

  const titleProgress = interpolate(
    frame,
    [durationInFrames * 0.04, durationInFrames * 0.2],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }
  );

  let titleX = 0;
  let titleY = 0;
  let titleScale = 1;
  let titleOpacity = titleProgress;
  let titleClip = "inset(0 0 0 0)";
  let titleRotation = 0;
  let titleBlur = 0;
  let tracking = 2;

  switch (preset.textAnimation || preset.textEntrance) {
    case "fade-up":
      titleY = interpolate(titleProgress, [0, 1], [65, 0]);
      titleBlur = interpolate(titleProgress, [0, 1], [8, 0]);
      break;
    case "scale-pop":
      titleScale = interpolate(titleProgress, [0, 0.7, 1], [0.5, 1.12, 1]);
      break;
    case "tracking-reveal":
      tracking = interpolate(titleProgress, [0, 1], [18, 2]);
      titleRotation = interpolate(titleProgress, [0, 1], [4, 0]);
      break;
    case "mask-wipe":
      titleClip = `inset(0 ${100 - titleProgress * 100}% 0 0)`;
      break;
    case "split-reveal":
      titleY = interpolate(titleProgress, [0, 1], [90, 0]);
      titleClip = `inset(${(1 - titleProgress) * 50}% 0)`;
      break;
    case "blur-in":
      titleBlur = interpolate(titleProgress, [0, 1], [25, 0]);
      break;
    case "kinetic-slide":
      titleY = interpolate(titleProgress, [0, 1], [-100, 0]);
      titleRotation = interpolate(titleProgress, [0, 1], [-8, 0]);
      break;
    case "character-stagger":
    case "word-by-word":
      titleY = interpolate(titleProgress, [0, 1], [45, 0]);
      tracking = interpolate(titleProgress, [0, 1], [10, 2]);
      break;
    case "glitch-reveal":
      titleY = interpolate(titleProgress, [0, 1], [25, 0]);
      titleBlur = interpolate(titleProgress, [0, 1], [5, 0]);
      break;
    default:
      titleY = interpolate(titleProgress, [0, 1], [35, 0]);
      titleBlur = interpolate(titleProgress, [0, 1], [12, 0]);
  }

  const engineTitle = getEngineTitleStyle(
    effectsProfile,
    titleProgress,
    frame
  );

  titleX += Number(engineTitle.x || 0) * 0.25;
  titleY += Number(engineTitle.y || 0) * 0.25;
  titleScale *= Number(engineTitle.scale || 1);
  titleRotation += Number(engineTitle.rotate || 0) * 0.25;
  titleBlur += Number(engineTitle.blur || 0) * 0.25;
  tracking += Number(engineTitle.tracking || 0) * 0.25;
  titleOpacity *= Number(engineTitle.opacity ?? 1);

  const titleText =
    preset.textAnimation === "type-on" ||
    preset.textEntrance === "type-on"
      ? safeTitle.slice(0, Math.ceil(safeTitle.length * titleProgress))
      : safeTitle;

  const textEffects = {
    clean: "none",
    "soft-shadow": "0 4px 18px rgba(0,0,0,.55)",
    "neon-glow": `0 0 8px ${preset.accent || "#fff"}, 0 0 25px ${preset.accent || "#fff"}`,
    "gold-foil": "0 2px 12px rgba(212,175,55,.8)",
    "gradient-fill": "0 3px 18px rgba(255,255,255,.3)",
    outline: "0 0 2px #fff, 0 3px 15px #000",
    chrome: "0 2px 14px rgba(180,220,255,.8)",
    emboss: "2px 2px 0 rgba(0,0,0,.6), -1px -1px 0 rgba(255,255,255,.4)",
    "blur-shadow": "0 8px 25px rgba(0,0,0,.8)",
    "light-sweep": "0 0 20px rgba(255,255,255,.7)",
    "3d-depth": "2px 3px 0 rgba(0,0,0,.4), 4px 6px 15px #000"
  };

  const textShadow =
    textEffects[preset.textEffect] || textEffects["soft-shadow"];

  const isGlitch = preset.glitch && preset.glitch !== "none";
  const glitchPulse = isGlitch && frame % 23 < 3;

  const textBeatScale = hasBeatSync ? 1 + beat.pulse * 0.045 : 1;

  const transitionProgress = interpolate(
    frame,
    [0, durationInFrames * 0.09],
    [1, 0],
    { extrapolateRight: "clamp" }
  );

  const transitionStyle = getEngineTransitionStyle(
    effectsProfile,
    transitionProgress,
    frame
  );

  delete transitionStyle.transform;

  const isFlash = ["flash-cut", "zoom-blur", "film-burn"].includes(
    preset.transition
  );

  const vfx = preset.vfx;
  const showParticles = vfx && vfx !== "none";

  const beatFlashOpacity = hasBeatSync ? beat.strongBeat * 0.22 : 0;

  const engineVfxStyle = getEngineVfxStyle(
    effectsProfile,
    frame,
    beat.pulse
  );

  const videoPlaybackRate = Math.max(
    0.5,
    Math.min(2, Number(preset.speedMultiplier || 1))
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090914",
        overflow: "hidden",
        opacity: fadeIn * fadeOut
      }}
    >
      {(hasVideo || photo) ? (
        <AbsoluteFill
          style={{
            transform:
              `translate(${moveX}px, ${moveY}px) scale(${scale}) rotate(${rotate}deg)`,
            ...transitionStyle
          }}
        >
          {hasVideo ? (
            <Video
              src={videoUrl}
              trimBefore={videoStartFrame}
              durationInFrames={videoDurationInFrames}
              playbackRate={videoPlaybackRate}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: getCropPosition(preset.photoCrop),
                filter: imageFilter
              }}
            />
          ) : (
            <Img
              src={photo}
              alt="Preview"
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: getCropPosition(preset.photoCrop),
                filter: imageFilter
              }}
            />
          )}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: "linear-gradient(135deg,#30203f,#10172c)"
          }}
        />
      )}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg,rgba(0,0,0,.08),rgba(0,0,0,.18) 45%,rgba(0,0,0,.65))"
        }}
      />

      <AbsoluteFill
        style={{
          background:
            `linear-gradient(135deg,${preset.accent || "#ffffff"}22,transparent 60%)`,
          pointerEvents: "none"
        }}
      />

      <AbsoluteFill
        style={{
          ...engineVfxStyle,
          pointerEvents: "none"
        }}
      />

      {beatFlashOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: beatFlashOpacity,
            pointerEvents: "none"
          }}
        />
      )}

      {showParticles && (
        <AbsoluteFill>
          {PARTICLES.map((particle, index) => {
            const wave = Math.max(
              0,
              Math.sin((frame + particle.delay) / 12)
            );

            const floatY =
              Math.sin((frame + particle.delay) / 30) * 35;

            const isBokeh = vfx === "bokeh";
            const isDust = vfx === "floating-dust";
            const isConfetti = vfx === "confetti";
            const isGold = vfx === "gold-particles";
            const isStreak = vfx === "motion-streaks";

            return (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: particle.left,
                  top: particle.top,
                  width: isBokeh ? particle.size * 4 : particle.size,
                  height: isBokeh ? particle.size * 4 : particle.size,
                  borderRadius: isConfetti ? 2 : "50%",
                  background: isGold
                    ? "#e9cf80"
                    : isStreak
                      ? preset.accent || "#fff"
                      : "#fff",
                  opacity: wave * (isDust ? 0.35 : 0.65),
                  transform:
                    `translateY(${floatY - beat.pulse * 12}px) rotate(${frame * 3}deg)`,
                  filter: isBokeh ? "blur(5px)" : "none",
                  boxShadow: "0 0 14px rgba(255,255,255,.65)"
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {glitchPulse && (
        <>
          <AbsoluteFill
            style={{
              background: "rgba(255,0,80,.12)",
              transform: "translateX(-5px)",
              mixBlendMode: "screen"
            }}
          />
          <AbsoluteFill
            style={{
              background: "rgba(0,220,255,.1)",
              transform: "translateX(5px)",
              mixBlendMode: "screen"
            }}
          />
          {preset.glitch === "scan-lines" && (
            <AbsoluteFill
              style={{
                background:
                  "repeating-linear-gradient(0deg,transparent 0px,transparent 5px,rgba(255,255,255,.16) 6px)"
              }}
            />
          )}
        </>
      )}

      {isFlash && (
        <AbsoluteFill
          style={{
            background:
              preset.transition === "film-burn"
                ? "linear-gradient(90deg,rgba(255,90,0,.5),rgba(255,220,120,.35))"
                : "#fff",
            opacity: interpolate(
              frame,
              [0, 3, 12],
              [0.8, 0.35, 0],
              { extrapolateRight: "clamp" }
            )
          }}
        />
      )}

      {preset.speedRamp && preset.speedRamp !== "constant" && (
        <AbsoluteFill
          style={{
            opacity:
              preset.speedRamp === "impact-ramp" && frame % 30 < 3
                ? 0.2
                : 0,
            background: "#fff",
            pointerEvents: "none"
          }}
        />
      )}

      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          padding: 70,
          paddingBottom: 250,
          textAlign: "center"
        }}
      >
        <div
          style={{
            width: "100%",
            opacity: titleOpacity,
            transform:
              `translate(${titleX}px, ${titleY}px) scale(${titleScale * textBeatScale}) rotate(${titleRotation}deg)`,
            clipPath: titleClip,
            filter: `blur(${titleBlur}px)`
          }}
        >
          <div
            style={{
              color: preset.accent || "#ffffff",
              fontFamily:
                preset.typography === "serif" ||
                preset.typography === "editorial"
                  ? "Georgia, serif"
                  : "Arial, sans-serif",
              fontSize: 76,
              fontWeight: preset.typography === "bold" ? 900 : 600,
              letterSpacing: tracking,
              lineHeight: 1.15,
              textShadow,
              background:
                preset.textEffect === "gradient-fill"
                  ? "linear-gradient(90deg,#fff,#d8bd86,#fff)"
                  : "none",
              WebkitBackgroundClip:
                preset.textEffect === "gradient-fill" ? "text" : "border-box",
              WebkitTextFillColor:
                preset.textEffect === "gradient-fill"
                  ? "transparent"
                  : (preset.accent || "#ffffff")
            }}
          >
            {titleText}
          </div>

          <div
            style={{
              color: "#fff",
              fontSize: 29,
              marginTop: 25,
              letterSpacing: 4,
              opacity: titleProgress,
              textShadow: "0 2px 12px #000"
            }}
          >
            {subtitle}
          </div>
        </div>
      </AbsoluteFill>

      <LyricOverlay
        lyric={lyricWithEntry}
        presetId={presetId}
        frame={frame}
        fps={fps}
        accent={preset.accent}
        beatPulse={beat.pulse}
      />
    </AbsoluteFill>
  );
}
