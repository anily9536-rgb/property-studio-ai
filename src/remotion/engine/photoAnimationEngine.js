// PROPERTY STUDIO AI — CINEMATIC PHOTO ANIMATION ENGINE
// Deterministic frame-based animation for Remotion preview and MP4 export.

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, Number(v) || 0));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const segment = (t, a, b) => smooth((t - a) / Math.max(0.0001, b - a));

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
  const t = clamp(frame / Math.max(1, durationInFrames - 1));
  const beat = clamp(beatPulse);
  const state = {
    effect, x: 0, y: 0, scale: 1,
    rotateX: 0, rotateY: 0, rotateZ: 0,
    opacity: 1, blur: 0, skewX: 0,
    perspective: 1200, particleProgress: 0,
    particleOpacity: 0, splitGap: 0,
    splitProgress: 0, motionBlur: 0, shadow: 0
  };

  switch (effect) {
    case "speed-slide-return": {
      state.x = t < .22 ? mix(125, -42, segment(t, 0, .22))
        : t < .43 ? mix(-42, 36, segment(t, .22, .43))
        : t < .72 ? mix(36, -18, segment(t, .43, .72))
        : mix(-18, -145, segment(t, .72, 1));
      state.scale = 1.04 + beat * .025;
      state.rotateY = mix(-18, 8, t);
      state.motionBlur = (t < .22 ? 1 : t < .43 ? .75 : t < .72 ? .3 : 1.35) * 9;
      state.opacity = t < .035 ? segment(t, 0, .035) : t > .94 ? 1 - segment(t, .94, 1) : 1;
      state.shadow = .65;
      break;
    }

    case "particle-assemble": {
      const assemble = segment(t, .02, .32);
      const disperse = segment(t, .68, .98);
      state.scale = mix(.82, 1, assemble) * (1 + beat * .035);
      state.opacity = assemble * (1 - disperse);
      state.blur = mix(16, 0, assemble) + disperse * 5;
      state.particleProgress = t < .34 ? 1 - assemble : disperse;
      state.particleOpacity = t < .34 ? 1 - assemble : disperse;
      state.motionBlur = beat * 5;
      state.shadow = .45;
      break;
    }

    case "flying-paper-3d": {
      const flutter = Math.sin(frame * .19) * (1 - t * .35);
      state.x = mix(-12, 118, t) + Math.sin(frame * .075) * 7;
      state.y = Math.sin(frame * .12) * 34 - t * 20;
      state.scale = mix(1.02, .72, t);
      state.rotateX = 12 + flutter * 1.6;
      state.rotateY = -22 + Math.sin(frame * .14) * 24;
      state.rotateZ = flutter * 1.4;
      state.skewX = Math.sin(frame * .105 + .7) * 3;
      state.opacity = t > .78 ? 1 - segment(t, .78, 1) : 1;
      state.motionBlur = Math.abs(flutter) * .35;
      state.shadow = .8;
      state.perspective = 950;
      break;
    }

    case "blur-swap-cinematic": {
      if (sequenceIndex === 0) {
        state.x = mix(0, -145, segment(t, .48, .92));
        state.scale = mix(1.02, .92, t);
        state.blur = mix(18, 0, segment(t, 0, .2)) + segment(t, .45, .7) * 8;
        state.motionBlur = segment(t, .48, .75) * 16;
        state.opacity = t > .84 ? 1 - segment(t, .84, 1) : 1;
      } else {
        state.x = mix(125, 0, segment(t, 0, .3));
        state.scale = mix(1.22, .86, segment(t, .3, .88));
        state.blur = mix(22, 0, segment(t, 0, .28));
        state.opacity = t > .9 ? 1 - segment(t, .9, 1) : segment(t, 0, .08);
        state.motionBlur = (1 - segment(t, 0, .32)) * 10;
      }
      break;
    }

    case "three-part-reassemble": {
      const split = segment(t, .22, .42);
      const join = segment(t, .58, .76);
      const separation = split * (1 - join);
      state.scale = mix(.82, 1.04, segment(t, 0, .18));
      state.rotateY = mix(-12, 0, join);
      state.splitGap = separation * 34;
      state.splitProgress = separation;
      state.x = t > .82 ? mix(0, 145, segment(t, .82, 1)) : 0;
      state.opacity = t > .96 ? 1 - segment(t, .96, 1) : 1;
      state.motionBlur = t > .82 ? segment(t, .82, 1) * 18 : 0;
      state.shadow = .65;
      break;
    }
  }

  return state;
}

export function getPhotoAnimationTransform(state = {}) {
  const s = state;
  return [
    `translate3d(${s.x || 0}%, ${s.y || 0}px, 0)`,
    `perspective(${s.perspective || 1200}px)`,
    `rotateX(${s.rotateX || 0}deg)`,
    `rotateY(${s.rotateY || 0}deg)`,
    `rotateZ(${s.rotateZ || 0}deg)`,
    `skewX(${s.skewX || 0}deg)`,
    `scale(${s.scale || 1})`
  ].join(" ");
}
