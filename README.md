# Astro Mirror

Astro Mirror is a bilingual consultation workspace. The default interface is Burmese. Select **EN** for English at any step. Only a birth date is required at intake. The Myanmar weekday, local birth time, city/country, and name are optional. The opening question may address you by name.

Before entering the consultation room, add an optional topic, note, or three-card Tarot spread. The server starts a streaming AI reply as soon as the room opens. Ask about a system in ordinary Burmese or English. The small **Reading systems** drawer offers shortcuts and displays the original card artwork for a selected spread. The mentor receives deterministic calculations, adds the detailed reading for the requested system and ties its reply to the conversation.

## Run it

1. Extract the ZIP and open the `astro-mirror` folder.
2. On Windows, double-click `Start-Astro-Mirror.cmd`. Keep the server window open while using the app.
3. In a browser, open [http://127.0.0.1:3000](http://127.0.0.1:3000) if it does not open automatically.

Use Node.js 24.x. It uses Node's built-in HTTP server, native browser JavaScript and CSS, and shared TypeScript calculation helpers. There are no npm dependencies, accounts, databases, or build steps.

To launch from a terminal, run this inside the project folder.

```sh
node --disable-warning=ExperimentalWarning --env-file-if-exists=.env server.mjs
```

The Windows shortcut opens port 3000. For a different port, set `PORT` in `.env`, use the terminal command, and open the address printed there.

## Deploy a public site on Vercel

1. Place the contents of the extracted `astro-mirror/` folder at the repository root, or set the Vercel Root Directory to that folder. Use the **Other** preset and Node.js 24.x.
2. In the Vercel project’s Environment Variables, add `GEMINI_API_KEY` to Production. Add it to Preview as well if preview consultations should work. `GEMINI_MODEL` is optional.
3. Deploy or redeploy. If the project uses an old build or output override, use the values in `vercel.json` (`npm run build` and `dist`). Keep the production domain publicly accessible in Deployment Protection if visitors should enter without signing in.

The build copies `public/` to `dist/` and compiles only the browser’s shared modules to `dist/lib/*.js`. Vercel serves the HTML, CSS, JavaScript and cards as static files. `api/chat.ts` handles `POST /api/chat` as a streaming Node.js function. The provider, consultation and reading helpers live under `lib/server/`. The local `server.mjs` launcher is used by `npm start` on your computer.

Run `npm run build` to validate the static output before pushing. Keep `.env` out of Git and set the key in Vercel for the deployed app.

## Enable live consultation

Copy `.env.example` to `.env`, set `GEMINI_API_KEY`, and restart Astro Mirror. Optionally set `GEMINI_MODEL` to a supported Gemini Developer API text model available to your account. The model default is `gemini-3.5-flash-lite`. Without a key, the room shows **API Key Required for Live Consultation**. Credential, provider, and interrupted-stream errors are shown in the room. Set the key on the server only. Server requests use the Gemini Developer API. [Get a Gemini API key](https://aistudio.google.com/apikey)

Your intake (including any birth time, place, and name provided), derived chart, selected cards, and recent conversation are sent to the configured Gemini model. History is browser-local and stores the birth date, derived weekday, topic, cards, stop date, and short recaps/check-ins. The intake note and full conversation are kept in the active page. Only recognized practical facts from the note may be copied into the saved recap. Name, birth time, and birthplace fields are omitted from history. Reopen a reading through Past Readings. Browser storage is specific to the current origin and device. The local launcher binds to loopback. The Vercel API accepts requests from its own browser origin.

## Reading tools

- Grand Synthesis compares authored themes from all four systems. It uses the present tarot card for direction and allows a recurring past/future theme into convergence.
- My Own Words captures up to three recent, practical user statements. Wording stays in the language used in chat. The stop date is editable. A check-in keeps a dated note and compares facts and the stop date against the previous saved snapshot.
- Copy and Download on Grand Synthesis export a plain-text summary with only system and archetype names, one Green Light line, one Guardrail line, and an entertainment disclaimer. The export uses the app’s authored text and computed archetypes.

## Reading conventions

- **Western zodiac.** The app uses fixed tropical Sun-sign date ranges, elements, cardinal/fixed/mutable modalities, and traditional planetary rulers. Exact cusps depend on the year, birth time and location.
- **Chinese zodiac.** It takes the lunar year from the runtime's Chinese calendar in the Asia/Shanghai reference time zone. Birth dates before Lunar New Year fall in the previous animal year. The year's Heavenly Stem supplies its element and Yin/Yang polarity. The accepted birth-date range starts in 1901. [Hong Kong Observatory Gregorian–Lunar conversion tables](https://www.weather.gov.hk/en/gts/time/conversion.htm)
- **Myanmar weekday.** The app uses the Gregorian civil weekday, traditional weekday planets and animals, and one published set of indicative element associations. Associations and the Wednesday cutoff can vary by tradition. On Wednesday, select morning or afternoon (Rahu) if you know it, or provide the local birth time. The automatic split uses noon. When neither is supplied both are shown. Exact transits require more birth data and calendar rules. [Myanmar weekday animals](https://calendarmyanmar.com/zodiac-signs.html)
- **MahaBote birth house.** Convert the entered Gregorian civil date to a Julian Day Number and derive its Myanmar Era year using the published Myanmar calendar year formula. Subtract the weekday code (Saturday 0, Sunday 1, through Friday 6) and take the remainder after dividing by seven. Remainders 0–6 give Binga, Atun, Yaza, Adipati, Marana, Thike, and Puti in order. Both Wednesday periods use code 4. The result needs only the civil birth date. [Myanmar calendar year conversion](https://cool-emerald.blogspot.com/2013/06/algorithm-program-and-calculation-of.html) · [MahaBote arithmetic](https://horo.kesta.store/academy/myanmar/mahabote-calculation?lang=en)
- **Tarot.** The deck has 78 Rider–Waite–Smith cards with original bilingual upright and reversed interpretations. Picker numbers run from 1 to 78 and stay compatible with saved readings. The printed Major Arcana numbers are 0–21, so The Fool is picker 1 and printed 0, while The World is picker 22 and printed 21. Wands, Cups, Swords, and Pentacles follow, each ordered Ace through King. Pick from the deck browser, enter the numbers directly, or draw randomly. Each slot defaults to upright and can be changed independently. Older saved readings without orientations reopen upright. The picker shows the original card backs. The spread flips the three selected cards and shows their faces in the selected orientations. With reduced motion enabled, the faces appear without the flip animation. All 79 image files are served locally. [Artwork credits and file-by-file sources](ARTWORK.md)

## File structure

- `public/` contains the frontend and Tarot artwork.
- `api/chat.ts` is the Vercel function.
- `lib/` contains the astrology and Tarot modules, with server-side chat code in `lib/server/`.
- `scripts/` contains the static build and browser module compilation.
- `vercel.json` sets the build, static output and function configuration.
- `server.mjs` and `Start-Astro-Mirror.cmd` run the local preview.
- `tests/` contains the regression tests.

## Tests

```sh
node --test
```

The suite covers date validation, sign boundaries, Lunar New Year, Wednesday and Rahu, card indexing, bilingual reading generation, local chat, safety handoff, MahaBote house arithmetic and Myanmar New Year boundaries, upright and reversed readings, Grand Synthesis chat, backward-compatible history, and streaming, provider errors, and missing-key handling.

