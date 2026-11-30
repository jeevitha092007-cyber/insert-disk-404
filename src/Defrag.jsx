import { useEffect, useMemo, useRef, useState } from "react";
import { playHeadMove, playScan } from "./audio/retroSynth";
import { hashString } from "./utils/urlStory";
import "./Defrag.css";

const SIZE = 6;
const SHARD_COUNT = 3;
const STATIC_COUNT = 3;

function buildPlatterMap(path) {
  let s = hashString(path || "/") || 1;
  const taken = new Set();
  const nextCell = () => {
    while (true) {
      s = (Math.imul(s, 48271) + 1) >>> 0;
      const cell = s % (SIZE * SIZE);
      if (!taken.has(cell)) {
        taken.add(cell);
        return cell;
      }
    }
  };

  const shards = Array.from({ length: SHARD_COUNT }, nextCell);
  const statics = Array.from({ length: STATIC_COUNT }, nextCell);
  return { shards, statics };
}

function manhattan(a, b) {
  return (
    Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE)) +
    Math.abs((a % SIZE) - (b % SIZE))
  );
}

function compassHint(from, to) {
  const dr = Math.floor(to / SIZE) - Math.floor(from / SIZE);
  const dc = (to % SIZE) - (from % SIZE);
  const ns = dr < 0 ? "NORTH" : dr > 0 ? "SOUTH" : "";
  const ew = dc < 0 ? "WEST" : dc > 0 ? "EAST" : "";
  return [ns, ew].filter(Boolean).join("-") || "HERE";
}

const SYMBOL = {
  found: "#",
  hot: "!",
  warm: "~",
  cold: "-",
  bad: "X",
};

export default function Defrag({ path, shardLines, alreadyRepaired, onDone, onExit }) {
  const { shards, statics } = useMemo(() => buildPlatterMap(path), [path]);
  const [scanned, setScanned] = useState(() => {
    if (!alreadyRepaired) return {};
    return Object.fromEntries(shards.map((idx) => [idx, "found"]));
  });
  const [cursor, setCursor] = useState(0);
  const [note, setNote] = useState(
    alreadyRepaired
      ? "ALL SECTORS PREVIOUSLY REPAIRED. Magnetic index intact."
      : "Locate 3 lost shards (#). Avoid static traps (X). Arrow keys + Enter or tap."
  );

  const cells = useRef([]);

  const foundList = shards
    .map((spot, index) => (scanned[spot] === "found" ? shardLines[index] : null))
    .filter(Boolean);

  const done = foundList.length === SHARD_COUNT;
  const pct = Math.round((foundList.length / SHARD_COUNT) * 100);

  useEffect(() => {
    cells.current[0]?.focus();
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onExit();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  function scan(i) {
    if (scanned[i] || done) return;

    if (shards.includes(i)) {
      const nextCount = foundList.length + 1;
      setScanned((prev) => ({ ...prev, [i]: "found" }));
      playScan("found");
      setNote(
        nextCount === SHARD_COUNT
          ? "100% LOCK! All 3 shards recovered. Write the repaired index below."
          : `SHARD ${nextCount}/${SHARD_COUNT} RECOVERED! ${
              SHARD_COUNT - nextCount
            } remaining.`
      );
      return;
    }

    const remaining = shards.filter((s) => scanned[s] !== "found");
    let nearest = remaining[0];
    let minDist = manhattan(i, nearest);
    for (const candidate of remaining) {
      const d = manhattan(i, candidate);
      if (d < minDist) {
        minDist = d;
        nearest = candidate;
      }
    }

    if (statics.includes(i)) {
      setScanned((prev) => ({ ...prev, [i]: "bad" }));
      playScan("bad");
      setNote(
        `STATIC SPIKE! Head bounced — radar ping detects nearest shard ${compassHint(
          i,
          nearest
        )} (${minDist} away).`
      );
      return;
    }

    const level = minDist <= 1 ? "hot" : minDist <= 2 ? "warm" : "cold";
    setScanned((prev) => ({ ...prev, [i]: level }));
    playScan(level);
    setNote(
      level === "hot"
        ? "HOT (!): Magnetic spike right next to this sector!"
        : level === "warm"
        ? "WARM (~): Signal detected 2 sectors away."
        : "COLD (-): Empty platter track."
    );
  }

  function onGridKey(e) {
    const r = Math.floor(cursor / SIZE);
    const c = cursor % SIZE;
    let next;

    if (e.key === "ArrowRight") next = r * SIZE + Math.min(c + 1, SIZE - 1);
    else if (e.key === "ArrowLeft") next = r * SIZE + Math.max(c - 1, 0);
    else if (e.key === "ArrowDown") next = Math.min(r + 1, SIZE - 1) * SIZE + c;
    else if (e.key === "ArrowUp") next = Math.max(r - 1, 0) * SIZE + c;
    else return;

    e.preventDefault();
    if (next !== cursor) playHeadMove();
    setCursor(next);
    cells.current[next]?.focus();
  }

  const headRow = Math.floor(cursor / SIZE);
  const headCol = cursor % SIZE;

  return (
    <section className="defrag" aria-label="Magnetic Sector Defragmenter">
      <div className="defrag-header">
        <h2>DEFRAG.EXE // MAGNETIC PLATTER ANALYZER</h2>
        <span className="defrag-coords">
          HEAD T{headRow}:S{headCol}
        </span>
      </div>

      <div className="signal-meter">
        <span>SIGNAL LOCK</span>
        <div
          className="signal-track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="signal-fill" style={{ width: `${pct}%` }} />
        </div>
        <span>{pct}%</span>
      </div>

      <div className="defrag-layout">
        <div className="platter-frame">
          <span className="platter-corner" aria-hidden="true">
            T\S
          </span>
          <div className="sector-ruler" aria-hidden="true">
            {Array.from({ length: SIZE }, (_, col) => (
              <span key={col} className={col === headCol ? "ruler-active" : ""}>
                S{col}
              </span>
            ))}
          </div>
          <div className="track-ruler" aria-hidden="true">
            {Array.from({ length: SIZE }, (_, row) => (
              <span key={row} className={row === headRow ? "ruler-active" : ""}>
                T{row}
              </span>
            ))}
          </div>

          <div
            className="grid"
            role="grid"
            aria-label="6 by 6 magnetic disk sectors"
            onKeyDown={onGridKey}
          >
            {Array.from({ length: SIZE * SIZE }, (_, i) => {
              const state = scanned[i];
              return (
                <button
                  key={i}
                  type="button"
                  ref={(el) => {
                    cells.current[i] = el;
                  }}
                  className={`cell ${state || ""}`}
                  tabIndex={i === cursor ? 0 : -1}
                  aria-label={`Track ${Math.floor(i / SIZE)} Sector ${i % SIZE}, ${
                    state || "unscanned"
                  }`}
                  onFocus={() => setCursor(i)}
                  onClick={() => scan(i)}
                >
                  {SYMBOL[state] || "·"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="defrag-sidebar">
          <div className="shard-pips" aria-label="Recovered shard slots">
            {shards.map((spot, idx) => {
              const locked = scanned[spot] === "found";
              return (
                <span
                  key={spot}
                  className={`shard-pip ${locked ? "locked" : ""}`}
                >
                  SHARD 0{idx + 1}: {locked ? "LOCKED" : "OPEN"}
                </span>
              );
            })}
          </div>

          <div className="defrag-legend">
            <span># SHARD</span>
            <span>! HOT (1)</span>
            <span>~ WARM (2)</span>
            <span>- COLD</span>
            <span>X STATIC RADAR</span>
          </div>

          <p className="note" aria-live="polite">
            {note}
          </p>

          {foundList.length > 0 && (
            <pre className="recovered">{foundList.join("\n")}</pre>
          )}

          <div className="defrag-actions">
            {done && (
              <button
                type="button"
                className="term-btn primary"
                onClick={() => {
                  onDone();
                  onExit();
                }}
              >
                [ WRITE REPAIRED INDEX ]
              </button>
            )}
            <button type="button" className="term-btn" onClick={onExit}>
              [ESC] BACK TO FILES
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
