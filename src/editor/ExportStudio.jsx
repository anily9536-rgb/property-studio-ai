
import React, { useState } from "react";
import { renderMediaOnWeb } from "@remotion/web-renderer";
import {
  MultiAssetFilm,
  CANVAS_SIZES,
  getValidVideos
} from "./RemotionPreview.jsx";

const FPS = 30;
const PHOTO_SECONDS = 4;

export function ExportStudio({
  photos = [],
  videoAsset = [],
  title = "",
  subtitle = "",
  presetId,
  aspect = "9:16",
  audioUrl = "",
  volume = 0.8,
  beatData = null,
  lyrics = [],
  lyricsEnabled = true,
  lyricsOffset = 0,
  audioCropStart = 0,
  audioCropEnd = 0
}) {
  const [rendering, setRendering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const photoList = Array.isArray(photos)
    ? photos.filter((item) => item?.url)
    : [];

  const videoList = getValidVideos(videoAsset, []);

  const canvas = CANVAS_SIZES[aspect] || CANVAS_SIZES["9:16"];

  const photoFrames =
    photoList.length * PHOTO_SECONDS * FPS;

  const videoFrames = videoList.reduce((total, item) => {
    const duration =
      Number(item.end) - Number(item.start ?? 0);

    return total + Math.max(1, Math.ceil(duration * FPS));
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
          "Your browser does not support WebCodecs. Please open this website in the latest Google Chrome."
        );
      }

      const inputProps = {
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
      };

      const result = await renderMediaOnWeb({
        composition: {
          id: "PropertyStudioAIExport",
          component: MultiAssetFilm,
          durationInFrames,
          fps: FPS,
          width: canvas.width,
          height: canvas.height
        },

        inputProps,

        container: "mp4",
        videoCodec: "h264",
        audioCodec: audioUrl ? "aac" : undefined,

        videoBitrate: "very-high",
        audioBitrate: "high",

        pageResponsiveness: "medium",

        onProgress: ({ progress: currentProgress }) => {
          setProgress(
            Math.min(
              100,
              Math.max(0, Math.round(currentProgress * 100))
            )
          );
        }
      });

      const blob = await result.getBlob();

      if (!blob || blob.size === 0) {
        throw new Error("MP4 rendering returned an empty file.");
      }

      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `property-studio-${Date.now()}.mp4`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(fileUrl);
      }, 60000);

      setProgress(100);
      setSuccess("MP4 video successfully created. Download started.");

    } catch (err) {
      console.error("MP4 export error:", err);

      setError(
        err?.message ||
        "Video export failed. Please try again."
      );
    } finally {
      setRendering(false);
    }
  }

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
        Export your complete photo and video sequence
        with preset effects, camera movement, text,
        audio and lyrics.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          margin: "18px 0"
        }}
      >
        <div className="asset-card">
          <strong>Resolution</strong>
          <p>
            {canvas.width} × {canvas.height}
          </p>
        </div>

        <div className="asset-card">
          <strong>Frame Rate</strong>
          <p>30 FPS</p>
        </div>

        <div className="asset-card">
          <strong>Photos</strong>
          <p>{photoList.length}</p>
        </div>

        <div className="asset-card">
          <strong>Videos</strong>
          <p>{videoList.length}</p>
        </div>
      </div>

      <div className="asset-card">
        <strong>Export Duration</strong>
        <p>
          {(durationInFrames / FPS).toFixed(1)} seconds
        </p>
      </div>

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
          : "⬇ Export & Download Full HD MP4"}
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
            Please keep this page open while rendering.
            Large videos may take time on mobile.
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
          Export शुरू करने से पहले फोटो या वीडियो जोड़ो।
        </p>
      )}
    </section>
  );
}
