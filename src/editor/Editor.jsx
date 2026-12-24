
import React, { useEffect, useState } from "react";
import { WEDDING_PRESETS } from "../presets/wedding.js";
import { RemotionPreview } from "./RemotionPreview.jsx";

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

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    const url = URL.createObjectURL(file);
    setPhoto(url);
    event.target.value = "";
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <div className="brand">
            PROPERTY STUDIO <span>AI</span>
          </div>
          <small>Professional Video Creator</small>
        </div>

        <div className="engine-status">
          REMOTION PREVIEW
        </div>
      </header>

      <section className="workspace">
        <div className="preview-panel">
          <div className="section-heading">
            <h2>Video Preview</h2>
            <span>9:16 PORTRAIT · 30 FPS</span>
          </div>

          <div className="player-frame">
            <RemotionPreview
              photo={photo || null}
              title={title}
              subtitle={subtitle}
              presetId={preset.id}
            />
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

          <p className="muted preview-note">
            Remotion video composition preview.
          </p>
        </div>

        <div className="controls-panel">
          <h2>Wedding Presets</h2>

          <p className="muted">
            Choose one of the six wedding styles.
          </p>

          <div className="preset-list">
            {WEDDING_PRESETS.map((item) => (
              <button
                type="button"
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
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                maxLength={50}
              />
            </label>

            <label>
              Subtitle

              <input
                value={subtitle}
                onChange={(event) =>
                  setSubtitle(event.target.value)
                }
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
