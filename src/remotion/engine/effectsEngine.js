
// Procedural Effects Engine for Property Studio AI
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const mix = (a, b, t) => a + (b - a) * t;
const hash = (value = "") =>
  String(value).split("").reduce(
    (h, c) => ((h * 33) ^ c.charCodeAt(0)) >>> 0,
    5381
  );

const SIZE = 200;
const variant = (seed, offset = 0) =>
  (seed * 37 + offset * 53 + Math.floor(seed / 7)) % SIZE;

export const EFFECT_FAMILY_COUNTS = Object.freeze({
  animation: 200,
  motion: 200,
  camera: 200,
  transition: 200,
  photoMovement: 200,
  speedRamp: 200,
  colorGrading: 200,
  vfx: 200
});

export function getEffectsProfile(preset = {}) {
  const seed = Math.max(
    1,
    Number(preset.presetNumber) || hash(preset.id || "studio")
  );

  const camera = variant(seed, 1);
  const motion = variant(seed, 2);
  const animation = variant(seed, 3);
  const transition = variant(seed, 4);
  const photo = variant(seed, 5);
  const speed = variant(seed, 6);
  const grade = variant(seed, 7);
  const vfx = variant(seed, 8);

  const u = n => (n % 101) / 100;

  return {
    seed,

    camera: {
      index: camera,
      pan: (u(camera * 3) - 0.5) * 150,
      tilt: (u(camera * 7) - 0.5) * 110,
      roll: (u(camera * 11) - 0.5) * 8,
      zoom: 1.04 + u(camera * 13) * 0.42,
      orbit: u(camera * 17) * Math.PI * 2,
      frequency: 0.018 + u(camera * 19) * 0.055,
      style: camera % 10
    },

    motion: {
      index: motion,
      amplitude: 8 + u(motion * 5) * 48,
      frequency: 0.025 + u(motion * 9) * 0.08,
      phase: u(motion * 13) * Math.PI * 2,
      style: motion % 12
    },

    animation: {
      index: animation,
      delay: animation % 17,
      distance: 18 + (animation % 9) * 9,
      rotation: (animation % 21 - 10) * 1.4,
      style: animation % 12
    },

    transition: {
      index: transition,
      angle: transition * 17 % 360,
      softness: 2 + transition % 18 * 2,
      style: transition % 12
    },

    photo: {
      index: photo,
      drift: 8 + photo % 19 * 3,
      zoom: 1.02 + photo % 17 * 0.025,
      rotation: (photo % 15 - 7) * 0.22,
      style: photo % 10
    },

    speedRamp: {
      index: speed,
      depth: 0.18 + speed % 17 * 0.035,
      period: 42 + speed % 29 * 2,
      style: speed % 10
    },

    colorGrade: {
      index: grade,
      contrast: 0.94 + grade % 21 * 0.012,
      saturation: 0.72 + grade % 27 * 0.025,
      brightness: 0.91 + grade % 17 * 0.012,
      sepia: grade % 9 * 0.012,
      hue: grade % 31 - 15,
      style: grade % 10
    },

    vfx: {
      index: vfx,
      intensity: 0.12 + vfx % 19 * 0.018,
      hue: vfx * 11 % 360,
      style: vfx % 12
    }
  };
}

export function getEngineMotion(p, frame, progress) {
  const c = p.camera;
  const m = p.motion;
  const ph = p.photo;

  const t = clamp(progress, 0, 1);
  const w = Math.sin(frame * c.frequency + c.orbit);
  const w2 = Math.cos(frame * m.frequency + m.phase);

  let x = mix(-c.pan / 2, c.pan / 2, t);
  let y = mix(c.tilt / 2, -c.tilt / 2, t);
  let scale = mix(1, c.zoom, t);
  let rotate = mix(-c.roll / 2, c.roll / 2, t);

  switch (c.style) {
    case 0: x += w * c.pan * 0.18; break;
    case 1: y += w * c.tilt * 0.2; break;
    case 2: rotate += w * c.roll * 0.6; break;
    case 3: scale += Math.abs(w) * 0.055; break;
    case 4:
      x += w * c.pan * 0.22;
      y += w2 * c.tilt * 0.18;
      break;
    case 5: x += Math.sin(t * Math.PI * 2) * c.pan * 0.28; break;
    case 6: y += Math.cos(t * Math.PI * 2) * c.tilt * 0.28; break;
    case 7: rotate += Math.sin(t * Math.PI * 2) * c.roll * 0.8; break;
    case 8: scale += Math.sin(t * Math.PI * 2) * 0.09; break;
    default:
      x += w * c.pan * 0.12;
      y += w2 * c.tilt * 0.12;
      rotate += w * 0.45;
  }

  switch (m.style) {
    case 0: x += w2 * m.amplitude; break;
    case 1: y += w2 * m.amplitude; break;
    case 2: scale += Math.abs(w2) * 0.08; break;
    case 3: rotate += w2 * 2.4; break;
    case 4:
      x += Math.sin(frame * m.frequency) * m.amplitude;
      y += Math.cos(frame * m.frequency) * m.amplitude * 0.55;
      break;
    case 5: x += mix(-m.amplitude, m.amplitude, t); break;
    case 6: y += mix(m.amplitude, -m.amplitude, t); break;
    case 7: scale += Math.sin(t * Math.PI * 2) * 0.12; break;
    case 8: rotate += Math.sin(t * Math.PI * 4) * 1.8; break;
    case 9: x += Math.sin(t * Math.PI) * m.amplitude * 1.5; break;
    case 10: y += Math.sin(t * Math.PI) * m.amplitude; break;
    default: scale += Math.sin(frame * m.frequency) * 0.045;
  }

  switch (ph.style) {
    case 0: scale *= mix(1, ph.zoom, t); break;
    case 1: scale *= mix(ph.zoom, 1, t); break;
    case 2: x += Math.sin(t * Math.PI) * ph.drift; break;
    case 3: y += Math.cos(t * Math.PI) * ph.drift; break;
    case 4:
      x += Math.sin(frame * 0.035) * ph.drift;
      y += Math.cos(frame * 0.029) * ph.drift * 0.6;
      break;
    case 5: rotate += Math.sin(t * Math.PI) * ph.rotation; break;
    case 6: scale += Math.sin(t * Math.PI * 3) * 0.045; break;
    case 7:
      x += mix(-ph.drift, ph.drift, t);
      y += mix(ph.drift, -ph.drift, t);
      break;
    case 8: scale += Math.abs(Math.sin(t * Math.PI * 2)) * 0.06; break;
  }

  return {
    x,
    y,
    scale: clamp(scale, 0.9, 1.85),
    rotate
  };
}

export function getEngineColorFilter(p) {
  const g = p.colorGrade;

  const contrast = g.contrast + (g.style === 0 ? 0.12 : 0);
  const saturation = g.saturation * (g.style === 1 ? 1.25 : 1);
  const brightness = g.brightness + (g.style === 2 ? 0.08 : 0);
  const sepia = g.sepia + (g.style === 3 ? 0.16 : 0);
  const hue = g.hue + (g.style === 4 ? 24 : 0);

  const extra =
    g.style === 5 ? " grayscale(.18)" :
    g.style === 6 ? " invert(.035)" :
    g.style === 7 ? " saturate(1.28)" : "";

  return `contrast(${contrast.toFixed(3)}) saturate(${saturation.toFixed(3)}) brightness(${brightness.toFixed(3)}) sepia(${sepia.toFixed(3)}) hue-rotate(${hue}deg)${extra}`;
}

export function getEngineTransitionStyle(p, progress, frame) {
  const t = clamp(progress, 0, 1);
  const e = p.transition;

  switch (e.style) {
    case 0: return { clipPath: `inset(${t * 100}% 0 0 0)` };
    case 1: return { clipPath: `inset(0 ${t * 100}% 0 0)` };
    case 2: return { clipPath: `circle(${(1 - t) * 145}% at 50% 50%)` };
    case 3:
      return {
        clipPath: `polygon(0 0,100% 0,100% ${(1-t)*100}%,0 ${(1-t)*100}%)`
      };
    case 4:
      return {
        clipPath: `polygon(0 0,${(1-t)*100}% 0,0 100%)`
      };
    case 5:
      return {
        transform: `translateX(${t*105}%) rotate(${t*e.angle/20}deg)`,
        filter: `blur(${t*e.softness}px)`
      };
    case 6:
      return {
        transform: `scale(${1+t*0.25})`,
        opacity: 1-t
      };
    case 7:
      return {
        clipPath: `ellipse(${(1-t)*80}% ${(1-t)*120}% at 50% 50%)`
      };
    case 8: return { clipPath: `inset(0 0 ${t*100}% 0)` };
    case 9:
      return {
        clipPath: `polygon(${t*100}% 0,100% 0,100% 100%,0 100%)`
      };
    case 10:
      return {
        filter: `blur(${t*e.softness*2}px)`,
        opacity: 1-t*0.35
      };
    default:
      return {
        clipPath: `circle(${(1-t)*140}% at ${50+Math.sin(frame/8)*8}% ${50+Math.cos(frame/9)*8}%)`
      };
  }
}

export function getEngineTitleStyle(p, progress, frame) {
  const a = p.animation;
  const t = clamp(progress * 1.12 - a.delay / 100, 0, 1);
  const wave = Math.sin(frame * 0.12 + a.index);

  const styles = [
    { y:(1-t)*a.distance, scale:mix(0.72,1,t) },
    { y:(1-t)*-a.distance, scale:mix(0.85,1,t) },
    { x:(1-t)*a.distance, scale:mix(0.9,1,t) },
    { x:(1-t)*-a.distance, scale:mix(0.9,1,t) },
    { rotate:(1-t)*a.rotation, scale:mix(0.8,1,t) },
    { blur:(1-t)*14, scale:mix(1.12,1,t) },
    { tracking:(1-t)*18 },
    { y:wave*a.distance*0.12, scale:mix(0.88,1,t) },
    { rotate:wave*a.rotation*0.15, scale:mix(0.7,1,t) },
    { y:(1-t)*a.distance*0.5, blur:(1-t)*8 },
    { x:Math.sin(t*Math.PI)*a.distance, scale:mix(0.8,1,t) },
    { y:Math.cos(t*Math.PI*2)*a.distance*0.12, scale:mix(0.92,1,t) }
  ][a.style];

  return { ...styles, opacity: t };
}

export function getEngineSpeedRate(p, frame, baseRate = 1) {
  const s = p.speedRamp;
  const phase = (frame % s.period) / s.period;
  let curve = 1;

  switch (s.style) {
    case 0: curve = 1+s.depth*Math.sin(phase*Math.PI*2); break;
    case 1: curve = phase<0.35 ? 1+s.depth : 1-s.depth*0.45; break;
    case 2: curve = phase<0.5 ? 1-s.depth*0.55 : 1+s.depth; break;
    case 3: curve = 1+s.depth*Math.sin(phase*Math.PI*4); break;
    case 4: curve = 1+s.depth*(1-Math.abs(phase*2-1)); break;
    case 5: curve = phase<0.2 ? 1+s.depth*1.5 : 1; break;
    case 6: curve = phase>0.72 ? 1+s.depth*1.4 : 1-s.depth*0.25; break;
    case 7: curve = 1+s.depth*Math.cos(phase*Math.PI*2); break;
    case 8: curve = phase<0.5 ? 1+s.depth*0.6 : 1-s.depth*0.3; break;
  }

  return clamp(Number(baseRate || 1) * curve, 0.35, 2.75);
}

export function getEngineVfxStyle(p, frame, beatPulse = 0) {
  const v = p.vfx;
  const alpha = v.intensity * (1 + Math.max(0, beatPulse) * 0.4);
  const angle = (frame * 0.35 + v.index * 13) % 360;

  const backgrounds = [
    `radial-gradient(circle at ${(v.index*17)%100}% ${(v.index*29)%100}%,hsla(${v.hue},100%,75%,${alpha}),transparent 48%)`,
    `linear-gradient(${angle}deg,hsla(${v.hue},90%,65%,${alpha}),transparent 42%,hsla(${(v.hue+70)%360},90%,65%,${alpha*0.65}))`,
    `repeating-linear-gradient(${angle}deg,transparent 0 22px,hsla(${v.hue},100%,80%,${alpha*0.25}) 23px 25px)`,
    `radial-gradient(ellipse at 50% 110%,hsla(${v.hue},100%,65%,${alpha}),transparent 65%)`
  ];

  return {
    background: backgrounds[v.style % backgrounds.length],
    opacity: clamp(alpha, 0, 0.72),
    mixBlendMode: v.style % 3 === 0 ? "screen" : "lighten"
  };
}
