
// PROPERTY STUDIO AI — 3D CAMERA MOVEMENT ENGINE

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const ease = (t, start, end) =>
  smooth((t - start) / Math.max(0.0001, end - start));

export const CAMERA_PRESETS = [
  { id: "camera-zoom", label: "Cinematic Zoom" },
  { id: "camera-pan", label: "Camera Pan" },
  { id: "camera-tilt", label: "Camera Tilt" },
  { id: "camera-dolly", label: "Dolly In / Out" },
  { id: "camera-orbit", label: "3D Orbit" },
  { id: "camera-crane", label: "Crane Up / Down" },
  { id: "camera-handheld", label: "Handheld Camera" },
  { id: "camera-combined", label: "Cinematic Combined" }
];

export function getCameraState({
  effect = "none",
  frame = 0,
  durationInFrames = 120,
  intensity = 1,
  beatPulse = 0,
} = {}) {
  const t = clamp(frame / Math.max(1, durationInFrames - 1));
  const power = clamp(intensity, 0, 2);
  const beat = clamp(beatPulse);

  const state = {
    x: 0,
    y: 0,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    perspective: 1200,
    translateZ: 0,
    blur: 0,
  };

  switch (effect) {
    case "camera-zoom": {
      state.scale = mix(1, 1.5, ease(t, 0, 1));
      break;
    }

    case "camera-pan": {
      state.x = mix(-12, 12, ease(t, 0, 1)) * power;
      break;
    }

    case "camera-tilt": {
      state.rotateZ = mix(-5, 5, ease(t, 0, 1)) * power;
      break;
    }

    case "camera-dolly": {
      state.translateZ = mix(-250, 180, ease(t, 0, 1)) * power;
      state.perspective = 900;
      break;
    }

    case "camera-orbit": {
      state.rotateY = Math.sin(t * Math.PI * 2) * 24 * power;
      state.rotateX = Math.cos(t * Math.PI * 2) * 9 * power;
      state.perspective = 850;
      break;
    }

    case "camera-crane": {
      state.y = mix(24, -24, ease(t, 0, 1)) * power;
      state.scale = mix(1.15, 1, t);
      break;
    }

    case "camera-handheld": {
      state.x = Math.sin(frame * 0.17) * 2.5 * power;
      state.y = Math.cos(frame * 0.13) * 2 * power;
      state.rotateZ = Math.sin(frame * 0.11) * 0.8 * power;
      break;
    }

    case "camera-combined": {
      state.scale = 1 + ease(t, 0, 1) * 0.22 + beat * 0.025;
      state.x = Math.sin(t * Math.PI * 2) * 9 * power;
      state.y = Math.cos(t * Math.PI * 2) * 5 * power;
      state.rotateY = Math.sin(t * Math.PI * 2) * 12 * power;
      state.rotateZ = Math.sin(t * Math.PI * 4) * 1.5 * power;
      state.perspective = 950;
      break;
    }

    default:
      break;
  }

  return state;
}

export function getCameraTransform(state = {}) {
  return [
    `perspective(${state.perspective || 1200}px)`,
    `translate3d(${state.x || 0}%, ${state.y || 0}%, ${state.translateZ || 0}px)`,
    `rotateX(${state.rotateX || 0}deg)`,
    `rotateY(${state.rotateY || 0}deg)`,
    `rotateZ(${state.rotateZ || 0}deg)`,
    `scale(${state.scale || 1})`,
  ].join(" ");
}
