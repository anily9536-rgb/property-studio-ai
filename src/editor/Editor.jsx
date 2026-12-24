
import React, { useEffect, useState } from "react";
import { WEDDING_PRESETS } from "../presets/wedding.js";

export function Editor() {
  const [preset, setPreset] = useState(WEDDING_PRESETS[0]);
  const [photo, setPhoto] = useState("");
  const [title, setTitle] = useState("Forever Together");
  const [subtitle, setSubtitle] = useState("A beautiful love story");

  useEffect(() => {
    return () => {
      if (photo.startsWith("blob:")) {
        URL.revokeObjectURL(photo);
      }
    };
  }, [photo]);

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPhoto(url);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <div className="brand">PROPERTY STUDIO <span>AI</span></div>
          <small>Professional Video Creator</small>
        </div>
        <div className="engine-status">EDITOR ENGINE</div>
      </header>

      <section className="workspace">
        <div className="preview-panel">
          <div className="section-heading">
            <h2>Video Preview</h2>
            <span>9:16 PORTRAIT</span>
          </div>

          <div className={`preview-stage motion-${preset.motion}`}>
            {photo ? (
              <img
                className="preview-photo"
                src={photo}
                alt="Video preview"
              />
            ) : (
              <div className="empty-preview">
                <span>＋</span>
                <p>Upload your wedding photo</p>
              </div>
            )}

            <div
              className="preview-overlay"
              style={{ background: preset.overlay }}
            />

            {preset.sparkle && (
              <div className="sparkle-layer" aria-hidden="true">
                ✦　·　✧　　·　✦
              </div>
            )}

            <div className="preview-copy">
              <h1
                style={{
                  color: preset.accent,
                  fontFamily: preset.font,
                  fontSize: `${preset.titleSize / 2}px`,
                  fontWeight: preset.weight,
                  letterSpacing: preset.letterSpacing
                }}
              >
                {title}
              </h1>
              <p style={{ color: preset.accent }}>{subtitle}</p>
            </div>
          </div>

          <label className="upload-button">
            ＋ Upload Photo
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              hidden
            />
          </label>
        </div>

        <div className="controls-panel">
          <h2>Wedding Presets</h2>
          <p className="muted">Choose one of the six styles.</p>

          <div className="preset-list">
            {WEDDING_PRESETS.map((item) => (
              <button
                key={item.id}
                className={`preset-card ${
                  preset.id === item.id ? "selected" : ""
                }`}
                onClick={() => setPreset(item)}
              >
                <strong>{item.name}</strong>
                <small>{item.description}</small>
              </button>
            ))}
          </div>

          <div className="text-controls">
            <h3>Video Text</h3>
            <label>
              Main Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={50}
              />
            </label>
            <label>
              Subtitle
              <input
                value={subtitle}
                onChange={(event) => setSubtitle(event.target.value)}
                maxLength={80}
              />
            </label>
          </div>

          <div className="selected-style">
            Selected Style: <strong>{preset.name}</strong>
          </div>
        </div>
      </section>
    </main>
  );
}
