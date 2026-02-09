# Tape of Love

A little Valentine project: make a shareable “love tape” with a Spotify song and a short note. Pick a cassette colour, generate your tape, then click the cassette to play the song. Share the link with someone special.

## What’s in the box

- **index.html**, **styles.css**, **script.js** — the usual trio
- **assets/** — cassette image (and any other bits the page needs)

No build step, no backend. Just open the folder and deploy it somewhere.

## Deploying

1. Upload the whole project (or push to GitHub and use Pages) so it’s served over `https`.
2. In **script.js**, set `PRODUCTION_ORIGIN` to your real URL (e.g. `https://tapeoflove.github.io` or your custom domain). That way the “Share” button copies a proper link instead of a local path.
3. If you’re testing by opening the file on your computer, the share link will use a placeholder URL and you’ll see a note about replacing it once you deploy.

## Share links

Shared URLs look like:

```
?song=SPOTIFY_TRACK_ID&cassette=cream&msg=your%20message
```

- **song** — Spotify track ID
- **cassette** — `cream`, `blush`, `brown`, or `grey`
- **msg** — your love note (URL-encoded)

That’s it. Have fun sending some love.
