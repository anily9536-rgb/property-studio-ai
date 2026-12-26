
import React, { useCallback, useRef } from "react";
import { Video } from "@remotion/media";
import { AbsoluteFill, useVideoConfig } from "remotion";

export function ChromaKeyVideo({
  src,
  color = "#00ff00",
  tolerance = 35,
  softness = 10,
  trimBefore = 0,
  durationInFrames,
  playbackRate = 1,
style = {}
}) {
  const canvasRef = useRef(null);
  const { width, height } = useVideoConfig();

  const processFrame = useCallback((frame) => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true
    });

    if (!ctx) return;

    const sw = frame.displayWidth || frame.videoWidth || frame.width;
    const sh = frame.displayHeight || frame.videoHeight || frame.height;

    if (!sw || !sh) return;

    const scale = Math.max(width / sw, height / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (width - dw) / 2;
    const dy = (height - dh) / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(frame, dx, dy, dw, dh);

    const image = ctx.getImageData(0, 0, width, height);
    const pixels = image.data;

    const hex = String(color).replace("#", "");
    const key = hex.length === 6
      ? [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16)
        ]
      : [0, 255, 0];

    const threshold = Math.max(0, Math.min(100, Number(tolerance))) * 4.41;
    const edge = Math.max(1, Math.min(100, Number(softness))) * 4.41;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      const dr = r - key[0];
      const dg = g - key[1];
      const db = b - key[2];

      const distance = Math.sqrt(
        dr * dr + dg * dg + db * db
      );

      if (distance <= threshold) {
        pixels[i + 3] = 0;
      } else if (distance < threshold + edge) {
        const p = (distance - threshold) / edge;
        const smooth = p * p * (3 - 2 * p);
        pixels[i + 3] = Math.round(pixels[i + 3] * smooth);
      }
    }

    ctx.putImageData(image, 0, 0);
  }, [width, height, color, tolerance, softness]);

  return (
    <AbsoluteFill>
      <Video
        src={src}
        trimBefore={trimBefore}
        durationInFrames={durationInFrames}
        playbackRate={playbackRate}
        muted
        onVideoFrame={processFrame}
        style={{
          width: "100%",
          height: "100%",
          opacity: 0
        }}
      />

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
                style={{
          ...style,
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%"
        }}
      />
    </AbsoluteFill>
  );
}
