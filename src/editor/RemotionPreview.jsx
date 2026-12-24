
import React from "react";
import { Player } from "@remotion/player";
import { AbsoluteFill, Audio, Series } from "remotion";
import { WeddingFilm } from "../remotion/WeddingFilm.jsx";

const FPS = 30;
const PHOTO_SECONDS = 4;

const CANVAS_SIZES = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
  "4:5": { width: 1080, height: 1350 }
};

function MultiAssetFilm({
  photos = [],
  photo = "",
  title,
  subtitle,
  presetId,
  audioUrl,
  volume,
  videoAsset
}) {
  const photoList = photos.length
    ? photos
    : photo
      ? [{ id: "single-photo", url: photo }]
      : [];

  const videoAvailable =
    Boolean(videoAsset?.url) &&
    Number(videoAsset?.end) > Number(videoAsset?.start);

  const videoDuration = videoAvailable
    ? Math.max(
        1,
        Math.ceil(
          (Number(videoAsset.end) - Number(videoAsset.start)) * FPS
        )
      )
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090914" }}>
      {audioUrl ? (
        <Audio src={audioUrl} volume={volume} />
      ) : null}

      <Series>
        {photoList.map((item, index) => (
          <Series.Sequence
            key={item.id || `photo-${index}`}
            durationInFrames={PHOTO_SECONDS * FPS}
          >
            <WeddingFilm
              photo={item.url}
              title={title}
              subtitle={subtitle}
              presetId={presetId}
            />
          </Series.Sequence>
        ))}

        {videoAvailable && (
          <Series.Sequence durationInFrames={videoDuration}>
            <WeddingFilm
              videoUrl={videoAsset.url}
              trimStartSeconds={Number(videoAsset.start)}
              trimEndSeconds={Number(videoAsset.end)}
              title={title}
              subtitle={subtitle}
              presetId={presetId}
            />
          </Series.Sequence>
        )}

        {!photoList.length && !videoAvailable && (
          <Series.Sequence durationInFrames={10 * FPS}>
            <WeddingFilm
              photo=""
              title={title}
              subtitle={subtitle}
              presetId={presetId}
            />
          </Series.Sequence>
        )}
      </Series>
    </AbsoluteFill>
  );
}

export function RemotionPreview({
  photo,
  photos = [],
  title,
  subtitle,
  presetId,
  durationSeconds = 10,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  videoAsset = null
}) {
  const photoList = photos.length
    ? photos
    : photo
      ? [{ id: "single-photo", url: photo }]
      : [];

  const videoAvailable =
    Boolean(videoAsset?.url) &&
    Number(videoAsset?.end) > Number(videoAsset?.start);

  const videoDuration = videoAvailable
    ? Math.max(
        1,
        Math.ceil(
          (Number(videoAsset.end) - Number(videoAsset.start)) * FPS
        )
      )
    : 0;

  const totalFrames =
    photoList.length * PHOTO_SECONDS * FPS +
    videoDuration ||
    Math.max(1, Math.ceil((Number(durationSeconds) || 10) * FPS));

  const safeDuration = Math.max(
    1,
    Math.min(18000, totalFrames)
  );

  const canvas =
    CANVAS_SIZES[aspect] || CANVAS_SIZES["9:16"];

  return (
    <div className="remotion-preview">
      <Player
        key={`${aspect}-${photoList.length}-${videoAsset?.url || "no-video"}`}
        component={MultiAssetFilm}
        inputProps={{
          photos: photoList,
          photo,
          title,
          subtitle,
          presetId,
          audioUrl,
          volume,
          videoAsset
        }}
        durationInFrames={safeDuration}
        compositionWidth={canvas.width}
        compositionHeight={canvas.height}
        fps={FPS}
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
