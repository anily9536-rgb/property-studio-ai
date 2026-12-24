
import React from "react";
import {
  AbsoluteFill,
  Img,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing
} from "remotion";
import { WEDDING_PRESETS } from "../presets/wedding.js";

const particles = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 61) % 100}%`,
  delay: i * 7,
  size: 3 + (i % 4) * 2
}));

export function WeddingFilm({
  photo,
  title,
  subtitle,
  presetId
}) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const preset =
    WEDDING_PRESETS.find((item) => item.id === presetId) ||
    WEDDING_PRESETS[0];

  const progress = frame / durationInFrames;

  const fadeIn = interpolate(
    frame,
    [0, 25],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );

  const zoom = preset.motion === "pull"
    ? interpolate(progress, [0, 1], [1.22, 1])
    : interpolate(progress, [0, 1], [1, 1.2]);

  const drift = interpolate(
    frame,
    [0, durationInFrames],
    [-2, 2],
    { easing: Easing.inOut(Easing.ease) }
  );

  const titleProgress = interpolate(
    frame,
    [15, 55],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const titleY = interpolate(titleProgress, [0, 1], [65, 0]);
  const titleOpacity = titleProgress * fadeIn * fadeOut;

  const split = preset.layout === "split";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090914",
        overflow: "hidden",
        opacity: fadeIn * fadeOut
      }}
    >
      {photo && (
        <AbsoluteFill
          style={{
            transform: `scale(${zoom}) translateX(${drift}px)`
          }}
        >
          <Img
            src={photo}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: preset.filter
            }}
          />
        </AbsoluteFill>
      )}

      {!photo && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(135deg,#30203f,#10172c)"
          }}
        />
      )}

      {split && photo && (
        <AbsoluteFill
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            padding: 24
          }}
        >
          <Img
            src={photo}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: 12
            }}
          />
          <Img
            src={photo}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: 12,
              transform: "scaleX(-1)"
            }}
          />
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          background: preset.overlay
        }}
      />

      {preset.sparkle && (
        <AbsoluteFill>
          {particles.map((particle, index) => {
            const blink = Math.max(
              0,
              Math.sin((frame + particle.delay) / 12)
            );

            return (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: particle.left,
                  top: particle.top,
                  width: particle.size,
                  height: particle.size,
                  borderRadius: "50%",
                  background: "#fff",
                  opacity: blink * 0.85,
                  boxShadow: "0 0 14px #fff"
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          padding: 90,
          paddingBottom: 260,
          textAlign: "center"
        }}
      >
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
            width: "100%"
          }}
        >
          <div
            style={{
              color: preset.accent,
              fontFamily: preset.font,
              fontSize: preset.titleSize,
              fontWeight: preset.weight,
              letterSpacing: preset.letterSpacing,
              lineHeight: 1.2,
              textShadow: "0 3px 20px rgba(0,0,0,.55)"
            }}
          >
            {title}
          </div>

          <div
            style={{
              color: preset.accent,
              fontSize: 30,
              marginTop: 28,
              letterSpacing: 5,
              opacity: titleProgress
            }}
          >
            {subtitle}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
