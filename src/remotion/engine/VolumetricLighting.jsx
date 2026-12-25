
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export function VolumetricLighting({
  effect = "light-rays",
  intensity = 1,
  beatPulse = 0,
}) {
  const frame = useCurrentFrame();
  const power = Math.max(0, Math.min(1, intensity));
  const beat = Math.max(0, Math.min(1, beatPulse));

  const rays = effect === "light-rays";
  const flare = effect === "lens-flare";
  const glow = effect === "glow";
  const haze = effect === "haze";
  const leak = effect === "light-leak";

  if (!rays && !flare && !glow && !haze && !leak) return null;

  const movement = frame * 0.45;
  const pulse = 0.85 + beat * 0.3;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 6,
        mixBlendMode: "screen",
      }}
    >
      {rays && (
        <AbsoluteFill
          style={{
            opacity: power * pulse * 0.38,
            background:
              "repeating-conic-gradient(from 205deg at 50% -10%, transparent 0deg, rgba(255,245,210,.35) 2deg, transparent 5deg, transparent 13deg)",
            transform: `rotate(${Math.sin(frame * 0.012) * 5}deg)`,
            filter: "blur(12px)",
          }}
        />
      )}

      {flare && (
        <>
          <div
            style={{
              position: "absolute",
              left: `${35 + Math.sin(frame * 0.018) * 8}%`,
              top: "38%",
              width: "42vw",
              height: "42vw",
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,245,205,.8), rgba(255,190,100,.18) 25%, transparent 70%)",
              opacity: power * pulse,
              filter: "blur(8px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "38%",
              width: "100%",
              height: 2,
              background:
                "linear-gradient(90deg, transparent, rgba(255,240,190,.65), transparent)",
              opacity: power * 0.7,
              filter: "blur(3px)",
            }}
          />
        </>
      )}

      {glow && (
        <AbsoluteFill
          style={{
            opacity: power * pulse * 0.65,
            background:
              "radial-gradient(ellipse at center, rgba(255,230,170,.32), transparent 65%)",
            filter: "blur(18px)",
          }}
        />
      )}

      {haze && (
        <AbsoluteFill
          style={{
            opacity: power * 0.4,
            background:
              "linear-gradient(115deg, transparent 5%, rgba(210,225,255,.18) 45%, rgba(255,235,200,.14) 65%, transparent 95%)",
            transform: `translateX(${Math.sin(frame * 0.008) * 5}%)`,
            filter: "blur(24px)",
          }}
        />
      )}

      {leak && (
        <AbsoluteFill
          style={{
            opacity: power * (0.35 + Math.sin(frame * 0.035) * 0.12),
            background:
              "linear-gradient(125deg, rgba(255,90,35,.38), transparent 35%, transparent 65%, rgba(255,190,80,.3))",
            filter: "blur(28px)",
          }}
        />
      )}
    </AbsoluteFill>
  );
}
