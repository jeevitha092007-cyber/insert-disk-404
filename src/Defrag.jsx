import { useEffect, useMemo, useRef, useState } from "react";
import "./Defrag.css";

const SIZE = 6;
const FRAGMENTS = 3;

const LINES = [
  "...a missing page is somebody asking for a place...",
  "...that the web forgot to keep...",
  "...and somebody always asks again.",
];

// The broken URL decides where the fragments hide,
// so every broken link plays a little differently.
function placeFragments(path) {
  let s = 7;
  for (const ch of path) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
  s = s || 1;
  const cells = [];
  while (cells.length < FRAGMENTS) {
    s = (s * 48271) % 2147483647;
    const cell = s % (SIZE * SIZE);
    if (!cells.includes(cell)) cells.push(cell);
  }
  return cells;
}

function distance(a, b) {
  return (
    Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE)) +
    Math.abs((a % SIZE) - (b % SIZE))
  );
}

const SYMBOL = { found: "#", hot: "!", warm: "~", cold: "-" };

export default function Defrag({ path, onDone, onExit }) {
  const spots = useMemo(() => placeFragments(path), [path]);
  const [scanned, setScanned] = useState({});
  const [cursor, setCursor] = useState(0);
  const [note, setNote] = useState(
    "Find 3 hidden fragments. Move with the arrow keys or tap a sector. Press Enter to scan."
  );
  const cells = useRef([]);

  const foundList = spots.filter((i) => scanned[i] === "found");
  const done = foundList.length === FRAGMENTS;

  useEffect(() => {
    cells.current[0]?.focus();
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onExit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  function scan(i) {
    if (scanned[i] || done) return;
    if (spots.includes(i)) {
      const n = foundList.length + 1;
      setScanned((s) => ({ ...s, [i]: "found" }));
      setNote(
        n === FRAGMENTS
          ? "ALL FRAGMENTS RECOVERED. The file can be read now."
          : `FRAGMENT ${n} OF ${FRAGMENTS} RECOVERED.`
      );
      return;
    }
    const remaining = spots.filter((s) => scanned[s] !== "found");
    const d = Math.min(...remaining.map((s) => distance(i, s)));
    const level = d <= 1 ? "hot" : d <= 2 ? "warm" : "cold";
    setScanned((s) => ({ ...s, [i]: level }));
    setNote(
      level === "hot"
        ? "HOT: a fragment is right next to this sector."
        : level === "warm"
        ? "WARM: a fragment is two sectors away."
        : "COLD: nothing close by."
    );
  }

  function onGridKey(e) {
    const r = Math.floor(cursor / SIZE);
    const c = cursor % SIZE;
    let n = cursor;
    if (e.key === "ArrowRight") n = r * SIZE + Math.min(c + 1, SIZE - 1);
    else if (e.key === "ArrowLeft") n = r * SIZE + Math.max(c - 1, 0);
    else if (e.key === "ArrowDown") n = Math.min(r + 1, SIZE - 1) * SIZE + c;
    else if (e.key === "ArrowUp") n = Math.max(r - 1, 0) * SIZE + c;
    else return;
    e.preventDefault();
    setCursor(n);
    cells.current[n]?.focus();
  }

  return (
    <section className="defrag">
      <h2>DEFRAG.EXE</h2>
      <p className="dim">
        The message file is broken into pieces. Scan sectors to find them.
        {" "}! hot, ~ warm, - cold, # found.
      </p>

      <div className="grid" role="grid" aria-label="Disk sectors" onKeyDown={onGridKey}>
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const state = scanned[i];
          return (
            <button
              key={i}
              ref={(el) => (cells.current[i] = el)}
              className={"cell " + (state || "")}
              tabIndex={i === cursor ? 0 : -1}
              aria-label={`Sector row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}, ${state || "not scanned"}`}
              onFocus={() => setCursor(i)}
              onClick={() => scan(i)}
            >
              {SYMBOL[state] || "?"}
            </button>
          );
        })}
      </div>

      <p className="note" aria-live="polite">{note}</p>

      {foundList.length > 0 && (
        <pre className="recovered">
          {foundList.map((_, n) => LINES[n]).join("\n")}
        </pre>
      )}

      {done ? (
        <button onClick={() => { onDone(); onExit(); }}>[ FINISH REPAIR ]</button>
      ) : null}
      <button onClick={onExit}>[ BACK TO FILES ]</button>
    </section>
  );
}