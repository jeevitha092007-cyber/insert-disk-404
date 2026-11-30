// Deterministic URL-to-Floppy Story, Bespoke Archive Packs & Wayfinder Engine

const PERSONAS = [
  {
    who: "THE NIGHT OPERATOR",
    station: "TERMINAL B-09",
    time: "03:17 AM",
    clue: "The coffee went cold, the clock stopped, and the disk kept spinning.",
  },
  {
    who: "THE LAB ARCHIVIST",
    station: "ROOM 404-C",
    time: "04:04 PM",
    clue: "Some pages aren't deleted — they are just filed where nobody looks.",
  },
  {
    who: "THE LAST STUDENT",
    station: "WORKSTATION 12",
    time: "11:59 PM",
    clue: "Every wrong turn on the web still leaves magnetic footprints.",
  },
  {
    who: "THE CARTOGRAPHER",
    station: "GATEWAY NODE 7",
    time: "01:42 AM",
    clue: "Missing links are just bridges waiting for a second traveler.",
  },
];

// Curated working and story destinations for Wayfinder suggestions
export const SITE_ROUTES = [
  {
    path: "/",
    title: "Working Directory (Home)",
    kind: "LIVE ROUTE",
    description: "Main index where all verified directories and story disks live.",
  },
  {
    path: "/side-b/mixtape",
    title: "Side-B Mixtape Disk",
    kind: "STORY DISK",
    description: "Late-night cassette labels, tracklists, and a playable 8-bit tape.",
  },
  {
    path: "/family-desktop/1997",
    title: "Family Desktop 1997",
    kind: "STORY DISK",
    description: "Shared CRT memories, dial-up logs, and a saved 1997 book report.",
  },
  {
    path: "/midnight-lab/0404",
    title: "Midnight Lab Sector 0404",
    kind: "STORY DISK",
    description: "Hardware anomaly logs from an experiment left running overnight.",
  },
];

const FEATURED_STORIES = {
  "/side-b/mixtape": {
    who: "DJ ZERO // FM-89.4",
    station: "STUDIO B-SIDE",
    time: "02:44 AM",
    clue: "Play Side B at 2 AM — track 4 only exists on magnetic tape.",
    tapeTitle: "SIDE B — LATE NIGHT STATIC (90m)",
    melody: [329.63, 392.0, 493.88, 587.33, 493.88, 440.0, 392.0, 329.63],
    shardLines: [
      "> TRACK 01: TDK SA-90 cassette dubbed off college radio at 02:44 AM...",
      "> TRACK 02: Handwritten sleeve reads 'FOR ANYONE DRIVING HOME LOST'...",
      "> TRACK 03: Side B never got uploaded — only this floppy kept the tempo.",
    ],
    extraSystemFiles: [
      {
        name: "TRACKLIST.M3U",
        type: "M3U",
        size: "0.7 KB",
        badge: "AUDIO",
        badgeTone: "",
        content: `#EXTM3U // SIDE-B MIXTAPE
#EXTINF:214,01 -Dialtone Intro (Live from Studio B)
#EXTINF:198,02 - Sodium Streetlights (Demo)
#EXTINF:245,03 - 404 Miles From Sleep
#EXTINF:182,04 - Morning Static (Hidden Track)

NOTE: Audio buffer linked to LAST_FILE.DSK restoration synth.`,
      },
    ],
    draftName: "LINER_NOTES.TMP",
    draftContent: `CASSETTE J-CARD // HANDWRITTEN IN BLUE INK

"You flipped past Track 03 looking for a page that isn't on the server anymore.
That's okay. Side B was always better than Side A anyway.

Finish the defrag and unlock Disk 3 to hear the last melody."`,
    finalLetter: `TO WHOEVER FOUND SIDE B,

I left this tape in the drive the night the campus station shut down.
Everyone backed up the hits on Side A, so nobody noticed Side B
still had four minutes of blank magnetic ribbon left.

We recorded one quiet loop into the dead air so the transmitter
wouldn't hum alone.

Now it's yours. Flip the tab and hit RESTORE MEMORY to play it.`,
  },
  "/family-desktop/1997": {
    who: "ROOM 4 // SHARED PC",
    station: "PENTIUM-133",
    time: "09:12 PM",
    clue: "Do not pick up the kitchen phone — downloading at 28.8 kbps.",
    tapeTitle: "1997 CHIME — LOGOFF MELODY",
    melody: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 261.63],
    shardLines: [
      "> TRACK 01: C:\\MY DOCUMENTS\\BOOKREPORT_FINAL_FINAL_V3.DOC...",
      "> TRACK 02: Modem handshake squealed for 40 seconds then dropped...",
      "> TRACK 03: Sticky note on the CRT bezel: 'TURN OFF MONITOR BEFORE BED'.",
    ],
    extraSystemFiles: [
      {
        name: "MODEM_LOG.TXT",
        type: "LOG",
        size: "1.0 KB",
        badge: "28.8K",
        badgeTone: "",
        content: `PPP DIALER SESSION — 1997-11-14 21:12
ATDT 555-0194
CONNECT 28800 / ARQ / V34

21:14:02  Requested /family-desktop/1997
21:14:09  NO CARRIER (someone lifted the hallway phone)
21:14:11  Local cache flushed to Disk 2.`,
      },
    ],
    draftName: "HOMEWORK_V3.TMP",
    draftContent: `SAVED DRAFT — DO NOT DELETE

"Mom & Dad — please don't format Drive C before Friday.
My whole solar system project and all my GeoCities bookmarks
are in the folder that says 'TEMP_STUFF'.

If the link breaks later, check the blue floppy in the plastic case."`,
    finalLetter: `HI FROM 1997,

Our beige tower only had 16 MB of RAM and a monitor heavy enough
to dent the oak desk, yet it felt like a window to the entire planet.

Most of the links we bookmarked back then are 404s now.
Guestbooks closed, shrines vanished, and nobody signs MIDI guest pages.

Thank you for booting the old drive one more time.
Unlock Disk 3 and press RESTORE MEMORY to bring 1997 back online.`,
  },
  "/midnight-lab/0404": {
    who: "DR. K. VANCE",
    station: "CRYO BAY 04",
    time: "04:04 AM",
    clue: "The phosphor trace didn't decay when we pulled the power cord.",
    tapeTitle: "SECTOR 0404 — RESONANCE TEST",
    melody: [220.0, 261.63, 329.63, 440.0, 415.3, 329.63, 293.66, 220.0],
    shardLines: [
      "> TRACK 01: Oscilloscope locked onto an unindexed carrier wave at 404 Hz...",
      "> TRACK 02: Every 404 request on this server nudges the magnetic platter...",
      "> TRACK 03: Test note: 'THE ARCHIVE ANSWERS WHEN SOMEONE ASKS FOR NOTHING'.",
    ],
    extraSystemFiles: [
      {
        name: "OSCILLOSCOPE.LOG",
        type: "LOG",
        size: "1.6 KB",
        badge: "404HZ",
        badgeTone: "",
        content: `BAY 04 TELEMETRY SNAPSHOT
CARRIER FREQ:   404.00 Hz
BEZEL TEMP:     31.4 C
PHOSPHOR DRIFT: +0.02 mV

OBSERVATION:
Whenever a browser requests a nonexistent URL, the drive head
seeks Track 40, Sector 4 and attempts to reconstruct an alternate page.`,
      },
    ],
    draftName: "SHIFT_HANDOFF.TMP",
    draftContent: `LAB SHIFT NOTE — 04:04 AM

"To the morning shift:
Do NOT degauss the terminal until you copy Sector 0404 off Disk 2.
We finally got the dead-link buffer to sing back in clean square waves."`,
    finalLetter: `TO THE NEXT RESEARCHER,

We built this terminal to catch lost HTTP requests — the small human
questions that hit a server and normally receive only a cold blank wall.

Turns out, when you give a missing URL a physical disk and a steady head,
it remembers who sent it.

Flip the write-protect tab on Disk 3 and run RESTORE MEMORY
to play back the calibrated 404 harmonic.`,
  },
};

const PENTATONIC_SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function hashString(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function extractTokens(pathname) {
  const clean = decodeURIComponent(pathname || "/")
    .split("/")
    .filter(Boolean)
    .flatMap((seg) => seg.split(/[-_.+]+/))
    .map((t) => t.trim())
    .filter(Boolean);
  return clean.length > 0 ? clean : ["lost", "sector"];
}

export function makeDosDiskName(pathname) {
  const tokens = extractTokens(pathname);
  const raw = tokens[tokens.length - 1]
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  const stem = (raw || "MEMORY").slice(0, 8);
  return `${stem}.DSK`;
}

export function makeSerial(pathname) {
  const hex = hashString(pathname || "/").toString(16).toUpperCase().padStart(8, "0");
  return `SN-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

function buildProceduralMelody(seed) {
  let s = seed || 1;
  return Array.from({ length: 8 }, () => {
    s = (Math.imul(s, 48271) + 1) >>> 0;
    return PENTATONIC_SCALE[s % PENTATONIC_SCALE.length];
  });
}

export function buildAsciiRelic(pathname, tokens) {
  const joined = tokens.join(" ").toLowerCase();
  const label = tokens.slice(-2).join("/").toUpperCase().slice(0, 18) || "LOST/FILE";

  if (/mix|tape|song|music|audio|side|track|beat/.test(joined)) {
    return [
      "  .---------------------------.",
      "  |  [TAPE-90]  SIDE B        |",
      `  |  ${label.padEnd(23, " ")}  |`,
      "  |    ( o )           ( o )  |",
      "  |   /____________________\\  |",
      "  '---------------------------'",
    ].join("\n");
  }

  if (/199|home|family|desk|retro|old|pc|mac/.test(joined)) {
    return [
      "  +---------------------------+",
      "  |  .---------------------.  |",
      `  |  | > ${label.slice(0, 17).padEnd(17, " ")} |  |`,
      "  |  |   MEMORY RESTORED   |  |",
      "  |  '---------------------'  |",
      "  +---------[  ===  ]---------+",
    ].join("\n");
  }

  if (/map|nav|way|lost|space|star|moon|astro|lab|0404/.test(joined)) {
    return [
      "  .------[ COMPASS 404 ]------.",
      "  |         *    N    .       |",
      "  |       .   \\  |  /         |",
      `  |    W ---- [ ${label.slice(0, 7).padEnd(7, " ")} ] -- E |`,
      "  |              |      *     |",
      "  '--------------S------------'",
    ].join("\n");
  }

  return [
    "  .---------------------------.",
    "  | .-----------------------. |",
    `  | | ${label.slice(0, 21).padEnd(21, " ")} | |`,
    "  | |  STATUS: RECOVERED    | |",
    "  | '-----------------------' |",
    "  |     [###]    (  o  )      |",
    "  '---------------------------'",
  ].join("\n");
}

export function pickStoryProfile(pathname) {
  const normalized = (pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  const seed = hashString(pathname || "/");
  const persona = PERSONAS[seed % PERSONAS.length];
  const tokens = extractTokens(pathname);
  const dosName = makeDosDiskName(pathname);
  const serial = makeSerial(pathname);
  const topicPhrase = tokens.join(" ").slice(0, 36);
  const relic = buildAsciiRelic(pathname, tokens);

  const featured = FEATURED_STORIES[normalized];
  if (featured) {
    return {
      pathname,
      seed,
      tokens,
      dosName,
      serial,
      topicPhrase,
      relic,
      isFeatured: true,
      ...featured,
    };
  }

  const shardLines = [
    `> TRACK 01: Someone searched for "${topicPhrase}" at ${persona.time}...`,
    `> TRACK 02: The web dropped the route, so ${persona.who} cached its echo...`,
    `> TRACK 03: ${persona.clue}`,
  ];

  return {
    pathname,
    seed,
    tokens,
    dosName,
    serial,
    topicPhrase,
    relic,
    isFeatured: false,
    tapeTitle: `${dosName} — PROCEDURAL ECHO`,
    melody: buildProceduralMelody(seed),
    shardLines,
    extraSystemFiles: [],
    draftName: "DRAFT_01.TMP",
    draftContent: `UNSENT DRAFT // ${persona.time}

"If anyone comes looking for ${pathname},
don't just give them a blank 404 wall.

Let them touch the disk. Let them tune the sectors.
Let them carry one small artifact back home."`,
    finalLetter: `A MESSAGE FOR WHOEVER FOUND THIS DISK

I am ${persona.who}.
I archived "${topicPhrase}" on this disk before the link decayed.

A broken URL feels like a locked door,
but half the joy of the early web was stumbling
into strange rooms you didn't mean to visit.

Thank you for taking the time to repair Sector 404.
Open LAST_COPY.BAK next to bring the memory home.`,
    ...persona,
  };
}

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export function analyzeBrokenUrl(pathname) {
  const normalized = (pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  const segments = normalized.split("/").filter(Boolean);

  const breadcrumbs = [{ label: "/ (Home)", href: "/" }];
  let acc = "";
  for (let i = 0; i < segments.length - 1; i++) {
    acc += "/" + segments[i];
    breadcrumbs.push({ label: acc, href: acc });
  }

  const diagnostics = [];
  if (/[A-Z]/.test(pathname)) {
    diagnostics.push({
      issue: "Uppercase characters detected",
      fix: `Try lowercase: ${pathname.toLowerCase()}`,
      href: pathname.toLowerCase(),
    });
  }
  if (/\/\//.test(pathname)) {
    const collapsed = pathname.replace(/\/+/g, "/");
    diagnostics.push({
      issue: "Double slashes in path",
      fix: `Clean path: ${collapsed}`,
      href: collapsed,
    });
  }
  if (/\.(html?|php|aspx?)$/i.test(pathname)) {
    const stripped = pathname.replace(/\.(html?|php|aspx?)$/i, "") || "/";
    diagnostics.push({
      issue: "Legacy file extension in URL",
      fix: `Try clean route: ${stripped}`,
      href: stripped,
    });
  }

  const homeAliases = ["home", "index", "main", "start", "root", "directory"];
  const tokens = extractTokens(pathname).map((t) => t.toLowerCase());
  const matchesHomeKeyword = tokens.some((t) =>
    homeAliases.some((alias) => editDistance(t, alias) <= 2)
  );

  const ranked = SITE_ROUTES.map((route) => {
    const target = route.path.toLowerCase();
    const targetTokens = extractTokens(target).map((t) => t.toLowerCase());
    let score = editDistance(normalized, target);
    if (route.path === "/" && matchesHomeKeyword) {
      score = -10;
    } else {
      for (const tk of tokens) {
        for (const ttk of targetTokens) {
          if (ttk.includes(tk) || tk.includes(ttk)) score -= 4;
          else if (editDistance(tk, ttk) <= 2) score -= 2;
        }
      }
    }
    return { ...route, score };
  }).sort((a, b) => a.score - b.score);

  // Determine if there's a high-confidence quick suggestion to surface inline on Boot
  const quickFix =
    diagnostics[0] ||
    (ranked[0] && ranked[0].score <= 2 && ranked[0].path !== normalized
      ? {
          issue: "Close match found",
          fix: `Did you mean ${ranked[0].path} (${ranked[0].title})?`,
          href: ranked[0].path,
        }
      : null);

  return {
    pathname,
    segments,
    breadcrumbs,
    diagnostics,
    quickFix,
    suggestions: ranked,
  };
}
