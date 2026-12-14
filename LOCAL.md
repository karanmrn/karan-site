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

Scroll from [Tower Bridge](http://127.0.0.1:3480/) to Pubmaxxing and Karan OS. The London Eye shows three of Karan’s own open-source projects. Big Ben shows three merged pull requests in other people’s repositories. Use the map dots to skip to a stop.

The [X archive](http://127.0.0.1:3480/x) is available in the menu. Like counts reflect a selection of public posts on 13 December 2026. The original embeds need an internet connection and may show newer counts.

Native scrolling controls the camera, doors and map through `src/lib/london/voyage.ts`. Reduced motion follows each scroll directly. Edit the route in `src/components/world/Voyage.tsx`, the camera in `src/lib/london/flight.ts` and the rooms in `src/lib/rooms`.

For browser checks, install Chrome and run `npm ci`. With the production preview running, run `node tests/focus.mjs` for Pubmaxxing, the desk, project links and F1. Run the other scripts in `tests/` with Node to check scrolling, the London route, navigation and Karan OS.

## Walk inside

Drag to look around. Tap a clear spot on the floor to walk there. The camera routes around the furniture. W A S D move, the left and right arrows turn, E selects the object ahead and R resets the view. On a phone, use a horizontal drag to turn and a vertical swipe to follow the river. In a standalone room you can hold a finger down to walk forward.

Select the X on the pump or the Pubmaxxing title to open the live site in another tab. The title also works without WebGL. After Hours has a room guide. Press Escape to close an activity.

## Explore

- Open [Seasons](http://127.0.0.1:3480/seasons). Drag a cover, swipe horizontally, roll the mouse wheel over a record or use the arrow keys. Scroll outside the artwork to move down the page. Each of the eight seasons has a soundtrack. The Everest sleeve links to the Chennai role in Experience. Select Computer narration to hear the browser read the text. The What if? stories are fiction.
- Select the MacBook Pro or one of the four NVIDIA DGX Spark units in [Karan OS](http://127.0.0.1:3480/os) to see local models. Press Command K or Control K to search projects, apps, repositories and songs. Try “met Lewis” for the Formula 1 post.
- In [After Hours](http://127.0.0.1:3480/after-hours), select the Karan Radio sign or the turntable. [Favourites](http://127.0.0.1:3480/after-hours?mode=radio) contains eight tracks from Liked Songs. Choose a song to open Spotify. LondonMaxxing opens the playlist. The car opens the racing strategy game. The helmet on the right links to Karan’s post about meeting Lewis Hamilton. Press play inside the embed. Spotify controls availability and preview length. The turntable switch controls the animation. Thames FM makes its own ambient sound.
- Open [Pit wall](http://127.0.0.1:3480/after-hours?mode=garage) to play the F1 tyre strategy game.
- Press X to switch to wireframe. Press ? to open Evie. Open City settings to change the sky or clear the visit history saved in this browser.

## Update the site

Edit the selected repositories and merged contributions in `src/components/Source.tsx`. The three featured projects live in `src/data/featured.ts`. The season stories, music, X posts, career information and repository snapshot live in `src/data`. Keep the curated lists up to date. Karan OS reads public GitHub repositories and uses the local snapshot when GitHub is unavailable.

The WebGL scene lives in `src/lib/london`. The site uses local stills when WebGL is unavailable. The persistent controls and player live in `src/components/world`.

Evie uses the public facts in `src/lib/answers.ts`. The optional local chat route expects LM Studio with `google/gemma-4-e4b` on 127.0.0.1 port 1234. With the model offline, Evie uses the built-in answers. The Agent lab builds local polls, lists and checklists from templates. Drafts stay in memory while you switch Karan OS apps. Reload the page to clear the draft. The lab does not run generated code.

Voice controls depend on browser support. Dictation can use the browser vendor's speech service. Use the text input to avoid sending audio. The site contains no Spotify credentials. Keep the preview on localhost.


## Rendering and caching

The route uses native scrolling. The camera smooths isolated wheel movements over 108 ms and small trackpad movements over 36 ms. Reduced motion follows the native position immediately.

The site follows the device theme by default. Use the sun or moon beside Menu to save a preference in this browser. Select Menu, City settings, then Use device theme to follow the device again. The city uses a matching still image only if WebGL fails.

The browser caches files under `/images` for one day. Rename a changed image and update its references if visitors need the change immediately. The room artwork cache holds up to 32 MiB of RGBA pixels in the current tab and clears on reload. The London renderer uploads vehicle geometry once per WebGL context. Big Ben updates its hands once a minute when in view.

## London weather

Live London is the default sky. The existing City settings menu also offers manual presets. Light and dark modes remain independent of the weather. Cloud cover, wind, precipitation, visibility and sunrise or sunset influence the outdoor scene. Indoor lighting follows the theme.

The browser requests `/api/weather` after the first paint and refreshes about every 15 minutes while the page is visible. The server queries fixed coordinates near Tower Bridge. It caches the upstream response for ten minutes. If data is unavailable, the city still works. The browser discards readings older than 40 minutes when it checks for updates.

[Open-Meteo](https://open-meteo.com/en/docs) supplies modelled current conditions under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The artwork interprets these values. The local preview uses the free non-commercial API. Check the [usage terms](https://open-meteo.com/en/terms) before commercial use.

Run `node tests/weather.mjs`, `node tests/seasons.mjs` and `node tests/season-motion.mjs` against the local preview for weather fallback, manual presets, scrubbing, rapid reversal and reduced motion.

## The rooms and their sound

The existing flight link starts the tour with sound. Scrolling alone stays silent. Press M to toggle sound, or move the volume slider in Menu > City settings. Thames FM uses the same mix. Sound starts off on each page load. The browser fetches the three original synthesised loops only after opt-in. The Web Audio mix pans with the camera, fades through doors and lowers its volume during speech and Spotify sessions. A hidden tab suspends playback. Run `node scripts/ambience.mjs` with FFmpeg installed to regenerate the loops.

The MacBook displays the latest public push, published release or opened pull request returned by the unauthenticated GitHub activity feed for karanmrn. It refreshes every ten minutes. After Hours uses the [Jolpica schedule](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/races.md) from the first practice date through race day in London time. The displays stay clear when data is unavailable. The race game still uses its own simulated weather.

The existing home link offers to resume the last saved room, page or river stop. The browser stores an allowlisted destination locally. Choose Clear my trail in City settings to remove it. Run `node tests/immersion.mjs` to check the interactions, output levels and stereo movement.

## Portfolio maintenance

Use the CV supplied by Karan for the download on the Experience page. Check the contact details and embedded links before publishing a replacement. Do not generate a CV from the website copy.

The three prices on the bar come from the public Pubmaxxing homepage. If its markup changes, the board clears. The six most recently pushed original public repositories determine the buildings near the London Eye. GitHub Underground uses the same list for Riverside. The return visit count records pushes since the last map visit in this browser.

Karan Radio works without Spotify credentials. Showing the owner's listening activity is optional. Use a dedicated Spotify authorisation with the `user-read-currently-playing` scope. Set `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` only in the server environment. Set `SHOW_SPOTIFY_PLAYBACK=true` only when the owner wants to publish the current track. Keep all secrets out of Git. The radio hides the track when playback stops or authorisation expires.

For one in ten visits, the browser reports frame counts when the tab becomes hidden. The site skips this sample if the visitor has enabled Do Not Track or Global Privacy Control. Each motion log contains totals by scene, with counts for frames above 25 ms and 50 ms. The report contains no visitor identifier, typed text or location. Slow devices can lower the rendering resolution twice during sustained motion.

Run `node tests/launch.mjs` and `node tests/rooms-live.mjs` against the local production build. Run `node tests/living.mjs` and `node tests/playback.mjs` for the feed and performance checks. These tests use fixtures for Spotify.

The Vercel configuration disables automatic Git deployments on main. Keep production releases manual. Confirm that main contains the London site before connecting the GitHub repository.
