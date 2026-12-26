import React, { useEffect, useState } from "react";

const DB_NAME = "property-studio-animation-gallery";
const STORE_NAME = "animations";
const DB_VERSION = 1;

const DEFAULT_ANIMATION = {
  version: 1,
  name: "My Wedding Animation",
  category: "wedding",
  duration: 5,
  fps: 30,
  motion: "ken-burns-in",
  transition: "fade",
  chromaKey: {
    enabled: false,
    color: "#00ff00",
    tolerance: 35,
    softness: 10
  },
  effects: {
    glow: 0,
    blur: 0,
    vignette: 0,
    flash: 0
  },
  keyframes: [
    {
      id: "start",
      frame: 0,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      opacity: 1
    },
    {
      id: "end",
      frame: 150,
      x: 0,
      y: 0,
      scale: 1.2,
      rotation: 0,
      opacity: 1
    }
  ]
};

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "id"
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function galleryRequest(mode, action) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const request = action(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);

    transaction.oncomplete = () => db.close();
    transaction.onerror = () => reject(transaction.error);
  });
}

function cleanAnimation(animation) {
  const source = animation || DEFAULT_ANIMATION;

  // Only animation settings are retained.
  // Media URLs, blobs, files and photo objects are deliberately excluded.
  return {
    version: 1,
    name: String(source.name || "My Animation").slice(0, 80),
    category: "wedding",
    duration: Math.max(1, Number(source.duration) || 5),
    fps: Math.max(1, Number(source.fps) || 30),
    motion: String(source.motion || "ken-burns-in"),
    transition: String(source.transition || "fade"),

    chromaKey: {
      enabled: Boolean(source.chromaKey?.enabled),
      color: String(source.chromaKey?.color || "#00ff00"),
      tolerance: Number(source.chromaKey?.tolerance ?? 35),
      softness: Number(source.chromaKey?.softness ?? 10)
    },

    effects: {
      glow: Number(source.effects?.glow || 0),
      blur: Number(source.effects?.blur || 0),
      vignette: Number(source.effects?.vignette || 0),
      flash: Number(source.effects?.flash || 0)
    },

    keyframes: Array.isArray(source.keyframes)
      ? source.keyframes.map((frame, index) => ({
          id: String(frame.id || `key-${index}`),
          frame: Number(frame.frame) || 0,
          x: Number(frame.x) || 0,
          y: Number(frame.y) || 0,
          scale: Number(frame.scale) || 1,
          rotation: Number(frame.rotation) || 0,
          opacity: Math.max(
            0,
            Math.min(1, Number(frame.opacity ?? 1))
          )
        }))
      : []
  };
}

function downloadJSON(animation) {
  const data = cleanAnimation(animation);
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download =
    `${data.name.replace(/[^a-z0-9-_]/gi, "-")}.animation.json`;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

export default function AnimationGallery({
  animation = DEFAULT_ANIMATION,
  onApply = () => {},
  onClose = null
}) {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(() =>
    cleanAnimation(animation)
  );
  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshGallery() {
    try {
      const result = await galleryRequest(
        "readonly",
        store => store.getAll()
      );

      setItems(
        Array.isArray(result)
          ? result.sort((a, b) => b.updatedAt - a.updatedAt)
          : []
      );
    } catch (error) {
      console.error(error);
      setStatus("Gallery load nahi ho payi.");
    }
  }

  useEffect(() => {
    refreshGallery();
  }, []);

  function updateDraft(key, value) {
    setDraft(previous => ({
      ...previous,
      [key]: value
    }));
  }

  async function saveAnimation() {
    const name = draft.name.trim();

    if (!name) {
      setStatus("Animation ka naam likhiye.");
      return;
    }

    setBusy(true);

    try {
      const safeData = cleanAnimation({
        ...draft,
        name
      });

      const record = {
        id: selectedId || crypto.randomUUID(),
        ...safeData,
        updatedAt: Date.now()
      };

      await galleryRequest("readwrite", store =>
        store.put(record)
      );

      setSelectedId(record.id);
      setDraft(safeData);
      await refreshGallery();
      setStatus("Animation Gallery mein save ho gayi.");
    } catch (error) {
      console.error(error);
      setStatus("Save nahi hua. Browser storage check karein.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteAnimation(id) {
    const confirmed = window.confirm(
      "Kya aap is animation ko delete karna chahte hain?"
    );

    if (!confirmed) return;

    try {
      await galleryRequest("readwrite", store =>
        store.delete(id)
      );

      if (selectedId === id) {
        setSelectedId("");
      }

      await refreshGallery();
      setStatus("Animation delete ho gayi.");
    } catch (error) {
      console.error(error);
      setStatus("Delete nahi ho paya.");
    }
  }

  function applyAnimation(item) {
    const safeData = cleanAnimation(item);
    setDraft(safeData);
    setSelectedId(item.id);
    onApply(safeData);
    setStatus("Animation apply kar di gayi.");
  }

  function importAnimation(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const safeData = cleanAnimation(parsed);

        setDraft(safeData);
        setSelectedId("");
        setStatus("Animation import ho gayi. Save dabakar Gallery mein rakhein.");
      } catch {
        setStatus("Invalid animation JSON file.");
      }

      event.target.value = "";
    };

    reader.readAsText(file);
  }

  return (
    <section className="animation-gallery">
      <div className="animation-gallery-header">
        <div>
          <h2>🎞 Animation Gallery</h2>
          <p>Save, reuse and download your wedding animations.</p>
        </div>

        {onClose && (
          <button
            type="button"
            className="tool-button"
            onClick={onClose}
          >
            Close
          </button>
        )}
      </div>

      <div className="animation-editor-card">
        <h3>Create / Edit Animation</h3>

        <label>
          Animation Name
          <input
            value={draft.name}
            onChange={event =>
              updateDraft("name", event.target.value)
            }
            placeholder="My Wedding Animation"
          />
        </label>

        <div className="animation-form-grid">
          <label>
            Motion
            <select
              value={draft.motion}
              onChange={event =>
                updateDraft("motion", event.target.value)
              }
            >
              <option value="ken-burns-in">Ken Burns In</option>
              <option value="ken-burns-out">Ken Burns Out</option>
              <option value="pan-horizontal">Horizontal Pan</option>
              <option value="pan-vertical">Vertical Pan</option>
              <option value="diagonal-drift">Diagonal Drift</option>
              <option value="3d-zoom">3D Zoom</option>
              <option value="static-reveal">Static Reveal</option>
            </select>
          </label>

          <label>
            Transition
            <select
              value={draft.transition}
              onChange={event =>
                updateDraft("transition", event.target.value)
              }
            >
              <option value="fade">Fade</option>
              <option value="dissolve">Dissolve</option>
              <option value="zoom">Zoom</option>
              <option value="blur">Blur</option>
              <option value="wipe">Wipe</option>
              <option value="spin">Spin</option>
              <option value="flash">Flash</option>
            </select>
          </label>

          <label>
            Duration (seconds)
            <input
              type="number"
              min="1"
              max="60"
              value={draft.duration}
              onChange={event =>
                updateDraft("duration", Number(event.target.value))
              }
            />
          </label>

          <label>
            FPS
            <select
              value={draft.fps}
              onChange={event =>
                updateDraft("fps", Number(event.target.value))
              }
            >
              <option value="24">24 FPS</option>
              <option value="25">25 FPS</option>
              <option value="30">30 FPS</option>
              <option value="60">60 FPS</option>
            </select>
          </label>
        </div>

        <h3>Chroma Key Settings</h3>

        <label className="animation-check">
          <input
            type="checkbox"
            checked={draft.chromaKey.enabled}
            onChange={event =>
              updateDraft("chromaKey", {
                ...draft.chromaKey,
                enabled: event.target.checked
              })
            }
          />
          Enable Chroma Key
        </label>

        <div className="animation-form-grid">
          <label>
            Key Color
            <input
              type="color"
              value={draft.chromaKey.color}
              onChange={event =>
                updateDraft("chromaKey", {
                  ...draft.chromaKey,
                  color: event.target.value
                })
              }
            />
          </label>

          <label>
            Tolerance: {draft.chromaKey.tolerance}
            <input
              type="range"
              min="0"
              max="100"
              value={draft.chromaKey.tolerance}
              onChange={event =>
                updateDraft("chromaKey", {
                  ...draft.chromaKey,
                  tolerance: Number(event.target.value)
                })
              }
            />
          </label>

          <label>
            Edge Softness: {draft.chromaKey.softness}
            <input
              type="range"
              min="0"
              max="100"
              value={draft.chromaKey.softness}
              onChange={event =>
                updateDraft("chromaKey", {
                  ...draft.chromaKey,
                  softness: Number(event.target.value)
                })
              }
            />
          </label>
        </div>

        <h3>Keyframes</h3>

        <div className="animation-keyframe-list">
          {draft.keyframes.map((frame, index) => (
            <div className="animation-keyframe" key={frame.id || index}>
              <strong>Keyframe {index + 1}</strong>

              <label>
                Frame
                <input
                  type="number"
                  min="0"
                  value={frame.frame}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      frame: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>

              <label>
                X
                <input
                  type="number"
                  value={frame.x}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      x: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>

              <label>
                Y
                <input
                  type="number"
                  value={frame.y}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      y: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>

              <label>
                Scale
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  value={frame.scale}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      scale: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>

              <label>
                Rotation
                <input
                  type="number"
                  value={frame.rotation}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      rotation: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>

              <label>
                Opacity
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.05"
                  value={frame.opacity}
                  onChange={event => {
                    const next = [...draft.keyframes];
                    next[index] = {
                      ...frame,
                      opacity: Number(event.target.value)
                    };
                    updateDraft("keyframes", next);
                  }}
                />
              </label>
            </div>
          ))}
        </div>

        <div className="animation-gallery-actions">
          <button
            type="button"
            className="tool-button primary"
            disabled={busy}
            onClick={saveAnimation}
          >
            {busy ? "Saving..." : "💾 Save Animation"}
          </button>

          <button
            type="button"
            className="tool-button"
            onClick={() => downloadJSON(draft)}
          >
            ⬇ Download Animation
          </button>

          <label className="tool-button import-animation">
            Import Animation
            <input
              type="file"
              accept=".json,.animation.json,application/json"
              onChange={importAnimation}
              hidden
            />
          </label>
        </div>

        {status && (
          <p className="animation-gallery-status">{status}</p>
        )}
      </div>

      <div className="animation-gallery-library">
        <div className="animation-gallery-title">
          <h3>Saved Wedding Animations</h3>
          <span>{items.length} saved</span>
        </div>

        {items.length === 0 ? (
          <div className="animation-gallery-empty">
            <div>🎬</div>
            <strong>No animations saved yet</strong>
            <p>Create an animation and press Save Animation.</p>
          </div>
        ) : (
          <div className="animation-gallery-grid">
            {items.map(item => (
              <article className="animation-gallery-item" key={item.id}>
                <div className="animation-gallery-icon">✦</div>

                <strong>{item.name}</strong>

                <small>
                  {item.motion} · {item.transition} · {item.duration}s
                </small>

                <div className="animation-gallery-item-actions">
                  <button
                    type="button"
                    onClick={() => applyAnimation(item)}
                  >
                    Apply
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadJSON(item)}
                  >
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDraft(cleanAnimation(item));
                      setSelectedId(item.id);
                      setStatus("Editing selected animation.");
                    }}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="danger"
                    onClick={() => deleteAnimation(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
