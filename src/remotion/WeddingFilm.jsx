
import React from "react";
import { ChromaKeyImage } from "./ChromaKeyImage.jsx";
import { ChromaKeyVideo } from "./ChromaKeyVideo.jsx";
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

import {
  getPhotoAnimationState,
  getPhotoAnimationTransform
} from "./engine/photoAnimationEngine.js";

const FPS_DEFAULT = 30;

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

// MOBILE OPTIMIZED PARTICLES: 80 instead of 192
const PARTICLE_COLS = 8;
const PARTICLE_ROWS = 10;

const PARTICLES = Array.from(
  { length: PARTICLE_COLS * PARTICLE_ROWS },
  (_, i) => {
    const col = i % PARTICLE_COLS;
    const row = Math.floor(i / PARTICLE_COLS);

    return {
      col,
      row,
      x: (col / PARTICLE_COLS) * 100,
      y: (row / PARTICLE_ROWS) * 100,
      width: 100 / PARTICLE_COLS,
      height: 100 / PARTICLE_ROWS,
      angle: i * 137.5,
      distance: 55 + (i % 6) * 18,
      delay: i * 3
    };
  }
);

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

  const energy = clamp(Number(beatData.energy || 0.12) * 4);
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
    intensity: clamp(intensity + energy * 0.15, 0.4, 1)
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

// UPDATED RMS REFERENCE STYLE LYRIC OVERLAY
function LyricOverlay({
  lyric,
  presetId,
  frame,
  fps,
  accent,
  beatPulse
}) {
  if (!lyric) return null;

  const { width, height } = useVideoConfig();

  const hash = stableHash(
    `${presetId || "default"}-${lyric.start}-${lyric.word || lyric.text || ""}`
  );

  const animationList = [
    "zoom", "pop", "bounce", "rise", "flicker", "glitch",
    "blur", "flip", "tracking", "wave", "soft", "speed-ramp"
  ];

  const animation =
    lyric.animation && lyric.animation !== "auto"
      ? lyric.animation
      : animationList[hash % animationList.length];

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
      translateY = interpolate(progress, [0, 0.55, 0.8, 1], [65, -18, 7, 0]);
      break;
    case "rise":
      translateY = interpolate(progress, [0, 1], [75, 0]);
      break;
    case "flicker":
      opacity = progress * (localFrame < 12
        ? (localFrame % 3 === 0 ? 0.35 : 1)
        : 1);
      break;
    case "glitch":
      translateX = localFrame < 12
        ? Math.sin(localFrame * 8) * (12 - localFrame)
        : 0;
      rotateZ = localFrame < 8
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
      scale = interpolate(progress, [0, 0.25, 0.55, 1], [0.3, 1.3, 0.94, 1]);
      break;
    default:
      blur = interpolate(progress, [0, 1], [10, 0]);
      scale = interpolate(progress, [0, 1], [0.94, 1]);
  }

  const lyricText = String(lyric.word || lyric.text || "");
  const pulse = Math.max(0, Number(beatPulse || 0));
  const pulseScale = 1 + pulse * 0.055;

  const maxFontSize = width * 0.32;
  const estimatedTextWidth = Math.max(1, lyricText.length * 0.68);
  const fittedFontSize = (width * 0.88) / estimatedTextWidth;
  const fontSize = Math.max(36, Math.min(maxFontSize, fittedFontSize));
  const glowOpacity = opacity * (0.9 + pulse * 0.1);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 0,
        paddingBottom: height * 0.18,
        pointerEvents: "none",
        perspective: 1400,
        overflow: "hidden"
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "-12%",
          bottom: "4%",
          width: "124%",
          height: "66%",
          background:
            "radial-gradient(ellipse at 50% 88%, rgba(0,155,255,.96) 0%, rgba(0,112,255,.68) 25%, rgba(0,65,220,.34) 49%, transparent 76%)",
          filter: "blur(28px)",
          opacity: glowOpacity,
          mixBlendMode: "screen"
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "8%",
          bottom: "15%",
          width: "84%",
          height: "58%",
          background:
            "repeating-linear-gradient(90deg, transparent 0%, transparent 9%, rgba(28,139,255,.22) 10%, transparent 12%, transparent 20%)",
          filter: "blur(15px)",
          opacity: glowOpacity,
          mixBlendMode: "screen"
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "8%",
          bottom: "14%",
          width: "84%",
          height: "17%",
          background:
            "radial-gradient(ellipse, rgba(0,174,255,.98) 0%, rgba(0,105,255,.66) 40%, transparent 76%)",
          filter: "blur(20px)",
          opacity: glowOpacity,
          mixBlendMode: "screen"
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "92%",
          maxWidth: "92%",
          padding: "10px 0 18px",
          opacity,
          transform:
            `translate(${translateX}px, ${translateY}px) ` +
            `scale(${scale * pulseScale}) ` +
            `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
          filter: `blur(${blur}px)`,
          fontFamily: "'Arial Black', Impact, sans-serif",
          fontSize,
          fontWeight: 900,
          letterSpacing,
          lineHeight: 0.96,
          textAlign: "center",
          whiteSpace: "normal",
          overflowWrap: "anywhere",
          backgroundImage:
            "linear-gradient(180deg,#ffffff 0%,#f4fdff 25%,#d9f5ff 48%,#8bdcff 72%,#239aff 100%)",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          WebkitTextStroke: "1.5px rgba(225,250,255,.78)",
          textShadow:
            "0 2px 0 #e5faff," +
            "0 4px 0 #b8edff," +
            "0 6px 0 #80d3ff," +
            "0 8px 0 #48aef0," +
            "0 10px 0 #207fc5," +
            "0 12px 0 #0b5598," +
            "0 15px 18px rgba(0,12,40,.96)," +
            "0 0 8px #ffffff," +
            "0 0 20px #a3edff," +
            "0 0 42px #35aaff," +
            "0 0 76px #087dff",
          transformStyle: "preserve-3d"
        }}
      >
        {lyricText}
      </div>
    </AbsoluteFill>
  );
}

/* MOBILE OPTIMIZED PARTICLE PHOTO REVEAL */
function ParticlePhotoEffect({
  photo,
  frame,
  opacity,
  progress,
  accent
}) {
  if (!photo) return null;

  const assembled = clamp(progress);
  const particleOpacity = clamp(opacity);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        overflow: "hidden"
      }}
    >
      {PARTICLES.map((p, i) => {
        const angle = (p.angle * Math.PI) / 180;
        const distance = p.distance * (1 - assembled);

        const scatterX = Math.cos(angle) * distance;
        const scatterY = Math.sin(angle) * distance;

        const wave = Math.sin((frame + p.delay) / 10);
        const rotation = (1 - assembled) * wave * 18;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.width}%`,
              height: `${p.height}%`,
              backgroundImage: `url("${photo}")`,
              backgroundRepeat: "no-repeat",
              backgroundSize:
                `${PARTICLE_COLS * 100}% ${PARTICLE_ROWS * 100}%`,
              backgroundPosition:
                `${(p.col / (PARTICLE_COLS - 1)) * 100}% ` +
                `${(p.row / (PARTICLE_ROWS - 1)) * 100}%`,
              opacity: particleOpacity,
              transform:
                `translate3d(${scatterX}px,${scatterY}px,0) ` +
                `rotate(${rotation}deg) ` +
                `scale(${0.82 + assembled * 0.18})`,
              transformOrigin: "center",
              borderRadius: assembled < 0.5 ? 1 : 0
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

function SplitPhotoEffect({ photo, state, filter, crop }) {
  if (!photo) return null;

  const gap = state.splitGap || 0;
  const separation = state.splitProgress || 0;

  const panels = [
    { clip: "inset(0 66.66% 0 0)", x: -gap, y: -gap * 0.12, r: -separation * 8 },
    { clip: "inset(0 33.33% 0 33.33%)", x: 0, y: gap, r: separation * 4 },
    { clip: "inset(0 0 0 66.66%)", x: gap, y: -gap * 0.12, r: separation * 8 }
  ];

  return (
    <AbsoluteFill style={{ perspective: 1100 }}>
      {panels.map((panel, i) => (
        <AbsoluteFill
          key={i}
          style={{
            clipPath: panel.clip,
            transform: `translate3d(${panel.x}px,${panel.y}px,0) rotateY(${panel.r}deg)`,
            transformStyle: "preserve-3d",
            filter,
            overflow: "hidden"
          }}
        >
          <Img
            src={photo}
            alt="Photo panel"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: crop
            }}
          />
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
}

function getSavedKeyframe(animation, frame, durationInFrames, fps) {
  const frames = Array.isArray(animation?.keyframes)
    ? animation.keyframes
        .filter(item => Number.isFinite(Number(item.frame)))
        .map(item => ({
          ...item,
          frame: Math.max(0, Number(item.frame))
        }))
        .sort((a, b) => a.frame - b.frame)
    : [];

  if (!frames.length) return null;

  const animationFps = Math.max(
    1,
    Number(animation?.fps) || Number(fps) || 30
  );

  const animationDuration = Math.max(
    1 / animationFps,
    Number(animation?.duration) || 5
  );

  const sourceDurationFrames = Math.max(
    1,
    animationDuration * animationFps
  );

  const targetDurationFrames = Math.max(
    1,
    Number(durationInFrames) - 1
  );

  const progress = Math.max(
    0,
    Math.min(1, Number(frame) / targetDurationFrames)
  );

  const sourcePosition = progress * sourceDurationFrames;

  const first = frames[0];
  const last = frames[frames.length - 1];

  if (sourcePosition <= first.frame) {
    return {
      x: Number(first.x) || 0,
      y: Number(first.y) || 0,
      scale: Math.max(0.05, Number(first.scale) || 1),
      rotation: Number(first.rotation) || 0,
      opacity: clamp(Number(first.opacity ?? 1))
    };
  }

  if (sourcePosition >= last.frame) {
    return {
      x: Number(last.x) || 0,
      y: Number(last.y) || 0,
      scale: Math.max(0.05, Number(last.scale) || 1),
      rotation: Number(last.rotation) || 0,
      opacity: clamp(Number(last.opacity ?? 1))
    };
  }

  let left = first;
  let right = last;

  for (let i = 0; i < frames.length - 1; i++) {
    if (
      sourcePosition >= frames[i].frame &&
      sourcePosition <= frames[i + 1].frame
    ) {
      left = frames[i];
      right = frames[i + 1];
      break;
    }
  }

  const range = Math.max(1, right.frame - left.frame);
  const t = clamp((sourcePosition - left.frame) / range);

  const value = (key, fallback = 0) => {
    const a = Number(left[key] ?? fallback);
    const b = Number(right[key] ?? fallback);
    return a + (b - a) * t;
  };

  return {
    x: value("x"),
    y: value("y"),
    scale: Math.max(0.05, value("scale", 1)),
    rotation: value("rotation"),
    opacity: clamp(value("opacity", 1))
  };
}

function getSavedMotionStyle(animation, frame, durationInFrames) {
  const motion = animation?.motion || "ken-burns-in";
  const progress = clamp(
    frame / Math.max(1, durationInFrames - 1)
  );

  const ease = progress * progress * (3 - 2 * progress);

  switch (motion) {
    case "ken-burns-in":
      return { transform: `scale(${1 + ease * 0.2})` };

    case "ken-burns-out":
      return { transform: `scale(${1.2 - ease * 0.2})` };

    case "pan-horizontal":
      return { transform: `translateX(${-5 + ease * 10}%) scale(1.1)` };

    case "pan-vertical":
      return { transform: `translateY(${-5 + ease * 10}%) scale(1.1)` };

    case "diagonal-drift":
      return {
        transform: `translate(${-4 + ease * 8}%, ${-4 + ease * 8}%) scale(1.15)`
      };

    case "3d-zoom":
      return {
        transform: `perspective(1000px) scale(${1 + ease * 0.2}) rotateY(${(1 - ease) * 8}deg)`
      };

    case "static-reveal":
      return {
        transform: "scale(1)",
        clipPath: `inset(0 ${100 - ease * 100}% 0 0)`
      };

    default:
      return {};
  }
}
export function WeddingFilm({
  photo,
  videoUrl = "",
  trimStartSeconds = 0,
  trimEndSeconds = 0,
  title = "Your Story",
  subtitle = "",
    textStyle = {},
  subtitleStyle = {},
  presetId,
  beatData = null,
  sequenceStartSeconds = 0,
  sequenceIndex = 0,
  lyrics = [],
  lyricsEnabled = true,
    lyricsOffset = 0,
  customAnimation = null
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
  const engineProgress = clamp(motionProgress * engineSpeed);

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

  const photoEffect = preset.animationEffect || "none";

  const photoAnimation = getPhotoAnimationState({
    effect: photoEffect,
    frame,
    durationInFrames,
    fps,
    beatPulse: hasBeatSync ? beat.pulse : 0,
    sequenceIndex
  });

  const usePhotoAnimation =
    photoEffect !== "none" && Boolean(photoEffect);

  const animationGlow = clamp(Number(photoAnimation.glow || 0));
  const animationFlash = clamp(Number(photoAnimation.flash || 0));
  const animationVignette = clamp(Number(photoAnimation.vignette || 0));
  const animationColorShift = Number(photoAnimation.colorShift || 0);
  const animationLightSweep = clamp(Number(photoAnimation.lightSweep || 0));
  const animationLetterbox = clamp(Number(photoAnimation.letterbox || 0));
  const animationMotionBlur = clamp(Number(photoAnimation.motionBlur || 0), 0, 1);

    const savedKeyframe = getSavedKeyframe(
    customAnimation,
    frame,
    durationInFrames,
    fps
  );

  const customEffects = customAnimation?.effects || {};
  const customGlow = clamp(Number(customEffects.glow || 0) / 100);
  const customBlur = Math.max(0, Number(customEffects.blur || 0));
  const customVignette = clamp(Number(customEffects.vignette || 0) / 100);
  const customFlash = clamp(Number(customEffects.flash || 0) / 100);
  const savedMotionStyle = getSavedMotionStyle(
    customAnimation,
    frame,
    durationInFrames
  );
    const basePhotoTransform = usePhotoAnimation
    ? getPhotoAnimationTransform(photoAnimation)
    : `translate(${moveX}px, ${moveY}px) scale(${scale}) rotate(${rotate}deg)`;

  const savedKeyframeTransform = savedKeyframe
    ? `translate(${savedKeyframe.x}px, ${savedKeyframe.y}px) scale(${savedKeyframe.scale}) rotate(${savedKeyframe.rotation}deg)`
    : "";
  const liveTransform = customAnimation?.liveTransform;

  const liveTransformCss = liveTransform
    ? `translate(${Number(liveTransform.x) || 0}px, ${Number(liveTransform.y) || 0}px) scale(${Math.max(0.05, Number(liveTransform.scale) || 1)}) rotate(${Number(liveTransform.rotation) || 0}deg)`
    : "";
  const photoAnimationStyle = {
    transform: [
  basePhotoTransform,
  savedMotionStyle.transform || "",
    savedKeyframeTransform,
  liveTransformCss
].filter(Boolean).join(" "),
    opacity:
      (usePhotoAnimation ? photoAnimation.opacity : 1) *
      (savedKeyframe?.opacity ?? 1),
    filter: `blur(${
      (usePhotoAnimation
        ? Math.max(0, Number(photoAnimation.blur || 0)) +
          animationMotionBlur * 8
        : 0) +
      customBlur * 0.15
    }px)`,
    transformStyle: "preserve-3d",
        ...(savedMotionStyle.clipPath
      ? { clipPath: savedMotionStyle.clipPath }
      : {}),
    ...(usePhotoAnimation
      ? {
          perspective: `${photoAnimation.perspective}px`,
          boxShadow: `0 25px 60px rgba(0,0,0,${Number(photoAnimation.shadow || 0) * 0.55})`
        }
      : {})
  };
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
    const customTransition = customAnimation?.transition || "fade";
  const customTransitionProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames * 0.12)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }
  );

  const customTransitionStyle = (() => {
    const p = customTransitionProgress;

    switch (customTransition) {
      case "fade":
        return { opacity: p };

      case "dissolve":
        return {
          opacity: p,
          filter: `blur(${(1 - p) * 12}px)`
        };

      case "zoom":
        return {
          opacity: p,
          transform: `scale(${1.3 - p * 0.3})`
        };

      case "blur":
        return {
          filter: `blur(${(1 - p) * 22}px)`
        };

      case "wipe":
        return {
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`
        };

      case "spin":
        return {
          opacity: p,
          transform: `rotate(${(1 - p) * -15}deg) scale(${1.2 - p * 0.2})`
        };

      case "flash":
        return {
          filter: `brightness(${1 + (1 - p) * 2})`
        };

      default:
        return {};
    }
  })();

  const finalPhotoStyle = {
    ...photoAnimationStyle,
    ...transitionStyle,
    opacity:
      (transitionStyle.opacity ?? photoAnimationStyle.opacity ?? 1) *
      (customTransitionStyle.opacity ?? 1),
    transform: [
      transitionStyle.transform || photoAnimationStyle.transform || "",
      customTransitionStyle.transform || ""
    ].filter(Boolean).join(" "),
    filter: [
      transitionStyle.filter || photoAnimationStyle.filter || "",
      customTransitionStyle.filter || ""
    ].filter(Boolean).join(" "),
    ...(customTransitionStyle.clipPath
      ? { clipPath: customTransitionStyle.clipPath }
      : {})
  };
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

  const isParticleEffect = photoEffect === "particle-assemble";
  const isSplitEffect = photoEffect === "three-part-reassemble";

  const splitState = photoAnimation;

  const particleVisible = isParticleEffect
    ? photoAnimation.particleOpacity
    : 0;

  const photoOpacity = isParticleEffect
    ? clamp((photoAnimation.particleProgress - 0.55) / 0.35)
    : photoAnimation.opacity;

  const crop = getCropPosition(preset.photoCrop);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090914",
        overflow: "hidden",
        opacity: hasVideo ? fadeIn * fadeOut : 1
      }}
    >
      {(hasVideo || photo) ? (
        <AbsoluteFill
                    style={{
            overflow: "hidden",
            ...finalPhotoStyle
          }}
        >
          {isSplitEffect && !hasVideo && photo ? (
            <SplitPhotoEffect
              photo={photo}
              state={splitState}
              filter={imageFilter}
              crop={crop}
            />
          ) : (
            <>
                            {hasVideo ? (
  customAnimation?.chromaKey?.enabled ? (
    <ChromaKeyVideo
      src={videoUrl}
      trimBefore={videoStartFrame}
      durationInFrames={videoDurationInFrames}
      playbackRate={videoPlaybackRate}
      color={customAnimation.chromaKey.color}
      tolerance={customAnimation.chromaKey.tolerance}
      softness={customAnimation.chromaKey.softness}
      style={{
        filter: imageFilter,
        opacity: photoOpacity
      }}
    />
  ) : (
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
        objectPosition: crop,
        filter: imageFilter,
        opacity: photoOpacity
      }}
    />
  )
) : (
  customAnimation?.chromaKey?.enabled ? (
    <ChromaKeyImage
      src={photo}
      enabled={true}
      color={customAnimation.chromaKey.color}
      tolerance={customAnimation.chromaKey.tolerance}
      softness={customAnimation.chromaKey.softness}
      style={{
        objectPosition: crop,
        filter: imageFilter,
        opacity: photoOpacity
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
        objectPosition: crop,
        filter: imageFilter,
        opacity: photoOpacity
      }}
    />
  )
)}

            </>
          )}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: "linear-gradient(135deg,#30203f,#10172c)"
          }}
        />
      )}

      {isParticleEffect && !hasVideo && photo && (
        <ParticlePhotoEffect
          photo={photo}
          frame={frame}
          opacity={particleVisible}
          progress={photoAnimation.particleProgress}
          accent={preset.accent}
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
      {customGlow > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            mixBlendMode: "screen",
            boxShadow: `inset 0 0 ${25 + customGlow * 100}px rgba(255,255,255,${customGlow * 0.65})`,
            background: `radial-gradient(ellipse at center,rgba(255,255,255,${customGlow * 0.2}),transparent 72%)`
          }}
        />
      )}

      {customVignette > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(ellipse at center,transparent 38%,rgba(0,0,0,${customVignette * 0.9}) 100%)`
          }}
        />
      )}

      {customFlash > 0.005 && frame < Math.round(fps * 0.35) && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "#fff",
            opacity: customFlash * (1 - frame / Math.max(1, fps * 0.35)),
            mixBlendMode: "screen"
          }}
        />
      )}
      {/* Cinematic volumetric lighting */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          opacity: 0.22 + beat.pulse * 0.3,
          background: `
            radial-gradient(ellipse at 50% 0%, rgba(255,255,255,.22), transparent 55%),
            linear-gradient(115deg, transparent 35%, rgba(120,190,255,.10) 48%, transparent 60%)
          `,
          filter: "blur(18px)"
        }}
      />

      <AbsoluteFill
        style={{
          ...engineVfxStyle,
          pointerEvents: "none"
        }}
      />

      {animationGlow > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            boxShadow: `inset 0 0 ${24 + animationGlow * 90}px rgba(255,255,255,${animationGlow * 0.42})`,
            background: `radial-gradient(ellipse at 50% 50%, rgba(255,255,255,${animationGlow * 0.12}), transparent 72%)`,
            mixBlendMode: "screen"
          }}
        />
      )}

      {animationLightSweep > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "linear-gradient(110deg, transparent 34%, rgba(255,255,255,.72) 49%, transparent 64%)",
            transform: `translateX(${interpolate(animationLightSweep, [0, 1], [-115, 115])}%)`,
            mixBlendMode: "screen",
            opacity: 0.8
          }}
        />
      )}

      {animationColorShift !== 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `linear-gradient(${animationColorShift}deg, rgba(255,70,120,.12), transparent 48%, rgba(40,190,255,.12))`,
            mixBlendMode: "color",
            opacity: Math.min(0.65, Math.abs(animationColorShift) / 180)
          }}
        />
      )}

      {animationVignette > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${animationVignette * 0.78}) 100%)`
          }}
        />
      )}

      {animationLetterbox > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `linear-gradient(to bottom, #000 ${animationLetterbox * 12}%, transparent ${animationLetterbox * 12.2}%, transparent ${100 - animationLetterbox * 12.2}%, #000 ${100 - animationLetterbox * 12}%)`
          }}
        />
      )}

      {animationFlash > 0.005 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "#fff",
            opacity: animationFlash,
            mixBlendMode: "screen"
          }}
        />
      )}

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
          {PARTICLES.slice(0, 48).map((particle, index) => {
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
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: isBokeh ? 16 : 4,
                  height: isBokeh ? 16 : 4,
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

      {/* Main title */}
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
              color:
                preset.textEffect === "gradient-fill"
                  ? "transparent"
                  : (textStyle.color || preset.accent || "#ffffff"),
              fontFamily: textStyle.fontFamily || "Arial, sans-serif",
              fontSize: Math.max(8, Number(textStyle.fontSize || 50) * 1.52),
              fontWeight: textStyle.bold
                ? 900
                : preset.typography === "bold" ? 900 : 600,
              fontStyle: textStyle.italic ? "italic" : "normal",
              textDecoration: textStyle.underline ? "underline" : "none",
              textAlign: textStyle.align || "center",
              WebkitTextStroke:
                `${Number(textStyle.outlineWidth || 0)}px ${textStyle.outlineColor || "#000000"}`,
              letterSpacing: Number(textStyle.letterSpacing ?? tracking),
              lineHeight: Number(textStyle.lineHeight || 1.15),
              textShadow:
                `${textStyle.shadowColor || "#000000"} 0px 2px ${Number(textStyle.shadowBlur ?? 12)}px`,
              background:
                preset.textEffect === "gradient-fill"
                  ? "linear-gradient(90deg,#fff,#d8bd86,#fff)"
                  : "none",
              WebkitBackgroundClip:
                preset.textEffect === "gradient-fill" ? "text" : "border-box",
              WebkitTextFillColor:
                preset.textEffect === "gradient-fill"
                  ? "transparent"
                  : (textStyle.color || preset.accent || "#ffffff")
            }}
          >
            {titleText}
          </div>

          <div
            style={{
              color: subtitleStyle.color || "#ffffff",
              fontFamily: subtitleStyle.fontFamily || "Arial, sans-serif",
              fontSize: Math.max(8, Number(subtitleStyle.fontSize || 24) * 1.2),
              fontWeight: subtitleStyle.bold ? 900 : 600,
              fontStyle: subtitleStyle.italic ? "italic" : "normal",
              textDecoration: subtitleStyle.underline ? "underline" : "none",
              textAlign: subtitleStyle.align || "center",
              WebkitTextStroke:
                `${Number(subtitleStyle.outlineWidth || 0)}px ${subtitleStyle.outlineColor || "#000000"}`,
              letterSpacing: Number(subtitleStyle.letterSpacing ?? 4),
              lineHeight: Number(subtitleStyle.lineHeight || 1.2),
              marginTop: 25,
              opacity: titleProgress,
              textShadow:
                `${subtitleStyle.shadowColor || "#000000"} 0px 2px ${Number(subtitleStyle.shadowBlur ?? 8)}px`
            }}
          >
            {subtitle}
          </div>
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
