# Nihongo Michi 日本語の道

<img src="src/img/tabi.webp" align="right" height="190" alt="Tabi the tanuki">

A free web app that teaches Japanese from zero to JLPT N1, with the emphasis on real-world,
conversational Japanese. You start by surviving a trip to Japan (ordering ramen, asking for
directions, paying) and work up through the JLPT levels with grammar, reading, kanji and plenty of
role-play conversations along the way.

Your guide on the road (*michi*) is **Tabi** (旅, "journey"), a travelling tanuki with a straw hat and
the leaf tanuki use for their shape-shifting tricks.

![Home screen](docs/screenshots/home.png)

## Getting started

Open **<https://rickusinggithub.github.io/nihongo-michi/>** in any modern browser on your computer,
iPhone or Android phone. There is nothing to download or install — and if you add it to your home
screen (or install it from your browser), it opens full screen like an app and works offline.

- **iPhone (Safari):** tap Share ⬆ → *Add to Home Screen*.
- **Android (Chrome):** tap *Install app* in the app, or the ⋮ menu → *Install app*.
- **Desktop (Chrome / Edge):** click the install icon in the address bar to open it in its own window.

### Japanese voice (optional, free)

Audio uses your device's built-in Japanese voice. Without one, everything else still works.

- **iPhone / iPad:** Settings → Accessibility → Spoken Content → Voices → Japanese.
- **Android:** Settings → Languages & input → Text-to-speech → install Japanese voice data.
- **Windows:** Settings → Time & language → Speech → *Add voices* → Japanese.
- **macOS:** System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Japanese.
- **Optional neural voices:** under **Settings → Audio**, you can also connect a local
  **VOICEVOX** engine (`http://127.0.0.1:50021`) for pitch-accurate neural Japanese speech.

Nihongo Michi is free — no ads, no account. If it is helping you learn, you can [buy me a coffee](https://ko-fi.com/rickapps).

<p>
  <img src="docs/screenshots/phone-home.png" width="260" alt="Home screen on a phone">
  &nbsp;
  <img src="docs/screenshots/phone-lesson-done.png" width="260" alt="Lesson complete on a phone">
</p>

## Syncing across devices

Each learner can connect their own Google account under **Settings → Sync**. Progress is then kept in a private
app folder in that learner's Google Drive that only Nihongo Michi can see, and it syncs automatically while they
study. On a new device, choose **Continue with Google** on the "Who's learning today?" screen to bring a learner over.

Practice done on multiple devices adds up: lessons and tests keep the best result, each review item keeps its most
recent review, and XP and streaks count every device. Sync is optional; without it everything stays on the device.
See [docs/google-setup.md](docs/google-setup.md) for the one-time Google Cloud setup, and [privacy](src/privacy.html).

## What's inside

| | |
|---|---|
| **Course** | 123 lessons in 10 levels: a Survival Starter, five N5 units, then N4, N3, N2 and N1 |
| **Grammar** | 420 grammar points, each with examples, notes on usage and drills |
| **Conversation** | 75 branching role-plays (restaurant, hotel, doctor, job interview, …) in choose, type or listen mode, plus a dialogue in every lesson |
| **Reader** | 16 graded reading passages across N5–N1, tap-any-word lookup across dialogues/readings/role-plays, plus a **Read my text** analyzer for pasting your own Japanese |
| **Kana** | Hiragana and katakana from the first lesson, with charts, drills, listening and a 60-second speed run |
| **Kanji** | All 2,230 JLPT kanji with readings, component/radical breakdowns, visually similar kanji, animated stroke order with interactive stroke-order checking, and a write-from-memory quiz |
| **Vocabulary** | About 8,000 JLPT words in level decks, plus a 126-phrase phrasebook and a searchable dictionary |
| **Practice & Gym** | Adaptive spaced-repetition reviews (with leech rescue, custom memory hooks, contextual sentence reviews and hands-free audio loop), rapid-fire **Conjugation** & **Particle Contrast** drills, Tokyo **Pitch Accent** minimal pairs, typing in romaji or Japanese IME, word-order puzzles and record-and-compare shadowing |
| **Tests** | An adaptive placement test so returning learners can jump ahead, level tests and JLPT N5–N1 mock exams (kanji, vocabulary, grammar, reading and listening) |
| **Learners** | Separate profiles with their own progress, XP and streaks; light and dark themes |

| | |
|---|---|
| ![Lesson](docs/screenshots/lesson-card.png) | ![Exercise](docs/screenshots/exercise.png) |
| ![Role-play](docs/screenshots/conversation.png) | ![Kanji](docs/screenshots/kanji.png) |

## Status

The app works end to end and its lessons, role-plays, reviews and tests are covered by automated
checks. The course content was written with AI assistance and **has not yet been reviewed by a
native speaker**. If you spot unnatural Japanese, a wrong reading or a bad translation, please
[open an issue](https://github.com/RickUsingGitHub/nihongo-michi/issues).

Speech uses your device's built-in Japanese voices (or an optional local VOICEVOX engine). Built-in
voices occasionally misread kanji (音 as "on" instead of "oto"), so the app gives the speech engine
the course reading for the ~600 words it was found to misread.

## Running locally & contributing

The app is the `src/` folder served as a static website (plain HTML/CSS/JS, no framework or build step).
To run it locally, serve `src/`:

```bash
python -m http.server 8765 --directory src
```

Then open <http://localhost:8765>. After changing anything in `src/`, run `node tools/build-web.js`
to refresh the offline cache list (`src/sw.js`). Pushing to `main` publishes it to GitHub Pages
(`.github/workflows/pages.yml`).

### Project layout

```
src/index.html        The web app (plain HTML/CSS/JS, no framework or build step)
src/lib/              Kana/romaji, conjugation, furigana markup, storage, spaced repetition, audio, Google sign-in, Drive sync
src/app/              Views: lessons, exercises, role-plays, reviews, practice gym, reader, placement, library, settings
src/data/             Course content (course*.js, convos*.js, phrasebook, placement questions, pitch accent)
src/data/gen/         Word, kanji, component and stroke data generated from tools/raw
tools/                Data build and content checks
```

Course text uses a small furigana markup: `私[わたし] は 学生[がくせい] です。` (spaces separate
words, `*…*` marks the grammar point in an example).

### Checks

Requires [Node.js](https://nodejs.org) 22.12 or later:

```bash
node tools/validate.js     # content: readings, exercises, references
node tools/test-lib.js     # kana, romaji, markup and conjugation library
node tools/test-sync.js    # syncing across devices through a simulated Google Drive
node tools/tts-check.js    # speech text for everything the app can say
```

`node tools/build-data.js` rebuilds `src/data/gen/` from the datasets in `tools/raw/`.

## Credits and licence

The code and the original course content are released under the [MIT licence](LICENSE).

The app bundles open data: JLPT word lists by Jonathan Waller (CC BY), English meanings from
JMdict and kanji data from KANJIDIC (both © EDRDG, CC BY-SA 4.0), and stroke order from KanjiVG
© Ulrich Apel (CC BY-SA 3.0). Those datasets keep their own licences, as listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

JLPT level assignments are unofficial: the JLPT has not published official lists since 2010.
