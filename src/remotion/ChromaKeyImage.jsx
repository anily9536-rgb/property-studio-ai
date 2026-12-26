
import React, { useEffect, useMemo, useRef } from "react";
import {
  delayRender,
  continueRender,
  cancelRender
} from "remotion";

export function ChromaKeyImage({
  src,
  enabled = false,
  color = "#00ff00",
  tolerance = 35,
  softness = 10,
  style = {}
}) {
  const canvasRef = useRef(null);

  const renderHandle = useMemo(
    () => delayRender("Processing chroma key image"),
    [src, enabled, color, tolerance, softness]
  );

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;

    if (!canvas || !src || !enabled) {
      if (!cancelled) continueRender(renderHandle);
      return;
    }

    const img = new window.Image();

    img.onload = () => {
      if (cancelled) return;

      try {
        const width = img.naturalWidth;
        const height = img.naturalHeight;

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d", {
          willReadFrequently: true
        });

        ctx.drawImage(img, 0, 0, width, height);

        const imageData = ctx.getImageData(
          0, 0, width, height
        );

        const pixels = imageData.data;

        const hex = String(color || "#00ff00")
          .replace("#", "");

        const key = hex.length === 6
          ? [
              parseInt(hex.slice(0, 2), 16),
              parseInt(hex.slice(2, 4), 16),
              parseInt(hex.slice(4, 6), 16)
            ]
          : [0, 255, 0];

        const threshold = Math.max(
          0,
          Math.min(100, Number(tolerance) || 0)
        ) * 4.41;

        const edge = Math.max(
          1,
          Math.min(100, Number(softness) || 0) * 4.41
        );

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
            const progress =
              (distance - threshold) / edge;

            const smooth =
              progress * progress * (3 - 2 * progress);

            pixels[i + 3] = Math.round(
              pixels[i + 3] * smooth
            );
          }
        }

        ctx.putImageData(imageData, 0, 0);
        continueRender(renderHandle);
      } catch (error) {
        cancelRender(renderHandle, error);
      }
    };

    img.onerror = () => {
      if (!cancelled) {
        cancelRender(
          renderHandle,
          new Error("Chroma key image could not be loaded")
        );
      }
    };

    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, enabled, color, tolerance, softness, renderHandle]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
        ...style
      }}
    />
  );
}
