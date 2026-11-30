import { useEffect, useState } from "react";
import { playClick } from "../audio/retroSynth";
import { analyzeBrokenUrl } from "../utils/urlStory";

export default function WayfinderModal({ path, onClose, onGoPath }) {
  const [customPath, setCustomPath] = useState("");
  const [copied, setCopied] = useState(false);
  const analysis = analyzeBrokenUrl(path);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleJump(e) {
    e.preventDefault();
    const raw = customPath.trim();
    if (!raw) return;
    const normalized = raw.startsWith("/") ? raw : `/${raw}`;
    onGoPath(normalized);
  }

  function handleCopyUrl() {
    playClick();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => {});
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wayfinder-title"
    >
      <div className="modal-panel">
        <div className="modal-head">
          <div>
            <span className="modal-kicker">HTTP 404 · URL FORENSIC RESCUE</span>
            <h2 id="wayfinder-title">WAYFINDER.SYS</h2>
          </div>
          <button
            type="button"
            className="term-btn"
            onClick={() => {
              playClick();
              onClose();
            }}
            aria-label="Close Wayfinder"
          >
            [ESC] CLOSE
          </button>
        </div>

        <div className="wayfinder-box">
          <div className="wf-label">REQUESTED PATH</div>
          <code className="wf-path">{path}</code>
          <p className="dim wf-note">
            The server returned a real HTTP 404 status because no file exists at
            this exact URL.
          </p>
        </div>

        {analysis.diagnostics.length > 0 && (
          <div className="wf-section">
            <h3>DETECTED PATH ISSUES</h3>
            <div className="wf-list">
              {analysis.diagnostics.map((item) => (
                <div key={item.issue} className="wf-row">
                  <div>
                    <strong>{item.issue}</strong>
                    <div className="dim">{item.fix}</div>
                  </div>
                  <a className="term-link" href={item.href}>
                    TRY FIX -&gt;
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="wf-section">
          <h3>STEP UP DIRECTORY</h3>
          <div className="wf-crumbs">
            {analysis.breadcrumbs.map((crumb) => (
              <a key={crumb.href} className="term-btn" href={crumb.href}>
                {crumb.label}
              </a>
            ))}
          </div>
        </div>

        <div className="wf-section">
          <h3>RECOMMENDED DESTINATIONS</h3>
          <div className="wf-list">
            {analysis.suggestions.map((route) => (
              <div key={route.path} className="wf-row">
                <div>
                  <span className="wf-tag">{route.kind}</span>{" "}
                  <strong>{route.title}</strong>
                  <div className="dim">{route.description}</div>
                </div>
                <a className="term-link" href={route.path}>
                  {route.path === "/" ? "GO HOME ->" : "LOAD DISK ->"}
                </a>
              </div>
            ))}
          </div>
        </div>

        <form className="wf-form" onSubmit={handleJump}>
          <label htmlFor="wf-jump-input" className="wf-label">
            JUMP TO ANY ROUTE OR TEST ANOTHER 404 DISK
          </label>
          <div className="wf-form-row">
            <input
              id="wf-jump-input"
              type="text"
              value={customPath}
              onChange={(e) => setCustomPath(e.target.value)}
              placeholder="/secret-lab/tape-09"
              autoComplete="off"
            />
            <button type="submit" className="term-btn primary">
              [ GO ]
            </button>
          </div>
        </form>

        <div className="wf-actions">
          <a className="term-btn primary" href="/">
            [H] RETURN HOME (/)
          </a>
          {window.history.length > 1 && (
            <button
              type="button"
              className="term-btn"
              onClick={() => window.history.back()}
            >
              [&lt;-] BROWSER BACK
            </button>
          )}
          <button type="button" className="term-btn" onClick={handleCopyUrl}>
            {copied ? "[OK] URL COPIED" : "[COPY BROKEN URL]"}
          </button>
        </div>
      </div>
    </div>
  );
}
