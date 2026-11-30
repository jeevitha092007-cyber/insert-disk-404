import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";
import Defrag from "./Defrag";
import FloppyDesk from "./components/FloppyDesk";
import WayfinderModal from "./components/WayfinderModal";
import {
  playBoot,
  playClick,
  playDegauss,
  playEject,
  playError,
  playInsert,
  playNotch,
  playRestore,
  setSynthMuted,
} from "./audio/retroSynth";
import {
  analyzeBrokenUrl,
  pickStoryProfile,
  SITE_ROUTES,
} from "./utils/urlStory";

const PHOSPHORS = [
  { id: "amber", label: "AMBER" },
  { id: "green", label: "P39" },
  { id: "paper", label: "PAPER" },
];

function buildDiskFiles(story, defragDone, analysis) {
  const suggestionText = analysis.suggestions
    .slice(0, 2)
    .map((s) => `  - ${s.path} (${s.title})`)
    .join("\n");

  const shardStatus = defragDone
    ? story.shardLines.join("\n")
    : "[CORRUPTED SECTORS DETECTED — RUN DEFRAG.EXE TO RECONSTRUCT]";

  return {
    system: [
      {
        name: "README.TXT",
        type: "TXT",
        size: "1.4 KB",
        content: `DISK-OS v4.04 // RECOVERY BRIEFING

Requested URL: ${story.pathname}
HTTP Status:   404 NOT FOUND

This terminal refused to drop your request. Three 3.5" floppy disks
are sitting on your desk below:

  [1] SYSTEM_404.DSK  — Diagnostics, logs, and Wayfinder rescue
  [2] ${story.dosName.padEnd(14, " ")} — Damaged URL sectors (run DEFRAG.EXE)
  [3] LAST_FILE.DSK   — Archived memory (locked by write-protect tab)

HOW TO RESTORE THE LOST MEMORY:
  1. Insert Disk 2 and run DEFRAG.EXE to recover the 3 magnetic shards.
  2. Insert Disk 3 and flip its physical Write-Protect Tab to WRITABLE.
  3. Read MESSAGE_FROM_USER.TXT, then open LAST_COPY.BAK to restore.

Shortcuts: Keys 1/2/3 swap disks • W = Wayfinder • H = Home • A:\\> commands`,
      },
      {
        name: "FORENSIC.LOG",
        type: "LOG",
        size: "2.1 KB",
        content: `URL FORENSIC TRACE
TIMESTAMP: ${story.time} | STATION: ${story.station}

Target Path:   ${story.pathname}
Disk Serial:   ${story.serial}
Tokens Found:  ${story.tokens.join(", ")}

Closest Known Destinations:
${suggestionText}

Operator Note:
"${story.clue}"`,
      },
      {
        name: "WHO_WAS_HERE.TXT",
        type: "TXT",
        size: "0.9 KB",
        content: `USER SESSION ARCHIVE

Last active user: ${story.who}

They kept a cabinet of 3.5" floppies labeled with broken URLs,
half-finished websites, and late-night thoughts.

When you typed "${story.pathname}", Drive A:\\ spun up by itself.
It recognized the shape of the memory.`,
      },
      {
        name: "WAYFINDER.SYS",
        type: "SYS",
        size: "4.0 KB",
        action: "wayfinder",
        content: "",
      },
    ],
    url: [
      {
        name: "DEFRAG.EXE",
        type: "EXE",
        size: "14 KB",
        action: "defrag",
        content: "",
      },
      {
        name: "SECTOR_MAP.INF",
        type: "INF",
        size: "1.1 KB",
        content: `MAGNETIC PLATTER HEADER
Disk Label: ${story.dosName}
Serial:     ${story.serial}
Status:     ${defragDone ? "REPAIRED (3/3 SHARDS LOCKED)" : "FRAGMENTED (0/3 SHARDS)"}

${shardStatus}`,
      },
      {
        name: "DRAFT_01.TMP",
        type: "TMP",
        size: "0.5 KB",
        content: `UNSENT DRAFT // ${story.time}

"If anyone comes looking for ${story.pathname},
don't just give them a blank 404 wall.

Let them touch the disk. Let them tune the sectors.
Let them carry one small artifact back home."`,
      },
    ],
    archive: [
      {
        name: "MESSAGE_FROM_USER.TXT",
        type: "TXT",
        size: "0.8 KB",
        content: `A MESSAGE FOR WHOEVER FOUND THIS DISK

I am ${story.who}.
I archived "${story.topicPhrase}" on this disk before the link decayed.

A broken URL feels like a locked door,
but half the joy of the early web was stumbling
into strange rooms you didn't mean to visit.

Thank you for taking the time to repair Sector 404.
Open LAST_COPY.BAK next to bring the memory home.`,
      },
      {
        name: "LAST_COPY.BAK",
        type: "BAK",
        size: "2.4 KB",
        content: `ARCHIVAL SNAPSHOT READY

Target:       ${story.pathname}
Serial:       ${story.serial}
Integrity:    ${defragDone ? "VERIFIED BY DEFRAG.EXE" : "UNVERIFIED (DEFRAG DISK 2 FIRST)"}

To write the final restoration certificate to memory,
Disk 3's physical Write-Protect Tab must be set to WRITABLE.`,
      },
    ],
  };
}

export default function App() {
  const path = window.location.pathname;
  const isHome = path === "/";

  const story = useMemo(() => pickStoryProfile(path), [path]);
  const analysis = useMemo(() => analyzeBrokenUrl(path), [path]);

  const [phosphor, setPhosphor] = useState("amber");
  const [muted, setMuted] = useState(false);
  const [degaussing, setDegaussing] = useState(false);

  const [screen, setScreen] = useState("boot");
  const [mountedId, setMountedId] = useState("system");
  const [driveBusy, setDriveBusy] = useState(false);
  const [openName, setOpenName] = useState(null);

  const [defragDone, setDefragDone] = useState(false);
  const [writeProtected, setWriteProtected] = useState(true);
  const [hiddenFound, setHiddenFound] = useState(false);
  const [highlightNotch, setHighlightNotch] = useState(false);

  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("POST OK. DRIVE A:\\ MOUNTED.");
  const [showWayfinder, setShowWayfinder] = useState(false);
  const [cmdInput, setCmdInput] = useState("");
  const [customHomePath, setCustomHomePath] = useState("");
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const diskMap = useMemo(
    () => buildDiskFiles(story, defragDone, analysis),
    [story, defragDone, analysis]
  );

  const disks = useMemo(
    () => [
      {
        id: "system",
        shortcut: "1",
        theme: "system",
        label: "SYSTEM_404.DSK",
        subtitle: "OS Diagnostics, Logs & Wayfinder",
        serial: "SYS-0404",
        badge: "BOOT DISK",
      },
      {
        id: "url",
        shortcut: "2",
        theme: "url",
        label: story.dosName,
        subtitle: `Lost URL: ${path.slice(0, 22)}`,
        serial: story.serial,
        badge: defragDone ? "REPAIRED" : "DEFRAG REQ",
      },
      {
        id: "archive",
        shortcut: "3",
        theme: "archive",
        label: "LAST_FILE.DSK",
        subtitle: "Backup & Final Memory Vault",
        serial: "ARC-1994",
        badge: writeProtected ? "LOCKED" : "WRITABLE",
      },
    ],
    [story.dosName, story.serial, path, defragDone, writeProtected]
  );

  const currentFiles = mountedId ? diskMap[mountedId] || [] : [];
  const openFile = currentFiles.find((f) => f.name === openName) || null;

  const pulseBusy = useCallback(() => {
    setDriveBusy(true);
    setTimeout(() => setDriveBusy(false), 360);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSynthMuted(next);
      if (!next) playClick();
      return next;
    });
  }, []);

  const triggerDegauss = useCallback(() => {
    playDegauss();
    setDegaussing(true);
    setStatusMsg("CRT COIL DEGAUSSED.");
    setTimeout(() => setDegaussing(false), 560);
  }, []);

  const insertDisk = useCallback(
    (diskId) => {
      playInsert();
      pulseBusy();
      setMountedId(diskId);
      setOpenName(null);
      if (screen === "boot" || screen === "file" || screen === "defrag") {
        setScreen("explorer");
      }
      const target = disks.find((d) => d.id === diskId);
      setStatusMsg(`MOUNTED A:\\ ${target ? target.label : diskId.toUpperCase()}`);
    },
    [disks, pulseBusy, screen]
  );

  const ejectDisk = useCallback(() => {
    if (!mountedId) return;
    playEject();
    setMountedId(null);
    setOpenName(null);
    if (screen === "file" || screen === "defrag") {
      setScreen("explorer");
    }
    setStatusMsg("DISK EJECTED. DRIVE A:\\ EMPTY.");
  }, [mountedId, screen]);

  const toggleWriteProtect = useCallback(() => {
    playNotch();
    setHighlightNotch(false);
    setWriteProtected((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? "DISK 3 TAB SET TO LOCKED (WRITE-PROTECTED)."
          : "DISK 3 TAB SET TO WRITABLE! READY TO RESTORE."
      );
      return next;
    });
  }, []);

  const openFileItem = useCallback(
    (file) => {
      playClick();
      pulseBusy();

      if (file.action === "defrag") {
        setScreen("defrag");
        setStatusMsg("RUNNING DEFRAG.EXE...");
        return;
      }

      if (file.action === "wayfinder") {
        setShowWayfinder(true);
        setStatusMsg("WAYFINDER.SYS OPENED.");
        return;
      }

      setOpenName(file.name);
      setScreen("file");
      setStatusMsg(`READING A:\\${file.name}`);

      if (file.name === "MESSAGE_FROM_USER.TXT" && defragDone) {
        setHiddenFound(true);
        setStatusMsg("FINAL MESSAGE UNLOCKED. OPEN LAST_COPY.BAK NEXT.");
      }
    },
    [defragDone, pulseBusy]
  );

  const startRestore = useCallback(() => {
    if (!defragDone) {
      playError();
      setStatusMsg("ERROR: DEFRAG DISK 2 FIRST.");
      return;
    }
    if (!hiddenFound) {
      playError();
      setStatusMsg("READ MESSAGE_FROM_USER.TXT ON DISK 3 FIRST.");
      return;
    }
    if (writeProtected) {
      playError();
      setHighlightNotch(true);
      setStatusMsg(
        "WRITE-PROTECT ERROR! CLICK 'TAB: LOCKED' ON DISK 3 BELOW TO UNLOCK."
      );
      return;
    }

    playBoot();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setScreen("restoring");
    setProgress(reduceMotion ? 100 : 10);
    setStatusMsg("WRITING RESTORED MEMORY TO A:\\...");
  }, [defragDone, hiddenFound, writeProtected]);

  // Restoration progress ticker without synchronous setState in effect body
  useEffect(() => {
    if (screen !== "restoring") return;
    const delay = progress >= 100 ? 120 : 210;
    const timer = setTimeout(() => {
      if (progress >= 100) {
        playRestore();
        setScreen("ending");
        setStatusMsg("MEMORY RESTORED SUCCESSFULLY.");
      } else {
        setProgress((p) => Math.min(p + 15, 100));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [screen, progress]);

  useEffect(() => {
    document.title = isHome
      ? "DISK-OS 404 // Working Directory"
      : `INSERT DISK 404 — ${path}`;
  }, [isHome, path]);

  useEffect(() => {
    if (isHome) return;

    function onKeyDown(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const lower = e.key.toLowerCase();

      if (lower === "h") {
        window.location.assign("/");
        return;
      }

      if (lower === "w") {
        e.preventDefault();
        setShowWayfinder((v) => !v);
        return;
      }

      if (lower === "m") {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (showWayfinder) return;

      if (e.key === "1") {
        e.preventDefault();
        insertDisk("system");
        return;
      }
      if (e.key === "2") {
        e.preventDefault();
        insertDisk("url");
        return;
      }
      if (e.key === "3") {
        e.preventDefault();
        insertDisk("archive");
        return;
      }

      if (screen === "explorer") {
        const rows = [...document.querySelectorAll(".file-row")];
        const idx = rows.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          rows[Math.min(idx + 1, rows.length - 1)]?.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          rows[Math.max(idx - 1, 0)]?.focus();
        } else if (e.key === "Escape") {
          setScreen("boot");
        }
      } else if (screen === "file" && e.key === "Escape") {
        setScreen("explorer");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isHome, screen, showWayfinder, insertDisk, toggleMute]);

  function handleDosCommand(e) {
    e.preventDefault();
    const raw = cmdInput.trim();
    if (!raw) return;
    setCmdInput("");
    const cmd = raw.toUpperCase();

    if (cmd === "HELP" || cmd === "?") {
      setStatusMsg(
        "CMDS: DIR, DISK 1|2|3, DEFRAG, UNLOCK, RESTORE, EJECT, WAYFINDER, DEGAUSS, HOME"
      );
      playClick();
      return;
    }
    if (cmd === "DIR" || cmd === "LS") {
      setScreen("explorer");
      setStatusMsg(`LISTING A:\\ (${currentFiles.length} FILES)`);
      playClick();
      return;
    }
    if (cmd === "DISK 1" || cmd === "1") {
      insertDisk("system");
      return;
    }
    if (cmd === "DISK 2" || cmd === "2") {
      insertDisk("url");
      return;
    }
    if (cmd === "DISK 3" || cmd === "3") {
      insertDisk("archive");
      return;
    }
    if (cmd === "EJECT") {
      ejectDisk();
      return;
    }
    if (cmd === "DEFRAG" || cmd === "DEFRAG.EXE") {
      insertDisk("url");
      setScreen("defrag");
      setStatusMsg("LAUNCHED DEFRAG.EXE");
      return;
    }
    if (cmd === "UNLOCK" || cmd === "TAB") {
      if (writeProtected) toggleWriteProtect();
      else setStatusMsg("DISK 3 IS ALREADY WRITABLE.");
      return;
    }
    if (cmd === "RESTORE") {
      startRestore();
      return;
    }
    if (cmd === "WAYFINDER" || cmd === "WF") {
      setShowWayfinder(true);
      playClick();
      return;
    }
    if (cmd === "DEGAUSS") {
      triggerDegauss();
      return;
    }
    if (cmd === "HOME" || cmd === "CD /") {
      window.location.assign("/");
      return;
    }
    if (cmd === "CLS" || cmd === "CLEAR") {
      setStatusMsg("SCREEN CLEARED. TYPE HELP FOR COMMANDS.");
      playClick();
      return;
    }

    playError();
    setStatusMsg(`BAD COMMAND OR FILENAME: "${cmd}" (TYPE HELP)`);
  }

  function handleCustomHomeSubmit(e) {
    e.preventDefault();
    const raw = customHomePath.trim();
    if (!raw) return;
    const next = raw.startsWith("/") ? raw : `/${raw}`;
    window.location.assign(next);
  }

  function copyReceipt() {
    const receipt = [
      "=== INSERT DISK 404 // MEMORY RECOVERY RECEIPT ===",
      `PATH:     ${path}`,
      `DISK:     ${story.dosName} (${story.serial})`,
      `OPERATOR: ${story.who} @ ${story.station}`,
      "STATUS:   MEMORY RESTORED",
      "",
      story.relic,
    ].join("\n");

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(receipt)
        .then(() => {
          playClick();
          setCopiedReceipt(true);
          setTimeout(() => setCopiedReceipt(false), 2000);
        })
        .catch(() => {});
    }
  }

  function rebootWorkstation() {
    playBoot();
    setScreen("boot");
    setMountedId("system");
    setOpenName(null);
    setDefragDone(false);
    setWriteProtected(true);
    setHiddenFound(false);
    setHighlightNotch(false);
    setProgress(0);
    setStatusMsg("SYSTEM REBOOTED. DRIVE A:\\ MOUNTED.");
  }

  return (
    <main className="workstation" data-phosphor={phosphor}>
      <div className="rig">
        <div className="monitor-chassis">
          <div className="monitor-bezel-top">
            <div className="brand-plate">
              <span className="power-led" aria-hidden="true" />
              <span>RETRO SYSTEMS // CRT-404 MAGNETIC TERMINAL</span>
            </div>

            <div className="hw-controls" role="toolbar" aria-label="Monitor hardware controls">
              {PHOSPHORS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hw-btn ${phosphor === p.id ? "active" : ""}`}
                  onClick={() => {
                    playClick();
                    setPhosphor(p.id);
                  }}
                  aria-pressed={phosphor === p.id}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                className={`hw-btn ${!muted ? "active" : ""}`}
                onClick={toggleMute}
                aria-pressed={!muted}
              >
                {muted ? "SFX: OFF" : "SFX: ON"}
              </button>
              <button type="button" className="hw-btn" onClick={triggerDegauss}>
                DEGAUSS
              </button>
            </div>
          </div>

          <div className={`crt-screen ${degaussing ? "degaussing" : ""}`}>
            <div className="crt-inner">
              <header className="os-topline">
                <div className="os-badges">
                  <span className={isHome ? "badge-200" : "badge-404"}>
                    {isHome ? "HTTP 200 · ONLINE" : "HTTP 404 · LOST SECTOR"}
                  </span>
                  <span>DISK-OS v4.04</span>
                </div>

                {!isHome && (
                  <div className="os-nav-links">
                    <button
                      type="button"
                      className="term-btn"
                      onClick={() => {
                        playClick();
                        setShowWayfinder(true);
                      }}
                    >
                      [W] WAYFINDER
                    </button>
                    <a className="term-link primary" href="/">
                      [H] HOME
                    </a>
                  </div>
                )}
              </header>

              {!isHome && (
                <div className="mission-strip" aria-label="Recovery checklist">
                  <span className={`mission-pip ${defragDone ? "done" : ""}`}>
                    {defragDone ? "[✓]" : "[1]"} DEFRAG DISK 2
                  </span>
                  <span
                    className={`mission-pip ${!writeProtected ? "done" : ""}`}
                  >
                    {!writeProtected ? "[✓]" : "[2]"} UNLOCK DISK 3 TAB
                  </span>
                  <span
                    className={`mission-pip ${
                      screen === "ending" ? "done" : ""
                    }`}
                  >
                    {screen === "ending" ? "[✓]" : "[3]"} RESTORE MEMORY
                  </span>
                </div>
              )}

              <div className="crt-body">
                {isHome ? (
                  <section className="home-view">
                    <h1 className="hero-title">
                      WORKING <span className="accent">DIRECTORY</span>
                    </h1>
                    <p>
                      Everything on <code className="accent">/</code> is intact.
                      Every broken URL on this domain boots an interactive 3.5&quot;
                      floppy disk workstation generated from the missing path.
                    </p>

                    <div className="home-grid">
                      {SITE_ROUTES.filter((r) => r.path !== "/").map((r) => (
                        <a key={r.path} className="story-tile" href={r.path}>
                          <strong>{r.path}</strong>
                          <span>{r.description}</span>
                        </a>
                      ))}
                    </div>

                    <form
                      className="custom-url-form"
                      onSubmit={handleCustomHomeSubmit}
                    >
                      <label htmlFor="custom-404-url" className="dim">
                        TEST ANY 404 URL:
                      </label>
                      <input
                        id="custom-404-url"
                        type="text"
                        value={customHomePath}
                        onChange={(e) => setCustomHomePath(e.target.value)}
                        placeholder="/apollo-11/lost-tape"
                        autoComplete="off"
                      />
                      <button type="submit" className="term-btn primary">
                        [ BOOT 404 DISK ]
                      </button>
                    </form>
                  </section>
                ) : (
                  <>
                    {screen === "boot" && (
                      <section className="boot-view">
                        <h1 className="hero-title">
                          INSERT DISK <span>404</span>
                        </h1>

                        <div className="post-lines">
                          <div>
                            MEM CHECK: 640K OK &nbsp;|&nbsp; DRIVE A:\ READY
                          </div>
                          <div>
                            REQUESTED: <span className="path-pill">{path}</span>
                          </div>
                          <div className="danger">
                            SEEK ERROR: SECTOR FRAGMENTED — RECOVERY DISKS LOADED
                            BELOW
                          </div>
                        </div>

                        <p className="dim">
                          Explore the 3 physical floppy disks below, repair{" "}
                          <strong>{story.dosName}</strong> with DEFRAG.EXE, or
                          open <strong>Wayfinder</strong> to jump to a working page.
                        </p>

                        <div className="btn-row">
                          <button
                            type="button"
                            className="term-btn primary"
                            onClick={() => {
                              playBoot();
                              setScreen("explorer");
                              setStatusMsg("EXPLORING A:\\SYSTEM_404.DSK");
                            }}
                          >
                            [ ENTER SYSTEM ]
                          </button>
                          <button
                            type="button"
                            className="term-btn"
                            onClick={() => insertDisk("url")}
                          >
                            [ INSERT {story.dosName} ]
                          </button>
                          <button
                            type="button"
                            className="term-btn"
                            onClick={() => {
                              playClick();
                              setShowWayfinder(true);
                            }}
                          >
                            [ LOST? OPEN WAYFINDER ]
                          </button>
                        </div>
                      </section>
                    )}

                    {screen === "explorer" && (
                      <section className="explorer-view">
                        <div className="explorer-head">
                          <h2>
                            A:\
                            {disks.find((d) => d.id === mountedId)?.label ||
                              "NO_DISK"}
                          </h2>
                          <span className="dim">
                            {mountedId
                              ? `${currentFiles.length} OBJECT(S)`
                              : "DRIVE DOOR OPEN"}
                          </span>
                        </div>

                        {!mountedId ? (
                          <div className="empty-drive-box">
                            <p className="danger">
                              DRIVE A:\ NOT READY — NO FLOPPY DISK MOUNTED.
                            </p>
                            <p className="dim">
                              Drag a floppy disk into the bay below or press keys
                              1, 2, or 3.
                            </p>
                            <div className="btn-row">
                              {disks.map((d) => (
                                <button
                                  key={d.id}
                                  type="button"
                                  className="term-btn"
                                  onClick={() => insertDisk(d.id)}
                                >
                                  [INSERT {d.label}]
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="file-table" role="list">
                            <div className="file-head" aria-hidden="true">
                              <span>FILENAME</span>
                              <span>TYPE</span>
                              <span>SIZE</span>
                            </div>
                            {currentFiles.map((file) => (
                              <button
                                key={file.name}
                                type="button"
                                role="listitem"
                                className="file-row"
                                onClick={() => openFileItem(file)}
                              >
                                <span>{file.name}</span>
                                <span>{file.type}</span>
                                <span>{file.size}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </section>
                    )}

                    {screen === "file" && openFile && (
                      <section className="file-view">
                        <div className="file-view-head">
                          <h2>A:\{openFile.name}</h2>
                          <button
                            type="button"
                            className="term-btn"
                            onClick={() => {
                              playClick();
                              setScreen("explorer");
                            }}
                          >
                            [ESC] BACK TO DISK
                          </button>
                        </div>

                        <pre className="file-content">
                          {openFile.name === "MESSAGE_FROM_USER.TXT" &&
                          !defragDone
                            ? `READ ERROR — SECTOR DATA CORRUPTED

Magnetic fragments for "${story.pathname}" are scattered.
Insert Disk 2 (${story.dosName}) and run DEFRAG.EXE first.`
                            : openFile.content}
                        </pre>

                        <div className="btn-row">
                          {openFile.name === "MESSAGE_FROM_USER.TXT" &&
                            !defragDone && (
                              <button
                                type="button"
                                className="term-btn primary"
                                onClick={() => {
                                  insertDisk("url");
                                  setScreen("defrag");
                                }}
                              >
                                [ MOUNT DISK 2 & RUN DEFRAG.EXE ]
                              </button>
                            )}

                          {openFile.name === "LAST_COPY.BAK" && (
                            <>
                              {writeProtected && (
                                <button
                                  type="button"
                                  className="term-btn"
                                  onClick={toggleWriteProtect}
                                >
                                  [ FLIP WRITE-PROTECT TAB TO WRITABLE ]
                                </button>
                              )}
                              <button
                                type="button"
                                className="term-btn primary"
                                onClick={startRestore}
                              >
                                [ RESTORE MEMORY ]
                              </button>
                            </>
                          )}
                        </div>
                      </section>
                    )}

                    {screen === "defrag" && (
                      <Defrag
                        path={path}
                        shardLines={story.shardLines}
                        alreadyRepaired={defragDone}
                        onDone={() => {
                          setDefragDone(true);
                          setStatusMsg(
                            "DEFRAG COMPLETE! INSERT DISK 3 TO READ & RESTORE."
                          );
                        }}
                        onExit={() => setScreen("explorer")}
                      />
                    )}

                    {screen === "restoring" && (
                      <section className="restore-box" aria-live="polite">
                        <h2>RECONSTRUCTING MAGNETIC MEMORY...</h2>
                        <pre className="restore-bar">
                          {"[" +
                            "█".repeat(Math.round(progress / 10)) +
                            "░".repeat(10 - Math.round(progress / 10)) +
                            `] ${progress}%`}
                        </pre>
                        <p className="dim">
                          Writing {story.dosName} ({story.serial}) to active
                          session. Do not power off CRT.
                        </p>
                      </section>
                    )}

                    {screen === "ending" && (
                      <section className="ending-view">
                        <span className="accent">
                          RESTORATION COMPLETE // CHECKSUM VERIFIED
                        </span>
                        <h1 className="hero-title">
                          WELCOME <span>HOME.</span>
                        </h1>

                        <div className="artifact-card">
                          <pre className="artifact-ascii">{story.relic}</pre>
                          <div className="artifact-meta">
                            <div>
                              <strong>PATH:</strong>{" "}
                              <span className="accent">{path}</span>
                            </div>
                            <div>
                              <strong>DISK:</strong> {story.dosName} (
                              {story.serial})
                            </div>
                            <div>
                              <strong>ARCHIVIST:</strong> {story.who}
                            </div>
                            <div className="dim">
                              The URL may still return HTTP 404 on the web, but
                              its story is now in your hands.
                            </div>
                          </div>
                        </div>

                        <div className="btn-row">
                          <button
                            type="button"
                            className="term-btn primary"
                            onClick={copyReceipt}
                          >
                            {copiedReceipt
                              ? "[✓] RECEIPT COPIED TO CLIPBOARD"
                              : "[ COPY RECOVERY RECEIPT ]"}
                          </button>
                          <a className="term-link" href="/">
                            [ OPEN WORKING DIRECTORY ]
                          </a>
                          <button
                            type="button"
                            className="term-btn"
                            onClick={rebootWorkstation}
                          >
                            [ REBOOT DISK ]
                          </button>
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>

              {!isHome && (
                <div className="crt-bottom">
                  <form className="dos-prompt-form" onSubmit={handleDosCommand}>
                    <label htmlFor="dos-cmd" className="dos-prompt-label">
                      A:\&gt;
                    </label>
                    <input
                      id="dos-cmd"
                      className="dos-prompt-input"
                      type="text"
                      value={cmdInput}
                      onChange={(e) => setCmdInput(e.target.value)}
                      placeholder="type HELP, DIR, DEFRAG, UNLOCK, RESTORE, WAYFINDER..."
                      autoComplete="off"
                      spellCheck={false}
                    />
                  </form>

                  <div className="os-statusline" aria-live="polite">
                    <span>* {statusMsg}</span>
                    <span>
                      {screen === "ending" ? "MEMORY RESTORED" : "MEM: 640K"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {!isHome && (
          <FloppyDesk
            disks={disks}
            mountedId={mountedId}
            driveBusy={driveBusy}
            writeProtected={writeProtected}
            highlightNotch={highlightNotch}
            onInsert={insertDisk}
            onEject={ejectDisk}
            onToggleWriteProtect={toggleWriteProtect}
          />
        )}
      </div>

      <footer className="workstation-footer">
        INSERT DISK 404 // MAGNETIC MEMORY RECOVERY WORKSTATION — REAL HTTP 404
        EXPERIENCE
      </footer>

      {showWayfinder && (
        <WayfinderModal
          path={path}
          onClose={() => setShowWayfinder(false)}
          onGoPath={(nextPath) => window.location.assign(nextPath)}
        />
      )}
    </main>
  );
}
