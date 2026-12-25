
// PROPERTY STUDIO AI — CINEMATIC PHOTO TRANSITION ENGINE

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const ease = (t, a, b) =>
  smooth((t - a) / Math.max(0.0001, b - a));

export const PHOTO_TRANSITION_PRESETS = [
  { id: "transition-fade", label: "Cinematic Fade" },
  { id: "transition-zoom-blur", label: "Zoom Blur" },
  { id: "transition-whip-pan", label: "Whip Pan" },
  { id: "transition-3d-flip", label: "3D Flip" },
  { id: "transition-morph", label: "Morph Transition" },
  { id: "transition-split-reveal", label: "Split Reveal" },
  { id: "transition-circle-reveal", label: "Circle Reveal" },
  { id: "transition-slide", label: "Dynamic Slide" },
  { id: "transition-light-flash", label: "Light Flash" },
  { id: "transition-glitch", label: "Digital Glitch" },
];

export function getPhotoTransitionState({
  effect = "transition-fade",
  frame = 0,
  durationInFrames = 30,
  intensity = 1,
  direction = "left",
  beatPulse = 0,
} = {}) {
  const t = clamp(frame / Math.max(1, durationInFrames - 1));
  const power = clamp(intensity, 0, 2);
  const beat = clamp(beatPulse);

  const enter = ease(t, 0, 0.55);
  const exit = 1 - ease(t, 0.45, 1);

  const state = {
    progress: t,
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    blur: 0,
    brightness: 1,
    contrast: 1,
    clipPath: "inset(0% 0% 0% 0%)",
    skewX: 0,
    perspective: 1200,
    flash: 0,
    glitchX: 0,
    glitchY: 0,
  };

  switch (effect) {
    case "transition-fade": {
      state.opacity = enter;
      state.scale = mix(1.06, 1, enter);
      break;
    }

    case "transition-zoom-blur": {
      state.scale = mix(1.65, 1, enter);
      state.blur = mix(24, 0, enter) + (1 - exit) * 10;
      state.opacity = enter;
      break;
    }

    case "transition-whip-pan": {
      const sign = direction === "right" ? -1 : 1;
      state.x = mix(sign * 120, 0, enter);
      state.skewX = mix(sign * -18, 0, enter);
      state.blur = (1 - enter) * 22 + beat * 5;
      state.opacity = enter;
      break;
    }

    case "transition-3d-flip": {
      state.perspective = 750;
      state.rotateY = mix(90, 0, enter);
      state.scale = mix(0.8, 1, enter);
      state.opacity = enter;
      state.blur = (1 - enter) * 8;
      break;
    }

    case "transition-morph": {
      state.scale = mix(0.7, 1, enter);
      state.rotateZ = mix(-8, 0, enter);
      state.blur = mix(18, 0, enter);
      state.opacity = enter;
      state.clipPath = `inset(${mix(18, 0, enter)}% ${mix(18, 0, enter)}% ${mix(18, 0, enter)}% ${mix(18, 0, enter)}% round ${mix(35, 0, enter)}px)`;
      break;
    }

    case "transition-split-reveal": {
      const reveal = enter * 50;
      state.clipPath = `inset(0% ${50 - reveal}% 0% ${50 - reveal}%)`;
      state.scale = mix(1.12, 1, enter);
      state.opacity = enter;
      break;
    }

    case "transition-circle-reveal": {
      const radius = mix(0, 150, enter);
      state.clipPath = `circle(${radius}% at 50% 50%)`;
      state.opacity = 1;
      break;
    }

    case "transition-slide": {
      const sign = direction === "right" ? -1 : 1;
      state.x = mix(sign * 110, 0, enter);
      state.scale = mix(0.94, 1, enter);
      state.opacity = enter;
      break;
    }

    case "transition-light-flash": {
      state.opacity = enter;
      state.brightness = 1 + Math.sin(t * Math.PI) * 2.5 * power;
      state.flash = Math.pow(Math.sin(t * Math.PI), 8) * power;
      state.scale = mix(1.08, 1, enter);
      break;
    }

    case "transition-glitch": {
      const active = t < 0.45 ? 1 : 1 - ease(t, 0.45, 0.7);
      state.glitchX = Math.sin(frame * 2.7) * 12 * active * power;
      state.glitchY = Math.cos(frame * 3.1) * 5 * active * power;
      state.skewX = Math.sin(frame * 1.8) * 7 * active * power;
      state.blur = active * 2;
      state.clipPath = active > 0.1
        ? `inset(${Math.abs(Math.sin(frame)) * 8}% 0 ${Math.abs(Math.cos(frame)) * 8}% 0)`
        : "inset(0% 0% 0% 0%)";
      state.opacity = enter;
      break;
    }

    default:
      break;
  }

  return state;
}

export function getPhotoTransitionTransform(state = {}) {
  return [
    `perspective(${state.perspective || 1200}px)`,
    `translate3d(${state.x || 0}%, ${state.y || 0}%, 0)`,
    `rotateX(${state.rotateX || 0}deg)`,
    `rotateY(${state.rotateY || 0}deg)`,
    `rotateZ(${state.rotateZ || 0}deg)`,
    `skewX(${state.skewX || 0}deg)`,
    `scale(${state.scale || 1})`,
  ].join(" ");
}

export function getPhotoTransitionStyle(state = {}) {
  return {
    opacity: clamp(state.opacity ?? 1),
    transform: getPhotoTransitionTransform(state),
    filter: [
      `blur(${Math.max(0, state.blur || 0)}px)`,
      `brightness(${Math.max(0, state.brightness || 1)})`,
      `contrast(${Math.max(0, state.contrast || 1)})`,
    ].join(" "),
    clipPath: state.clipPath || "none",
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
    willChange: "transform, opacity, filter, clip-path",
  };
}
