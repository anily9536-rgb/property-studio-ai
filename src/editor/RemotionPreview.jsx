import React, { Component, useRef, useState } from "react";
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

const PHOTO_ENTER_FRAMES = 30;
const PHOTO_HOLD_FRAMES = 120;
const PHOTO_MOVE_FRAMES = 30;

const PHOTO_STEP_FRAMES =
  PHOTO_HOLD_FRAMES + PHOTO_MOVE_FRAMES;

const PHOTO_FULL_FRAMES = FPS * 5;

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

    this.state = {
      hasError: false,
      error: null
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error) {
    console.error("Preview rendering error:", error);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey) {
      this.setState({
        hasError: false,
        error: null
      });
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

  All photos are placed side by side.
  Every photo gets exactly 5 seconds.
*/

function PhotoConveyor({
  photos,
  title,
  subtitle,
  textStyle,
subtitleStyle,
  presetId,
  beatData,
  lyrics,
  lyricsEnabled,
    lyricsOffset,
  lyricStyle = {},
  customAnimation = null
}) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  let translateX;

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
    const elapsedAfterFirst =
      frame - PHOTO_FULL_FRAMES;

    const completedMoves =
      1 + Math.floor(
        elapsedAfterFirst / PHOTO_FULL_FRAMES
      );

    const stepFrame =
      elapsedAfterFirst % PHOTO_FULL_FRAMES;

    translateX = -completedMoves * width;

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
        {photos.map((item, index) => (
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
                                                textStyle={textStyle}
                subtitleStyle={subtitleStyle}
                presetId={presetId}
                beatData={beatData}
                sequenceStartSeconds={
                  (index * PHOTO_FULL_FRAMES) / FPS
                }
                sequenceIndex={index}
                lyrics={lyrics}
                lyricsEnabled={lyricsEnabled}
                lyricsOffset={lyricsOffset}
                lyricStyle={lyricStyle}
                customAnimation={customAnimation}
              />
            </Sequence>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}



export function MultiAssetFilm({
  photos = [],
  videos = [],
  title,
  subtitle,
  textStyle = {},
  subtitleStyle = {},
  presetId,
  audioUrl,
  volume,
  audioCropStart = 0,
  audioCropEnd = 0,
  beatData,
  lyrics = [],
  lyricsEnabled = true,
    lyricsOffset = 0,
  lyricStyle = {},
  customAnimation = null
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

      {photos.length > 0 && (
        <PhotoConveyor
          photos={photos}
          title={title}
          subtitle={subtitle}
          textStyle={textStyle}
subtitleStyle={subtitleStyle}
          presetId={presetId}
          beatData={beatData}
          lyrics={lyrics}
          lyricsEnabled={lyricsEnabled}
          lyricsOffset={lyricsOffset}
          lyricStyle={lyricStyle}
          customAnimation={customAnimation}
        />
      )}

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
              textStyle={textStyle}
subtitleStyle={subtitleStyle}
              presetId={presetId}
              beatData={beatData}
              sequenceStartSeconds={
                currentOffset / FPS
              }
              sequenceIndex={photos.length + index}
              lyrics={lyrics}
              lyricsEnabled={lyricsEnabled}
              lyricsOffset={lyricsOffset}
              lyricStyle={lyricStyle}
              customAnimation={customAnimation}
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
  textStyle,
subtitleStyle,
  presetId,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  videoAsset = null,
  beatData = null,
  lyrics = [],
  lyricsEnabled = true,
    lyricsOffset = 0,
  lyricStyle = {},
  audioCropStart = 0,
  audioCropEnd = 0,
  customAnimation = null,
  playerRef = null,
  onFrameUpdate = () => {},
  onTransformChange = () => {}
}) {
  const gestureRef = useRef(new Map());
  const gestureStartRef = useRef(null);
  const [gestureTransform, setGestureTransform] = useState(null);

  function handleGestureStart(event) {
    if (
      event.target.closest("button, input, [role='button']")
    ) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);

    gestureRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    const points = [...gestureRef.current.values()];
    const first = points[0];
    const second = points[1] || first;

    gestureStartRef.current = {
      x: first.x,
      y: first.y,
      distance: Math.hypot(
        second.x - first.x,
        second.y - first.y
      ),
      angle: Math.atan2(
        second.y - first.y,
        second.x - first.x
      ),
      transform: gestureTransform || {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0
      }
    };
  }

  function handleGestureMove(event) {
    if (!gestureRef.current.has(event.pointerId)) {
      return;
    }

    gestureRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    const points = [...gestureRef.current.values()];
    const start = gestureStartRef.current;

    if (!start || !points.length) {
      return;
    }

    const first = points[0];
    const second = points[1] || first;

    const distance = Math.hypot(
      second.x - first.x,
      second.y - first.y
    );

    const angle = Math.atan2(
      second.y - first.y,
      second.x - first.x
    );

    const base = start.transform;

    setGestureTransform({
      x: base.x + first.x - start.x,
      y: base.y + first.y - start.y,
      scale: Math.max(
        0.05,
        base.scale * (
          points.length > 1 && start.distance > 0
            ? distance / start.distance
            : 1
        )
      ),
      rotation: base.rotation + (
        points.length > 1
          ? (angle - start.angle) * 180 / Math.PI
          : 0
      )
    });
  }

  function handleGestureEnd(event) {
    if (!gestureRef.current.has(event.pointerId)) {
      return;
    }

    gestureRef.current.delete(event.pointerId);

    if (gestureRef.current.size === 0) {
      setGestureTransform(current => {
        if (current) {
          onTransformChange({ ...current });
        }

        return null;
      });

      gestureStartRef.current = null;
    }
  }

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

  const animationKey = customAnimation
    ? JSON.stringify(customAnimation)
    : "";

  const resetKey = [
    aspect,
    mediaKey,
    audioUrl,
    animationKey
  ].join("::");

  const previewAnimation = gestureTransform
    ? {
        ...(customAnimation || {}),
        liveTransform: gestureTransform
      }
    : customAnimation;

  return (
    <div
      className="remotion-preview"
      onPointerDown={handleGestureStart}
      onPointerMove={handleGestureMove}
      onPointerUp={handleGestureEnd}
      onPointerCancel={handleGestureEnd}
      style={{
        touchAction: "none",
        userSelect: "none"
      }}
    >
      <PreviewErrorBoundary resetKey={resetKey}>
        <Player
          key={resetKey}
          ref={playerRef}
          onFrameUpdate={onFrameUpdate}
          component={MultiAssetFilm}
          errorFallback={PreviewErrorFallback}
          inputProps={{
            photos: photoList,
            videos: videoList,
            title,
            subtitle,
            textStyle,
subtitleStyle,
            presetId,
            audioUrl,
            volume,
            audioCropStart,
            audioCropEnd,
            beatData,
            lyrics,
            lyricsEnabled,
            lyricsOffset,
            lyricStyle,
            customAnimation: previewAnimation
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
