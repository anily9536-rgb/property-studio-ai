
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

function getValidVideos(videoAsset, videos) {
  const source = Array.isArray(videos)
    ? videos
    : Array.isArray(videoAsset)
      ? videoAsset
      : videoAsset?.url
        ? [videoAsset]
        : [];

  return source.filter((item) => {
    const start = Number(item.start ?? 0);
    const end = Number(item.end ?? 0);

    return item?.url && end > start;
  });
}

function MultiAssetFilm({
  photos = [],
  photo = "",
  videos = [],
  videoAsset = null,
  title,
  subtitle,
  presetId,
  audioUrl,
  volume,
  beatData = null
}) {
  const photoList = photos.length
    ? photos
    : photo
      ? [{ id: "single-photo", url: photo }]
      : [];

  const videoList = getValidVideos(videoAsset, videos);

  let videoTimelineOffset = photoList.length * PHOTO_SECONDS;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090914" }}>
      {audioUrl ? (
        <Audio src={audioUrl} volume={volume} />
      ) : null}

      <Series>
        {photoList.map((item, index) => {
          const photoOffset = index * PHOTO_SECONDS;

          return (
            <Series.Sequence
              key={item.id || `photo-${index}`}
              durationInFrames={PHOTO_SECONDS * FPS}
            >
              <WeddingFilm
                photo={item.url}
                title={title}
                subtitle={subtitle}
                presetId={presetId}
                beatData={beatData}
                sequenceStartSeconds={photoOffset}
              />
            </Series.Sequence>
          );
        })}

        {videoList.map((item, index) => {
          const start = Number(item.start ?? 0);
          const end = Number(item.end ?? 0);

          const frames = Math.max(
            1,
            Math.ceil((end - start) * FPS)
          );

          const currentOffset = videoTimelineOffset;

          videoTimelineOffset += end - start;

          return (
            <Series.Sequence
              key={item.id || `video-${index}`}
              durationInFrames={frames}
            >
              <WeddingFilm
                videoUrl={item.url}
                trimStartSeconds={start}
                trimEndSeconds={end}
                title={title}
                subtitle={subtitle}
                presetId={presetId}
                beatData={beatData}
                sequenceStartSeconds={currentOffset}
              />
            </Series.Sequence>
          );
        })}

        {!photoList.length && !videoList.length && (
          <Series.Sequence durationInFrames={10 * FPS}>
            <WeddingFilm
              photo=""
              title={title}
              subtitle={subtitle}
              presetId={presetId}
              beatData={beatData}
              sequenceStartSeconds={0}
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
  videos = [],
  title,
  subtitle,
  presetId,
  durationSeconds = 10,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  videoAsset = null,
  beatData = null
}) {
  const photoList = photos.length
    ? photos
    : photo
      ? [{ id: "single-photo", url: photo }]
      : [];

  const videoList = getValidVideos(videoAsset, videos);

  const photoFrames =
    photoList.length * PHOTO_SECONDS * FPS;

  const videoFrames = videoList.reduce((total, item) => {
    return total + Math.max(
      1,
      Math.ceil(
        (Number(item.end) - Number(item.start)) * FPS
      )
    );
  }, 0);

  const totalFrames =
    photoFrames + videoFrames ||
    Math.max(
      1,
      Math.ceil((Number(durationSeconds) || 10) * FPS)
    );

  const safeDuration = Math.max(
    1,
    Math.min(18000, totalFrames)
  );

  const canvas =
    CANVAS_SIZES[aspect] || CANVAS_SIZES["9:16"];

  const videoKey = videoList
    .map((item) => item.id || item.url)
    .join("|");

  const beatKey = beatData?.beats?.length
    ? `${beatData.bpm}-${beatData.beatCount}`
    : "no-beats";

  return (
    <div className="remotion-preview">
      <Player
        key={`${aspect}-${photoList.length}-${videoKey}-${beatKey}`}
        component={MultiAssetFilm}
        inputProps={{
          photos: photoList,
          photo,
          videos: videoList,
          title,
          subtitle,
          presetId,
          audioUrl,
          volume,
          beatData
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
