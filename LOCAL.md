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

The [newspaper](http://127.0.0.1:3480/#to-x) opens into a separate [X archive](http://127.0.0.1:3480/x). Select a headline to read the original post. Copy the page URL to share a specific selection. I sorted a selection of X search results by the likes shown on 13 December 2026. X search can omit posts. The embedded originals may show newer counts. Open Off duty to see January and June 2020 side by side.

The animation follows native page scrolling. The camera, doors and map share the smoothed scroll position in `src/lib/london/voyage.ts`. Reduced motion follows each scroll directly. The camera follows the path in `src/lib/london/flight.ts`. The rooms, objects and walking controls live in `src/lib/rooms`. Edit the stops in `src/components/world/Voyage.tsx` and the selections in `src/data/press.ts`. The X player loads when the reader approaches Westminster. It needs a network connection.

To run the optional browser test, install Chrome and run `npm install --no-save --package-lock=false playwright-core`. Start the preview on port 3480. Run `node tests/scroll.mjs` in a second terminal to check wheel movement, touch scrolling and reduced motion. Run `node tests/river.mjs` to check the route shortcuts. Run `node tests/studio.mjs` to check app switching and the X archive. Run `node tests/navigation.mjs` to check menu timing and project links.

## Walk inside

Drag to look around. Tap a clear spot on the floor to walk there. The camera routes around the furniture. W A S D move, the left and right arrows turn, E selects the object ahead and R resets the view. On a phone, use a horizontal drag to turn and a vertical swipe to follow the river. In a standalone room you can hold a finger down to walk forward.

Select Room guide in the pub or After Hours. Select Search in Karan OS. This also works without WebGL. Close an activity with Escape or the close button. Select Menu to reach the six destinations, contact links and city settings.

## Explore

- Open [Seasons](http://127.0.0.1:3480/seasons). Swipe the sleeves or press the arrow keys. Each of the eight seasons has a soundtrack. The Everest sleeve links to the Chennai role in Experience. Select Computer narration to hear the browser read the text. The What if? stories are fiction.
- Open [Karan OS](http://127.0.0.1:3480/os). Select the centre monitor or press Command K or Control K. Search for an app, project, repository, job, song or post. Try “met Lewis” to find the Formula 1 post. Use the arrow keys and Enter to open a result. Turn left to see prints for Sam Altman, Elon Musk and Jensen Huang. Underground searches the public repository snapshot. Select the title on the right monitor to open Projects. Each row opens that project’s details. The GitHub rack opens the commit sculpture. The bookshelf opens Seasons. The terminal is a simulation. Type `night` for a hidden link.
- In [After Hours](http://127.0.0.1:3480/after-hours), select the Karan Radio sign or the turntable. [Favourites](http://127.0.0.1:3480/after-hours?mode=radio) contains eight tracks from Liked Songs. Choose a song to open Spotify. LondonMaxxing opens the playlist. The car opens the racing strategy game. The helmet on the right links to Karan’s post about meeting Lewis Hamilton. Press play inside the embed. Spotify controls availability and preview length. The turntable switch controls the animation. Thames FM makes its own ambient sound.
- Try the £12 challenge in [The PubMaxx Arms](http://127.0.0.1:3480/pub). The game uses sample listings from 13 December 2026.
- Press X to switch to wireframe. Press ? to open Evie. Open City settings to change the sky or clear the visit history saved in this browser.

## Update the site

Edit the seasons in `src/data/chapters.ts`, the Spotify selections in `src/data/music.ts` and the career information in `src/data/profile.ts` and `src/data/work.ts`. The repository list in `src/data/repositories.json` and the annual contribution totals are snapshots from 13 December 2026. They do not sync automatically.

The WebGL scene lives in `src/lib/london`. The site uses local stills when WebGL is unavailable. The persistent controls and player live in `src/components/world`.

Evie uses the public facts in `src/lib/answers.ts`. The optional local chat route expects LM Studio with `google/gemma-4-e4b` on 127.0.0.1 port 1234. With the model offline, Evie uses the built-in answers. The Agent lab builds local polls, lists and checklists from templates. Drafts stay in memory while you switch Karan OS apps. Reload the page to clear the draft. The lab does not run generated code.

Voice controls depend on browser support. Dictation can use the browser vendor's speech service. Use the text input to avoid sending audio. The site contains no Spotify credentials. Keep the preview on localhost.
