import { useEffect, useState } from "react";
import { playClick, startTapeLoop, stopTapeLoop } from "../audio/retroSynth";

export default function RecoveredArtifact({
  path,
  story,
  muted,
  onUnmute,
  onCopyReceipt,
  copiedReceipt,
  onReboot,
}) {
  const [tab, setTab] = useState("artifact");
  const [playing, setPlaying] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    return () => {
      stopTapeLoop();
    };
  }, []);

  // Stop tape cleanly if user mutes global SFX
  useEffect(() => {
    if (muted && playing) {
      stopTapeLoop();
      const t = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(t);
    }
  }, [muted, playing]);

  function togglePlay() {
    if (playing) {
      stopTapeLoop();
      setPlaying(false);
      playClick();
      return;
    }
    if (muted && onUnmute) {
      onUnmute();
    }
    setPlaying(true);
    startTapeLoop(story.melody, (step) => {
      setStepIdx(step);
    });
  }

  return (
    <section className="ending-view" aria-label="Restored Memory Artifact">
      <div className="ending-top">
        <div>
          <span className="kicker-line">
            RESTORATION COMPLETE // CHECKSUM VERIFIED
          </span>
          <h1 className="hero-title">
            WELCOME <span>HOME.</span>
          </h1>
        </div>

        <div className="artifact-tabs" role="tablist" aria-label="Artifact views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "artifact"}
            className={`hw-btn standalone ${tab === "artifact" ? "active" : ""}`}
            onClick={() => {
              playClick();
              setTab("artifact");
            }}
          >
            ARTIFACT &amp; TAPE
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "log"}
            className={`hw-btn standalone ${tab === "log" ? "active" : ""}`}
            onClick={() => {
              playClick();
              setTab("log");
            }}
          >
            STORY LOG
          </button>
        </div>
      </div>

      {tab === "artifact" ? (
        <div className="artifact-card">
          <pre className="artifact-ascii">{story.relic}</pre>

          <div className="artifact-meta">
            <div>
              <strong>PATH:</strong> <span className="accent">{path}</span>
            </div>
            <div>
              <strong>DISK:</strong> {story.dosName} ({story.serial})
            </div>
            <div>
              <strong>ARCHIVIST:</strong> {story.who}
            </div>

            <div className="tape-deck">
              <div className="tape-deck-head">
                <span className="tape-title">{story.tapeTitle}</span>
                <span className="tape-state">
                  {playing ? "PLAYING" : "READY"}
                </span>
              </div>

              <div className="tape-eq" aria-hidden="true">
                {story.melody.map((freq, idx) => {
                  const isCurrent = playing && idx === stepIdx;
                  const heightPct = isCurrent
                    ? 92
                    : Math.min(72, Math.max(24, Math.round((freq / 660) * 65)));
                  return (
                    <span
                      key={idx}
                      className={`eq-bar ${isCurrent ? "hot" : ""} ${
                        playing ? "active" : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                className={`term-btn ${playing ? "primary" : ""}`}
                onClick={togglePlay}
              >
                {playing ? "[ STOP MEMORY TAPE ]" : "[ PLAY MEMORY TAPE ]"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="story-archive-box">
          <pre className="file-content">
            {[
              `=== RECOVERED SHARDS (${story.dosName}) ===`,
              ...story.shardLines,
              "",
              `=== ARCHIVIST MESSAGE (${story.who}) ===`,
              story.finalLetter,
            ].join("\n")}
          </pre>
        </div>
      )}

      <div className="btn-row">
        <button
          type="button"
          className="term-btn primary"
          onClick={onCopyReceipt}
        >
          {copiedReceipt
            ? "[OK] RECEIPT COPIED TO CLIPBOARD"
            : "[ COPY RECOVERY RECEIPT ]"}
        </button>
        <a className="term-link" href="/">
          [ OPEN WORKING DIRECTORY ]
        </a>
        <button
          type="button"
          className="term-btn"
          onClick={() => {
            stopTapeLoop();
            onReboot();
          }}
        >
          [ REBOOT DISK ]
        </button>
      </div>
    </section>
  );
}
