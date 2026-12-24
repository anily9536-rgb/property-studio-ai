
import React from "react";
import { Composition } from "remotion";
import { WeddingFilm } from "./WeddingFilm.jsx";

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="WeddingFilm"
        component={WeddingFilm}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          photo: null,
          title: "Forever Together",
          subtitle: "A beautiful love story",
          presetId: "romantic-cinematic"
        }}
      />
    </>
  );
}
