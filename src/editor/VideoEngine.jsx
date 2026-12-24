
import React, { useEffect, useRef, useState } from "react";

export function VideoEngine({ onVideoChange }) {
  const inputRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const videosRef = useRef([]);

  useEffect(() => {
    return () => {
      videosRef.current.forEach((item) => {
        if (item.url?.startsWith("blob:")) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, []);

  function publish(next) {
    videosRef.current = next;
    setVideos(next);
    onVideoChange?.(next);
  }

  function importVideos(event) {
    const files = Array.from(event.target.files || []);
    const valid = files.filter((file) =>
      file.type.startsWith("video/")
    );

    if (!valid.length) {
      alert("Please select video files.");
      event.target.value = "";
      return;
    }

    const added = valid.map((file) => ({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      file,
      url: URL.createObjectURL(file),
      duration: 0,
      start: 0,
      end: 0
    }));

    publish([...videosRef.current, ...added]);
    event.target.value = "";
  }

  function updateVideo(id, changes) {
    publish(
      videosRef.current.map((item) =>
        item.id === id ? { ...item, ...changes } : item
      )
    );
  }

  function removeVideo(id) {
    const selected = videosRef.current.find(
      (item) => item.id === id
    );

    if (selected?.url?.startsWith("blob:")) {
      URL.revokeObjectURL(selected.url);
    }

    publish(videosRef.current.filter((item) => item.id !== id));
  }

  function clearVideos() {
    videosRef.current.forEach((item) => {
      if (item.url?.startsWith("blob:")) {
        URL.revokeObjectURL(item.url);
      }
    });

    publish([]);
  }

  function handleMetadata(id, event) {
    const duration = Number.isFinite(event.currentTarget.duration)
      ? event.currentTarget.duration
      : 0;

    updateVideo(id, {
      duration,
      start: 0,
      end: duration
    });
  }

  function updateStart(item, value) {
    const start = Math.max(
      0,
      Math.min(value, Math.max(0, item.end - 0.1))
    );

    updateVideo(item.id, { start });
  }

  function updateEnd(item, value) {
    const end = Math.min(
      item.duration,
      Math.max(value, item.start + 0.1)
    );

    updateVideo(item.id, { end });
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  return (
    <section className="video-engine">
      <div className="section-heading">
        <h3>Multi Video Engine</h3>
        <span>{videos.length} VIDEOS IMPORTED</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        multiple
        hidden
        onChange={importVideos}
      />

      <button
        type="button"
        className="upload-button"
        onClick={() => inputRef.current?.click()}
      >
        ＋ Import Multiple Videos
      </button>

      {videos.length > 0 ? (
        <>
          {videos.map((item, index) => (
            <div className="asset-card" key={item.id}>
              <div className="section-heading">
                <strong>
                  Video {index + 1}: {item.name}
                </strong>

                <button
                  type="button"
                  className="tool-button"
                  onClick={() => removeVideo(item.id)}
                >
                  Remove
                </button>
              </div>

              <video
                src={item.url}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={(event) =>
                  handleMetadata(item.id, event)
                }
                style={{
                  width: "100%",
                  maxHeight: 280,
                  background: "#000",
                  borderRadius: 12,
                  marginTop: 10
                }}
              />

              <p className="muted">
                Duration: {formatTime(item.duration)}
              </p>

              {item.duration > 0 && (
                <>
                  <label className="library-label">
                    Trim Start · {formatTime(item.start)}
                    <input
                      className="range-control"
                      type="range"
                      min="0"
                      max={Math.max(0, item.end - 0.1)}
                      step="0.1"
                      value={item.start}
                      onChange={(event) =>
                        updateStart(item, Number(event.target.value))
                      }
                    />
                  </label>

                  <label className="library-label">
                    Trim End · {formatTime(item.end)}
                    <input
                      className="range-control"
                      type="range"
                      min={Math.min(item.duration, item.start + 0.1)}
                      max={item.duration}
                      step="0.1"
                      value={item.end}
                      onChange={(event) =>
                        updateEnd(item, Number(event.target.value))
                      }
                    />
                  </label>

                  <p className="muted">
                    Selected: {formatTime(item.start)} – {formatTime(item.end)}
                  </p>
                </>
              )}
            </div>
          ))}

          <button
            type="button"
            className="tool-button"
            onClick={clearVideos}
          >
            Clear All Videos
          </button>
        </>
      ) : (
        <div className="asset-card">
          <strong>No Videos Imported</strong>
          <span>Select multiple video files together.</span>
        </div>
      )}
    </section>
  );
}
