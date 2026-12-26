
import React, { useMemo, useState } from "react";

export default function EditorTimeline({
  duration = 5,
  photos = [],
  videos = [],
  audioName = "",
  animation = null,
  currentTime = 0,
  onSeek = () => {},
  onAnimationChange = () => {}
}) {
  const [selectedKeyframe, setSelectedKeyframe] = useState(null);

  const total = Math.max(1, Number(duration) || 1);
  const fps = Number(animation?.fps) || 30;
  const frames = animation?.keyframes || [];

  const time = Math.max(0, Math.min(total, currentTime));
  const progress = (time / total) * 100;

  const selected = frames.find(
    item => item.id === selectedKeyframe
  );

  function updateKeyframe(field, value) {
    if (!selected) return;

    onAnimationChange({
      ...animation,
      keyframes: frames.map(item =>
        item.id === selected.id
          ? { ...item, [field]: Number(value) }
          : item
      )
    });
  }

  function addKeyframe() {
    const frame = Math.round(time * fps);
    const newFrame = {
      id: `key-${Date.now()}`,
      frame,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      opacity: 1
    };

    const next = [...frames, newFrame].sort(
      (a, b) => a.frame - b.frame
    );

    onAnimationChange({
      ...animation,
      keyframes: next
    });

    setSelectedKeyframe(newFrame.id);
  }

  function removeKeyframe() {
    if (!selected) return;

    onAnimationChange({
      ...animation,
      keyframes: frames.filter(
        item => item.id !== selected.id
      )
    });

    setSelectedKeyframe(null);
  }

  function updateChroma(field, value) {
    onAnimationChange({
      ...animation,
      chromaKey: {
        ...animation?.chromaKey,
        [field]: value
      }
    });
  }

  const ruler = useMemo(() => {
    const count = Math.min(10, Math.max(2, Math.ceil(total / 2)));
    return Array.from({ length: count + 1 }, (_, i) =>
      (total * i) / count
    );
  }, [total]);

  return (
    <section className="pro-timeline">
      <div className="pro-timeline-header">
        <div>
          <strong>🎬 Multi-Track Timeline</strong>
          <small>{time.toFixed(2)}s / {total.toFixed(2)}s</small>
        </div>

        <button type="button" onClick={addKeyframe}>
          + Add Keyframe
        </button>
      </div>

      <div className="timeline-scroll">
        <div className="timeline-ruler-pro">
          {ruler.map((value, index) => (
            <button
              type="button"
              key={index}
              onClick={() => onSeek(value)}
            >
              {value.toFixed(1)}s
            </button>
          ))}
        </div>

        <div className="timeline-track-pro">
          <b>VIDEO</b>
          <div className="timeline-lane">
            {videos.length ? videos.map((item, index) => (
              <button
                type="button"
                className="timeline-clip video"
                key={item.id || index}
                style={{
                  left: `${(Number(item.start || 0) / total) * 100}%`,
                  width: `${Math.max(3, ((Number(item.end) - Number(item.start || 0)) / total) * 100)}%`
                }}
                onClick={() => onSeek(Number(item.start || 0))}
              >
                🎥 {item.name || `Video ${index + 1}`}
              </button>
            )) : <span className="timeline-empty">No video</span>}
          </div>
        </div>

        <div className="timeline-track-pro">
          <b>PHOTO</b>
          <div className="timeline-lane">
            {photos.length ? photos.map((item, index) => (
              <button
                type="button"
                className="timeline-clip photo"
                key={item.id || index}
                style={{
                  left: `${(index * 5 / total) * 100}%`,
                  width: `${Math.min(100, (5 / total) * 100)}%`
                }}
                onClick={() => onSeek(index * 5)}
              >
                🖼 {item.name || `Photo ${index + 1}`}
              </button>
            )) : <span className="timeline-empty">No photos</span>}
          </div>
        </div>

        <div className="timeline-track-pro">
          <b>CHROMA</b>
          <div className="timeline-lane">
            <label className="timeline-toggle">
              <input
                type="checkbox"
                checked={Boolean(animation?.chromaKey?.enabled)}
                onChange={event =>
                  updateChroma("enabled", event.target.checked)
                }
              />
              {animation?.chromaKey?.enabled ? "ON" : "OFF"}
            </label>
            <input
              aria-label="Chroma key color"
              type="color"
              value={animation?.chromaKey?.color || "#00ff00"}
              onChange={event => updateChroma("color", event.target.value)}
            />
          </div>
        </div>

        <div className="timeline-track-pro">
          <b>ANIMATION</b>
          <div className="timeline-lane keyframe-lane">
            {frames.map(item => (
              <button
                type="button"
                key={item.id}
                className={
                  selectedKeyframe === item.id
                    ? "keyframe-diamond selected"
                    : "keyframe-diamond"
                }
                style={{
                  left: `${Math.max(0, Math.min(100, (item.frame / (total * fps)) * 100))}%`
                }}
                onClick={() => {
                  setSelectedKeyframe(item.id);
                  onSeek(item.frame / fps);
                }}
                title={`Frame ${item.frame}`}
              >
                ◆
              </button>
            ))}
            {!frames.length && (
              <span className="timeline-empty">Add a keyframe</span>
            )}
          </div>
        </div>

        <div className="timeline-track-pro">
          <b>AUDIO</b>
          <div className="timeline-lane">
            <div className="timeline-clip audio">
              {audioName || "No audio"}
            </div>
          </div>
        </div>

        <div
          className="timeline-playhead"
          style={{ left: `${progress}%` }}
        />
      </div>

      <label className="timeline-scrubber">
        <span>PLAYHEAD</span>
        <input
          type="range"
          min="0"
          max={total}
          step="0.01"
          value={time}
          onChange={event => onSeek(Number(event.target.value))}
        />
      </label>

      {selected && (
        <div className="timeline-keyframe-editor">
          <strong>Selected Keyframe · Frame {selected.frame}</strong>

          {[
            ["frame", "Frame", 0, total * fps, 1],
            ["x", "X Position", -1000, 1000, 1],
            ["y", "Y Position", -1000, 1000, 1],
            ["scale", "Scale", 0.1, 5, 0.05],
            ["rotation", "Rotation", -360, 360, 1],
            ["opacity", "Opacity", 0, 1, 0.05]
          ].map(([field, label, min, max, step]) => (
            <label key={field}>
              {label}
              <input
                type="number"
                min={min}
                max={max}
                step={step}
                value={selected[field] ?? 0}
                onChange={event =>
                  updateKeyframe(field, event.target.value)
                }
              />
            </label>
          ))}

          <button type="button" onClick={removeKeyframe}>
            Delete Keyframe
          </button>
        </div>
      )}
    </section>
  );
}
