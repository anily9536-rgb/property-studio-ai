
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, v));

const random = (seed) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const PARTICLE_COUNT = 110;

const PARTICLES = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  id: i,
  x: random(i + 1) * 100,
  y: random(i + 101) * 100,
  size: 2 + random(i + 201) * 5,
  delay: random(i + 301) * 0.22,
  speed: 0.5 + random(i + 401) * 1.5,
  drift: random(i + 501) * 2 - 1,
  color: ["#ffffff", "#ffe7a3", "#ffd166", "#b9dcff"][
    Math.floor(random(i + 601) * 4)
  ],
}));

export function AdvancedParticleEngine({
  effect = "dust",
  progress = 0,
  intensity = 1,
  beatPulse = 0,
  seed = 0,
}) {
  const frame = useCurrentFrame();

  const p = clamp(progress);
  const power = clamp(intensity, 0, 2);
  const beat = clamp(beatPulse);

  const isAssemble =
    effect === "assemble" || effect === "particle-assemble";

  const isDisintegrate =
    effect === "disintegrate" || effect === "particle-disintegrate";

  const isConfetti = effect === "confetti";
  const isSparks = effect === "sparks";
  const isBokeh = effect === "bokeh";
  const isGold = effect === "gold";
  const isStreaks = effect === "streaks";

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        pointerEvents: "none",
        perspective: 1000,
        zIndex: 5,
      }}
    >
      {PARTICLES.map((item) => {
        const phase = (frame * 0.025 * item.speed + item.delay + seed * 0.01) % 1;

        let x = item.x;
        let y = item.y;
        let opacity = 0;
        let scale = 1;
        let rotate = 0;

        if (isAssemble) {
          const gather = clamp((p - item.delay) / 0.78);
          x = item.x + (50 - item.x) * gather;
          y = item.y + (50 - item.y) * gather;
          opacity = (1 - gather) * power;
          scale = 0.5 + (1 - gather) * 1.2;
        } else if (isDisintegrate) {
          const scatter = clamp((p - item.delay) / 0.8);
          x = 50 + (item.x - 50) * scatter;
          y = 50 + (item.y - 50) * scatter;
          opacity = scatter * power;
          scale = 0.5 + scatter;
        } else {
          opacity = (0.25 + random(item.id + frame + seed) * 0.65) * power;
          x = (item.x + item.drift * frame * 0.12 + 100) % 100;
          y = (item.y + phase * 12) % 100;

          if (isConfetti) {
            y = (item.y + frame * item.speed * 0.8) % 110;
            rotate = frame * item.speed * 7;
            opacity = power;
          }

          if (isSparks) {
            y = (item.y - frame * item.speed * 0.65 + 110) % 100;
            opacity = phase > 0.65 ? 0 : power;
          }

          if (isBokeh) {
            scale = 1.5 + Math.sin(frame * 0.04 + item.id) * 0.7;
            opacity *= 0.45;
          }

          if (isGold) {
            scale = 0.8 + beat * 1.8;
            opacity *= 0.9;
          }

          if (isStreaks) {
            x = (item.x + frame * item.speed * 1.5) % 110;
            scale = 2.5;
            opacity *= 0.6;
          }
        }

        const isCircle = isBokeh || isDustEffect(effect);

        return (
          <div
            key={item.id}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: isCircle ? item.size * 2 : item.size,
              height: isCircle ? item.size * 2 : item.size,
              borderRadius: isCircle ? "50%" : isConfetti ? "2px" : "1px",
              background: isGold ? "#ffd166" : item.color,
              opacity: clamp(opacity),
              transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
              boxShadow: `0 0 ${isBokeh ? 18 : 9}px ${item.color}`,
              filter: isBokeh ? "blur(2px)" : "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

function isDustEffect(effect) {
  return effect === "dust" || effect === "floating-dust";
}
