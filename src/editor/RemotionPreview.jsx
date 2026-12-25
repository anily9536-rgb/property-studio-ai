
import React, { Component } from "react";
import { Player } from "@remotion/player";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate
} from "remotion";

import { WeddingFilm } from "../remotion/WeddingFilm.jsx";

const FPS = 30;

// Each photo occupies exactly 5 seconds.
const PHOTO_ENTER_FRAMES = 30;
const PHOTO_HOLD_FRAMES = 120;
const PHOTO_MOVE_FRAMES = 30;

const PHOTO_STEP_FRAMES =
  PHOTO_HOLD_FRAMES + PHOTO_MOVE_FRAMES;

const PHOTO_FULL_FRAMES =
  FPS * 5;

const FIRST_PHOTO_HOLD_FRAMES =
  PHOTO_FULL_FRAMES -
  PHOTO_ENTER_FRAMES -
  PHOTO_MOVE_FRAMES;

const CANVAS_SIZES = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
  "4:5": { width: 1080, height: 1350 }
};

// Preview uses half-resolution composition dimensions.
// Do not scale the composition contents a second time.
const PREVIEW_SCALE = 0.5;

export function getPhotoTimelineFrames(photoCount) {
  const count = Math.max(0, Number(photoCount) || 0);
  return count === 0 ? 0 : count * PHOTO_FULL_FRAMES;
}

export function getValidVideos(videoAsset, videos) {
  const source = Array.isArray(videos)
    ? videos
    : Array.isArray(videoAsset)
      ? videoAsset
      : videoAsset?.url
        ? [videoAsset]
        : [];

  return source.filter(item => {
    const start = Number(item.start ?? 0);
    const end = Number(item.end ?? 0);

    return Boolean(item?.url) &&
      Number.isFinite(start) &&
      Number.isFinite(end) &&
      end > start;
  });
}

function PreviewErrorFallback({ error }) {
  return (
    <AbsoluteFill
      style={{
        background: "#100d18",
        color: "#fff",
        padding: 24,
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        overflow: "auto"
      }}
    >
      <div style={{ fontSize: 36 }}>⚠️</div>
      <h3>Preview Error</h3>
      <pre
        style={{
          width: "100%",
          maxHeight: "65%",
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          overflow: "auto",
          color: "#ffb4b4",
          fontSize: 12,
          textAlign: "left",
          background: "#080810",
          padding: 14,
          borderRadius: 10
        }}
      >
        {error?.stack || error?.message || String(error)}
      </pre>
    </AbsoluteFill>
  );
}

class PreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    console.error("Preview rendering error:", error);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: "100%",
            aspectRatio: "9 / 16",
            background: "#100d18",
            borderRadius: 14,
            overflow: "auto"
          }}
        >
          <PreviewErrorFallback error={this.state.error} />
        </div>
      );
    }

    return this.props.children;
  }
}

/*
  CONTINUOUS PHOTO CONVEYOR

  All photos are placed side by side in one horizontal strip.
  There is no gap between adjacent photos.

  Each photo gets exactly 150 frames (5 seconds).
*/
function PhotoConveyor({
  photos,
  title,
  subtitle,
  presetId,
  beatData,
  lyrics,
  lyricsEnabled,
  lyricsOffset
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  let translateX;

  // First photo enters from the right.
  if (frame < PHOTO_ENTER_FRAMES) {
    translateX = interpolate(
      frame,
      [0, PHOTO_ENTER_FRAMES],
      [width, 0],
      {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp"
      }
    );
  } else if (frame < PHOTO_FULL_FRAMES) {
    // First photo: hold after entry, then move.
    const elapsed = frame - PHOTO_ENTER_FRAMES;

    translateX = 0;

    if (elapsed > FIRST_PHOTO_HOLD_FRAMES) {
      const moveProgress = interpolate(
        elapsed,
        [
          FIRST_PHOTO_HOLD_FRAMES,
          FIRST_PHOTO_HOLD_FRAMES + PHOTO_MOVE_FRAMES
        ],
        [0, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        }
      );

      translateX -= moveProgress * width;
    }
  } else {
    // Every following photo gets its own 5-second slot.
    const elapsedAfterFirst =
      frame - PHOTO_FULL_FRAMES;

    const completedMoves =
      1 + Math.floor(
        elapsedAfterFirst / PHOTO_FULL_FRAMES
      );

    const stepFrame =
      elapsedAfterFirst % PHOTO_FULL_FRAMES;

    translateX = -completedMoves * width;

    // Hold the photo, then move exactly one photo-width.
    if (stepFrame > PHOTO_HOLD_FRAMES) {
      const moveProgress = interpolate(
        stepFrame,
        [
          PHOTO_HOLD_FRAMES,
          PHOTO_FULL_FRAMES
        ],
        [0, 1],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        }
      );

      translateX -= moveProgress * width;
    }
  }

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        backgroundColor: "#090914"
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: photos.length * width,
          height,
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          gap: 0,
          margin: 0,
          padding: 0,
          transform: `translate3d(${translateX}px,0,0)`,
          willChange: "transform"
        }}
      >
        {photos.map((item, index) => {
          return (
            <div
              key={item.id || `photo-${index}`}
              style={{
                position: "relative",
                flex: `0 0 ${width}px`,
                width,
                minWidth: width,
                maxWidth: width,
                height,
                overflow: "hidden",
                margin: 0,
                padding: 0,
                border: 0
              }}
            >
              <Sequence
                from={index * PHOTO_FULL_FRAMES}
                durationInFrames={PHOTO_FULL_FRAMES}
              >
                <WeddingFilm
                  photo={item.url}
                  title={title}
                  subtitle={subtitle}
                  presetId={presetId}
                  beatData={beatData}
                  sequenceStartSeconds={
                    (index * PHOTO_FULL_FRAMES) / FPS
                  }
                  sequenceIndex={index}
                  lyrics={lyrics}
                  lyricsEnabled={lyricsEnabled}
                  lyricsOffset={lyricsOffset}
                />
              </Sequence>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

export function MultiAssetFilm({
  photos = [],
  videos = [],
  title,
  subtitle,
  presetId,
  audioUrl,
  volume,
  audioCropStart = 0,
  audioCropEnd = 0,
  beatData,
  lyrics = [],
  lyricsEnabled = true,
  lyricsOffset = 0
}) {
  const photoTimelineFrames =
    getPhotoTimelineFrames(photos.length);

  let videoOffsetFrames = photoTimelineFrames;

  const cropStart = Math.max(
    0,
    Number(audioCropStart) || 0
  );

  const cropEnd = Math.max(
    0,
    Number(audioCropEnd) || 0
  );

  const validCrop = cropEnd > cropStart;

  const audioDurationFrames = validCrop
    ? Math.max(
        1,
        Math.round((cropEnd - cropStart) * FPS)
      )
    : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090914",
        overflow: "hidden"
      }}
    >
      {audioUrl && (
        <Audio
          src={audioUrl}
          volume={Math.max(
            0,
            Math.min(1, Number(volume ?? 0.8))
          )}
          trimBefore={Math.round(cropStart * FPS)}
          durationInFrames={audioDurationFrames}
        />
      )}

      {/* ONE CONTINUOUS PHOTO STRIP */}
      {photos.length > 0 && (
        <PhotoConveyor
          photos={photos}
          title={title}
          subtitle={subtitle}
          presetId={presetId}
          beatData={beatData}
          lyrics={lyrics}
          lyricsEnabled={lyricsEnabled}
          lyricsOffset={lyricsOffset}
        />
      )}

      {/* VIDEOS PLAY AFTER ALL PHOTOS */}
      {videos.map((item, index) => {
        const start = Number(item.start ?? 0);
        const end = Number(item.end ?? 0);
        const duration = end - start;

        const frames = Math.max(
          1,
          Math.ceil(duration * FPS)
        );

        const currentOffset = videoOffsetFrames;
        videoOffsetFrames += frames;

        return (
          <Sequence
            key={item.id || `video-${index}`}
            from={currentOffset}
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
              sequenceStartSeconds={
                currentOffset / FPS
              }
              sequenceIndex={photos.length + index}
              lyrics={lyrics}
              lyricsEnabled={lyricsEnabled}
              lyricsOffset={lyricsOffset}
            />
          </Sequence>
        );
      })}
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
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  videoAsset = null,
  beatData = null,
  lyrics = [],
  lyricsEnabled = true,
  lyricsOffset = 0,
  audioCropStart = 0,
  audioCropEnd = 0
}) {
  const photoList = photos.length
    ? photos.filter(item => item?.url)
    : photo
      ? [{ id: "single-photo", url: photo }]
      : [];

  const videoList = getValidVideos(
    videoAsset,
    videos
  );

  const hasMedia =
    photoList.length > 0 || videoList.length > 0;

  const canvas =
    CANVAS_SIZES[aspect] || CANVAS_SIZES["9:16"];

  const previewWidth = Math.round(
    canvas.width * PREVIEW_SCALE
  );

  const previewHeight = Math.round(
    canvas.height * PREVIEW_SCALE
  );

  if (!hasMedia) {
    return (
      <div
        style={{
          width: "100%",
          aspectRatio: `${canvas.width} / ${canvas.height}`,
          minHeight: 280,
          background: "#090914",
          border: "1px solid #30243d",
          borderRadius: 14,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 12,
          color: "#aaa3b8",
          textAlign: "center",
          padding: 20,
          boxSizing: "border-box"
        }}
      >
        <div style={{ fontSize: 48 }}>＋</div>

        <strong
          style={{
            color: "#fff",
            fontSize: 17
          }}
        >
          Your Preview Is Ready
        </strong>

        <span>
          Add Photos or Videos to start editing
        </span>

        <span style={{ fontSize: 12 }}>
          Your timeline duration will appear automatically.
        </span>
      </div>
    );
  }

  const photoFrames = getPhotoTimelineFrames(
    photoList.length
  );

  const videoFrames = videoList.reduce(
    (total, item) => {
      const duration =
        Number(item.end) - Number(item.start ?? 0);

      return total +
        Math.max(1, Math.ceil(duration * FPS));
    },
    0
  );

  const safeDuration = Math.max(
    1,
    photoFrames + videoFrames
  );

  const mediaKey = [
    ...photoList.map(item => item.id || item.url),
    ...videoList.map(item => item.id || item.url)
  ].join("|");

  const resetKey = [
    aspect,
    mediaKey,
    audioUrl
  ].join("::");

  return (
    <div className="remotion-preview">
      <PreviewErrorBoundary resetKey={resetKey}>
        <Player
          key={resetKey}
          component={MultiAssetFilm}
          errorFallback={PreviewErrorFallback}
          inputProps={{
            photos: photoList,
            videos: videoList,
            title,
            subtitle,
            presetId,
            audioUrl,
            volume,
            audioCropStart,
            audioCropEnd,
            beatData,
            lyrics,
            lyricsEnabled,
            lyricsOffset
          }}
          durationInFrames={safeDuration}
          compositionWidth={previewWidth}
          compositionHeight={previewHeight}
          fps={FPS}
          controls
          loop
          clickToPlay
          doubleClickToFullscreen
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
