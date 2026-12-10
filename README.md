# Brainbox

A GCSE revision app (flashcards, practice games, revision planner, focus timer) with a small JSON API for its ready-made decks and exam question-type guides for AQA, Edexcel and OCR.

## Run it

Needs Node 18 or newer. There are no packages to install.

```
npm start
```

Open http://localhost:3000 for the app and http://localhost:3000/api for the API.

Run the tests with `npm test`.

## API

All endpoints are `GET` and return JSON.

| Endpoint | What it returns |
|---|---|
| `/api` | The list of endpoints |
| `/api/boards` | Supported exam boards |
| `/api/subjects` | Every subject, which boards have a guide, and how many decks it has |
| `/api/decks` | Deck summaries. Filter with `?subject=Biology&board=AQA`. Add `&full=true` to include cards |
| `/api/decks/:id` | One deck with all its cards, e.g. `/api/decks/macbeth` |
| `/api/guide/:subject/:board` | Paper layout plus the most common and less common question types, e.g. `/api/guide/History/edexcel` |

Board names can be short: `aqa`, `edexcel` or `ocr`. `subject=Combined Science` returns Biology, Chemistry and Physics decks.

## Use the API without running anything

The same data is published as static JSON files in `api/`, so anyone can use it straight from GitHub:

```
https://cdn.jsdelivr.net/gh/65bifg/Brainbox-app@main/api/index.json
https://cdn.jsdelivr.net/gh/65bifg/Brainbox-app@main/api/subjects.json
https://cdn.jsdelivr.net/gh/65bifg/Brainbox-app@main/api/decks.json
https://cdn.jsdelivr.net/gh/65bifg/Brainbox-app@main/api/decks/macbeth.json
https://cdn.jsdelivr.net/gh/65bifg/Brainbox-app@main/api/guide/history/edexcel.json
```

Guide files are at `api/guide/{subject}/{aqa|edexcel|ocr}.json`, with subjects in lower case and spaces as hyphens (e.g. `english-literature`). After changing anything in `data/`, run `npm run build` and commit the `api/` folder.

To host the app and API together at `https://65bifg.github.io/Brainbox-app/`, turn on Pages (Settings > Pages > Source: GitHub Actions), then run the "Deploy to GitHub Pages" workflow from the Actions tab.

## Project layout

```
public/index.html    the Brainbox web app (single file)
data/decks.json      26 ready-made GCSE decks
data/guide.json      exam question-type guides by subject and board
server.js            the API and static file server
test/api.test.js     API tests
scripts/build-static.js  builds the static api/ folder
api/                 static JSON copy of the API
```

## Notes

- Outside Claude the app saves progress in the browser, and the Claude-powered features (exam questions, marking, making cards from notes, tailoring the plan) are switched off.
- Guides were checked against each board's specifications and recent papers for exams from 2026. Mark allocations can change, so check the board's website.
- OCR History is History B (Schools History Project); Geography covers Edexcel B and OCR B; languages cover AQA and Edexcel.
