
import React, { useEffect, useRef, useState } from "react";

export function VideoEngine({ onVideoChange }) {
  const inputRef = useRef(null);
  const videoRef = useRef(null);

  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [error, setError] = useState("");

  function publishVideo(url, name, file, length, trimStart, trimEnd) {
    onVideoChange?.({
      url,
      name,
      file,
      duration: length,
      start: trimStart,
      end: trimEnd
    });
  }

  useEffect(() => {
    return () => {
      if (videoUrl.startsWith("blob:")) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  function importVideo(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      event.target.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(file);

    setVideoUrl((oldUrl) => {
      if (oldUrl.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }
      return nextUrl;
    });

    setVideoName(file.name);
    setDuration(0);
    setStart(0);
    setEnd(0);
    setError("");

    publishVideo(nextUrl, file.name, file, 0, 0, 0);

    event.target.value = "";
  }

  function onLoadedMetadata() {
    const video = videoRef.current;
    if (!video) return;

    const length = Number.isFinite(video.duration)
      ? video.duration
      : 0;

    setDuration(length);
    setStart(0);
    setEnd(length);

    publishVideo(
      videoUrl,
      videoName,
      null,
      length,
      0,
      length
    );
  }

  function updateStart(value) {
    const nextStart = Math.max(
      0,
      Math.min(value, Math.max(0, end - 0.1))
    );

    setStart(nextStart);

    publishVideo(
      videoUrl,
      videoName,
      null,
      duration,
      nextStart,
      end
    );

    if (videoRef.current) {
      videoRef.current.currentTime = nextStart;
    }
  }

  function updateEnd(value) {
    const nextEnd = Math.min(
      duration,
      Math.max(value, start + 0.1)
    );

    setEnd(nextEnd);

    publishVideo(
      videoUrl,
      videoName,
      null,
      duration,
      start,
      nextEnd
    );
  }

  function seekToStart() {
    if (videoRef.current) {
      videoRef.current.currentTime = start;
      videoRef.current.play().catch(() => {});
    }
  }

  function enforceTrimEnd() {
    const video = videoRef.current;

    if (video && end > start && video.currentTime >= end) {
      video.pause();
      video.currentTime = start;
    }
  }

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <section className="video-engine">
      <div className="section-heading">
        <h3>Video Engine</h3>
        <span>IMPORT · PREVIEW · TRIM</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={importVideo}
      />

      <button
        type="button"
        className="upload-button"
        onClick={() => inputRef.current?.click()}
      >
        ＋ Import Video
      </button>

      {error && <p role="alert">{error}</p>}

      {videoUrl ? (
        <>
          <div className="asset-card">
            <strong>Imported Video</strong>
            <span>{videoName}</span>
            <span>Duration: {formatTime(duration)}</span>
          </div>

          <video
            ref={videoRef}
            src={videoUrl}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={enforceTrimEnd}
            style={{
              display: "block",
              width: "100%",
              maxHeight: 420,
              background: "#000",
              borderRadius: 12,
              marginTop: 14
            }}
          />

          {duration > 0 && (
            <div className="tool-section">
              <label className="library-label">
                Trim Start · {formatTime(start)}
                <input
                  className="range-control"
                  type="range"
                  min="0"
                  max={Math.max(0, end - 0.1)}
                  step="0.1"
                  value={start}
                  onChange={(event) =>
                    updateStart(Number(event.target.value))
                  }
                />
              </label>

              <label className="library-label">
                Trim End · {formatTime(end)}
                <input
                  className="range-control"
                  type="range"
                  min={Math.min(duration, start + 0.1)}
                  max={duration}
                  step="0.1"
                  value={end}
                  onChange={(event) =>
                    updateEnd(Number(event.target.value))
                  }
                />
              </label>

              <button
                type="button"
                className="tool-button"
                onClick={seekToStart}
              >
                ▶ Preview Trimmed Clip
              </button>

              <div className="asset-card">
                <strong>Selected Clip Range</strong>
                <span>
                  {formatTime(start)} – {formatTime(end)}
                </span>
                <span>
                  Selected Duration: {formatTime(Math.max(0, end - start))}
                </span>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="asset-card">
          <strong>No Video Imported</strong>
          <span>Import an MP4 or another supported video file.</span>
        </div>
      )}
    </section>
  );
}
