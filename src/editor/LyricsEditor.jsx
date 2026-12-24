
import React, { useEffect, useMemo, useState } from "react";

function parseRows(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      if (parts.length < 3) return null;

      const start = Number(parts[0]);
      const end = Number(parts[1]);
      const word = parts.slice(2).join(" | ").trim();

      if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start < 0 ||
        end <= start ||
        !word
      ) return null;

      return { start, end, word };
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

export function LyricsEditor({
  audioFile,
  lyrics = [],
  onLyricsChange,
  onLyricsSettingsChange
}) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState(
    "Upload song, then generate lyrics."
  );
  const [loading, setLoading] = useState(false);

  const [cropStart, setCropStart] = useState(0);
  const [cropEnd, setCropEnd] = useState(60);
  const [duration, setDuration] = useState(0);

  const [offset, setOffset] = useState(0);
  const [enabled, setEnabled] = useState(true);

  const parsed = useMemo(() => parseRows(text), [text]);

  useEffect(() => {
    onLyricsSettingsChange?.({ enabled, offset });
  }, [enabled, offset, onLyricsSettingsChange]);

  useEffect(() => {
    if (!audioFile) {
      setDuration(0);
      setCropStart(0);
      setCropEnd(60);
      return;
    }

    const url = URL.createObjectURL(audioFile);
    const audio = new Audio();

    audio.preload = "metadata";
    audio.src = url;

    audio.onloadedmetadata = () => {
      const length = Number(audio.duration) || 0;
      setDuration(length);
      setCropStart(0);
      setCropEnd(length);
    };

    audio.onerror = () => {
      setStatus("Could not read audio duration.");
    };

    return () => {
      audio.src = "";
      URL.revokeObjectURL(url);
    };
  }, [audioFile]);

  useEffect(() => {
    setText(
      (lyrics || [])
        .map((item) =>
          `${Number(item.start).toFixed(2)} | ${Number(item.end).toFixed(2)} | ${item.word}`
        )
        .join("\n")
    );
  }, [lyrics]);

  function publish(nextText) {
    setText(nextText);
    onLyricsChange?.(parseRows(nextText));
  }

  async function generateLyrics() {
    if (!audioFile) {
      setStatus("Pehle Audio Studio mein song upload karo.");
      return;
    }

    if (loading) return;

    const start = Math.max(0, Number(cropStart) || 0);
    const end = Math.min(
      duration || Number(cropEnd) || 0,
      Number(cropEnd) || duration || 0
    );

    if (end <= start) {
      setStatus("Audio crop range sahi select karo.");
      return;
    }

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

      const rawWords = (Array.isArray(result.words) ? result.words : [])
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
          "Is audio mein clear words nahi mile. Vocals wala crop try karo."
        );
      }

      const maximum = Math.max(...rawWords.map((item) => item.end));
      const scale =
        duration > 0 && maximum > duration * 10 ? 0.001 : 1;

      rawWords.forEach((item) => {
        item.start *= scale;
        item.end *= scale;
      });

      const cropLength = end - start;
      const maxTime = Math.max(...rawWords.map((item) => item.end));

      const cropRelative =
        start > 0.05 && maxTime <= cropLength + 1.5;

      const entries = [];

      for (const item of rawWords) {
        let wordStart;
        let wordEnd;

        if (cropRelative) {
          if (item.end <= 0 || item.start >= cropLength) continue;

          wordStart = Math.max(0, item.start);
          wordEnd = Math.min(cropLength, item.end);
        } else {
          if (item.end <= start || item.start >= end) continue;

          wordStart = Math.max(start, item.start) - start;
          wordEnd = Math.min(end, item.end) - start;
        }

        if (wordEnd <= wordStart) continue;

        entries.push({
          start: wordStart,
          end: wordEnd,
          word: item.word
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
        throw new Error("Selected crop mein usable words nahi mile.");
      }

      const nextText = entries
        .map((item) =>
          `${item.start.toFixed(2)} | ${item.end.toFixed(2)} | ${item.word}`
        )
        .join("\n");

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

  function previewCrop() {
    if (!audioFile) {
      setStatus("Pehle audio upload karo.");
      return;
    }

    const url = URL.createObjectURL(audioFile);
    const audio = new Audio(url);
    let cleaned = false;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      audio.pause();
      audio.src = "";
      URL.revokeObjectURL(url);
    };

    audio.onloadedmetadata = () => {
      audio.currentTime = Math.max(0, Number(cropStart) || 0);
      audio.play().catch(() => {
        setStatus("Browser ne audio preview block kiya.");
        cleanup();
      });
    };

    audio.ontimeupdate = () => {
      if (audio.currentTime >= Number(cropEnd)) {
        cleanup();
      }
    };

    audio.onerror = () => {
      setStatus("Audio preview nahi chal paya.");
      cleanup();
    };
  }

  function updateWord(index, field, value) {
    const rows = parsed.map((item) => ({ ...item }));

    if (!rows[index]) return;

    rows[index][field] =
      field === "word" ? value : Number(value);

    const nextText = rows
      .map((item) =>
        `${Number(item.start).toFixed(2)} | ${Number(item.end).toFixed(2)} | ${item.word}`
      )
      .join("\n");

    publish(nextText);
  }

  return (
    <div className="tool-section">
      <h3>🎤 Auto Song Lyrics Studio</h3>

      <p className="muted">
        Hindi song transcription, word-by-word timing aur editable lyrics timeline.
      </p>

      {!audioFile && (
        <p className="muted">
          Pehle Audio Studio mein song upload karo.
        </p>
      )}

      <div className="asset-card">
        <strong>Audio Crop</strong>

        <label>
          Start · {formatTime(cropStart)}
          <input
            className="range-control"
            type="range"
            min="0"
            max={Math.max(0, duration)}
            step="0.05"
            value={Math.min(cropStart, duration || 0)}
            onChange={(event) =>
              setCropStart(
                Math.min(Number(event.target.value), cropEnd - 0.05)
              )
            }
            disabled={!duration}
          />
        </label>

        <label>
          End · {formatTime(cropEnd)}
          <input
            className="range-control"
            type="range"
            min="0"
            max={Math.max(0, duration)}
            step="0.05"
            value={Math.min(cropEnd, duration || 0)}
            onChange={(event) =>
              setCropEnd(
                Math.max(Number(event.target.value), cropStart + 0.05)
              )
            }
            disabled={!duration}
          />
        </label>

        <button
          type="button"
          className="tool-button"
          onClick={previewCrop}
          disabled={!audioFile}
        >
          ▶ Preview Selected Crop
        </button>
      </div>

      <div className="asset-card">
        <strong>Lyrics Timing & Display</strong>

        <label>
          Video mein song offset · {offset.toFixed(2)}s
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

        {/* Original checkbox — kept as requested */}
        <label>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Show animated lyrics in video
        </label>

        {/* Separate ON/OFF button */}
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
          Offset se lyrics ka video mein aane ka time adjust hoga.
          OFF karne par lyrics delete nahi hongi.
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
        <strong>Word Timeline · {parsed.length} words</strong>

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
                title={`${formatTime(item.start)} - ${formatTime(item.end)} · ${item.word}`}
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
                <strong>{item.word}</strong>
                <div>{formatTime(item.start)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="asset-card">
        <strong>Edit Every Word · Start | End | Word</strong>

        <p className="muted">
          Kisi bhi word ki spelling aur timing yahan sudhar sakte ho.
        </p>

        <textarea
          rows={8}
          value={text}
          onChange={(event) => publish(event.target.value)}
          spellCheck
          placeholder={"0.00 | 0.42 | नमस्ते\n0.43 | 0.85 | दुनिया"}
          style={{ width: "100%", fontFamily: "monospace" }}
        />

        {parsed.map((item, index) => (
          <div
            key={`${index}-${item.start}`}
            className="asset-card"
            style={{ display: "grid", gap: 7 }}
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
                onChange={(event) =>
                  updateWord(index, "word", event.target.value)
                }
              />
            </label>
          </div>
        ))}
      </div>

      <p className="muted">
        AI transcription noisy music ya unclear vocals mein galat ho sakti hai.
        Final video se pehle words aur timing check kar lena.
      </p>
    </div>
  );
}
