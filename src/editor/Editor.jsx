import React, { useEffect, useMemo, useState } from "react";
import {
  PRESET_CATEGORIES,
  getPresets
} from "../presets/library.js";
import { RemotionPreview } from "./RemotionPreview.jsx";

export function Editor() {
  const [category, setCategory] = useState("wedding");
  const [presetId, setPresetId] = useState("wedding-001");
  const [photo, setPhoto] = useState("");
  const [title, setTitle] = useState("Forever Together");
  const [subtitle, setSubtitle] = useState("A beautiful love story");
  const [search, setSearch] = useState("");

  const presets = useMemo(
    () => getPresets(category, "video"),
    [category]
  );

  const filteredPresets = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return presets;

    return presets.filter((item) =>
      item.name.toLowerCase().includes(query) ||
      item.motion.toLowerCase().includes(query) ||
      item.transition.toLowerCase().includes(query) ||
      item.look.toLowerCase().includes(query)
    );
  }, [presets, search]);

  const preset =
    presets.find((item) => item.id === presetId) || presets[0];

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

  function handleCategory(event) {
    const nextCategory = event.target.value;
    setCategory(nextCategory);
    setPresetId(`${nextCategory}-001`);
    setSearch("");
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
              
              durationSeconds={preset.durationSeconds}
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
          <h2>Preset Library</h2>

          <p className="muted">
            Select a business category.
          </p>

          <label className="library-label">
            Business Category
            <select
              value={category}
              onChange={handleCategory}
              className="library-select"
            >
              {PRESET_CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div className="library-count">
            {preset ? preset.name : "No preset"} · {presets.length} video presets
          </div>

          <input
            className="preset-search"
            type="search"
            placeholder="Search presets..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="preset-list">
            {filteredPresets.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`preset-card ${
                  presetId === item.id ? "selected" : ""
                }`}
                onClick={() => setPresetId(item.id)}
              >
                <strong>{item.name}</strong>
                <small>
                  Motion: {item.motion} · Transition: {item.transition}
                </small>
                <small>
                  Look: {item.look} · VFX: {item.vfx}
                </small>
              </button>
            ))}

            {filteredPresets.length === 0 && (
              <p className="muted">No presets found.</p>
            )}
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

          {preset && (
            <div className="selected-style">
              Selected Style: <strong>{preset.name}</strong>
              <br />
              Motion: {preset.motion}
              <br />
              Transition: {preset.transition}
              <br />
              Color Look: {preset.look}
              <br />
              Text Animation: {preset.textEntrance}
              <br />
              VFX: {preset.vfx}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
