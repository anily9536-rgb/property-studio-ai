
import React from "react";
import { Player } from "@remotion/player";
import { WeddingFilm } from "../remotion/WeddingFilm.jsx";

const CANVAS_SIZES = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
  "4:5": { width: 1080, height: 1350 }
};

export function RemotionPreview({
  photo,
  title,
  subtitle,
  presetId,
  durationSeconds = 10,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8
}) {
  const safeDuration = Math.max(
    5,
    Math.min(60, Number(durationSeconds) || 10)
  );

  const canvas = CANVAS_SIZES[aspect] || CANVAS_SIZES["9:16"];

  return (
    <div className="remotion-preview">
      <Player
        key={aspect}
        component={WeddingFilm}
        inputProps={{
          photo,
          title,
          subtitle,
          presetId,
          audioUrl,
          volume
        }}
        durationInFrames={safeDuration * 30}
        compositionWidth={canvas.width}
        compositionHeight={canvas.height}
        fps={30}
        controls
        loop
        clickToPlay
        doubleClickToFullscreen
        style={{
          width: "100%",
          aspectRatio: `${canvas.width} / ${canvas.height}`,
          borderRadius: 14,
          overflow: "hidden"
        }}
      />
    </div>
  );
}
