
import React from "react";
import { Player } from "@remotion/player";
import { WeddingFilm } from "../remotion/WeddingFilm.jsx";

export function RemotionPreview({
  photo,
  title,
  subtitle,
  presetId
}) {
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
        durationInFrames={300}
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
