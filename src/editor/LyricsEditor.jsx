
import React, { useEffect, useMemo, useState } from "react";

const ANIMATIONS = [
  { value: "auto", label: "🎲 Auto Random" },
  { value: "zoom", label: "Zoom In" },
  { value: "pop", label: "Pop" },
  { value: "bounce", label: "Bounce" },
  { value: "rise", label: "Rise Up" },
  { value: "flicker", label: "Flicker" },
  { value: "glitch", label: "Glitch" },
  { value: "blur", label: "Blur Reveal" },
  { value: "flip", label: "3D Flip" },
  { value: "tracking", label: "Letter Tracking" },
  { value: "wave", label: "Wave" },
  { value: "soft", label: "Soft Fade" },
  { value: "speed-ramp", label: "Speed Ramp" }
];

function parseRows(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());

      if (parts.length < 2) return null;

      const start = Number(parts[0]);
      const end = Number(parts[1]);

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        end <= start
      ) {
        return null;
      }

      const hasAnimation = parts.length >= 4;

      const word = hasAnimation
        ? parts.slice(2, -1).join(" | ").trim()
        : parts.slice(2).join(" | ").trim();

      const animation = hasAnimation
        ? parts[parts.length - 1]
        : "auto";

      return {
        start,
        end,
        word,
        animation: ANIMATIONS.some((item) => item.value === animation)
          ? animation
          : "auto"
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.start - b.start);
}

function formatTime(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(2).padStart(5, "0");
  return `${minutes}:${secs}`;
}

function serializeRows(rows) {
  return rows
    .map((item) => {
      const start = Number(item.start).toFixed(2);
      const end = Number(item.end).toFixed(2);
      const word = String(item.word || "").replace(/\r?\n/g, " ");
      const animation = item.animation || "auto";

      return `${start} | ${end} | ${word} | ${animation}`;
    })
    .join("\n");
}

export function LyricsEditor({
  audioFile,
  audioCropStart = 0,
  audioCropEnd = 0,
  lyrics = [],
  onLyricsChange,
  onLyricsSettingsChange
}) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState(
    "Upload song, then generate lyrics."
  );
  const [loading, setLoading] = useState(false);

  const [offset, setOffset] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const [animationMode, setAnimationMode] = useState("auto");

  const parsed = useMemo(() => parseRows(text), [text]);

  useEffect(() => {
    onLyricsSettingsChange?.({ enabled, offset });
  }, [enabled, offset, onLyricsSettingsChange]);

  useEffect(() => {
    setText(serializeRows(lyrics || []));
  }, [lyrics]);

  function publish(nextText) {
    setText(nextText);
    onLyricsChange?.(parseRows(nextText));
  }

  function updateWord(index, field, value) {
    const rows = parsed.map((item) => ({ ...item }));

    if (!rows[index]) return;

    if (field === "word" || field === "animation") {
      rows[index][field] = value;
    } else {
      rows[index][field] = Number(value);
    }

    publish(serializeRows(rows));
  }

  function changeAnimationMode(mode) {
    setAnimationMode(mode);

    const rows = parsed.map((item) => ({
      ...item,
      animation:
        mode === "auto"
          ? "auto"
          : item.animation === "auto"
            ? "zoom"
            : item.animation
    }));

    publish(serializeRows(rows));
    setStatus(
      mode === "auto"
        ? "Auto Random animation selected."
        : "Manual animation mode selected. Har word ki animation choose karo."
    );
  }

  async function generateLyrics() {
    if (!audioFile) {
      setStatus("Pehle Audio Studio mein song upload karo.");
      return;
    }

    if (loading) return;

    const cropStart = Math.max(0, Number(audioCropStart) || 0);
    const selectedEnd = Number(audioCropEnd) || 0;

    setLoading(true);
    setStatus("Secure transcription connection bana rahe hain...");

    try {
      const tokenResponse = await fetch("/api/scribe-token", {
        method: "POST"
      });

      const tokenData = await tokenResponse.json().catch(() => ({}));

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error(
          tokenData.error || "Secure transcription token nahi mila."
        );
      }

      setStatus("AI song ke words aur exact timings nikal raha hai...");

      const form = new FormData();
      form.append("file", audioFile, audioFile.name || "song-audio.mp3");
      form.append("model_id", "scribe_v3");
      form.append("language_code", "hin");
      form.append("secondary_language_codes", "eng");
      form.append("timestamps_granularity", "word");
      form.append("tag_audio_events", "false");
      form.append("diarize", "false");

      const response = await fetch(
        "https://api.elevenlabs.io/v1/speech-to-text?token=" +
          encodeURIComponent(tokenData.token),
        {
          method: "POST",
          body: form
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail = result.detail;

        throw new Error(
          typeof detail === "string"
            ? detail
            : detail?.message || result.error || "Transcription failed."
        );
      }

      const rawWords = (
        Array.isArray(result.words) ? result.words : []
      )
        .map((item) => ({
          type: item.type,
          word: String(item.text || "").replace(/\s+/g, " ").trim(),
          start: Number(item.start),
          end: Number(item.end)
        }))
        .filter((item) =>
          item.word &&
          Number.isFinite(item.start) &&
          Number.isFinite(item.end) &&
          item.end > item.start &&
          (!item.type || item.type === "word")
        );

      if (!rawWords.length) {
        throw new Error(
          "Is audio mein clear words nahi mile. Vocals wala song try karo."
        );
      }

      const maxTime = Math.max(...rawWords.map((item) => item.end));

      const cropEnd =
        selectedEnd > cropStart
          ? Math.min(selectedEnd, maxTime)
          : maxTime;

      if (cropStart >= maxTime || cropEnd <= cropStart) {
        throw new Error(
          "Audio Studio mein crop range sahi select karo."
        );
      }

      const entries = [];

      for (const item of rawWords) {
        // Transcription timestamps full audio ke absolute seconds hain.
        // Crop ke bahar ke words hatao aur crop start subtract karo.
        if (item.end <= cropStart || item.start >= cropEnd) continue;

        const wordStart = Math.max(cropStart, item.start) - cropStart;
        const wordEnd = Math.min(cropEnd, item.end) - cropStart;

        if (wordEnd <= wordStart) continue;

        entries.push({
          start: wordStart,
          end: wordEnd,
          word: item.word,
          animation: animationMode === "auto" ? "auto" : "zoom"
        });
      }

      entries.sort((a, b) => a.start - b.start);

      for (let index = 0; index < entries.length; index++) {
        const next = entries[index + 1];

        if (next && entries[index].end > next.start) {
          entries[index].end = next.start;
        }

        if (entries[index].end <= entries[index].start) {
          entries[index].end = entries[index].start + 0.08;
        }
      }

      if (!entries.length) {
        throw new Error(
          "Selected Audio Studio crop mein usable words nahi mile."
        );
      }

      const nextText = serializeRows(entries);

      setText(nextText);
      onLyricsChange?.(entries);

      const confidence = Number(result.language_probability);

      const confidenceText = Number.isFinite(confidence)
        ? ` Language confidence: ${Math.round(confidence * 100)}%.`
        : "";

      setStatus(
        `${entries.length} word timings ready. Lyrics edit kar sakte ho.${confidenceText}`
      );
    } catch (error) {
      console.error("Lyrics generation error:", error);
      setStatus(`Lyrics error: ${error.message || "Transcription failed."}`);
    } finally {
      setLoading(false);
    }
  }

  function clearLyrics() {
    setText("");
    onLyricsChange?.([]);
    setStatus("Lyrics cleared.");
  }

  return (
    <div className="tool-section">
      <h3>🎤 Auto Song Lyrics Studio</h3>

      <p className="muted">
        Hindi song transcription, word-by-word timing aur editable lyrics
        timeline.
      </p>

      {!audioFile && (
        <p className="muted">
          Pehle Audio Studio mein song upload karo.
        </p>
      )}

      <div className="asset-card">
        <strong>Lyrics Timing & Display</strong>

        <label>
          Video mein lyrics offset · {offset.toFixed(2)}s
          <input
            className="range-control"
            type="range"
            min="0"
            max="30"
            step="0.05"
            value={offset}
            onChange={(event) => setOffset(Number(event.target.value))}
          />
        </label>

        <label>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Show animated lyrics in video
        </label>

        <button
          type="button"
          className={enabled ? "upload-button" : "tool-button"}
          onClick={() => setEnabled((current) => !current)}
          aria-pressed={enabled}
          style={{
            width: "100%",
            padding: "14px",
            marginTop: "10px",
            fontWeight: 800
          }}
        >
          {enabled
            ? "🟢 LYRICS ON — Video mein dikhengi"
            : "⚫ LYRICS OFF — Video mein nahi dikhengi"}
        </button>

        <p className="muted">
          OFF karne par lyrics delete nahi hongi.
        </p>
      </div>

      <div className="asset-card">
        <strong>🎬 Word Animation Mode</strong>

        <label>
          Animation Mode
          <select
            value={animationMode}
            onChange={(event) => changeAnimationMode(event.target.value)}
            style={{ width: "100%", padding: 12, marginTop: 7 }}
          >
            <option value="auto">🎲 Auto Random — har word par alag animation</option>
            <option value="manual">✋ Manual — har word ki animation khud select karo</option>
          </select>
        </label>

        <p className="muted">
          {animationMode === "auto"
            ? "Auto Random mode mein har word ke liye animation automatically select hogi."
            : "Manual mode mein neeche har word ke saamne animation selector milega."}
        </p>
      </div>

      <button
        type="button"
        className="upload-button"
        onClick={generateLyrics}
        disabled={!audioFile || loading}
      >
        {loading
          ? "AI Listening to Song..."
          : "🎧 Auto Listen + Generate Lyrics"}
      </button>

      <button
        type="button"
        className="tool-button"
        onClick={clearLyrics}
      >
        Clear Lyrics
      </button>

      <p className="muted">{status}</p>

      <div className="asset-card">
        <strong>Word Timeline · {parsed.length} frames</strong>

        <div
          style={{
            position: "relative",
            minHeight: 44,
            overflowX: "auto",
            padding: "8px 0"
          }}
        >
          <div style={{ display: "flex", gap: 4, minWidth: "max-content" }}>
            {parsed.map((item, index) => (
              <div
                key={`${index}-${item.start}`}
                title={`${formatTime(item.start)} - ${formatTime(item.end)} · ${item.word || "Empty text frame"}`}
                style={{
                  minWidth: 62,
                  padding: "7px 8px",
                  border: "1px solid #8b42e8",
                  borderRadius: 7,
                  background: "rgba(139,66,232,.18)",
                  fontSize: 11,
                  textAlign: "center"
                }}
              >
                <strong>{item.word || "खाली टेक्स्ट"}</strong>
                <div>{formatTime(item.start)}</div>
                <div>{item.animation || "auto"}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="asset-card">
        <strong>Edit Every Word · Start | End | Word</strong>

        <p className="muted">
          Word blank karne par bhi Start aur End valid hone tak timeline
          frame safe rahega.
        </p>

        <textarea
          rows={8}
          value={text}
          onChange={(event) => publish(event.target.value)}
          spellCheck
          placeholder={"0.00 | 0.42 | नमस्ते | auto\n0.43 | 0.85 | दुनिया | auto"}
          style={{
            width: "100%",
            fontFamily: "monospace"
          }}
        />

        {parsed.map((item, index) => (
          <div
            key={`${index}-${item.start}`}
            className="asset-card"
            style={{
              display: "grid",
              gap: 7
            }}
          >
            <strong>Word {index + 1}</strong>

            <label>
              Start (seconds)
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.start}
                onChange={(event) =>
                  updateWord(index, "start", event.target.value)
                }
              />
            </label>

            <label>
              End (seconds)
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.end}
                onChange={(event) =>
                  updateWord(index, "end", event.target.value)
                }
              />
            </label>

            <label>
              Correct word
              <input
                value={item.word}
                placeholder="Text yahan likho"
                onChange={(event) =>
                  updateWord(index, "word", event.target.value)
                }
              />
            </label>

            {animationMode === "manual" && (
              <label>
                Word {index + 1} Animation
                <select
                  value={item.animation || "zoom"}
                  onChange={(event) =>
                    updateWord(index, "animation", event.target.value)
                  }
                  style={{ width: "100%", padding: 10, marginTop: 5 }}
                >
                  {ANIMATIONS.filter((item) => item.value !== "auto").map(
                    (animation) => (
                      <option
                        key={animation.value}
                        value={animation.value}
                      >
                        {animation.label}
                      </option>
                    )
                  )}
                </select>
              </label>
            )}
          </div>
        ))}
      </div>

      <p className="muted">
        AI transcription noisy music ya unclear vocals mein galat ho sakti
        hai. Final video se pehle words aur timing check kar lena.
      </p>
    </div>
  );
}
