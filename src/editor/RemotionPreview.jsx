
import React from "react";
import { Player } from "@remotion/player";
import { WeddingFilm } from "../remotion/WeddingFilm.jsx";

export function RemotionPreview({
  photo,
  title,
  subtitle,
  presetId,
  durationSeconds = 10
}) {
  const safeDuration = Math.max(
    5,
    Math.min(60, Number(durationSeconds) || 10)
  );

  return (
    <div className="remotion-preview">
      <Player
        component={WeddingFilm}
        inputProps={{
          photo,
          title,
          subtitle,
          presetId
        }}
        durationInFrames={safeDuration * 30}
        compositionWidth={1080}
        compositionHeight={1920}
        fps={30}
        controls
        loop
        clickToPlay
        doubleClickToFullscreen
        style={{
          width: "100%",
          aspectRatio: "9 / 16",
          borderRadius: 14,
          overflow: "hidden"
        }}
      />
    </div>
  );
}
