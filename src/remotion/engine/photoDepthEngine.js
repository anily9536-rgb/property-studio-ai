
// PROPERTY STUDIO AI — PHOTO DEPTH & 3D PARALLAX ENGINE

const clamp = (value, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(value) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

export const PHOTO_DEPTH_PRESETS = [
  { id: "depth-none", label: "Original Photo" },
  { id: "depth-parallax", label: "3D Parallax" },
  { id: "depth-zoom", label: "Depth Zoom" },
  { id: "depth-orbit", label: "3D Depth Orbit" },
  { id: "depth-foreground", label: "Foreground Pop-Out" },
  { id: "depth-background", label: "Background Drift" },
  { id: "depth-cinematic", label: "Cinematic Depth" },
];

export function getPhotoDepthState({
  effect = "depth-none",
  frame = 0,
  durationInFrames = 120,
  intensity = 1,
  mouseX = 0,
  mouseY = 0,
  beatPulse = 0,
} = {}) {
  const t = clamp(frame / Math.max(1, durationInFrames - 1));
  const power = clamp(intensity, 0, 2);
  const beat = clamp(beatPulse);

  const waveX = Math.sin(t * Math.PI * 2);
  const waveY = Math.cos(t * Math.PI * 2);

  const state = {
    foreground: {
      x: 0,
      y: 0,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      z: 0,
      blur: 0,
    },
    background: {
      x: 0,
      y: 0,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      z: 0,
      blur: 0,
    },
    perspective: 1200,
    depthEnabled: false,
  };

  switch (effect) {
    case "depth-parallax": {
      state.depthEnabled = true;
      state.perspective = 1000;

      state.foreground.x = mouseX * 14 * power + waveX * 5 * power;
      state.foreground.y = mouseY * 14 * power + waveY * 4 * power;
      state.foreground.z = 90 * power;

      state.background.x = -mouseX * 9 * power - waveX * 3 * power;
      state.background.y = -mouseY * 9 * power - waveY * 3 * power;
      state.background.z = -100 * power;
      state.background.scale = 1.12;

      break;
    }

    case "depth-zoom": {
      state.depthEnabled = true;
      state.perspective = 950;

      const zoom = smooth(t);

      state.foreground.scale = mix(1, 1.35, zoom);
      state.foreground.z = mix(0, 130, zoom) * power;

      state.background.scale = mix(1.08, 1.3, zoom);
      state.background.z = -100 * power;
      state.background.blur = mix(0, 3, zoom);

      break;
    }

    case "depth-orbit": {
      state.depthEnabled = true;
      state.perspective = 850;

      state.foreground.rotateY = waveX * 18 * power;
      state.foreground.rotateX = waveY * 8 * power;
      state.foreground.z = 100 * power;

      state.background.rotateY = -waveX * 8 * power;
      state.background.rotateX = -waveY * 4 * power;
      state.background.z = -120 * power;
      state.background.scale = 1.15;

      break;
    }

    case "depth-foreground": {
      state.depthEnabled = true;
      state.perspective = 1000;

      const pop = Math.sin(t * Math.PI);

      state.foreground.scale = 1 + pop * 0.22 * power;
      state.foreground.z = pop * 180 * power;
      state.foreground.rotateY = waveX * 4 * power;

      state.background.scale = 1.08;
      state.background.z = -120 * power;
      state.background.blur = 2;

      break;
    }

    case "depth-background": {
      state.depthEnabled = true;
      state.perspective = 1100;

      state.foreground.z = 80 * power;
      state.foreground.scale = 1.04;

      state.background.x = waveX * 16 * power;
      state.background.y = waveY * 10 * power;
      state.background.z = -140 * power;
      state.background.scale = 1.18;

      break;
    }

    case "depth-cinematic": {
      state.depthEnabled = true;
      state.perspective = 900;

      state.foreground.x = waveX * 8 * power;
      state.foreground.y = waveY * 5 * power;
      state.foreground.z = 120 * power + beat * 20;
      state.foreground.scale = 1 + beat * 0.025;

      state.background.x = -waveX * 5 * power;
      state.background.y = -waveY * 3 * power;
      state.background.z = -150 * power;
      state.background.scale = 1.2;
      state.background.blur = 2;

      break;
    }

    default:
      break;
  }

  return state;
}

export function getDepthLayerTransform(layer = {}) {
  return [
    `translate3d(${layer.x || 0}px, ${layer.y || 0}px, ${layer.z || 0}px)`,
    `rotateX(${layer.rotateX || 0}deg)`,
    `rotateY(${layer.rotateY || 0}deg)`,
    `scale(${layer.scale || 1})`,
  ].join(" ");
}

export function getDepthLayerStyle(layer = {}) {
  return {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transform: getDepthLayerTransform(layer),
    filter: layer.blur ? `blur(${layer.blur}px)` : "none",
    transformStyle: "preserve-3d",
    willChange: "transform, filter",
    backfaceVisibility: "hidden",
  };
}
