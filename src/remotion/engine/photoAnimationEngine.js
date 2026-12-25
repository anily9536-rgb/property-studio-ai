
// PROPERTY STUDIO AI — CINEMATIC PHOTO ANIMATION ENGINE
// Frame-based animations for Remotion preview and MP4 export.

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const segment = (t, a, b) =>
  smooth((t - a) / Math.max(0.0001, b - a));

export const PHOTO_ANIMATION_PRESETS = [
  { id: "speed-slide-return", label: "Speed Slide Return" },
  { id: "particle-assemble", label: "Particle Assemble / Disintegrate" },
  { id: "flying-paper-3d", label: "Flying Paper 3D" },
  { id: "blur-swap-cinematic", label: "Blur Swap Cinematic" },
  { id: "three-part-reassemble", label: "3-Part Split & Reassemble" }
];

export function getPhotoAnimationState({
  effect = "none",
  frame = 0,
  durationInFrames = 120,
  fps = 30,
  beatPulse = 0,
  sequenceIndex = 0
} = {}) {
  const total = Math.max(1, durationInFrames - 1);
  const t = clamp(frame / total);
  const beat = clamp(beatPulse);

  const state = {
    effect,
    x: 0,
    y: 0,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    opacity: 1,
    blur: 0,
    skewX: 0,
    perspective: 1200,
    particleProgress: 0,
    particleOpacity: 0,
    splitGap: 0,
    splitProgress: 0,
    motionBlur: 0,
    shadow: 0
  };

  switch (effect) {
    case "speed-slide-return": {
      state.x =
        t < 0.22
          ? mix(125, -42, segment(t, 0, 0.22))
          : t < 0.43
            ? mix(-42, 36, segment(t, 0.22, 0.43))
            : t < 0.72
              ? mix(36, -18, segment(t, 0.43, 0.72))
              : mix(-18, -145, segment(t, 0.72, 1));

      state.scale = 1.04 + beat * 0.025;
      state.rotateY = mix(-18, 8, t);

      state.motionBlur =
        (t < 0.22 ? 1 : t < 0.43 ? 0.75 : t < 0.72 ? 0.3 : 1.35) * 9;

      state.opacity =
        t < 0.035
          ? segment(t, 0, 0.035)
          : t > 0.94
            ? 1 - segment(t, 0.94, 1)
            : 1;

      state.shadow = 0.65;
      break;
    }

    case "particle-assemble": {
      const assemble = segment(t, 0.02, 0.34);
      const hold = segment(t, 0.34, 0.68);
      const disperse = segment(t, 0.68, 0.98);

      // 0 = scattered, 1 = assembled.
      state.particleProgress =
        t < 0.34
          ? assemble
          : t < 0.68
            ? 1
            : 1 - disperse;

      // Particles appear while assembling and scattering.
      state.particleOpacity =
        t < 0.34
          ? 1 - assemble * 0.55
          : t < 0.68
            ? 0.45 * (1 - hold)
            : disperse;

      state.scale = mix(0.84, 1, assemble) * (1 + beat * 0.035);
      state.opacity = 1;
      state.blur = mix(12, 0, assemble) + disperse * 4;
      state.motionBlur = beat * 5;
      state.shadow = 0.45;
      break;
    }

    case "flying-paper-3d": {
      const flutter = Math.sin(frame * 0.19) * (1 - t * 0.35);

      state.x = mix(-12, 118, t) + Math.sin(frame * 0.075) * 7;
      state.y = Math.sin(frame * 0.12) * 34 - t * 20;
      state.scale = mix(1.02, 0.72, t);
      state.rotateX = 12 + flutter * 1.6;
      state.rotateY = -22 + Math.sin(frame * 0.14) * 24;
      state.rotateZ = flutter * 1.4;
      state.skewX = Math.sin(frame * 0.105 + 0.7) * 3;

      state.opacity =
        t > 0.78 ? 1 - segment(t, 0.78, 1) : 1;

      state.motionBlur = Math.abs(flutter) * 0.35;
      state.shadow = 0.8;
      state.perspective = 950;
      break;
    }

    case "blur-swap-cinematic": {
      if (sequenceIndex === 0) {
        // First photo exits.
        state.x = mix(0, -145, segment(t, 0.48, 0.92));
        state.scale = mix(1.02, 0.92, t);
        state.blur =
          mix(18, 0, segment(t, 0, 0.2)) +
          segment(t, 0.45, 0.7) * 8;

        state.motionBlur = segment(t, 0.48, 0.75) * 16;

        state.opacity =
          t > 0.84 ? 1 - segment(t, 0.84, 1) : 1;
      } else {
        // Following photos enter from the right.
        state.x = mix(125, 0, segment(t, 0, 0.3));
        state.scale = mix(1.18, 1, segment(t, 0.12, 0.88));
        state.blur = mix(22, 0, segment(t, 0, 0.28));

        state.opacity = segment(t, 0, 0.08);

        state.motionBlur =
          (1 - segment(t, 0, 0.32)) * 10;
      }
      break;
    }

    case "three-part-reassemble": {
      const split = segment(t, 0.22, 0.42);
      const join = segment(t, 0.58, 0.76);
      const separation = split * (1 - join);

      state.scale = mix(0.82, 1.04, segment(t, 0, 0.18));
      state.rotateY = mix(-12, 0, join);
      state.splitGap = separation * 34;
      state.splitProgress = separation;

      state.x =
        t > 0.82
          ? mix(0, 145, segment(t, 0.82, 1))
          : 0;

      state.opacity =
        t > 0.96 ? 1 - segment(t, 0.96, 1) : 1;

      state.motionBlur =
        t > 0.82 ? segment(t, 0.82, 1) * 18 : 0;

      state.shadow = 0.65;
      break;
    }
  }

  return state;
}

export function getPhotoAnimationTransform(state = {}) {
  return [
    `translate3d(${state.x || 0}%, ${state.y || 0}px, 0)`,
    `perspective(${state.perspective || 1200}px)`,
    `rotateX(${state.rotateX || 0}deg)`,
    `rotateY(${state.rotateY || 0}deg)`,
    `rotateZ(${state.rotateZ || 0}deg)`,
    `skewX(${state.skewX || 0}deg)`,
    `scale(${state.scale || 1})`
  ].join(" ");
}
