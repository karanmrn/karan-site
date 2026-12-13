# karanszn.com

Use Node.js 24 and npm. The archive includes the application, its local assets and the dependency lockfile.

## Start the preview

1. Open a terminal in the extracted karanszn directory.
2. Run `npm ci`.
3. Run `npm run build`.
4. Run `npm run start -- --hostname 127.0.0.1 --port 3480`.
5. Open [the website](http://127.0.0.1:3480/).

If the preview is already running, open the link directly. For live editing, run `npm run dev -- --hostname 127.0.0.1 --port 3478` and use port 3478. Run `npm run lint` and `npm run typecheck` before building.

## Follow the Thames

Scroll down the [home page](http://127.0.0.1:3480/) to raise Tower Bridge. Follow the river to the pub, the Shard, the London Eye and Westminster. Use the dots to go straight to a stop. The taps, desk screens and turntable work inside the journey. Select Back to the Thames to return to the same stop.

The [newspaper](http://127.0.0.1:3480/#to-x) includes public X posts and replies. I sorted a selection of X search results by the likes shown on 13 December 2026. X search can omit posts. The embedded originals may show newer counts. Open Off duty to see January and June 2020 side by side.

The animation uses native page scrolling. The flight function in `src/lib/london/voyage.ts` sets the camera position. Edit the stops in `src/components/world/Voyage.tsx` and the selections in `src/components/world/Press.tsx`. The X player loads when the reader approaches Westminster. It needs a network connection.

To run the optional browser test, install Chrome and run `npm install --no-save --package-lock=false playwright-core`. Start the preview on port 3480. Run `node tests/river.mjs` in a second terminal.

## Explore

- Open [Seasons](http://127.0.0.1:3480/seasons). Swipe the sleeves or press the arrow keys. Each season has a soundtrack. Select Computer narration to hear the browser read the text. The What if? stories are fiction.
- Open [Karan OS](http://127.0.0.1:3480/os). Choose a monitor or an app in the dock. Underground searches the public repository snapshot. Failures links to evidence for each setback. Replay reconstructs a fix. The terminal is a simulation. Type `night` for a hidden link.
- In [After Hours](http://127.0.0.1:3480/after-hours), select Spotify player. Press play inside the embed. Spotify controls availability and preview length. The turntable switch controls the animation. Thames FM makes its own ambient sound.
- Try the £12 challenge in [The PubMaxx Arms](http://127.0.0.1:3480/pub). The game uses sample listings from 13 December 2026.
- Press X to switch to wireframe. Press ? to open Evie. Open City settings to change the sky or clear the visit history saved in this browser.

## Update the site

Edit the seasons in `src/data/chapters.ts`, the Spotify selections in `src/data/music.ts` and the career information in `src/data/profile.ts` and `src/data/work.ts`. The repository list in `src/data/repositories.json` and the annual contribution totals are snapshots from 13 December 2026. They do not sync automatically.

The WebGL scene lives in `src/lib/london`. The site uses local stills when WebGL is unavailable. The persistent controls and player live in `src/components/world`.

Evie uses the public facts in `src/lib/answers.ts`. The optional local chat route expects LM Studio with `google/gemma-4-e4b` on 127.0.0.1 port 1234. With the model offline, Evie uses the built-in answers. The Agent lab builds local polls, lists and checklists from templates. It does not run generated code.

Voice controls depend on browser support. Dictation can use the browser vendor's speech service. Use the text input to avoid sending audio. The site contains no Spotify credentials. Keep the preview on localhost.
