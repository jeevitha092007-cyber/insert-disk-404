// Deterministic URL-to-Floppy Story & Wayfinder Forensic Engine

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
    description: "Late-night cassette labels and forgotten tracklists.",
  },
  {
    path: "/family-desktop/1997",
    title: "Family Desktop 1997",
    kind: "STORY DISK",
    description: "Shared CRT memories from a beige tower in 1997.",
  },
  {
    path: "/midnight-lab/0404",
    title: "Midnight Lab Sector 0404",
    kind: "STORY DISK",
    description: "An unfinished hardware experiment left running overnight.",
  },
];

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

  if (/map|nav|way|lost|space|star|moon|astro/.test(joined)) {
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
  const seed = hashString(pathname || "/");
  const persona = PERSONAS[seed % PERSONAS.length];
  const tokens = extractTokens(pathname);
  const dosName = makeDosDiskName(pathname);
  const serial = makeSerial(pathname);
  const topicPhrase = tokens.join(" ").slice(0, 36);
  const relic = buildAsciiRelic(pathname, tokens);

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
    shardLines,
    ...persona,
  };
}

// Simple Levenshtein distance for Wayfinder typo detection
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

  // Build parent breadcrumbs so users can step up a broken path
  const breadcrumbs = [{ label: "/ (Home)", href: "/" }];
  let acc = "";
  for (let i = 0; i < segments.length - 1; i++) {
    acc += "/" + segments[i];
    breadcrumbs.push({ label: acc, href: acc });
  }

  // Diagnostic hints for real-world URL mistakes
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

  // Intent / fuzzy matching against known destinations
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
      score = 0;
    } else {
      for (const tk of tokens) {
        for (const ttk of targetTokens) {
          if (ttk.includes(tk) || tk.includes(ttk)) score -= 3;
          else if (editDistance(tk, ttk) <= 2) score -= 2;
        }
      }
    }
    return { ...route, score };
  }).sort((a, b) => a.score - b.score);

  return {
    pathname,
    segments,
    breadcrumbs,
    diagnostics,
    suggestions: ranked,
  };
}
