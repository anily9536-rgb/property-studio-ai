import React, { Component } from "react";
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

// Preview error ko poore editor ko crash karne se rokta hai.
class PreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Preview rendering error:", error);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          width: "100%",
          aspectRatio: "9 / 16",
          background: "#11111d",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          textAlign: "center",
          borderRadius: 14
        }}>
          <div style={{ fontSize: 42 }}>⚠️</div>
          <h3>Preview render error</h3>
          <p style={{ color: "#aaa" }}>
            Photo ya video file load nahi ho pa rahi.
            Media dobara upload karke try karein.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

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

    return Boolean(item?.url) && end > start;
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
  beatData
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
        <Audio
          src={audioUrl}
          volume={Math.max(0, Math.min(1, Number(volume ?? 0.8))}
        />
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
              beatData={beatData}
              sequenceStartSeconds={index * PHOTO_SECONDS}
            />
          </Series.Sequence>
        ))}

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
    const start = Number(item.start ?? 0);
    const end = Number(item.end ?? 0);

    return total + Math.max(
      1,
      Math.ceil((end - start) * FPS)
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

  const mediaKey = [
    ...photoList.map((item) => item.id || item.url),
    ...videoList.map((item) => item.id || item.url)
  ].join("|");

  const beatKey = beatData?.beats?.length
    ? `${beatData.bpm}-${beatData.beatCount}`
    : "no-beats";

  const resetKey = [
    aspect,
    mediaKey,
    audioUrl,
    presetId,
    beatKey
  ].join("::");

  return (
    <div className="remotion-preview">
      <PreviewErrorBoundary resetKey={resetKey}>
        <Player
          key={resetKey}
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
          allowAudioPlayback
          initiallyMuted={false}
          style={{
            width: "100%",
            aspectRatio: `${canvas.width} / ${canvas.height}`,
            borderRadius: 14,
            overflow: "hidden"
          }}
        />
      </PreviewErrorBoundary>
    </div>
  );
}
