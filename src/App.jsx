import { useEffect, useState } from "react";
import "./App.css";

// Three story variants. The broken URL picks one, so different
// broken links give a slightly different disk (replay value).
const VARIANTS = [
  { who: "THE NIGHT OPERATOR", time: "03:17 AM", clue: "Do not trust the clock." },
  { who: "THE LAB TEACHER", time: "04:04 PM", clue: "The disk remembers more than the room does." },
  { who: "THE LAST STUDENT", time: "11:59 PM", clue: "Every wrong turn is still a path." },
];

function pickVariant(path) {
  let sum = 0;
  for (const ch of path) sum += ch.charCodeAt(0);
  return VARIANTS[sum % VARIANTS.length];
}

function buildFiles(path, v) {
  return [
    {
      folder: "root", name: "README.TXT", type: "TXT", size: "1.2 KB",
      content: `WELCOME, USER.\n\n${path} is missing. This page does not exist.\n\nGOAL: find the backup and restore the file.\n\nKEYS: 1 2 3 open folders. Up/Down move. Enter opens. Esc goes back. H goes home.\n\nYou can leave at any time. RETURN HOME is always at the top.`,
    },
    {
      folder: "root", name: "SYSTEM.LOG", type: "LOG", size: "3.4 KB",
      content: `SYSTEM LOG - ${v.time}\n\nA strange process asked for ${path}.\n\nNo such file. Searching backups...\n\nBackup location: RECYCLE\\last_copy.bak\n\n${v.clue}`,
    },
    {
      folder: "recycle", name: "last_copy.bak", type: "BAK", size: "0.8 KB",
      content: `BACKUP FOUND.\n\nThe disk kept a copy of ${path}.\n\nBefore it can be restored, someone must read the message in the HIDDEN folder (key 3).`,
    },
    {
      folder: "hidden", name: "message_from_user.txt", type: "HIDDEN", size: "0.4 KB",
      content: `If you found this, you made it.\n\n${v.who} left this here:\n\n"I left the way back where nobody looks.\nThe last file was never data.\nIt was always the route home."`,
    },
  ];
}

const FOLDERS = [
  { key: "1", id: "root", label: "ROOT" },
  { key: "2", id: "recycle", label: "RECYCLE BIN" },
  { key: "3", id: "hidden", label: "HIDDEN" },
];

export default function App() {
  const path = window.location.pathname;
  const variant = pickVariant(path);
  const files = buildFiles(path, variant);

  const [screen, setScreen] = useState("boot");
  const [folder, setFolder] = useState("root");
  const [openName, setOpenName] = useState(null);
  const [hiddenFound, setHiddenFound] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("SYSTEM READY. AWAITING INPUT.");

  const currentFiles = files.filter((f) => f.folder === folder);
  const openFile = files.find((f) => f.name === openName);

  function goFolder(id) {
    setFolder(id);
    setMessage("OPENED " + id.toUpperCase());
  }

  function open(file) {
    setOpenName(file.name);
    setScreen("file");
    setMessage(file.name);
    if (file.name === "message_from_user.txt") setHiddenFound(true);
  }

  function restore() {
    if (!hiddenFound) {
      setMessage("ERROR: READ THE HIDDEN MESSAGE FIRST.");
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setProgress(reduce ? 100 : 0);
    setScreen("restoring");
    setMessage("RESTORING " + path);
  }

  function reboot() {
    setScreen("boot");
    setFolder("root");
    setOpenName(null);
    setHiddenFound(false);
    setProgress(0);
    setMessage("SYSTEM READY. AWAITING INPUT.");
  }

  // Page title shows the broken URL
  useEffect(() => {
    document.title = path === "/" ? "Working directory" : "404 - " + path;
  }, [path]);

  // Progress bar for the restore step
  useEffect(() => {
    if (screen !== "restoring") return;
    if (progress >= 100) {
      setScreen("ending");
      setMessage("RESTORED: " + path);
      return;
    }
    const t = setTimeout(() => setProgress((p) => Math.min(p + 10, 100)), 250);
    return () => clearTimeout(t);
  }, [screen, progress, path]);

  // Keyboard controls. Enter works natively because rows are real buttons.
  useEffect(() => {
    if (path === "/") return;
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "h") {
        window.location.href = "/";
        return;
      }
      if (screen === "explorer") {
        const rows = [...document.querySelectorAll(".file-row")];
        const i = rows.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          rows[Math.min(i + 1, rows.length - 1)]?.focus();
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          rows[Math.max(i - 1, 0)]?.focus();
        }
        const f = FOLDERS.find((x) => x.key === e.key);
        if (f) goFolder(f.id);
        if (e.key === "Escape") setScreen("boot");
      }
      if (screen === "file" && e.key === "Escape") setScreen("explorer");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, path]);

  // Put focus on the first file when the list changes
  useEffect(() => {
    if (screen === "explorer") document.querySelector(".file-row")?.focus();
  }, [screen, folder]);

  // Real home page ("/"): a normal working directory
  if (path === "/") {
    return (
      <main className="desktop">
        <div className="monitor">
          <section className="boot">
            <h1>WORKING <span>DIRECTORY</span></h1>
            <p>Everything is in order here.</p>
            <p className="dim">Try a broken link to meet the disk:</p>
            <p><a className="home-link" href="/side-b/mixtape">/side-b/mixtape</a></p>
            <p><a className="home-link" href="/family-desktop/1997">/family-desktop/1997</a></p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="desktop">
      <div className="monitor">
        <div className="topline">
          <span>INSERT DISK 404</span>
          <a className="home-link" href="/">[H] RETURN HOME</a>
        </div>

        {screen === "boot" && (
          <section className="boot">
            <p className="green">RETRO SYSTEMS INC. (C) 1994</p>
            <h1>INSERT DISK <span>404</span></h1>
            <p>This page does not exist. The disk looked for it and found these files instead.</p>
            <p className="dim">MEMORY CHECK ........ OK</p>
            <p className="dim">FILE SYSTEM ......... CORRUPTED</p>
            <p className="error">ERROR 404: {path} NOT FOUND</p>
            <button onClick={() => { setScreen("explorer"); setMessage("FILE EXPLORER"); }}>
              [ ENTER SYSTEM ]
            </button>
          </section>
        )}

        {screen === "explorer" && (
          <section className="explorer">
            <div className="path">C:\{folder.toUpperCase()}</div>
            <h2>FILE EXPLORER</h2>

            <div className="actions">
              {FOLDERS.map((f) => (
                <button key={f.id} aria-pressed={folder === f.id} onClick={() => goFolder(f.id)}>
                  [{f.key}] {f.label}
                </button>
              ))}
            </div>

            <div className="file-head">
              <span>NAME</span><span>TYPE</span><span>SIZE</span>
            </div>

            {currentFiles.map((file) => (
              <button className="file-row" key={file.name} onClick={() => open(file)}>
                <span>{file.name}</span><span>{file.type}</span><span>{file.size}</span>
              </button>
            ))}

            <p className="hint">UP/DOWN SELECT - ENTER OPEN - 1 2 3 FOLDERS - ESC BACK - H HOME</p>
          </section>
        )}

        {screen === "file" && openFile && (
          <section className="file-view">
            <h2>{openFile.name}</h2>
            <pre>{openFile.content}</pre>
            {openFile.name === "last_copy.bak" && (
              <button onClick={restore}>[ RESTORE {path} ]</button>
            )}
            <button onClick={() => setScreen("explorer")}>[ BACK TO FILES ]</button>
          </section>
        )}

        {screen === "restoring" && (
          <section className="file-view">
            <h2>RESTORING...</h2>
            <pre>{"[" + "#".repeat(progress / 10) + ".".repeat(10 - progress / 10) + "] " + progress + "%"}</pre>
          </section>
        )}

        {screen === "ending" && (
          <section className="ending">
            <p className="green">RESTORATION COMPLETE</p>
            <h1>WELCOME <span>HOME.</span></h1>
            <p className="restored">{path} - RECOVERED</p>
            <p>The lost file has been found. The way back is open.</p>
            <a className="home-link big" href="/">[ OPEN WORKING DIRECTORY ]</a>
            <button onClick={reboot}>[ REBOOT DISK ]</button>
          </section>
        )}

        <div className="status" aria-live="polite">
          <span>* {message}</span>
          <span>{screen === "ending" ? "HOME RESTORED" : "MEM: 640K"}</span>
        </div>
      </div>

      <footer>
        INSERT DISK 404 <span>- A STORY ABOUT A FILE THAT NEVER FORGOT HOME.</span>
      </footer>
    </main>
  );
}