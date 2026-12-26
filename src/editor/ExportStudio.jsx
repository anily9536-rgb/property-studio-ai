import React, { useState } from "react";
import { renderMediaOnWeb } from "@remotion/web-renderer";
import {
  MultiAssetFilm,
  getValidVideos,
  getPhotoTimelineFrames
} from "./RemotionPreview.jsx";

const FPS = 30;

const RESOLUTIONS = [
  { label: "4K Ultra HD", value: 2160 },
  { label: "Full HD 1080p", value: 1080 },
  { label: "HD 720p", value: 720 },
  { label: "SD 480p", value: 480 },
  { label: "Low 360p", value: 360 }
];

const ASPECT_RATIOS = [
  { label: "Portrait 9:16", value: "9:16" },
  { label: "Landscape 16:9", value: "16:9" },
  { label: "Square 1:1", value: "1:1" },
  { label: "Instagram 4:5", value: "4:5" }
];

function even(value) {
  return Math.max(2, Math.round(value / 2) * 2);
}

function getExportDimensions(aspect, size) {
  let width;
  let height;

  switch (aspect) {
    case "16:9":
      height = size;
      width = size * 16 / 9;
      break;

    case "1:1":
      width = size;
      height = size;
      break;

    case "4:5":
      width = size;
      height = size * 5 / 4;
      break;

    case "9:16":
    default:
      width = size;
      height = size * 16 / 9;
      break;
  }

  return {
    width: even(width),
    height: even(height)
  };
}

export function ExportStudio({
  photos = [],
  videoAsset = [],
  title = "",
  subtitle = "",
  textStyle = {},
subtitleStyle = {},
  presetId,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  beatData = null,
  lyrics = [],
  lyricsEnabled = true,
    lyricsOffset = 0,
  lyricStyle = {},
  audioCropStart = 0,
  audioCropEnd = 0,
  customAnimation = null
}) {
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [resolution, setResolution] = useState(1080);
  const [exportAspect, setExportAspect] = useState(
    aspect || "9:16"
  );

  const photoList = Array.isArray(photos)
    ? photos.filter(item => item?.url)
    : [];

  const videoList = getValidVideos(videoAsset, []);

  const dimensions = getExportDimensions(
    exportAspect,
    resolution
  );

  const photoFrames = getPhotoTimelineFrames(
    photoList.length
  );

  const videoFrames = videoList.reduce((total, item) => {
    const duration =
      Number(item.end) - Number(item.start ?? 0);

    return total + Math.max(
      1,
      Math.ceil(duration * FPS)
    );
  }, 0);

  const durationInFrames = Math.max(
    1,
    photoFrames + videoFrames
  );

  const hasMedia =
    photoList.length > 0 || videoList.length > 0;

  async function handleExport() {
    if (!hasMedia || rendering) return;

    setRendering(true);
    setProgress(0);
    setError("");
    setSuccess("");

    try {
      if (typeof VideoEncoder === "undefined") {
        throw new Error(
          "WebCodecs support nahi hai. Latest Google Chrome mein website kholo."
        );
      }

      const inputProps = {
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
        customAnimation
      };

      const result = await renderMediaOnWeb({
        composition: {
          id: "PropertyStudioAIExport",
          component: MultiAssetFilm,
          durationInFrames,
          fps: FPS,
          width: dimensions.width,
          height: dimensions.height
        },

        inputProps,

        container: "mp4",
        videoCodec: "h264",
        audioCodec: audioUrl ? "aac" : undefined,

        videoBitrate:
          resolution >= 2160 ? "very-high" : "high",

        audioBitrate: "high",
        pageResponsiveness: "medium",

        onProgress: ({ progress: currentProgress }) => {
          setProgress(
            Math.min(
              100,
              Math.max(
                0,
                Math.round(currentProgress * 100)
              )
            )
          );
        }
      });

      const blob = await result.getBlob();

      if (!blob || blob.size === 0) {
        throw new Error(
          "MP4 file empty hai. Dobara try karo."
        );
      }

      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download =
        `PropertyStudio-${resolution}p-${Date.now()}.mp4`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(fileUrl);
      }, 60000);

      setProgress(100);
      setSuccess(
        `${dimensions.width} × ${dimensions.height} MP4 download shuru ho gaya.`
      );

    } catch (err) {
      console.error("MP4 export error:", err);

      setError(
        err?.message ||
        "Video export failed. Dobara try karo."
      );
    } finally {
      setRendering(false);
    }
  }

  const cardStyle = {
    padding: 12,
    borderRadius: 10,
    background: "#251d31",
    border: "1px solid #49385b",
    color: "#fff"
  };

  const selectStyle = {
    width: "100%",
    padding: 13,
    marginTop: 8,
    borderRadius: 9,
    background: "#251d31",
    color: "#fff",
    border: "1px solid #76539a",
    fontSize: 14
  };

  return (
    <section
      className="export-studio-panel"
      style={{
        margin: "20px 0",
        padding: 18,
        borderRadius: 16,
        background: "#171321",
        border: "1px solid #40304f",
        color: "#fff"
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        🎬 MP4 Export Studio
      </h2>

      <p style={{ color: "#b9afc8", fontSize: 13 }}>
        Choose video resolution, size and download your finished MP4.
      </p>

      <div style={{ margin: "18px 0" }}>
        <label style={{ fontWeight: 800 }}>
          📺 Video Resolution
        </label>

        <select
          value={resolution}
          onChange={event =>
            setResolution(Number(event.target.value))
          }
          disabled={rendering}
          style={selectStyle}
        >
          {RESOLUTIONS.map(item => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div style={{ margin: "18px 0" }}>
        <label style={{ fontWeight: 800 }}>
          📐 Video Size / Aspect Ratio
        </label>

        <select
          value={exportAspect}
          onChange={event =>
            setExportAspect(event.target.value)
          }
          disabled={rendering}
          style={selectStyle}
        >
          {ASPECT_RATIOS.map(item => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          ...cardStyle,
          marginBottom: 12,
          borderColor: "#a855f7"
        }}
      >
        <div style={{ color: "#c9a5ff", fontSize: 12 }}>
          SELECTED EXPORT SIZE
        </div>

        <div
          style={{
            fontSize: 25,
            fontWeight: 900,
            marginTop: 6
          }}
        >
          {dimensions.width} × {dimensions.height}
        </div>

        <div style={{ color: "#b9afc8", fontSize: 12 }}>
          {resolution}p · MP4 · H.264 · 30 FPS
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          margin: "18px 0"
        }}
      >
        <div style={cardStyle}>
          <strong>Photos</strong>
          <p>{photoList.length}</p>
        </div>

        <div style={cardStyle}>
          <strong>Videos</strong>
          <p>{videoList.length}</p>
        </div>

        <div style={cardStyle}>
          <strong>Frame Rate</strong>
          <p>30 FPS</p>
        </div>

        <div style={cardStyle}>
          <strong>Duration</strong>
          <p>{(durationInFrames / FPS).toFixed(1)} sec</p>
        </div>
      </div>

      {customAnimation && (
        <div
          style={{
            ...cardStyle,
            marginBottom: 14,
            borderColor: "#a855f7"
          }}
        >
          <strong>Wedding Animation Selected</strong>
          <p style={{ marginBottom: 0 }}>
            {customAnimation.name || "Custom Animation"}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handleExport}
        disabled={!hasMedia || rendering}
        style={{
          width: "100%",
          padding: 16,
          border: 0,
          borderRadius: 12,
          background: rendering
            ? "#51465e"
            : hasMedia
              ? "linear-gradient(135deg,#a855f7,#6d28d9)"
              : "#39313f",
          color: "#fff",
          fontSize: 16,
          fontWeight: 800,
          cursor: hasMedia && !rendering
            ? "pointer"
            : "not-allowed",
          opacity: hasMedia ? 1 : 0.55
        }}
      >
        {rendering
          ? `Rendering MP4... ${progress}%`
          : `⬇ Download ${resolution}p MP4`}
      </button>

      {rendering && (
        <div style={{ marginTop: 16 }}>
          <div
            style={{
              width: "100%",
              height: 10,
              background: "#342b40",
              borderRadius: 20,
              overflow: "hidden"
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "#b76cff",
                borderRadius: 20,
                transition: "width 0.2s"
              }}
            />
          </div>

          <p style={{ fontSize: 12, color: "#c8bdd5" }}>
            Rendering ke dauran page open rakho.
            4K export mobile par zyada time le sakta hai.
          </p>
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: 14,
            padding: 12,
            background: "#49202b",
            borderRadius: 10,
            color: "#ffb7c5",
            fontSize: 13,
            overflowWrap: "anywhere"
          }}
        >
          Export Error: {error}
        </div>
      )}

      {success && (
        <div
          style={{
            marginTop: 14,
            padding: 12,
            background: "#173d2c",
            borderRadius: 10,
            color: "#a8f0c4",
            fontSize: 13
          }}
        >
          ✓ {success}
        </div>
      )}

      {!hasMedia && (
        <p style={{ color: "#c8bdd5", fontSize: 12 }}>
          Export se pehle photo ya video add karo.
        </p>
      )}
    </section>
  );
}
