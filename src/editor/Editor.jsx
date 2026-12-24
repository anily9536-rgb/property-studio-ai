
import React, { useEffect, useMemo, useRef, useState } from "react";
import { PRESET_CATEGORIES, getPresets } from "../presets/library.js";
import { RemotionPreview } from "./RemotionPreview.jsx";
import { VideoEngine } from "./VideoEngine.jsx";

const TABS = ["Media", "Presets", "Text", "Audio", "Adjust"];

export function Editor() {
  const [category, setCategory] = useState("wedding");
  const [presetId, setPresetId] = useState("wedding-001");

  const [photo, setPhoto] = useState("");
  const [photoName, setPhotoName] = useState("");

  const [videoAsset, setVideoAsset] = useState(null);

  const [title, setTitle] = useState("Forever Together");
  const [subtitle, setSubtitle] = useState("A beautiful love story");

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Media");
  const [aspect, setAspect] = useState("9:16");

  const [audioName, setAudioName] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [volume, setVolume] = useState(80);
  const audioRef = useRef(null);

  const [startTrim, setStartTrim] = useState(0);
  const [endTrim, setEndTrim] = useState(100);

  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);

  const presets = useMemo(
    () => getPresets(category, "video"),
    [category]
  );

  const filteredPresets = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return presets;

    return presets.filter((item) =>
      [
        item.name,
        item.motion,
        item.transition,
        item.look,
        item.vfx,
        item.textEntrance
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      )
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

  useEffect(() => {
    return () => {
      if (audioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume, audioUrl]);

  function remember(nextTitle, nextSubtitle) {
    setHistory((items) => [
      ...items.slice(-29),
      { title, subtitle }
    ]);

    setFuture([]);
    setTitle(nextTitle);
    setSubtitle(nextSubtitle);
  }

  function undo() {
    if (!history.length) return;

    const previous = history[history.length - 1];

    setFuture((items) => [
      ...items,
      { title, subtitle }
    ]);

    setHistory((items) => items.slice(0, -1));
    setTitle(previous.title);
    setSubtitle(previous.subtitle);
  }

  function redo() {
    if (!future.length) return;

    const next = future[future.length - 1];

    setHistory((items) => [
      ...items,
      { title, subtitle }
    ]);

    setFuture((items) => items.slice(0, -1));
    setTitle(next.title);
    setSubtitle(next.subtitle);
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      event.target.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(file);

    setPhoto((oldUrl) => {
      if (oldUrl.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }

      return nextUrl;
    });

    setPhotoName(file.name);
    event.target.value = "";
  }

  function handleAudio(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      alert("Please select an audio file.");
      event.target.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(file);

    setAudioUrl((oldUrl) => {
      if (oldUrl.startsWith("blob:")) {
        URL.revokeObjectURL(oldUrl);
      }

      return nextUrl;
    });

    setAudioName(file.name);
    event.target.value = "";
  }

  function handleCategory(event) {
    const next = event.target.value;

    setCategory(next);
    setPresetId(`${next}-001`);
    setSearch("");
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <div className="brand">
            PROPERTY STUDIO <span>AI</span>
          </div>
          <small>Professional Creative Workspace</small>
        </div>

        <div className="topbar-actions">
          <button
            className="tool-button"
            onClick={undo}
            disabled={!history.length}
          >
            ↶ Undo
          </button>

          <button
            className="tool-button"
            onClick={redo}
            disabled={!future.length}
          >
            ↷ Redo
          </button>

          <div className="engine-status">
            PHOTO + VIDEO ENGINE
          </div>
        </div>
      </header>

      <nav className="editor-tabs" aria-label="Editor sections">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={
              activeTab === tab
                ? "editor-tab active"
                : "editor-tab"
            }
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </nav>

      <section className="workspace">
        <div className="preview-panel">
          <div className="section-heading">
            <h2>Live Preview</h2>
            <span>{aspect} · 30 FPS</span>
          </div>

          <div className="player-frame">
            <RemotionPreview
              photo={photo || null}
              title={title}
              subtitle={subtitle}
              presetId={preset.id}
              durationSeconds={preset.durationSeconds}
              aspect={aspect}
              audioUrl={audioUrl}
              volume={volume / 100}
              videoAsset={videoAsset}
            />
          </div>

          <div className="preview-toolbar">
            <label className="upload-button">
              ＋ Add Photo
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                hidden
              />
            </label>

            <label className="library-label">
              Canvas Ratio
              <select
                className="library-select"
                value={aspect}
                onChange={(e) => setAspect(e.target.value)}
              >
                <option>9:16</option>
                <option>16:9</option>
                <option>1:1</option>
                <option>4:5</option>
              </select>
            </label>
          </div>

          <p className="muted preview-note">
            {photoName || "No photo selected"} · Photo composition preview
          </p>

          <div className="timeline-panel">
            <div className="section-heading">
              <h3>Timeline</h3>
              <span>{preset.durationSeconds}s composition</span>
            </div>

            <div className="timeline-ruler">
              <span>00:00</span>
              <span>00:05</span>
              <span>00:10</span>
              <span>00:15</span>
              <span>00:20</span>
            </div>

            <div className="timeline-track">
              <span className="track-label">PHOTO</span>
              <div className="track-clip">
                {photoName || "Add a photo"}
              </div>
            </div>

            <div className="timeline-track">
              <span className="track-label">VIDEO</span>
              <div className="track-clip">
                {videoAsset?.name || "No video imported"}
              </div>
            </div>

            <div className="timeline-track">
              <span className="track-label">TEXT</span>
              <div className="track-clip text-clip">
                {title || "Title layer"}
              </div>
            </div>

            <div className="timeline-track">
              <span className="track-label">AUDIO</span>
              <div className="track-clip audio-clip">
                {audioName || "No audio selected"}
              </div>
            </div>
          </div>
        </div>

        <div className="controls-panel">
          <div className="section-heading">
            <h2>{activeTab} Studio</h2>
            <span>EDITOR TOOLS</span>
          </div>

          {activeTab === "Media" && (
            <div className="tool-section">
              <p className="muted">
                Import and manage your creative assets.
              </p>

              <label className="upload-button">
                ＋ Import Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  hidden
                />
              </label>

              <div className="asset-card">
                <strong>Image Layer</strong>
                <span>{photoName || "No image imported"}</span>
              </div>

              <div className="asset-card">
                <strong>Video Layer</strong>
                <span>
                  {videoAsset?.name || "No video imported"}
                </span>
                <span>
                  {videoAsset
                    ? "Video imported successfully"
                    : "Import a video in Video Engine"}
                </span>
              </div>

              <div className="asset-card">
                <strong>Canvas Format</strong>
                <span>{aspect}</span>
              </div>
            </div>
          )}

          {activeTab === "Presets" && (
            <div className="tool-section">
              <p className="muted">
                Browse the video preset library by business category.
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
                {preset.name} · {presets.length} video preset combinations
              </div>

              <input
                className="preset-search"
                type="search"
                placeholder="Search motion, transition, look..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="preset-list">
                {filteredPresets.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={
                      presetId === item.id
                        ? "preset-card selected"
                        : "preset-card"
                    }
                    onClick={() => setPresetId(item.id)}
                  >
                    <strong>{item.name}</strong>

                    <small>
                      Motion: {item.motion} · Transition: {item.transition}
                    </small>

                    <small>
                      Look: {item.look} · Text: {item.textEntrance} · VFX: {item.vfx}
                    </small>
                  </button>
                ))}

                {!filteredPresets.length && (
                  <p className="muted">No presets found.</p>
                )}
              </div>

              {preset && (
                <div className="selected-style">
                  <strong>Selected Video Preset</strong>
                  <br />
                  Motion: {preset.motion}
                  <br />
                  Transition: {preset.transition}
                  <br />
                  Color: {preset.look}
                  <br />
                  Typography: {preset.typography}
                  <br />
                  Text Animation: {preset.textEntrance}
                  <br />
                  VFX: {preset.vfx}
                  <br />
                  Sound Cue: {preset.soundCue}
                </div>
              )}
            </div>
          )}

          {activeTab === "Text" && (
            <div className="tool-section text-controls">
              <h3>Typography & Titles</h3>

              <label>
                Main Title
                <input
                  value={title}
                  maxLength={50}
                  onChange={(e) =>
                    remember(e.target.value, subtitle)
                  }
                />
              </label>

              <label>
                Subtitle
                <input
                  value={subtitle}
                  maxLength={80}
                  onChange={(e) =>
                    remember(title, e.target.value)
                  }
                />
              </label>

              <p className="muted">
                Text animation comes from the selected preset.
                Advanced font positioning and keyframes are not connected yet.
              </p>

              <div className="asset-card">
                <strong>Current Text Animation</strong>
                <span>{preset.textEntrance}</span>
              </div>
            </div>
          )}

          {activeTab === "Audio" && (
            <div className="tool-section">
              <h3>Audio Studio</h3>

              <label className="upload-button">
                ＋ Import Audio
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudio}
                  hidden
                />
              </label>

              <div className="asset-card">
                <strong>Audio File</strong>
                <span>{audioName || "No audio selected"}</span>
              </div>

              {audioUrl && (
                <div className="asset-card">
                  <strong>Audio Preview</strong>
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    controls
                    preload="metadata"
                    style={{
                      width: "100%",
                      marginTop: 12
                    }}
                  />
                </div>
              )}

              <label className="library-label">
                Volume · {volume}%
                <input
                  className="range-control"
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) =>
                    setVolume(Number(e.target.value))
                  }
                />
              </label>

              <p className="muted">
                Audio is passed to the photo Remotion preview.
                Final video audio export requires export integration.
              </p>
            </div>
          )}

          {activeTab === "Adjust" && (
            <div className="tool-section">
              <h3>Clip & Canvas Adjustments</h3>

              <label className="library-label">
                Canvas Ratio
                <select
                  className="library-select"
                  value={aspect}
                  onChange={(e) => setAspect(e.target.value)}
                >
                  <option>9:16</option>
                  <option>16:9</option>
                  <option>1:1</option>
                  <option>4:5</option>
                </select>
              </label>

              <label className="library-label">
                Clip In · {startTrim}%
                <input
                  className="range-control"
                  type="range"
                  min="0"
                  max="95"
                  value={startTrim}
                  onChange={(e) =>
                    setStartTrim(
                      Math.min(Number(e.target.value), endTrim - 5)
                    )
                  }
                />
              </label>

              <label className="library-label">
                Clip Out · {endTrim}%
                <input
                  className="range-control"
                  type="range"
                  min="5"
                  max="100"
                  value={endTrim}
                  onChange={(e) =>
                    setEndTrim(
                      Math.max(Number(e.target.value), startTrim + 5)
                    )
                  }
                />
              </label>

              <div className="asset-card">
                <strong>Trim Selection</strong>
                <span>{startTrim}% – {endTrim}%</span>
              </div>

              <p className="muted">
                These percentage controls are interface settings.
                Source-video trimming is handled separately by Video Engine.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="video-engine-panel">
        <VideoEngine
          onVideoChange={(asset) => setVideoAsset(asset)}
        />
      </section>

      <footer className="studio-footer">
        PROPERTY STUDIO AI · Creative workspace
      </footer>
    </main>
  );
}
