
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Video,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing
} from "remotion";
import { PRESET_LIBRARY } from "../presets/library.js";

const particles = Array.from({ length: 35 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 61) % 100}%`,
  delay: i * 7,
  size: 2 + (i % 5) * 2
}));

function findPreset(presetId) {
  for (const presets of Object.values(PRESET_LIBRARY)) {
    const match = presets.find((item) => item.id === presetId);
    if (match) return match;
  }

  return PRESET_LIBRARY.wedding[0];
}

export function WeddingFilm({
  photo,
  videoUrl = "",
  trimStartSeconds = 0,
  trimEndSeconds = 0,
  title = "Your Story",
  subtitle = "",
  presetId,
  audioUrl = "",
  volume = 0.8
}) {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const preset = findPreset(presetId);
  const safeTitle = String(title || "");
  const progress = frame / Math.max(1, durationInFrames);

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

  const fadeIn = interpolate(
    frame,
    [0, durationInFrames * 0.08],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const fadeOut = interpolate(
    frame,
    [durationInFrames * 0.93, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  const motionProgress = Easing.inOut(Easing.ease)(progress);

  let scale = 1;
  let moveX = 0;
  let moveY = 0;

  switch (preset.motion) {
    case "slow-pull-out":
      scale = interpolate(motionProgress, [0, 1], [1.2, 1]);
      break;

    case "pan-left":
      scale = 1.12;
      moveX = interpolate(motionProgress, [0, 1], [45, -45]);
      break;

    case "pan-right":
      scale = 1.12;
      moveX = interpolate(motionProgress, [0, 1], [-45, 45]);
      break;

    case "tilt-up":
      scale = 1.12;
      moveY = interpolate(motionProgress, [0, 1], [45, -45]);
      break;

    case "tilt-down":
      scale = 1.12;
      moveY = interpolate(motionProgress, [0, 1], [-45, 45]);
      break;

    case "orbit-left":
      scale = 1.15;
      moveX = interpolate(motionProgress, [0, 1], [25, -25]);
      moveY = interpolate(motionProgress, [0, 1], [15, -15]);
      break;

    case "orbit-right":
      scale = 1.15;
      moveX = interpolate(motionProgress, [0, 1], [-25, 25]);
      moveY = interpolate(motionProgress, [0, 1], [-15, 15]);
      break;

    case "handheld-drift":
      scale = 1.1;
      moveX = Math.sin(frame / 13) * 7;
      moveY = Math.cos(frame / 17) * 7;
      break;

    case "parallax-depth":
      scale = interpolate(motionProgress, [0, 1], [1.08, 1.24]);
      moveX = Math.sin(frame / 35) * 12;
      break;

    default:
      scale = interpolate(motionProgress, [0, 1], [1, 1.2]);
  }

  const titleProgress = interpolate(
    frame,
    [durationInFrames * 0.04, durationInFrames * 0.17],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    }
  );

  let titleY = 0;
  let titleScale = 1;
  let titleOpacity = titleProgress;
  let titleClip = "inset(0 0 0 0)";
  let titleRotation = 0;
  let titleBlur = 0;
  let tracking = 2;

  switch (preset.textEntrance) {
    case "fade-up":
      titleY = interpolate(titleProgress, [0, 1], [65, 0]);
      titleBlur = interpolate(titleProgress, [0, 1], [8, 0]);
      break;

    case "scale-pop":
      titleScale = interpolate(
        titleProgress,
        [0, 0.7, 1],
        [0.5, 1.12, 1]
      );
      break;

    case "tracking-reveal":
      tracking = interpolate(titleProgress, [0, 1], [18, 2]);
      titleRotation = interpolate(titleProgress, [0, 1], [4, 0]);
      break;

    case "mask-wipe":
      titleClip = `inset(0 ${100 - titleProgress * 100}% 0 0)`;
      break;

    case "type-on":
      break;

    default:
      titleY = interpolate(titleProgress, [0, 1], [35, 0]);
      titleBlur = interpolate(titleProgress, [0, 1], [12, 0]);
  }

  const titleText =
    preset.textEntrance === "type-on"
      ? safeTitle.slice(
          0,
          Math.ceil(safeTitle.length * titleProgress)
        )
      : safeTitle;

  const lookFilters = {
    "warm-cinema": "contrast(1.08) saturate(1.08) sepia(0.12)",
    "clean-luxe": "contrast(1.12) saturate(0.96) brightness(1.04)",
    moody: "contrast(1.2) saturate(0.82) brightness(0.86)",
    vibrant: "contrast(1.08) saturate(1.3)",
    "soft-film": "contrast(0.96) saturate(0.92) brightness(1.06)"
  };

  const filter = lookFilters[preset.look] || "none";

  const transitionProgress = interpolate(
    frame,
    [0, durationInFrames * 0.06],
    [1, 0],
    { extrapolateRight: "clamp" }
  );

  let transitionStyle = {};

  if (preset.transition === "vertical-wipe") {
    transitionStyle = {
      clipPath: `inset(${transitionProgress * 100}% 0 0 0)`
    };
  } else if (preset.transition === "radial-wipe") {
    transitionStyle = {
      clipPath: `circle(${(1 - transitionProgress) * 100}% at 50% 50%)`
    };
  }

  const isFlash =
    preset.transition === "flash-cut" ||
    preset.transition === "zoom-blur";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090914",
        overflow: "hidden",
        opacity: fadeIn * fadeOut
      }}
    >
      {audioUrl ? (
        <Audio
          src={audioUrl}
          volume={volume}
        />
      ) : null}

      {(hasVideo || photo) ? (
        <AbsoluteFill
          style={{
            transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`,
            ...transitionStyle
          }}
        >
          {hasVideo ? (
            <Video
              src={videoUrl}
              startFrom={videoStartFrame}
              endAt={videoEndFrame}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter
              }}
            />
          ) : (
            <Img
              src={photo}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter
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
          background: `linear-gradient(135deg,${preset.accent}22,transparent 60%)`,
          pointerEvents: "none"
        }}
      />

      {preset.vfx !== "none" && (
        <AbsoluteFill>
          {particles.map((particle, index) => {
            const wave = Math.max(
              0,
              Math.sin((frame + particle.delay) / 12)
            );

            const floatY =
              Math.sin((frame + particle.delay) / 30) * 35;

            const isDust = preset.vfx === "floating-dust";
            const isBokeh = preset.vfx === "bokeh";
            const isRays = preset.vfx === "light-rays";

            return (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: particle.left,
                  top: particle.top,
                  width: isBokeh ? particle.size * 4 : particle.size,
                  height: isBokeh ? particle.size * 4 : particle.size,
                  borderRadius: "50%",
                  background: isRays
                    ? "rgba(255,235,190,.3)"
                    : "#fff",
                  opacity: wave * (isDust ? 0.45 : 0.7),
                  transform: `translateY(${floatY}px)`,
                  filter: isBokeh ? "blur(5px)" : "none",
                  boxShadow: "0 0 14px rgba(255,255,255,.7)"
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {isFlash && (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: interpolate(
              frame,
              [0, 3, 12],
              [0.9, 0.45, 0],
              { extrapolateRight: "clamp" }
            )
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
            transform: `translateY(${titleY}px) scale(${titleScale}) rotate(${titleRotation}deg)`,
            clipPath: titleClip,
            filter: `blur(${titleBlur}px)`
          }}
        >
          <div
            style={{
              color: preset.accent,
              fontFamily:
                preset.typography === "serif"
                  ? "Georgia, serif"
                  : "Arial, sans-serif",
              fontSize: 76,
              fontWeight: preset.typography === "bold" ? 900 : 600,
              letterSpacing: tracking,
              lineHeight: 1.15,
              textShadow: "0 3px 22px rgba(0,0,0,.65)"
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
    </AbsoluteFill>
  );
}
