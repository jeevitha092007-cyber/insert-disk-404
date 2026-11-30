# Insert Disk 404

A 404 page for the haX.baby 404 Hackathon (brief 04-C, Insert Disk 404).
An old disk boots with one missing file: the URL you asked for. Inspect the
surviving files, read the hidden message, and restore the file to get home.

## Run it
npm install
npm run dev      # local
npm run build    # production build

## Try it
Open any broken link, for example /side-b/mixtape.
The story changes slightly with the broken URL.

## Controls
Up/Down move, Enter opens, 1 2 3 open folders, Esc goes back, H goes home.
Mouse and touch work too. RETURN HOME is always visible.

## How the real 404 works
404.html is built next to index.html (see vite.config.js). On Vercel,
a URL with no file gets 404.html with an HTTP 404 status. Do not add
rewrites in vercel.json.

## Built with
React, Vite, plain CSS. No external fonts or scripts.

## AI disclosure
See AI_USED.md.