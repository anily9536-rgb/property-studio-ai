
import React, { useMemo, useRef, useState } from "react";

export default function EditorTimeline({
  duration = 5,
  photos = [],
  videos = [],
  audioName = "",
  animation = null,
  currentTime = 0,
  onSeek = () => {},
  onAnimationChange = () => {},
  onPhotosChange = () => {},
  onVideosChange = () => {}
}) {
  const [selectedKeyframe, setSelectedKeyframe] = useState(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const total = Math.max(1, Number(duration) || 1);
  const fps = Number(animation?.fps) || 30;

  const frames = Array.isArray(animation?.keyframes)
    ? animation.keyframes
    : [];

  const time = Math.max(
    0,
    Math.min(total, Number(currentTime) || 0)
  );

  const progress = (time / total) * 100;

  const selected = frames.find(
    item => item.id === selectedKeyframe
  );

  const ruler = useMemo(() => {
    const count = Math.min(
      20,
      Math.max(4, Math.ceil(total / 2))
    );

    return Array.from(
      { length: count + 1 },
      (_, i) => (total * i) / count
    );
  }, [total]);

  function updateKeyframe(field, value) {
    if (!selected) return;

    const next = frames.map(item =>
      item.id === selected.id
        ? { ...item, [field]: Number(value) }
        : item
    ).sort((a, b) => a.frame - b.frame);

    onAnimationChange({
      ...animation,
      keyframes: next
    });
  }

  function addKeyframe() {
    const frame = Math.round(time * fps);

    const item = {
      id: `key-${Date.now()}`,
      frame,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      opacity: 1
    };

    const next = [...frames, item].sort(
      (a, b) => a.frame - b.frame
    );

    onAnimationChange({
      ...animation,
      keyframes: next
    });

    setSelectedKeyframe(item.id);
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

  function clipPosition(start, end) {
    const left = (start / total) * 100;
    const width = ((end - start) / total) * 100;

    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.max(
        1,
        Math.min(100 - left, width)
      )}%`
    };
  }

  function startClipDrag(event, type, index, item) {
    if (event.button !== 0) return;

    const lane = event.currentTarget.parentElement;

    const start = type === "video"
      ? Math.max(0, Number(item.start) || 0)
      : index * 5;

    const end = type === "video"
      ? Math.max(start + 0.1, Number(item.end) || start + 5)
      : start + 5;

    dragRef.current = {
      type,
      index,
      startX: event.clientX,
      laneWidth: lane.getBoundingClientRect().width,
      start,
      end
    };

    suppressClickRef.current = false;

    try {
      event.currentTarget.setPointerCapture(
        event.pointerId
      );
    } catch (error) {
      // Pointer capture may not be available.
    }
  }

  function finishClipDrag(event) {
    const drag = dragRef.current;

    if (!drag) return;

    const deltaX = event.clientX - drag.startX;
    dragRef.current = null;

    if (Math.abs(deltaX) < 8 || !drag.laneWidth) {
      return;
    }

    suppressClickRef.current = true;

    if (drag.type === "photo") {
      const secondsMoved =
        (deltaX / drag.laneWidth) * total;

      const slots = Math.round(secondsMoved / 5);

      const nextIndex = Math.max(
        0,
        Math.min(
          photos.length - 1,
          drag.index + slots
        )
      );

      if (nextIndex === drag.index) return;

      const next = [...photos];
      const [moved] = next.splice(drag.index, 1);

      next.splice(nextIndex, 0, moved);

      onPhotosChange(next);
    }

    if (drag.type === "video") {
      const shift =
        (deltaX / drag.laneWidth) * total;

      const length = Math.max(
        0.1,
        drag.end - drag.start
      );

      const start = Math.max(
        0,
        Math.min(
          Math.max(0, total - length),
          drag.start + shift
        )
      );

      onVideosChange(
        videos.map((item, index) => {
          if (index !== drag.index) return item;

          return {
            ...item,
            start,
            end: start + length
          };
        })
      );
    }
  }

  function cancelClipDrag() {
    dragRef.current = null;
    suppressClickRef.current = false;
  }

  function handleClipClick(start) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    onSeek(start);
  }

  return (
    <section className="pro-timeline premiere-timeline">

      <div className="pro-timeline-header">
        <div>
          <strong>🎬 TIMELINE WORKSPACE</strong>
          <small>
            {time.toFixed(2)}s / {total.toFixed(2)}s · {fps} FPS
          </small>
        </div>

        <button type="button" onClick={addKeyframe}>
          + Add Keyframe
        </button>
      </div>

      <div className="timeline-scroll">

        <div className="timeline-ruler-pro">
          <b>TIME</b>

          <div className="timeline-ruler-scale">
            {ruler.map((value, index) => (
              <button
                type="button"
                key={index}
                style={{
                  left: `${(value / total) * 100}%`
                }}
                onClick={() => onSeek(value)}
              >
                {value.toFixed(1)}s
              </button>
            ))}
          </div>
        </div>

        {/* VIDEO TRACK */}
        <div className="timeline-track-pro">
          <b>🎥 VIDEO 1</b>

          <div className="timeline-lane">
            {videos.length ? videos.map((item, index) => {
              const start = Math.max(
                0,
                Number(item.start) || 0
              );

              const end = Math.max(
                start + 0.1,
                Number(item.end) || start + 5
              );

              return (
                <button
                  type="button"
                  key={item.id || index}
                  className="timeline-clip video"
                  style={{
                    ...clipPosition(start, end),
                    touchAction: "none"
                  }}
                  onPointerDown={event =>
                    startClipDrag(
                      event,
                      "video",
                      index,
                      item
                    )
                  }
                  onPointerUp={finishClipDrag}
                  onPointerCancel={cancelClipDrag}
                  onClick={() => handleClipClick(start)}
                  title={item.name || `Video ${index + 1}`}
                >
                  🎥 {item.name || `Video ${index + 1}`}
                </button>
              );
            }) : (
              <span className="timeline-empty">
                No video imported
              </span>
            )}
          </div>
        </div>

        {/* PHOTO TRACK */}
        <div className="timeline-track-pro">
          <b>🖼 PHOTO 1</b>

          <div className="timeline-lane">
            {photos.length ? photos.map((item, index) => {
              const start = index * 5;
              const end = start + 5;

              return (
                <button
                  type="button"
                  key={item.id || index}
                  className="timeline-clip photo"
                  style={{
                    ...clipPosition(start, end),
                    touchAction: "none"
                  }}
                  onPointerDown={event =>
                    startClipDrag(
                      event,
                      "photo",
                      index,
                      item
                    )
                  }
                  onPointerUp={finishClipDrag}
                  onPointerCancel={cancelClipDrag}
                  onClick={() => handleClipClick(start)}
                  title={item.name || `Photo ${index + 1}`}
                >
                  🖼 {item.name || `Photo ${index + 1}`}
                </button>
              );
            }) : (
              <span className="timeline-empty">
                No photos imported
              </span>
            )}
          </div>
        </div>

        {/* EFFECTS TRACK */}
        <div className="timeline-track-pro">
          <b>✨ EFFECTS</b>

          <div className="timeline-lane">
            {animation ? (
              <div className="timeline-clip effect">
                ✨ Animation Effects
              </div>
            ) : (
              <span className="timeline-empty">
                No animation applied
              </span>
            )}
          </div>
        </div>

        {/* KEYFRAME TRACK */}
        <div className="timeline-track-pro">
          <b>🔑 KEYFRAMES</b>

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
                  left: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (item.frame / (total * fps)) * 100
                    )
                  )}%`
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
              <span className="timeline-empty">
                No keyframes
              </span>
            )}
          </div>
        </div>

        {/* AUDIO TRACK */}
        <div className="timeline-track-pro">
          <b>🎵 AUDIO 1</b>

          <div className="timeline-lane">
            {audioName ? (
              <div className="timeline-clip audio">
                🎵 {audioName}
              </div>
            ) : (
              <span className="timeline-empty">
                No audio imported
              </span>
            )}
          </div>
        </div>

        {/* CHROMA TRACK */}
        <div className="timeline-track-pro">
          <b>🟢 CHROMA</b>

          <div className="timeline-lane">
            <label className="timeline-toggle">
              <input
                type="checkbox"
                checked={Boolean(
                  animation?.chromaKey?.enabled
                )}
                onChange={event =>
                  updateChroma(
                    "enabled",
                    event.target.checked
                  )
                }
              />

              {animation?.chromaKey?.enabled
                ? "ON"
                : "OFF"}
            </label>

            <input
              aria-label="Chroma key color"
              type="color"
              value={
                animation?.chromaKey?.color || "#00ff00"
              }
              onChange={event =>
                updateChroma("color", event.target.value)
              }
            />
          </div>
        </div>

        {/* PLAYHEAD */}
        <div
          className="timeline-playhead"
          style={{
            left: `calc(75px + (100% - 75px) * ${progress / 100})`
          }}
        />
      </div>

      {/* TIMELINE SCRUBBER */}
      <label className="timeline-scrubber">
        <span>▶ PLAYHEAD</span>

        <input
          type="range"
          min="0"
          max={total}
          step="0.01"
          value={time}
          onChange={event =>
            onSeek(Number(event.target.value))
          }
        />

        <span>{time.toFixed(2)}s</span>
      </label>

      {/* KEYFRAME EDITOR */}
      {selected && (
        <div className="timeline-keyframe-editor">
          <strong>
            KEYFRAME CONTROLS · Frame {selected.frame}
          </strong>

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
                  updateKeyframe(
                    field,
                    event.target.value
                  )
                }
              />
            </label>
          ))}

          <button
            type="button"
            onClick={removeKeyframe}
          >
            Delete Keyframe
          </button>
        </div>
      )}
    </section>
  );
}
