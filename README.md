# kidsREAD Volunteer Hub

A self-paced training site for NLB kidsREAD reading volunteers: learning
modules for Read (storytelling), Play (Tuning In) and Power Up (phonics), a Sound Library, a Video Library, scenario practice, a Coach with
prepared answers, and a child reading assessment tool.

React + Tailwind + Vite. There is no login, no database server and no outside
AI service. All content is stored in this repository as JSON files.

---

## Where things live

| What | Where |
| ---- | ----- |
| Learning Hub content | `public/content/learning/*.json` (see below) |
| Clubs (assessment club picker) | `content/clubs.json` |
| Source notes for the Coach's answers | `content/coach-knowledge.json` (reference only; the site does not read it) |
| Recordings | `public/audio/*.mp3`, listed in `audio.json` |
| Resource library | `src/data/resources.js` |
| Assessment sections | `src/data/assessmentConfig.js` (display) and `shared/assessmentScoring.js` (scoring) |
| How the Coach finds an answer | `src/lib/coach.js` |
| Volunteer progress, saved sounds, Coach history | Each volunteer's own browser (`src/services/`) |

---

## Editing the Learning Hub content

The site reads these files each time it opens, so they can be changed on the
host without rebuilding. On Vercel, push the change to GitHub.

| File in `public/content/learning/` | Holds |
| ---------------------------------- | ----- |
| `modules.json`    | Read, Play and Power Up, course text, modules and their screens |
| `activities.json` | Interactive activities. `speed-up` shows a word to say aloud in `lines`, one at a time. `word-family` keeps an `ending` and changes the first letter |
| `questions.json`  | Knowledge check questions, answers and feedback |
| `sounds.json`     | Sound Library levels, categories, groups and entries |
| `words.json`      | Example words, how each splits into sounds, and its recording |
| `guidance.json`   | Volunteer tips. `{spelling}` is replaced by the sound's title |
| `audio.json`      | Every recording. `url: null` means it is still to come. `soundOnlyUrl` is the same recording without its example word, used in quizzes and practice. `blend` holds a word joined from the letter recordings at three speeds, made by `scripts/build-blend-audio.py`: remove it when a recording of the word is added |
| `videos.json`     | Video details. `source: null` shows a labelled placeholder |
| `scenarios.json`  | Scenario questions and step-by-step rehearsals. Optional `intro` text and `activityIds` come first. A question of type `order` lists its `items` in the right order |
| `play.json`       | Tuning In activities, and links to the Volunteer Resource Guidebooks |
| `pilot.json`     | The 2027 pilot clubs page: book schedule and session plans |
| `games.json`     | The Power Up Games Bank for pilot clubs: quick games with no preparation, and the words to use in them |
| `coach.json`      | The Coach's topics, answers, synonyms and safeguarding rules |

The files point to each other by `id`, so each word, recording and tip is
written once.

- **Recordings:** put the file in `public/audio/` and add its address to
  `audio.json`. The app never generates pronunciation. A question that needs a
  missing recording does not count until the recording is added.
- **Videos:** use `{ "type": "file", "url": "…" }` or
  `{ "type": "youtube", "id": "…" }` or `{ "type": "drive", "id": "…" }`. For a clip
  from a YouTube video, add `"start"` and `"end"` in seconds. A Google
  Drive video must be shared with anyone who has the link. `captions` is the address of a WebVTT file. Set `captions` or `transcript` to `false` if a video will not have one.
- **Getting Started, Read, Play and Power Up** are listed in `components`.
  Only Read, Play and Power Up have a `focus`. Each track belongs to one,
  and each module belongs to a track. Play also shows the
  collection in `play.json` after its module. A module with `"status": "draft"`
  is labelled as one.
- **Tuning In activities (`play.json`):** they are written to suit any storybook.
  Each one has a `type`, and the `guide` and printed `page` it came from. `book` is
  its storybook on the 2027 book list. When that list ends, set `bookList.show` to
  `false`: the titles go, along with the activities marked `oneBook`. A reworded
  activity has `"status": "draft"`, and `original` keeps the guidebook's version.
  When a new guidebook comes out, change its `url` and check the page numbers. Leave out song words that belong to someone else, and link to
  the guide or video.
- **Screens** can be `intro`, `objectives`, `lesson`, `visual`, `video`,
  `slides`, `practice`, `check` or `summary`. `body` is Markdown.
- **Slides:** put pictures in `public/slides/` and set each slide's `image` and
  `title`. `text` is the text version, which screen readers and phones rely on, so
  update it whenever a picture changes. `links` and `section` are optional.
- **Module numbers:** `number` is what volunteers see. The `id` never changes,
  because saved progress uses it, so `module-2` is Power Up Module 1. The first
  module, `module-1`, holds the slides and the welcome lessons and has no number.
- **Example words and letters:** write them between single asterisks, such as `*cat*` or `*sh*`, and the site shows them in italics. Sounds go between slashes, such as /s/. What a child says or misreads goes in quotation marks.
- **Words:** `graphemes` splits a word by sound, so "ship" is `["sh", "i", "p"]`.
- **Drafts:** scenarios and Coach answers have `"status": "draft"`. Remove it once
  the kidsREAD team has approved the item. The draft notice disappears when none
  are left.
- Raise `version` in `modules.json` only to make everyone's progress start afresh.

### The Coach

The Coach compares a question with each `question` and `alsoAsked` in
`coach.json`, and with the Sound Library, inside the volunteer's browser. Below
a set score it says that it has no prepared answer. To teach it a new answer,
add an item to `answers`. To help it recognise different wording, add to
`alsoAsked` or `synonyms`.

`safeguarding.rules` are checked first. A message matches a rule when it contains
a phrase from every group in `all`; `*` matches the rest of a word. Matching
messages get the fixed `safeguarding.response` and are not saved.

Run `npm run check:content` after editing to catch broken links and typing slips.
It also lists what is still to come and still in draft.

---

## Running it on your computer

Needs Node.js 20.11 or newer.

```bash
npm install
npm run dev        # development, with live reload, on http://localhost:5173
```

```bash
npm run preview    # production build served by server/standalone.js on http://localhost:3000
```

---

## Deploying

### Vercel (recommended)

1. On [vercel.com](https://vercel.com), choose **Add New → Project** and import
   this GitHub repository. Vercel reads `vercel.json`, so no build settings
   need changing.
2. Deploy. Every push to the connected branch redeploys automatically.

### Any other Node.js host (e.g. RabbitDeploy, Render, Railway, a VPS)

- Build command: `npm install && npm run build`
- Start command: `npm start` (listens on `$PORT`, default 3000)

### A static-only host

Upload the `dist/` folder after `npm run build`, and send unknown paths to
`index.html`.
