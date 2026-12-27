
import React, { useRef, useState } from "react";

function readFrame(video, canvas, context) {
  const width = 64;
  const height = 36;

  canvas.width = width;
  canvas.height = height;

  context.drawImage(video, 0, 0, width, height);

  const pixels = context.getImageData(
    0, 0, width, height
  ).data;

  let brightness = 0;
  let centerX = 0;
  let centerY = 0;
  let weightTotal = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const value =
        (pixels[index] * 0.299 +
          pixels[index + 1] * 0.587 +
          pixels[index + 2] * 0.114) / 255;

      brightness += value;

      const weight = Math.abs(value - 0.5);
      centerX += x * weight;
      centerY += y * weight;
      weightTotal += weight;
    }
  }

  return {
    pixels: new Uint8Array(pixels),
    brightness: brightness / (width * height),
    centerX: weightTotal ? centerX / weightTotal : 32,
    centerY: weightTotal ? centerY / weightTotal : 18
  };
}

function frameDifference(first, second) {
  if (!first || !second) return 0;

  let total = 0;
  const step = 4;

  for (let i = 0; i < first.length; i += step) {
    total += Math.abs(first[i] - second[i]) / 255;
  }

  return total / (first.length / step);
}

function getMotion(frames) {
  if (frames.length < 2) return "ken-burns-in";

  const first = frames[0];
  const last = frames[frames.length - 1];

  const dx = last.centerX - first.centerX;
  const dy = last.centerY - first.centerY;

  if (Math.abs(dx) > Math.abs(dy) * 1.25) {
    return "pan-horizontal";
  }

  if (Math.abs(dy) > Math.abs(dx) * 1.25) {
    return "pan-vertical";
  }

  return "ken-burns-in";
}

export default function VideoAnimationExtractor({
  onExtract = () => {}
}) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function analyzeVideo() {
    if (!file || busy) return;

    setBusy(true);
    setStatus("Video frames analyze ho rahe hain...");
    setResult(null);

    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {
      willReadFrequently: true
    });

    try {
      if (!context) {
        throw new Error("Canvas analysis supported nahi hai.");
      }

      video.src = url;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";

      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = () =>
          reject(new Error("Video load nahi hua."));
      });

      const duration = Number(video.duration);

      if (!Number.isFinite(duration) || duration < 1) {
        throw new Error("Video duration valid nahi hai.");
      }

      const sampleCount = Math.min(
        30,
        Math.max(6, Math.ceil(duration / 2))
      );

      const frames = [];

      for (let i = 0; i < sampleCount; i++) {
        const time =
          (duration * i) / Math.max(1, sampleCount - 1);

        video.currentTime = time;

        await new Promise((resolve, reject) => {
          video.onseeked = resolve;
          video.onerror = () =>
            reject(new Error("Video frame read nahi hua."));
        });

        frames.push({
          time,
          ...readFrame(video, canvas, context)
        });

        setStatus(
          `Analyzing frames: ${i + 1}/${sampleCount}`
        );
      }

      const differences = [];

      for (let i = 1; i < frames.length; i++) {
        differences.push({
          time: frames[i].time,
          score: frameDifference(
            frames[i - 1].pixels,
            frames[i].pixels
          )
        });
      }

      const cuts = differences.filter(
        item => item.score > 0.42
      );

      const averageCutGap = cuts.length
        ? duration / (cuts.length + 1)
        : duration;

      const motion = getMotion(frames);

      const brightnessValues = frames.map(
        item => item.brightness
      );

      const brightnessRange =
        Math.max(...brightnessValues) -
        Math.min(...brightnessValues);

      const effects = {
        glow: 0,
        blur: 0,
        vignette: 0,
        flash: brightnessRange > 0.38 ? 18 : 0
      };

      const transition =
        cuts.length >= 3 ? "flash" :
        cuts.length >= 1 ? "dissolve" :
        "fade";

      const clipDuration = Math.max(
        1,
        Math.min(60, averageCutGap)
      );

      const fps = 30;
      const totalFrames = Math.round(clipDuration * fps);

      const animation = {
        version: 1,
        name: file.name.replace(/\.[^.]+$/, "") +
          " Animation",
        category: "custom",
        sourceAnalysis: "video-frame-sampling",
        duration: clipDuration,
        fps,
        motion,
        transition,
        chromaKey: {
          enabled: false,
          color: "#00ff00",
          tolerance: 35,
          softness: 10
        },
        effects,
        keyframes: [
          {
            id: "start",
            frame: 0,
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0,
            opacity: 1
          },
          {
            id: "end",
            frame: totalFrames,
            x: 0,
            y: 0,
            scale: motion === "ken-burns-in" ? 1.2 : 1.15,
            rotation: 0,
            opacity: 1
          }
        ],
        analysis: {
          sourceDuration: duration,
          sampledFrames: frames.length,
          detectedSceneChanges: cuts.length,
          brightnessRange: Number(
            brightnessRange.toFixed(3)
          )
        }
      };

      setResult(animation);
      onExtract(animation);
      setStatus(
        "Analysis complete. Animation template ready hai. Gallery mein Save karo."
      );
    } catch (error) {
      console.error("Animation analysis:", error);
      setStatus(error.message || "Video analysis failed.");
    } finally {
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  }

  return (
    <section className="asset-card">
      <h3>🎞 Upload Video → Extract Animation</h3>

      <p>
        Video se frame changes, approximate motion aur
        transition pattern analyze karke reusable template banayein.
        Original video aur audio save nahi hote.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={event => {
          setFile(event.target.files?.[0] || null);
          setResult(null);
          setStatus("");
        }}
      />

      <button
        type="button"
        className="upload-button"
        onClick={() => inputRef.current?.click()}
      >
        ＋ Select Source Video
      </button>

      {file && (
        <p>
          Selected: <strong>{file.name}</strong>
        </p>
      )}

      <button
        type="button"
        className="tool-button primary"
        disabled={!file || busy}
        onClick={analyzeVideo}
        style={{ width: "100%", marginTop: 10 }}
      >
        {busy ? "Analyzing..." : "🔍 Analyze Animation"}
      </button>

      {status && (
        <p className="muted">{status}</p>
      )}

      {result && (
        <div className="asset-card">
          <strong>Extracted Animation Template</strong>
          <p>Motion: {result.motion}</p>
          <p>Transition: {result.transition}</p>
          <p>Estimated duration: {result.duration.toFixed(1)} sec</p>
          <p>
            Scene changes detected:{" "}
            {result.analysis.detectedSceneChanges}
          </p>
          <p>
            Frames analyzed: {result.analysis.sampledFrames}
          </p>
        </div>
      )}
    </section>
  );
}
