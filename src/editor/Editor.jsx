import React, { useEffect, useMemo, useRef, useState } from "react";
import { PRESET_CATEGORIES, getPresets } from "../presets/library.js";
import { RemotionPreview } from "./RemotionPreview.jsx";
import { VideoEngine } from "./VideoEngine.jsx";
import { LyricsEditor } from "./LyricsEditor.jsx";
import { ExportStudio } from "./ExportStudio.jsx";
import { analyzeSong } from "../audio/beatAnalyzer.js";
import AnimationGallery from "./AnimationGallery.jsx";
import EditorTimeline from "./EditorTimeline.jsx";
import VideoAnimationExtractor from "./VideoAnimationExtractor.jsx";
function readPhotoAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Photo loading failed."));
      }
    };

    reader.onerror = () => {
      reject(reader.error || new Error("Photo could not be read."));
    };

    reader.readAsDataURL(file);
  });
}

const TABS = ["Media", "Presets", "Text", "Audio", "Adjust"];

function formatAudioTime(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(value / 60);
  const secs = (value % 60).toFixed(1).padStart(4, "0");
  return `${String(minutes).padStart(2, "0")}:${secs}`;
}

export function Editor() {
  const [category, setCategory] = useState("wedding");
  const [presetId, setPresetId] = useState("wedding-001");
const [showAnimationGallery, setShowAnimationGallery] = useState(false);
const [appliedAnimation, setAppliedAnimation] = useState(null);
  const [photos, setPhotos] = useState([]);
  const photosRef = useRef([]);
    const playerRef = useRef(null);
  const [timelineTime, setTimelineTime] = useState(0);

  function handleTimelineSeek(seconds) {
    const frame = Math.round(seconds * 30);
    playerRef.current?.seekTo(frame);
    setTimelineTime(seconds);
  }
  
  function handlePreviewTransform(transform) {
    const frame = Math.max(0, Math.round(timelineTime * 30));

    setAppliedAnimation((previous) => {
      if (!previous) return previous;

      const keyframes = Array.isArray(previous.keyframes)
        ? [...previous.keyframes]
        : [];

      const keyframe = {
        id: `preview-${frame}`,
        frame,
        x: Number(transform.x) || 0,
        y: Number(transform.y) || 0,
        scale: Math.max(0.05, Number(transform.scale) || 1),
        rotation: Number(transform.rotation) || 0,
        opacity: 1
      };

      const existingIndex = keyframes.findIndex(
        (item) => Number(item.frame) === frame
      );

      if (existingIndex >= 0) {
        keyframes[existingIndex] = {
          ...keyframes[existingIndex],
          ...keyframe
        };
      } else {
        keyframes.push(keyframe);
      }

      keyframes.sort((a, b) => a.frame - b.frame);

      return {
        ...previous,
        keyframes
      };
    });
  }

  const photo = photos[0]?.url || "";

  const [videoAsset, setVideoAsset] = useState([]);

  const [title, setTitle] = useState("Forever Together");
  const [subtitle, setSubtitle] = useState("A beautiful love story");
  const [textStyle, setTextStyle] = useState({
    fontFamily: "Arial",
    fontSize: 50,
    color: "#ffffff",
    bold: false,
    italic: false,
    underline: false,
    align: "center",
    outlineColor: "#000000",
    outlineWidth: 0,
    shadowColor: "#000000",
    shadowBlur: 12,
    letterSpacing: 2,
    lineHeight: 1.15
  });

  const [subtitleStyle, setSubtitleStyle] = useState({
    fontFamily: "Arial",
    fontSize: 24,
    color: "#ffffff",
    bold: false,
    italic: false,
    underline: false,
    align: "center",
    outlineColor: "#000000",
    outlineWidth: 0,
    shadowColor: "#000000",
    shadowBlur: 8,
    letterSpacing: 2,
    lineHeight: 1.2
  });
  const [lyricStyle, setLyricStyle] = useState({
  fontFamily: "Arial Black",
  fontSize: 40,
  color: "#ffffff",
  bold: true,
  italic: false,
  underline: false,
  align: "center",
  outlineColor: "#000000",
  outlineWidth: 2,
  shadowColor: "#000000",
  shadowBlur: 12,
  letterSpacing: 1,
  lineHeight: 1
});
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Media");
  const [aspect, setAspect] = useState("9:16");

  const [audioName, setAudioName] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [volume, setVolume] = useState(80);
  const audioRef = useRef(null);

  const [audioDuration, setAudioDuration] = useState(0);
  const [audioCropStart, setAudioCropStart] = useState(0);
  const [audioCropEnd, setAudioCropEnd] = useState(0);
  const [audioCropPlaying, setAudioCropPlaying] = useState(false);

  const [lyrics, setLyrics] = useState([]);
  const [lyricsEnabled, setLyricsEnabled] = useState(true);
  const [lyricsOffset, setLyricsOffset] = useState(0);

  const [songAnalysis, setSongAnalysis] = useState(null);
  const [analysisState, setAnalysisState] = useState("idle");
  const [analysisError, setAnalysisError] = useState("");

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
        item.textEntrance,
        item.typography,
        item.cameraMovement,
        item.photoMovement,
        item.textAnimation,
        item.glitch
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [presets, search]);

  const preset =
    presets.find((item) => item.id === presetId) || presets[0];

  const videoDuration = useMemo(() => {
    if (!Array.isArray(videoAsset)) return 0;

    return videoAsset.reduce((sum, item) => {
      const start = Number(item.start ?? 0);
      const end = Number(item.end ?? 0);
      return sum + Math.max(0, end - start);
    }, 0);
  }, [videoAsset]);

  const hasMedia = photos.length > 0 || videoAsset.length > 0;

// Each photo uses 5 seconds.
const PHOTO_DURATION_SECONDS = 5;

const compositionDuration =
  photos.length * PHOTO_DURATION_SECONDS + videoDuration;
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

  function updatePhotos(updater) {
    setPhotos((previous) => {
      const next =
        typeof updater === "function"
          ? updater(previous)
          : updater;

      photosRef.current = next;
      return next;
    });
  }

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

  async function handlePhoto(event) {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const validFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (!validFiles.length) {
      alert("Please select image files.");
      event.target.value = "";
      return;
    }

    try {
      const newPhotos = await Promise.all(
        validFiles.map(async (file) => ({
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          url: await readPhotoAsDataURL(file),
          file
        }))
      );

      updatePhotos((previous) => [
        ...previous,
        ...newPhotos
      ]);
    } catch (error) {
      console.error("Photo import failed:", error);
      alert("Photo load nahi hui. Please dobara try karo.");
    } finally {
      event.target.value = "";
    }
  }

  function removePhoto(id) {
    updatePhotos((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function clearPhotos() {
    updatePhotos([]);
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

    setAudioFile(file);
    setAudioName(file.name);

    setAudioDuration(0);
    setAudioCropStart(0);
    setAudioCropEnd(0);
    setAudioCropPlaying(false);

    setSongAnalysis(null);
    setAnalysisState("idle");
    setAnalysisError("");

    setLyrics([]);
    setLyricsOffset(0);
    setLyricsEnabled(true);

    event.target.value = "";
  }

  function handleAudioMetadata(event) {
    const duration = Number(event.currentTarget.duration) || 0;

    setAudioDuration(duration);
    setAudioCropStart(0);
    setAudioCropEnd(duration);
  }

  function handleAudioTimeUpdate(event) {
    const audio = event.currentTarget;

    if (
      audioCropPlaying &&
      audioCropEnd > audioCropStart &&
      audio.currentTime >= audioCropEnd
    ) {
      audio.pause();
      audio.currentTime = audioCropStart;
      setAudioCropPlaying(false);
    }
  }

  function previewAudioCrop() {
    const audio = audioRef.current;

    if (!audio || !audioDuration) return;

    audio.pause();
    audio.currentTime = audioCropStart;
    setAudioCropPlaying(true);

    audio.play().catch(() => {
      setAudioCropPlaying(false);
    });
  }

  function stopAudioCropPreview() {
    const audio = audioRef.current;

    if (audio) {
      audio.pause();
      audio.currentTime = audioCropStart;
    }

    setAudioCropPlaying(false);
  }
  function handleResetSongAnalysis() {
    if (analysisState === "analyzing") return;

    setSongAnalysis(null);
    setAnalysisState("idle");
    setAnalysisError("");
  }
  async function handleAnalyzeSong() {
    if (!audioFile) {
      alert("Please upload a song first.");
      return;
    }

    setAnalysisState("analyzing");
    setAnalysisError("");

    try {
      const result = await analyzeSong(audioFile);
      setSongAnalysis(result);
      setAnalysisState("done");
    } catch (error) {
      console.error("Song analysis failed:", error);
      setAnalysisError(error.message || "Song analysis failed.");
      setAnalysisState("error");
    }
  }

  function handleCategory(event) {
    const next = event.target.value;
    setCategory(next);
    setPresetId(`${next}-001`);
    setSearch("");
  }

  function handleLyricsSettings(settings) {
    if (!settings) return;

    setLyricsEnabled(Boolean(settings.enabled));

    const nextOffset = Number(settings.offset);

    if (Number.isFinite(nextOffset)) {
      setLyricsOffset(nextOffset);
    }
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

      
      <nav className="editor-tabs premiere-tool-bar" aria-label="Editor tools">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={
              activeTab === tab
                ? "editor-tab active premiere-tool-button"
                : "editor-tab premiere-tool-button"
            }
            onClick={() => setActiveTab(tab)}
          >
            {tab === "Media" && "▣ "}
            {tab === "Presets" && "✦ "}
            {tab === "Text" && "T "}
            {tab === "Audio" && "♫ "}
            {tab === "Adjust" && "⚙ "}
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
              photos={photos}
              title={title}
              subtitle={subtitle}
              textStyle={textStyle}
lyricStyle={lyricStyle}
              presetId={preset.id}
              aspect={aspect}
              audioUrl={audioUrl}
              volume={volume / 100}
              videoAsset={videoAsset}
              beatData={songAnalysis}
              lyrics={lyrics}
              lyricsEnabled={lyricsEnabled}
              lyricsOffset={lyricsOffset}
              audioCropStart={audioCropStart}
              audioCropEnd={audioCropEnd}
              customAnimation={category === "wedding" ? appliedAnimation : null}
                      onTransformChange={handlePreviewTransform}
              playerRef={playerRef}
onFrameUpdate={(frame) => setTimelineTime(frame / 30)}
              />
          </div>

          {activeTab === "Media" && (
  <div className="preview-toolbar">
            <label className="upload-button">
              ＋ Add Photos
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhoto}
                hidden
              />
            </label>

            <label className="library-label">
              Canvas Ratio
              <select
                className="library-select"
                value={aspect}
                onChange={(event) => setAspect(event.target.value)}
              >
                <option>9:16</option>
                <option>16:9</option>
                <option>1:1</option>
                <option>4:5</option>
              </select>
            </label>
                    

            
                    </div>
          )}
        </div>

        <div className="controls-panel">
          <div className="section-heading">
            <h2>{activeTab} Studio</h2>
            <span>EDITOR TOOLS</span>
          </div>
          {(activeTab === "Media" || activeTab === "Presets") && (
  <aside className="left-tools">
          {activeTab === "Media" && (
            <div className="tool-section">
              <p className="muted">
                Import and manage your creative assets.
                Multiple photos can be selected together.
              </p>

              <label className="upload-button">
                ＋ Import Multiple Photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhoto}
                  hidden
                />
              </label>

              <div className="asset-card">
                <strong>Photo Library · {photos.length} files</strong>

                {photos.length ? (
                  <>
                    {photos.map((item, index) => (
                      <div className="asset-card" key={item.id}>
                        <span>{index + 1}. {item.name}</span>
                        <button
                          type="button"
                          onClick={() => removePhoto(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="tool-button"
                      onClick={clearPhotos}
                    >
                      Clear All Photos
                    </button>
                  </>
                ) : (
                  <span>No images imported</span>
                )}
              </div>

              <div className="asset-card">
                <strong>Video Layer</strong>
                <span>
                  {videoAsset.length
                    ? `${videoAsset.length} videos imported`
                    : "No video imported"}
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
                onChange={(event) => setSearch(event.target.value)}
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
                      Camera: {item.cameraMovement || item.motion}
                      {" · "}
                      Transition: {item.transition}
                    </small>
                    <small>
                      Look: {item.look}
                      {" · "}
                      Text: {item.textAnimation || item.textEntrance}
                      {" · "}
                      VFX: {item.vfx}
                    </small>
                    <small>
                      Photo: {item.photoMovement || "standard"}
                      {" · "}
                      Glitch: {item.glitch || "none"}
                    </small>
                  </button>
                ))}

                {!filteredPresets.length && (
                  <p className="muted">No presets found.</p>
                )}
              </div>

              {preset && (
              <>
                <div className="selected-style">
                  <strong>Selected Video Preset</strong>
                  <br />
                  Camera: {preset.cameraMovement || preset.motion}
                  <br />
                  Transition: {preset.transition}
                  <br />
                  Speed Ramp: {preset.speedRamp || "constant"}
                  <br />
                  Glitch: {preset.glitch || "none"}
                  <br />
                  Photo Movement: {preset.photoMovement || "standard"}
                  <br />
                  Photo Crop: {preset.photoCrop || "standard"}
                  <br />
                  Photo Fix: {preset.photoFix || "standard"}
                  <br />
                  Color: {preset.look}
                  <br />
                  Typography: {preset.typography}
                  <br />
                  Text Animation: {preset.textAnimation || preset.textEntrance}
                  <br />
                  Text Effect: {preset.textEffect || "standard"}
                  <br />
                  VFX: {preset.vfx}
                  <br />
                  Sound Cue: {preset.soundCue}
                </div>
              
<div className="animation-gallery-entry">
  <VideoAnimationExtractor
    onExtract={(animation) => {
      setAppliedAnimation(animation);
      setShowAnimationGallery(true);
    }}
  />

  <button
    type="button"
    className="tool-button"
    style={{ width: "100%", marginTop: 16, padding: 14 }}
    onClick={() =>
      setShowAnimationGallery(previous => !previous)
    }
  >
    🎞 {showAnimationGallery
      ? "Close Animation Gallery"
      : "Open Animation Gallery"}
  </button>

  {showAnimationGallery && (
    <AnimationGallery
      key={appliedAnimation?.name || "animation-gallery"}
      animation={appliedAnimation || undefined}
      onApply={animation => {
        setAppliedAnimation(animation);
      }}
    />
  )}

  {appliedAnimation && (
    <div className="asset-card">
      <strong>Selected Custom Animation</strong>
      <p>{appliedAnimation.name}</p>
      <p>Motion: {appliedAnimation.motion}</p>
      <p>Transition: {appliedAnimation.transition}</p>
      <p>Duration: {appliedAnimation.duration}s</p>
    </div>
  )}
</div>


    {appliedAnimation && (
      <div className="asset-card">
        <strong>Selected Custom Animation</strong>
        <p>{appliedAnimation.name}</p>
        <p>Motion: {appliedAnimation.motion}</p>
        <p>Transition: {appliedAnimation.transition}</p>
        <p>Duration: {appliedAnimation.duration}s</p>
      </div>
    )}
  </div>
)}
                            
              </>
              )}
            </div>
                    )}
                        </aside>
)}
          {["Text", "Audio", "Adjust"].includes(activeTab) && (
  <aside className="right-tools">
          
          {activeTab === "Text" && (
            <div className="tool-section text-controls">
              <h3>✍️ Typography Studio</h3>

              <div className="asset-card">
                <strong>Main Title</strong>
                <input
                  value={title}
                  maxLength={50}
                  placeholder="Enter main title"
                  onChange={(event) =>
                    remember(event.target.value, subtitle)
                  }
                />

                <label>Font Family</label>
                <select
                  value={textStyle.fontFamily}
                  onChange={(event) =>
                    setTextStyle(prev => ({
                      ...prev,
                      fontFamily: event.target.value
                    }))
                  }
                >
                  <option>Arial</option>
                  <option>Arial Black</option>
                  <option>Calibri</option>
                  <option>Times New Roman</option>
                  <option>Verdana</option>
                  <option>Georgia</option>
                  <option>Impact</option>
                  <option>Tahoma</option>
                  <option>Trebuchet MS</option>
                  <option>Courier New</option>
                  <option>Roboto</option>
                  <option>Open Sans</option>
                  <option>Montserrat</option>
                  <option>Poppins</option>
                  <option>Lato</option>
                  <option>Oswald</option>
                </select>

                <label>
                  Text Size: {textStyle.fontSize}
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={textStyle.fontSize}
                    onChange={(event) =>
                      setTextStyle(prev => ({
                        ...prev,
                        fontSize: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>Text Colour</label>
                <input
                  type="color"
                  value={textStyle.color}
                  onChange={(event) =>
                    setTextStyle(prev => ({
                      ...prev,
                      color: event.target.value
                    }))
                  }
                />

                <div className="text-style-options">
                  <label>
                    <input
                      type="checkbox"
                      checked={textStyle.bold}
                      onChange={(event) =>
                        setTextStyle(prev => ({
                          ...prev,
                          bold: event.target.checked
                        }))
                      }
                    />
                    Bold
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      checked={textStyle.italic}
                      onChange={(event) =>
                        setTextStyle(prev => ({
                          ...prev,
                          italic: event.target.checked
                        }))
                      }
                    />
                    Italic
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      checked={textStyle.underline}
                      onChange={(event) =>
                        setTextStyle(prev => ({
                          ...prev,
                          underline: event.target.checked
                        }))
                      }
                    />
                    Underline
                  </label>
                </div>

                <label>Text Alignment</label>
                <select
                  value={textStyle.align}
                  onChange={(event) =>
                    setTextStyle(prev => ({
                      ...prev,
                      align: event.target.value
                    }))
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>

                <label>Outline Colour</label>
                <input
                  type="color"
                  value={textStyle.outlineColor}
                  onChange={(event) =>
                    setTextStyle(prev => ({
                      ...prev,
                      outlineColor: event.target.value
                    }))
                  }
                />

                <label>
                  Outline Width: {textStyle.outlineWidth}
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={textStyle.outlineWidth}
                    onChange={(event) =>
                      setTextStyle(prev => ({
                        ...prev,
                        outlineWidth: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>Shadow Colour</label>
                <input
                  type="color"
                  value={textStyle.shadowColor}
                  onChange={(event) =>
                    setTextStyle(prev => ({
                      ...prev,
                      shadowColor: event.target.value
                    }))
                  }
                />

                <label>
                  Shadow Blur: {textStyle.shadowBlur}
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={textStyle.shadowBlur}
                    onChange={(event) =>
                      setTextStyle(prev => ({
                        ...prev,
                        shadowBlur: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>
                  Letter Spacing: {textStyle.letterSpacing}
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={textStyle.letterSpacing}
                    onChange={(event) =>
                      setTextStyle(prev => ({
                        ...prev,
                        letterSpacing: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>
                  Line Height: {textStyle.lineHeight}
                  <input
                    type="range"
                    min="0.8"
                    max="2"
                    step="0.05"
                    value={textStyle.lineHeight}
                    onChange={(event) =>
                      setTextStyle(prev => ({
                        ...prev,
                        lineHeight: Number(event.target.value)
                      }))
                    }
                  />
                </label>
              </div>

              <div className="asset-card">
                <strong>Subtitle</strong>
                <input
                  value={subtitle}
                  maxLength={80}
                  placeholder="Enter subtitle"
                  onChange={(event) =>
                    remember(title, event.target.value)
                  }
                />

                <label>Font Family</label>
                <select
                  value={subtitleStyle.fontFamily}
                  onChange={(event) =>
                    setSubtitleStyle(prev => ({
                      ...prev,
                      fontFamily: event.target.value
                    }))
                  }
                >
                  <option>Arial</option>
                  <option>Arial Black</option>
                  <option>Calibri</option>
                  <option>Times New Roman</option>
                  <option>Verdana</option>
                  <option>Georgia</option>
                  <option>Impact</option>
                  <option>Tahoma</option>
                  <option>Trebuchet MS</option>
                  <option>Courier New</option>
                  <option>Roboto</option>
                  <option>Open Sans</option>
                  <option>Montserrat</option>
                  <option>Poppins</option>
                  <option>Lato</option>
                  <option>Oswald</option>
                </select>

                <label>
                  Text Size: {subtitleStyle.fontSize}
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={subtitleStyle.fontSize}
                    onChange={(event) =>
                      setSubtitleStyle(prev => ({
                        ...prev,
                        fontSize: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>Text Colour</label>
                <input
                  type="color"
                  value={subtitleStyle.color}
                  onChange={(event) =>
                    setSubtitleStyle(prev => ({
                      ...prev,
                      color: event.target.value
                    }))
                  }
                />

                <div className="text-style-options">
                  <label>
                    <input
                      type="checkbox"
                      checked={subtitleStyle.bold}
                      onChange={(event) =>
                        setSubtitleStyle(prev => ({
                          ...prev,
                          bold: event.target.checked
                        }))
                      }
                    />
                    Bold
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      checked={subtitleStyle.italic}
                      onChange={(event) =>
                        setSubtitleStyle(prev => ({
                          ...prev,
                          italic: event.target.checked
                        }))
                      }
                    />
                    Italic
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      checked={subtitleStyle.underline}
                      onChange={(event) =>
                        setSubtitleStyle(prev => ({
                          ...prev,
                          underline: event.target.checked
                        }))
                      }
                    />
                    Underline
                  </label>
                </div>

                <label>Text Alignment</label>
                <select
                  value={subtitleStyle.align}
                  onChange={(event) =>
                    setSubtitleStyle(prev => ({
                      ...prev,
                      align: event.target.value
                    }))
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>

                <label>Outline Colour</label>
                <input
                  type="color"
                  value={subtitleStyle.outlineColor}
                  onChange={(event) =>
                    setSubtitleStyle(prev => ({
                      ...prev,
                      outlineColor: event.target.value
                    }))
                  }
                />

                <label>
                  Outline Width: {subtitleStyle.outlineWidth}
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={subtitleStyle.outlineWidth}
                    onChange={(event) =>
                      setSubtitleStyle(prev => ({
                        ...prev,
                        outlineWidth: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>Shadow Colour</label>
                <input
                  type="color"
                  value={subtitleStyle.shadowColor}
                  onChange={(event) =>
                    setSubtitleStyle(prev => ({
                      ...prev,
                      shadowColor: event.target.value
                    }))
                  }
                />

                <label>
                  Shadow Blur: {subtitleStyle.shadowBlur}
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={subtitleStyle.shadowBlur}
                    onChange={(event) =>
                      setSubtitleStyle(prev => ({
                        ...prev,
                        shadowBlur: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>
                  Letter Spacing: {subtitleStyle.letterSpacing}
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={subtitleStyle.letterSpacing}
                    onChange={(event) =>
                      setSubtitleStyle(prev => ({
                        ...prev,
                        letterSpacing: Number(event.target.value)
                      }))
                    }
                  />
                </label>

                <label>
                  Line Height: {subtitleStyle.lineHeight}
                  <input
                    type="range"
                    min="0.8"
                    max="2"
                    step="0.05"
                    value={subtitleStyle.lineHeight}
                    onChange={(event) =>
                      setSubtitleStyle(prev => ({
                        ...prev,
                        lineHeight: Number(event.target.value)
                      }))
                    }
                  />
                </label>
              </div>

              <div className="asset-card">
                <strong>Current Text Animation</strong>
                <span>
                  {preset.textAnimation || preset.textEntrance}
                </span>
              </div>
            </div>
          )}

{activeTab === "Text" && (
              <div className="asset-card">
                <strong>🎤 Lyrics Text Settings</strong>

                <label>Lyrics Font Family</label>
                <select
                  value={lyricStyle.fontFamily}
                  onChange={(e) => setLyricStyle(p => ({
                    ...p, fontFamily: e.target.value
                  }))}
                >
                  <option>Arial</option>
                  <option>Arial Black</option>
                  <option>Calibri</option>
                  <option>Times New Roman</option>
                  <option>Verdana</option>
                  <option>Georgia</option>
                  <option>Impact</option>
                  <option>Tahoma</option>
                  <option>Roboto</option>
                  <option>Montserrat</option>
                  <option>Poppins</option>
                  <option>Oswald</option>
                </select>

                <label>Lyrics Size: {lyricStyle.fontSize}</label>
                <input type="range" min="1" max="50"
                  value={lyricStyle.fontSize}
                  onChange={e => setLyricStyle(p => ({
                    ...p, fontSize: Number(e.target.value)
                  }))} />

                <label>Lyrics Colour</label>
                <input type="color" value={lyricStyle.color}
                  onChange={e => setLyricStyle(p => ({
                    ...p, color: e.target.value
                  }))} />

                <label>
                  <input type="checkbox" checked={lyricStyle.bold}
                    onChange={e => setLyricStyle(p => ({
                      ...p, bold: e.target.checked
                    }))} />
                  Bold
                </label>

                <label>
                  <input type="checkbox" checked={lyricStyle.italic}
                    onChange={e => setLyricStyle(p => ({
                      ...p, italic: e.target.checked
                    }))} />
                  Italic
                </label>

                <label>
                  <input type="checkbox" checked={lyricStyle.underline}
                    onChange={e => setLyricStyle(p => ({
                      ...p, underline: e.target.checked
                    }))} />
                  Underline
                </label>

                <label>Alignment</label>
                <select value={lyricStyle.align}
                  onChange={e => setLyricStyle(p => ({
                    ...p, align: e.target.value
                  }))}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>

                <label>Outline Colour</label>
                <input type="color" value={lyricStyle.outlineColor}
                  onChange={e => setLyricStyle(p => ({
                    ...p, outlineColor: e.target.value
                  }))} />

                <label>Outline Width: {lyricStyle.outlineWidth}</label>
                <input type="range" min="0" max="10"
                  value={lyricStyle.outlineWidth}
                  onChange={e => setLyricStyle(p => ({
                    ...p, outlineWidth: Number(e.target.value)
                  }))} />

                <label>Shadow Colour</label>
                <input type="color" value={lyricStyle.shadowColor}
                  onChange={e => setLyricStyle(p => ({
                    ...p, shadowColor: e.target.value
                  }))} />

                <label>Shadow Blur: {lyricStyle.shadowBlur}</label>
                <input type="range" min="0" max="40"
                  value={lyricStyle.shadowBlur}
                  onChange={e => setLyricStyle(p => ({
                    ...p, shadowBlur: Number(e.target.value)
                  }))} />

                <label>Letter Spacing: {lyricStyle.letterSpacing}</label>
                <input type="range" min="0" max="20"
                  value={lyricStyle.letterSpacing}
                  onChange={e => setLyricStyle(p => ({
                    ...p, letterSpacing: Number(e.target.value)
                  }))} />

                <label>Line Height: {lyricStyle.lineHeight}</label>
                <input type="range" min="0.8" max="2" step="0.05"
                  value={lyricStyle.lineHeight}
                  onChange={e => setLyricStyle(p => ({
                    ...p, lineHeight: Number(e.target.value)
                  }))} />
              </div>
)}
          {activeTab === "Audio" && (
            <div className="tool-section">
              <h3>🎵 Audio Studio</h3>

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
                  <strong>🎵 Audio Crop Studio</strong>

                  <p className="muted">
                    Song ka Start aur End select karke sirf wahi part video mein lagao.
                  </p>

                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    controls
                    preload="metadata"
                    onLoadedMetadata={handleAudioMetadata}
                    onTimeUpdate={handleAudioTimeUpdate}
                    onEnded={() => setAudioCropPlaying(false)}
                    style={{
                      width: "100%",
                      marginTop: 12
                    }}
                  />

                  <p className="muted">
                    Total Duration: {formatAudioTime(audioDuration)}
                  </p>

                  <label className="library-label">
                    Crop Start · {formatAudioTime(audioCropStart)}
                    <input
                      className="range-control"
                      type="range"
                      min="0"
                      max={audioDuration || 0}
                      step="0.1"
                      value={Math.min(audioCropStart, audioDuration || 0)}
                      disabled={!audioDuration}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setAudioCropStart(
                          Math.min(value, Math.max(0, audioCropEnd - 0.1))
                        );
                        setAudioCropPlaying(false);
                        if (audioRef.current) audioRef.current.pause();
                      }}
                    />
                  </label>

                  <label className="library-label">
                    Crop End · {formatAudioTime(audioCropEnd)}
                    <input
                      className="range-control"
                      type="range"
                      min="0"
                      max={audioDuration || 0}
                      step="0.1"
                      value={Math.min(audioCropEnd, audioDuration || 0)}
                      disabled={!audioDuration}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setAudioCropEnd(
                          Math.max(value, audioCropStart + 0.1)
                        );
                        setAudioCropPlaying(false);
                        if (audioRef.current) audioRef.current.pause();
                      }}
                    />
                  </label>

                  <div className="asset-card">
                    <strong>Selected Song Part</strong>
                    <p>
                      {formatAudioTime(audioCropStart)} – {formatAudioTime(audioCropEnd)}
                    </p>
                    <p>
                      Clip Length: {formatAudioTime(
                        Math.max(0, audioCropEnd - audioCropStart)
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="upload-button"
                    onClick={
                      audioCropPlaying
                        ? stopAudioCropPreview
                        : previewAudioCrop
                    }
                    disabled={!audioDuration || audioCropEnd <= audioCropStart}
                    style={{ width: "100%", padding: 13 }}
                  >
                    {audioCropPlaying
                      ? "⏹ Stop Crop Preview"
                      : "▶ Play Selected Song Crop"}
                  </button>
                </div>
              )}

              {audioFile && (
                <div className="asset-card">
                  <strong>AI Music Analysis</strong>

                  <button
                    type="button"
                    className="tool-button"
                    onClick={handleAnalyzeSong}
                    disabled={analysisState === "analyzing"}
                  >
                    {analysisState === "analyzing"
                      ? "Analyzing Song..."
                      : "Analyze Song"}
                  </button>
                  <button
                    type="button"
                    className="tool-button"
                    onClick={handleResetSongAnalysis}
                    disabled={
                      analysisState === "idle" ||
                      analysisState === "analyzing"
                    }
                    style={{ width: "100%", marginTop: 8 }}
                  >
                    ↺ Reset Analysis
                  </button>
                  {analysisState === "done" && songAnalysis && (
                    <div>
                      <p>
                        Estimated BPM: {songAnalysis.bpm || "Not detected"}
                      </p>
                      <p>
                        Detected Beats: {songAnalysis.beatCount}
                      </p>
                      <p>
                        Song Duration:{" "}
                        {Number(songAnalysis.duration || 0).toFixed(1)} seconds
                      </p>
                      <p>Analysis: Complete</p>
                    </div>
                  )}

                  {analysisState === "error" && (
                    <p className="muted">{analysisError}</p>
                  )}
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
                  onChange={(event) =>
                    setVolume(Number(event.target.value))
                  }
                />
              </label>

              <p className="muted">
                Analyze your uploaded song to detect beat timings.
              </p>

              <div className="asset-card">
                <LyricsEditor
                  audioFile={audioFile}
                  audioCropStart={audioCropStart}
                  audioCropEnd={audioCropEnd}
                  lyrics={lyrics}
                  onLyricsChange={setLyrics}
                  onLyricsSettingsChange={handleLyricsSettings}
                />
              </div>

              <div className="asset-card">
                <strong>Lyrics Preview Connection</strong>
                <p>
                  Animated Lyrics:{" "}
                  {lyricsEnabled ? "Enabled" : "Disabled"}
                </p>
                <p>
                  Lyrics Offset: {lyricsOffset.toFixed(2)} seconds
                </p>
                <p>Words: {lyrics.length}</p>
              </div>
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
                  onChange={(event) => setAspect(event.target.value)}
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
                  onChange={(event) =>
                    setStartTrim(
                      Math.min(Number(event.target.value), endTrim - 5)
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
                  onChange={(event) =>
                    setEndTrim(
                      Math.max(Number(event.target.value), startTrim + 5)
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
                        </aside>
)}
        </div>
      </section>
      {activeTab === "Media" && (
<section className="premiere-timeline-panel">
  <div className="section-heading">
    <h2>Timeline Editor</h2>
    <span>MULTI-TRACK WORKSPACE</span>
  </div>

  <EditorTimeline
    duration={Math.max(1, compositionDuration)}
    photos={photos}
    videos={videoAsset}
    audioName={audioName}
    animation={appliedAnimation}
    currentTime={timelineTime}
    onSeek={handleTimelineSeek}
    onAnimationChange={setAppliedAnimation}
      onPhotosChange={updatePhotos}
    onVideosChange={setVideoAsset}
    />
</section>
      )}
      {activeTab === "Media" && (
  <section className="video-engine-panel">
        <VideoEngine
          onVideoChange={(asset) => setVideoAsset(asset)}
        />
      </section>
      )}

      <ExportStudio
        photos={photos}
        videoAsset={videoAsset}
        title={title}
        subtitle={subtitle}
        textStyle={textStyle}
subtitleStyle={subtitleStyle}
        lyricStyle={lyricStyle}
        presetId={preset.id}
        aspect={aspect}
        audioUrl={audioUrl}
        volume={volume / 100}
        beatData={songAnalysis}
        lyrics={lyrics}
        lyricsEnabled={lyricsEnabled}
        lyricsOffset={lyricsOffset}
        audioCropStart={audioCropStart}
        audioCropEnd={audioCropEnd}
        customAnimation={category === "wedding" ? appliedAnimation : null}
      />

      <footer className="studio-footer">
        PROPERTY STUDIO AI · Creative workspace
      </footer>
    </main>
  );
}
