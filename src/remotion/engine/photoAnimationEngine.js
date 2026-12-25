
 // PROPERTY STUDIO AI — PHOTO ANIMATION ENGINE
// Supports 190 animation IDs with reusable frame-based motion behaviors.

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const segment = (t, a, b) =>
  smooth((t - a) / Math.max(0.0001, b - a));

const sine = (frame, frequency = 0.08) =>
  Math.sin(frame * frequency);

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
  const id = String(effect || "none").toLowerCase();

  const state = {
    effect: id,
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
    shadow: 0,
    glow: 0,
    flash: 0,
    vignette: 0,
    colorShift: 0,
    lightSweep: 0,
    maskProgress: 0,
    letterbox: 0
  };

  // ORIGINAL SPECIAL EFFECTS

  switch (id) {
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
      state.motionBlur = (t < 0.22 ? 1 : t < 0.43 ? 0.75 : 0.3) * 9;
      state.opacity = t < 0.035 ? segment(t, 0, 0.035) :
        t > 0.94 ? 1 - segment(t, 0.94, 1) : 1;
      state.shadow = 0.65;
      break;
    }

    case "particle-assemble": {
      const assemble = segment(t, 0.02, 0.34);
      const disperse = segment(t, 0.68, 0.98);

      state.particleProgress = t < 0.34 ? assemble :
        t < 0.68 ? 1 : 1 - disperse;

      state.particleOpacity = t < 0.34 ? 1 - assemble * 0.55 :
        t < 0.68 ? 0.2 : disperse;

      state.scale = mix(0.84, 1, assemble) * (1 + beat * 0.035);
      state.blur = mix(12, 0, assemble) + disperse * 4;
      state.motionBlur = beat * 5;
      state.shadow = 0.45;
      break;
    }

    case "flying-paper-3d": {
      const flutter = sine(frame, 0.19) * (1 - t * 0.35);
      state.x = mix(-12, 118, t) + sine(frame, 0.075) * 7;
      state.y = sine(frame, 0.12) * 34 - t * 20;
      state.scale = mix(1.02, 0.72, t);
      state.rotateX = 12 + flutter * 1.6;
      state.rotateY = -22 + sine(frame, 0.14) * 24;
      state.rotateZ = flutter * 1.4;
      state.skewX = sine(frame, 0.105) * 3;
      state.opacity = t > 0.78 ? 1 - segment(t, 0.78, 1) : 1;
      state.motionBlur = Math.abs(flutter) * 0.35;
      state.shadow = 0.8;
      state.perspective = 950;
      break;
    }

    case "blur-swap-cinematic": {
      if (sequenceIndex === 0) {
        state.x = mix(0, -145, segment(t, 0.48, 0.92));
        state.scale = mix(1.02, 0.92, t);
        state.blur = mix(18, 0, segment(t, 0, 0.2)) +
          segment(t, 0.45, 0.7) * 8;
        state.motionBlur = segment(t, 0.48, 0.75) * 16;
        state.opacity = t > 0.84 ? 1 - segment(t, 0.84, 1) : 1;
      } else {
        state.x = mix(125, 0, segment(t, 0, 0.3));
        state.scale = mix(1.18, 1, segment(t, 0.12, 0.88));
        state.blur = mix(22, 0, segment(t, 0, 0.28));
        state.opacity = segment(t, 0, 0.08);
        state.motionBlur = (1 - segment(t, 0, 0.32)) * 10;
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
      state.x = t > 0.82 ? mix(0, 145, segment(t, 0.82, 1)) : 0;
      state.opacity = t > 0.96 ? 1 - segment(t, 0.96, 1) : 1;
      state.motionBlur = t > 0.82 ? segment(t, 0.82, 1) * 18 : 0;
      state.shadow = 0.65;
      break;
    }

    default:
      applyNamedAnimation(state, id, t, frame, beat, sequenceIndex);
  }

  return state;
}

function applyNamedAnimation(state, id, t, frame, beat, sequenceIndex) {
  const wave = sine(frame, 0.075);
  const slowWave = sine(frame, 0.035);
  const entry = segment(t, 0, 0.22);
  const exit = segment(t, 0.78, 1);
  const progress = smooth(t);

  // CAMERA MOVEMENTS

  if (id.includes("pan-left") || id.includes("drift-left")) {
    state.x = mix(8, -8, progress);
  } else if (id.includes("pan-right") || id.includes("drift-right")) {
    state.x = mix(-8, 8, progress);
  } else if (id.includes("tilt-up") || id.includes("ascent")) {
    state.y = mix(30, -30, progress);
  } else if (id.includes("tilt-down") || id.includes("descent")) {
    state.y = mix(-30, 30, progress);
  } else if (id.includes("orbit") || id.includes("arc-shot")) {
    state.rotateY = Math.sin(t * Math.PI * 2) * 12;
    state.x = Math.sin(t * Math.PI * 2) * 9;
  } else if (id.includes("dolly") || id.includes("push-in") ||
             id.includes("zoom-in") || id.includes("zoom-through")) {
    state.scale = mix(1, 1.2, progress);
  } else if (id.includes("pull-out") || id.includes("zoom-out")) {
    state.scale = mix(1.2, 1, progress);
  } else if (id.includes("ken-burns") || id.includes("slow-zoom")) {
    state.scale = mix(1.02, 1.12, progress);
    state.x = mix(-2, 3, progress);
    state.y = mix(2, -2, progress);
  } else if (id.includes("crane") || id.includes("pedestal")) {
    state.y = mix(24, -24, progress);
    state.scale = mix(1.08, 1, progress);
  } else if (id.includes("tracking")) {
    state.x = Math.sin(t * Math.PI * 2) * 10;
  }

  // 3D AND PERSPECTIVE

  if (id.includes("3d") || id.includes("perspective") ||
      id.includes("cube") || id.includes("cylinder")) {
    state.perspective = 850;
    state.rotateY += mix(-16, 16, progress);
    state.rotateX += Math.sin(t * Math.PI) * 8;
    state.shadow = 0.65;
  }

  if (id.includes("tilt") || id.includes("dutch") ||
      id.includes("horizon-roll")) {
    state.rotateZ += mix(-3, 3, progress);
  }

  if (id.includes("parallax") || id.includes("depth")) {
    state.scale = Math.max(state.scale, 1.08);
    state.x += Math.sin(t * Math.PI * 2) * 5;
    state.y += Math.cos(t * Math.PI * 2) * 4;
    state.perspective = 900;
  }

  // FLOATING, BREATHING AND NATURAL MOTION

  if (id.includes("float") || id.includes("buoyancy") ||
      id.includes("levitation") || id.includes("zero-gravity")) {
    state.y += wave * 12;
    state.rotateZ += slowWave * 1.5;
  }

  if (id.includes("breathing") || id.includes("heartbeat") ||
      id.includes("pulse")) {
    state.scale *= 1 + Math.sin(frame * 0.12) * 0.025 + beat * 0.025;
  }

  if (id.includes("sway") || id.includes("pendulum") ||
      id.includes("breeze")) {
    state.rotateZ += Math.sin(frame * 0.045) * 3;
  }

  if (id.includes("handheld") || id.includes("micro-shake")) {
    state.x += Math.sin(frame * 0.7) * 1.3;
    state.y += Math.cos(frame * 0.63) * 1.3;
    state.rotateZ += Math.sin(frame * 0.4) * 0.35;
  }

  // SPEED AND MOTION

  if (id.includes("speed") || id.includes("velocity") ||
      id.includes("whip") || id.includes("ramp")) {
    state.x += mix(-35, 0, entry) * (1 - exit);
    state.motionBlur = Math.sin(t * Math.PI) * 14;
  }

  if (id.includes("slow") || id.includes("ease") ||
      id.includes("elastic") || id.includes("settle")) {
    state.scale *= 1 + Math.sin(t * Math.PI) * 0.025;
  }

  // TRANSITIONS AND REVEALS

  if (id.includes("fade") || id.includes("dissolve") ||
      id.includes("unblur") || id.includes("focus")) {
    state.opacity = segment(t, 0, 0.12) *
      (1 - segment(t, 0.9, 1));
    state.blur = mix(12, 0, entry);
  }

  if (id.includes("blur") || id.includes("rack-focus") ||
      id.includes("soft-focus")) {
    state.blur += mix(10, 0, entry);
  }

  if (id.includes("slide") || id.includes("wipe") ||
      id.includes("reveal") || id.includes("barn-doors")) {
    state.maskProgress = progress;
    state.x += mix(24, 0, entry);
    state.opacity = Math.max(state.opacity, segment(t, 0, 0.08));
  }

  if (id.includes("zoom-blur") || id.includes("spin-blur")) {
    state.scale *= mix(1.25, 1, entry);
    state.rotateZ += (1 - entry) * 8;
    state.blur += (1 - entry) * 8;
    state.motionBlur = (1 - entry) * 14;
  }

  if (id.includes("spin") || id.includes("rotation") ||
      id.includes("turntable")) {
    state.rotateY += mix(0, 360, progress);
  }

  if (id.includes("flip") || id.includes("page-peel") ||
      id.includes("fold") || id.includes("origami")) {
    state.rotateY += mix(-85, 0, entry);
    state.shadow = 0.6;
  }

  if (id.includes("split") || id.includes("shutter") ||
      id.includes("domino") || id.includes("tile")) {
    state.splitProgress = Math.sin(t * Math.PI);
    state.splitGap = state.splitProgress * 28;
  }

  // PARTICLES AND LIGHT

  if (id.includes("particle") || id.includes("dust") ||
      id.includes("bokeh") || id.includes("spark") ||
      id.includes("smoke") || id.includes("fog")) {
    state.particleProgress = progress;
    state.particleOpacity = Math.sin(t * Math.PI);
    state.glow = 0.3;
  }

  if (id.includes("light") || id.includes("sunbeam") ||
      id.includes("spotlight") || id.includes("sheen") ||
      id.includes("glint")) {
    state.lightSweep = Math.sin(t * Math.PI);
    state.glow = 0.55;
  }

  if (id.includes("flash") || id.includes("projector-click")) {
    state.flash = Math.max(0, 1 - Math.abs(t - 0.12) * 14);
  }

  if (id.includes("vignette")) {
    state.vignette = 0.5;
  }

  if (id.includes("letterbox") || id.includes("black-bar")) {
    state.letterbox = Math.sin(t * Math.PI) * 0.12;
  }

  if (id.includes("glitch") || id.includes("rgb") ||
      id.includes("vhs") || id.includes("chromatic")) {
    state.x += Math.sin(frame * 1.7) * 2;
    state.motionBlur = 2;
  }

  if (id.includes("grain") || id.includes("vintage") ||
      id.includes("film")) {
    state.opacity *= 0.98 + Math.sin(frame * 0.3) * 0.02;
  }

  if (id.includes("shatter") || id.includes("exploded")) {
    state.splitProgress = progress;
    state.splitGap = progress * 45;
    state.rotateZ += progress * 3;
  }

  if (id.includes("ripple") || id.includes("wave") ||
      id.includes("liquid")) {
    state.y += Math.sin(frame * 0.08) * 3;
    state.scale *= 1 + Math.sin(frame * 0.08) * 0.008;
  }

  if (id.includes("color") || id.includes("duotone") ||
      id.includes("splash")) {
    state.colorShift = Math.sin(t * Math.PI);
  }

  if (id.includes("polaroid") || id.includes("drop")) {
    state.y = mix(-70, 0, entry);
    state.rotateZ = mix(-8, 0, entry);
    state.shadow = 0.7;
  }

  // GENERAL ENTRY AND EXIT

  if (id !== "none" && !id.includes("loop") &&
      !id.includes("micro-panning")) {
    state.opacity *= segment(t, 0, 0.04) *
      (1 - segment(t, 0.97, 1));
  }

  state.scale *= 1 + beat * 0.012;
  state.shadow = Math.max(state.shadow, 0.15);

  if (sequenceIndex > 0 && id.includes("match-cut")) {
    state.scale = mix(1.12, 1, entry);
  }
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
