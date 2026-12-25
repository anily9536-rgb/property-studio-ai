
// PROPERTY STUDIO AI — 3D PHOTO SPLIT & REASSEMBLE ENGINE

const clamp = (v, min = 0, max = 1) =>
  Math.max(min, Math.min(max, Number(v) || 0));

const mix = (a, b, t) => a + (b - a) * t;

const smooth = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

const ease = (t, a, b) =>
  smooth((t - a) / Math.max(0.0001, b - a));

export const PHOTO_SPLIT_PRESETS = [
  { id: "split-3-vertical", label: "3 Vertical Panels" },
  { id: "split-3-horizontal", label: "3 Horizontal Panels" },
  { id: "split-3d-panels", label: "3D Floating Panels" },
  { id: "split-exchange", label: "Panel Position Exchange" },
  { id: "split-explode", label: "Panel Explosion" },
  { id: "split-reassemble", label: "Cinematic Reassemble" },
];

const PANEL_LAYOUTS = {
  "split-3-vertical": [
    { x: -33.333, y: 0, width: 33.333, height: 100, clip: "inset(0 0 0 0)" },
    { x: 0, y: 0, width: 33.334, height: 100, clip: "inset(0 0 0 0)" },
    { x: 33.333, y: 0, width: 33.333, height: 100, clip: "inset(0 0 0 0)" },
  ],
  "split-3-horizontal": [
    { x: 0, y: -33.333, width: 100, height: 33.333, clip: "inset(0 0 0 0)" },
    { x: 0, y: 0, width: 100, height: 33.334, clip: "inset(0 0 0 0)" },
    { x: 0, y: 33.333, width: 100, height: 33.333, clip: "inset(0 0 0 0)" },
  ],
};

export function getPhotoSplitState({
  effect = "split-3-vertical",
  frame = 0,
  durationInFrames = 120,
  intensity = 1,
  beatPulse = 0,
} = {}) {
  const t = clamp(frame / Math.max(1, durationInFrames - 1));
  const power = clamp(intensity, 0, 2);
  const beat = clamp(beatPulse);

  const split = ease(t, 0.2, 0.42);
  const exchange = ease(t, 0.42, 0.58);
  const reassemble = ease(t, 0.62, 0.82);
  const explode = ease(t, 0.25, 0.65);

  const horizontal = effect === "split-3-horizontal";
  const layout = horizontal
    ? PANEL_LAYOUTS["split-3-horizontal"]
    : PANEL_LAYOUTS["split-3-vertical"];

  const panels = layout.map((panel, index) => {
    const side = index - 1;

    let x = 0;
    let y = 0;
    let rotateX = 0;
    let rotateY = 0;
    let rotateZ = 0;
    let scale = 1;
    let opacity = 1;
    let z = 0;

    if (
      effect === "split-3-vertical" ||
      effect === "split-3-horizontal" ||
      effect === "split-3d-panels" ||
      effect === "split-exchange" ||
      effect === "split-reassemble"
    ) {
      const separation = split * (1 - reassemble);

      if (horizontal) {
        y = side * separation * 24 * power;
      } else {
        x = side * separation * 24 * power;
      }

      if (effect === "split-3d-panels") {
        rotateY = side * separation * 22 * power;
        rotateX = side * separation * -8 * power;
        z = (1 - Math.abs(side)) * 30 + beat * 15;
      }

      if (effect === "split-exchange") {
        const destinations = [1, 2, 0];
        const destination = destinations[index];
        const target = layout[destination];

        const targetOffset = destination - index;
        if (horizontal) {
          y += targetOffset * 33.333 * exchange;
        } else {
          x += targetOffset * 33.333 * exchange;
        }

        rotateY = side * Math.sin(exchange * Math.PI) * 16 * power;
      }

      rotateZ = side * separation * 4 * power;
    }

    if (effect === "split-explode") {
      x = side * explode * 75 * power;
      y = Math.sin(index * 2 + t * 10) * explode * 35 * power;
      rotateX = side * explode * 25 * power;
      rotateY = side * explode * 35 * power;
      rotateZ = side * explode * 18 * power;
      z = explode * (index + 1) * 45 * power;
      scale = 1 - explode * 0.12;
      opacity = 1 - explode * 0.45;
    }

    if (effect === "split-reassemble") {
      const separation = split * (1 - reassemble);
      scale = 1 + separation * 0.05;
      opacity = 1;
    }

    return {
      id: index,
      x,
      y,
      width: panel.width,
      height: panel.height,
      rotateX,
      rotateY,
      rotateZ,
      scale,
      z,
      opacity,
      clip: panel.clip,
      transform: [
        `translate3d(${x}%, ${y}%, ${z}px)`,
        `rotateX(${rotateX}deg)`,
        `rotateY(${rotateY}deg)`,
        `rotateZ(${rotateZ}deg)`,
        `scale(${scale})`,
      ].join(" "),
    };
  });

  return {
    effect,
    progress: t,
    splitProgress: split * (1 - reassemble),
    exchangeProgress: exchange,
    reassembleProgress: reassemble,
    perspective: 1000,
    panels,
    isSplit: split > 0.05 && reassemble < 0.95,
    isReassembled: reassemble >= 0.95,
  };
}

export function getPhotoPanelStyle(panel = {}) {
  return {
    position: "absolute",
    left: `${panel.id === 0 ? 0 : panel.id === 1 ? 33.333 : 66.666}%`,
    top: 0,
    width: `${panel.width}%`,
    height: `${panel.height}%`,
    overflow: "hidden",
    opacity: clamp(panel.opacity ?? 1),
    transform: panel.transform || "none",
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
    willChange: "transform, opacity",
    clipPath: panel.clip || "none",
  };
}
