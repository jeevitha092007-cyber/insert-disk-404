import { useEffect, useState } from "react";
import "./App.css";
import Defrag from "./Defrag";

const VARIANTS = [
  {
    who: "THE NIGHT OPERATOR",
    time: "03:17 AM",
    clue: "The clock stopped, but the machine kept working."
  },
  {
    who: "THE LAB TEACHER",
    time: "04:04 PM",
    clue: "Some things are easier to remember than to delete."
  },
  {
    who: "THE LAST STUDENT",
    time: "11:59 PM",
    clue: "Every wrong turn is still a path."
  }
];

function pickVariant(path) {
  let sum = 0;
  for (const ch of path) sum += ch.charCodeAt(0);
  return VARIANTS[sum % VARIANTS.length];
}

function buildFiles(path, v) {
  return [
    {
      folder: "root",
      name: "README.TXT",
      type: "TXT",
      size: "1.2 KB",
      content: `WELCOME, USER.

The computer received a request for:

${path}

ERROR: FILE NOT FOUND.

But something strange happened.
The disk refused to shut down.

YOUR MISSION:
1. Explore the folders.
2. Read the files.
3. Repair the damaged message
   with DEFRAG.EXE.
4. Find the missing file's backup.
5. Restore the memory.

There is always a way home.

KEYS:
1, 2, 3 = Open folders
UP / DOWN = Move
ENTER = Open file
ESC = Go back
H = Return home`
    },
    {
      folder: "root",
      name: "SYSTEM.LOG",
      type: "LOG",
      size: "3.4 KB",
      content: `SYSTEM LOG
TIME: ${v.time}

Request received: ${path}

Searching the main directory...
FILE NOT FOUND.

Searching temporary memory...
ONE BACKUP DETECTED.

Location: RECYCLE BIN

DAMAGED SECTORS DETECTED.
Run DEFRAG.EXE to repair them.

Someone tried to delete this file.
But the computer refused.

${v.clue}`
    },
    {
      folder: "root",
      name: "WHO_WAS_HERE.TXT",
      type: "TXT",
      size: "0.9 KB",
      content: `USER HISTORY

Last known user: ${v.who}

The computer belonged to someone
who collected memories.

They saved old messages, unfinished
stories and forgotten web pages.

One day, the user disappeared.

The computer kept waiting.

Then you arrived, looking for:

${path}

It recognized the request.`
    },
    {
      folder: "root",
      name: "ROUTE.MAP",
      type: "MAP",
      size: "0.5 KB",
      content: `DIRECTORY MAP

C:\\ROOT
  README.TXT
  SYSTEM.LOG
  WHO_WAS_HERE.TXT
  ROUTE.MAP
  DEFRAG.EXE

C:\\RECYCLE
  DRAFT_01.TMP
  LAST_COPY.BAK

C:\\HIDDEN
  MESSAGE_FROM_USER.TXT

SUGGESTION:
Read the system log.
Run DEFRAG.EXE.
Then inspect the RECYCLE BIN.`
    },
    {
      folder: "root",
      name: "DEFRAG.EXE",
      type: "EXE",
      size: "12 KB",
      content: ""
    },
    {
      folder: "recycle",
      name: "DRAFT_01.TMP",
      type: "TMP",
      size: "0.3 KB",
      content: `UNFINISHED NOTE

"If somebody comes looking for
${path},

do not tell them the file is gone.

Tell them to look deeper.

The backup is still there.

But before restoring it,
they should know why it was saved."

[END OF RECOVERED TEXT]`
    },
    {
      folder: "recycle",
      name: "last_copy.bak",
      type: "BAK",
      size: "0.8 KB",
      content: `BACKUP DETECTED.

Original file: ${path}
Backup status: SAFE
Recovery status: WAITING

The backup contains more than
the missing page.

It contains a final message.

Read MESSAGE_FROM_USER.TXT
inside the HIDDEN folder first.

Then return here to restore
the memory.`
    },
    {
      folder: "hidden",
      name: "message_from_user.txt",
      type: "HIDDEN",
      size: "0.4 KB",
      content: `A MESSAGE FOR THE NEXT USER

If you found this file,
the computer finally has company.

I am ${v.who}.

I used to save everything here.
Every little project.
Every unfinished idea.
Every page I thought I might need again.

I knew one day some files
would disappear.

So I left this message.

A missing page is not always
the end of a story.

Sometimes, it is a reason
for someone else to find it.

Thank you for visiting.

Now you know the way home.`
    }
  ];
}

const FOLDERS = [
  { key: "1", id: "root", label: "ROOT" },
  { key: "2", id: "recycle", label: "RECYCLE BIN" },
  { key: "3", id: "hidden", label: "HIDDEN" }
];

export default function App() {
  const path = window.location.pathname;
  const variant = pickVariant(path);
  const files = buildFiles(path, variant);

  const [screen, setScreen] = useState("boot");
  const [folder, setFolder] = useState("root");
  const [openName, setOpenName] = useState(null);
  const [hiddenFound, setHiddenFound] = useState(false);
  const [defragDone, setDefragDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(
    "SYSTEM READY. AWAITING INPUT."
  );

  const currentFiles = files.filter(
    (file) => file.folder === folder
  );

  const openFile = files.find(
    (file) => file.name === openName
  );

  function goFolder(id) {
    setFolder(id);
    setOpenName(null);
    setMessage("OPENED " + id.toUpperCase());
  }

  function open(file) {
    if (file.name === "DEFRAG.EXE") {
      setScreen("defrag");
      setMessage("DEFRAG.EXE RUNNING");
      return;
    }

    setOpenName(file.name);
    setScreen("file");
    setMessage("READING " + file.name);

    if (file.name === "message_from_user.txt" && defragDone) {
      setHiddenFound(true);
      setMessage("FINAL MESSAGE DISCOVERED");
    }
  }

  function restore() {
    if (!hiddenFound) {
      setMessage("READ THE HIDDEN MESSAGE FIRST.");
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setProgress(reduceMotion ? 100 : 0);
    setScreen("restoring");
    setMessage("RESTORING MEMORY...");
  }

  function reboot() {
    setScreen("boot");
    setFolder("root");
    setOpenName(null);
    setHiddenFound(false);
    setDefragDone(false);
    setProgress(0);
    setMessage("SYSTEM READY. AWAITING INPUT.");
  }

  useEffect(() => {
    document.title =
      path === "/" ? "Working Directory" : "INSERT DISK 404 - " + path;
  }, [path]);

  // Keep the status bar honest whenever we land on the file list
  useEffect(() => {
    if (screen === "explorer") {
      setMessage(defragDone ? "DISK REPAIRED" : "FILE EXPLORER");
    }
  }, [screen]);

  useEffect(() => {
    if (screen !== "restoring") return;

    if (progress >= 100) {
      setScreen("ending");
      setMessage("MEMORY RESTORED.");
      return;
    }

    const timer = setTimeout(() => {
      setProgress((p) => Math.min(p + 10, 100));
    }, 250);

    return () => clearTimeout(timer);
  }, [screen, progress]);

  useEffect(() => {
    if (path === "/") return;

    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();

      if (key === "h") {
        window.location.href = "/";
        return;
      }

      if (screen === "explorer") {
        const rows = [
          ...document.querySelectorAll(".file-row")
        ];

        const index = rows.indexOf(document.activeElement);

        if (e.key === "ArrowDown") {
          e.preventDefault();
          rows[Math.min(index + 1, rows.length - 1)]?.focus();
        }

        if (e.key === "ArrowUp") {
          e.preventDefault();
          rows[Math.max(index - 1, 0)]?.focus();
        }

        const selectedFolder = FOLDERS.find(
          (f) => f.key === e.key
        );

        if (selectedFolder) {
          goFolder(selectedFolder.id);
        }

        if (e.key === "Escape") {
          setScreen("boot");
        }
      }

      if (screen === "file" && e.key === "Escape") {
        setScreen("explorer");
      }
    }

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [screen, path]);

  useEffect(() => {
    if (screen === "explorer") {
      document.querySelector(".file-row")?.focus();
    }
  }, [screen, folder]);

  if (path === "/") {
    return (
      <main className="desktop">
        <div className="monitor">
          <section className="boot">
            <h1>
              WORKING <span>DIRECTORY</span>
            </h1>

            <p>Everything is in order here.</p>

            <p className="dim">
              But some directories are not...
            </p>

            <p>
              <a className="home-link" href="/side-b/mixtape">
                /side-b/mixtape
              </a>
            </p>

            <p>
              <a className="home-link" href="/family-desktop/1997">
                /family-desktop/1997
              </a>
            </p>

            <p className="dim">
              Open a missing directory to discover its story.
            </p>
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

          <a className="home-link" href="/">
            [H] RETURN HOME
          </a>
        </div>

        {screen === "boot" && (
          <section className="boot">
            <p className="green">
              RETRO SYSTEMS INC. (C) 1994
            </p>

            <h1>
              INSERT DISK <span>404</span>
            </h1>

            <p>
              The page you requested is missing.
              But this computer has something to show you.
            </p>

            <p className="dim">MEMORY CHECK ........ OK</p>
            <p className="dim">FILE SYSTEM ......... CORRUPTED</p>

            <p className="error">
              ERROR 404: {path} NOT FOUND
            </p>

            <button
              onClick={() => {
                setScreen("explorer");
                setMessage("FILE EXPLORER OPENED");
              }}
            >
              [ ENTER SYSTEM ]
            </button>
          </section>
        )}

        {screen === "explorer" && (
          <section className="explorer">
            <div className="path">
              C:\{folder.toUpperCase()}
            </div>

            <h2>FILE EXPLORER</h2>

            <div className="actions">
              {FOLDERS.map((f) => (
                <button
                  key={f.id}
                  aria-pressed={folder === f.id}
                  onClick={() => goFolder(f.id)}
                >
                  [{f.key}] {f.label}
                </button>
              ))}
            </div>

            <div className="file-head">
              <span>NAME</span>
              <span>TYPE</span>
              <span>SIZE</span>
            </div>

            {currentFiles.map((file) => (
              <button
                className="file-row"
                key={file.name}
                onClick={() => open(file)}
              >
                <span>{file.name}</span>
                <span>{file.type}</span>
                <span>{file.size}</span>
              </button>
            ))}

            <p className="hint">
              UP/DOWN SELECT - ENTER OPEN - 1 2 3 FOLDERS
              - ESC BACK - H HOME
            </p>
          </section>
        )}

        {screen === "file" && openFile && (
          <section className="file-view">
            <h2>{openFile.name}</h2>

            <pre>
              {openFile.name === "message_from_user.txt" && !defragDone
                ? "SECTORS DAMAGED.\n\nThis file is broken into pieces.\nRun DEFRAG.EXE in the ROOT folder to repair it."
                : openFile.content}
            </pre>

            {openFile.name === "last_copy.bak" && (
              <>
                {!hiddenFound && (
                  <p className="dim">
                    LOCKED: READ THE HIDDEN MESSAGE FIRST.
                  </p>
                )}

                <button
                  onClick={restore}
                  disabled={!hiddenFound}
                >
                  [ RESTORE MEMORY ]
                </button>
              </>
            )}

            <button
              onClick={() => setScreen("explorer")}
            >
              [ BACK TO FILES ]
            </button>
          </section>
        )}

        {screen === "defrag" && (
          <Defrag
            path={path}
            onDone={() => {
              setDefragDone(true);
              setMessage("DISK REPAIRED");
            }}
            onExit={() => setScreen("explorer")}
          />
        )}

        {screen === "restoring" && (
          <section className="file-view">
            <h2>RESTORING MEMORY...</h2>

            <pre>
              {"[" +
                "#".repeat(progress / 10) +
                ".".repeat(10 - progress / 10) +
                "] " +
                progress +
                "%"}
            </pre>

            <p className="dim">
              PLEASE DO NOT TURN OFF THE COMPUTER.
            </p>
          </section>
        )}

        {screen === "ending" && (
          <section className="ending">
            <p className="green">
              RESTORATION COMPLETE
            </p>

            <h1>
              WELCOME <span>HOME.</span>
            </h1>

            <p className="restored">
              MEMORY RESTORED: {path}
            </p>

            <p>
              {path} was never lost. It was waiting for
              someone to ask for it.
            </p>

            <p>
              The missing page may still be gone from
              the web, but its story has been found.
            </p>

            <p className="dim">
              Sometimes the most important thing
              is not what you find, but the way back.
            </p>

            <a className="home-link big" href="/">
              [ OPEN WORKING DIRECTORY ]
            </a>

            <button onClick={reboot}>
              [ REBOOT DISK ]
            </button>
          </section>
        )}

        <div className="status" aria-live="polite">
          <span>* {message}</span>
          <span>
            {screen === "ending" ? "MEMORY RESTORED" : "MEM: 640K"}
          </span>
        </div>

      </div>

      <footer>
        INSERT DISK 404
        <span> - A STORY ABOUT A FILE THAT NEVER FORGOT HOME.</span>
      </footer>
    </main>
  );
}