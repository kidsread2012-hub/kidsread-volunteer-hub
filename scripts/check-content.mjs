// Checks the Learning Hub content files for mistakes: broken links between
// files, repeated ids, missing answers and words that are split wrongly.
// Run with: npm run check:content

import { existsSync, readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(`public/content/learning/${name}.json`, 'utf8'));
const { modules, tracks, components } = read('modules');
const { levels, categories, groups, entries } = read('sounds');
const { words } = read('words');
const { recordings } = read('audio');
const { guidance } = read('guidance');
const { videos } = read('videos');
const { activities } = read('activities');
const { questions } = read('questions');
const { segments, scenarios } = read('scenarios');
const { topics, assessment, safeguarding, answers } = read('coach');
const pilot = read('pilot');
const bank = read('games');

const { guides, types, activities: playActivities } = read('play');

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const byId = (list) => new Map(list.map((item) => [item.id, item]));
const unique = (list, where) => check(byId(list).size === list.length, `${where}: an id is used more than once`);
const parts = entries.flatMap((e) => e.parts);

const known = {
  module: byId(modules),
  component: byId(components),
  track: byId(tracks),
  level: byId(levels),
  category: byId(categories),
  group: byId(groups),
  entry: byId(entries),
  part: byId(parts),
  word: byId(words),
  recording: byId(recordings),
  tip: byId(guidance),
  video: byId(videos),
  segment: byId(segments),
  topic: byId(topics),
  answer: byId(answers),
};
const link = (kind, id, at) => check(known[kind].has(id), `${at}: unknown ${kind} "${id}"`);
const linkScreen = ({ moduleId, screenId }, at) =>
  check(known.module.get(moduleId)?.screens.some((s) => s.id === screenId), `${at}: unknown lesson "${moduleId}/${screenId}"`);

for (const [list, where] of [
  [modules, 'modules.json'],
  [entries, 'sounds.json'],
  [parts, 'sounds.json parts'],
  [words, 'words.json'],
  [recordings, 'audio.json'],
  [guidance, 'guidance.json'],
  [videos, 'videos.json'],
  [scenarios, 'scenarios.json'],
  [answers, 'coach.json'],
  [playActivities, 'play.json'],
]) unique(list, where);

const SCREENS = ['intro', 'objectives', 'lesson', 'visual', 'video', 'slides', 'practice', 'check', 'summary'];
for (const m of modules) {
  unique(m.screens, m.id);
  link('track', m.track, m.id);
  for (const s of m.screens) {
    const at = `${m.id}/${s.id}`;
    check(SCREENS.includes(s.type), `${at}: unknown screen type "${s.type}"`);
    if (s.type === 'objectives') check(s.items?.length, `${at}: no objectives listed`);
    if (s.type === 'slides') check(s.slides?.length, `${at}: no slides listed`);
    for (const slide of s.slides ?? []) {
      check(slide.title, `${at}: a slide has no title`);
      check(existsSync(`public${slide.image}`), `${at}: slide picture not found: ${slide.image}`);
    }
    if (s.type === 'video') check(s.videoIds?.length, `${at}: no videos listed`);
    if (s.rehearsalId) check(byId(scenarios).has(s.rehearsalId), `${at}: unknown scenario "${s.rehearsalId}"`);
    if (s.type === 'practice') check(s.activityIds?.length || s.rehearsalId, `${at}: no activities listed`);
    if (s.type === 'check') check(s.questionIds?.length, `${at}: no questions listed`);
    for (const id of s.videoIds ?? []) link('video', id, at);
    for (const p of s.panels ?? []) check(p.title && p.body, `${at}: a panel is incomplete`);
    for (const id of [s.firstVideoId, s.visualVideoId]) if (id) link('video', id, at);
    for (const id of s.activityIds ?? []) check(activities[id], `${at}: unknown activity "${id}"`);
    for (const id of s.questionIds ?? []) check(questions[id], `${at}: unknown question "${id}"`);
    for (const id of s.visual?.wordIds ?? []) link('word', id, at);
    for (const id of s.entryIds ?? []) link('entry', id, at);
    for (const { link: to } of s.visual?.steps ?? []) if (to) check(to.label && to.to?.startsWith('/'), `${at}: a step has an incomplete link`);
  }
}

for (const e of entries) {
  const at = `sound ${e.id}`;
  link('category', e.category, at);
  link('group', e.group, at);
  link('tip', e.guidanceId, at);
  link('word', e.exampleWordId, at);
  if (e.videoId) link('video', e.videoId, at);
  if (e.lesson) linkScreen(e.lesson, at);
  for (const p of e.parts) {
    link('recording', p.recordingId, at);
    check(p.wordIds.length, `${at}: no example words`);
    for (const id of p.wordIds) {
      link('word', id, at);
      const text = known.word.get(id)?.text.toLowerCase() ?? '';
      const found = p.patterns.some((x) => new RegExp(x.toLowerCase().replace('_', '.')).test(text));
      check(!p.patterns.length || found, `${at}: "${text}" does not contain ${p.patterns.join(' or ')}`);
    }
  }
}
for (const t of tracks) link('component', t.component, `track ${t.id}`);
for (const s of segments) if (s.component) link('component', s.component, `segment ${s.id}`);
for (const c of categories) link('level', c.level, `category ${c.id}`);
for (const g of groups) link('category', g.category, `group ${g.id}`);
for (const v of videos) {
  if (v.moduleId) link('module', v.moduleId, `video ${v.id}`);
  for (const url of [v.thumbnail, v.source?.url]) if (url?.startsWith('/')) check(existsSync(`public${url}`), `video ${v.id}: file not found: ${url}`);
  if (v.source) check(['file', 'youtube', 'drive'].includes(v.source.type), `video ${v.id}: unknown source "${v.source.type}"`);
}

for (const w of words) {
  link('recording', w.recordingId, w.id);
  if (!w.graphemes) continue;
  // A Magic e pattern is written a_e, with its consonant following it.
  const letters = (text) => [...text.replace(/[_-]/g, '')].sort().join('');
  check(letters(w.graphemes.join('')) === letters(w.text), `${w.id}: "${w.text}" is split wrongly`);
  if (w.soundIds) {
    check(w.soundIds.length === w.graphemes.length, `${w.id}: the number of sounds and spellings differ`);
    // "silent" marks a letter that makes no sound, such as Magic e.
    for (const id of w.soundIds) if (id !== 'silent') link('recording', id, w.id);
  }
}
for (const r of recordings) {
  for (const url of [r.url, r.soundOnlyUrl, ...(r.blend ?? []).map((b) => b.url)]) check(!url?.startsWith('/') || existsSync(`public${url}`), `audio.json: file not found: ${url}`);
}

const ACTIVITIES = ['flip-cards', 'match', 'word-sort', 'questions', 'flashcards', 'listen-pick', 'blending', 'build-word',
  'sound-count', 'highlight', 'magic-e', 'checklist', 'speed-up', 'word-family'];
for (const [id, a] of Object.entries(activities)) {
  const at = `activity ${id}`;
  check(ACTIVITIES.includes(a.type), `${at}: unknown type "${a.type}"`);
  // Every answer that is marked right or wrong says why, and gives a hint until then.
  if (a.type === 'match') check(a.pairs?.every((p) => p.why && p.hint), `${at}: a pair has no "why" or "hint"`);
  if (a.type === 'match') for (const p of a.pairs) if (p.recordingId) link('recording', p.recordingId, at);
  if (a.type === 'highlight') check(a.hint && a.words?.every((w) => w.note), `${at}: a word has no note, or the hint is missing`);
  if (a.type === 'word-sort') check(a.hint && (a.categories?.every((c) => c.why) || a.words?.every((w) => w.why && w.hint)), `${at}: a "why" or "hint" is missing`);
  if (a.type === 'speed-up') check(a.items?.every((x) => x.lines?.length > 1), `${at}: a word has no steps`);
  if (a.type === 'word-family') check(a.families?.every((x) => x.ending && x.starts?.length), `${at}: a family is incomplete`);
  for (const x of a.entryIds ?? []) link('entry', x, at);
  for (const x of a.soundIds ?? []) link('part', x, at);
  for (const x of a.questionIds ?? []) check(questions[x], `${at}: unknown question "${x}"`);
  if (a.type === 'magic-e') for (const p of a.pairs) {
    link('word', p.baseId, at);
    link('word', p.withEId, at);
    check(known.word.get(p.withEId)?.text === `${known.word.get(p.baseId)?.text}e`, `${at}: "${p.withEId}" is not "${p.baseId}" plus e`);
  }
  for (const w of a.words ?? []) {
    check(w.wordId || w.text, `${at}: a word has no text`);
    if (w.wordId) link('word', w.wordId, at);
    if (a.type === 'word-sort') check(byId(a.categories).has(w.category), `${at}: "${w.wordId ?? w.text}" has an unknown category`);
    if (a.type === 'highlight') check(new RegExp(w.pattern.replace('_', '.')).test(known.word.get(w.wordId)?.text), `${at}: "${w.wordId}" does not contain "${w.pattern}"`);
  }
}

const QUESTIONS = ['multiple-choice', 'audio-match', 'audio-compare', 'word-sort', 'scenario', 'order'];
const checkQuestion = (q, at) => {
  check(QUESTIONS.includes(q.type), `${at}: unknown type "${q.type}"`);
  if (q.type === 'word-sort') {
    return check(activities[q.activityId]?.type === 'word-sort', `${at}: unknown sorting activity "${q.activityId}"`);
  }
  if (q.type === 'order') return check(q.items?.length > 1 && q.explanation, `${at}: steps or explanation missing`);
  check(q.options?.filter((o) => o.correct).length === 1, `${at}: exactly one answer must be marked correct`);
  check(q.options?.every((o) => o.feedback || q.explanation), `${at}: an answer has no feedback`);
  if (q.type === 'audio-match') link('recording', q.recordingId, at);
  for (const o of q.options ?? []) if (o.recordingId) link('recording', o.recordingId, at);
  if (q.review) linkScreen(q.review, at);
};
for (const [id, q] of Object.entries(questions)) checkQuestion(q, `question ${id}`);

for (const s of scenarios) {
  const at = `scenario ${s.id}`;
  link('segment', s.segment, at);
  for (const q of s.questions) {
    if (!q.questionId) checkQuestion(q, at);
    else check(questions[q.questionId], `${at}: unknown question "${q.questionId}"`);
  }
  check(s.questions.length, `${at}: no questions`);
  for (const id of s.activityIds ?? []) check(activities[id], `${at}: unknown activity "${id}"`);
  if (s.rehearsal) check(s.rehearsal.steps?.length, `${at}: no rehearsal steps`);
  for (const step of s.rehearsal?.steps ?? []) {
    check(step.task && step.example && step.children && step.lookFor?.length, `${at}: a rehearsal step is incomplete`);
  }
}

for (const a of playActivities) {
  const at = `play activity ${a.id}`;
  check(byId(guides).has(a.guide), `${at}: unknown guide "${a.guide}"`);
  check(byId(types).has(a.type), `${at}: unknown type "${a.type}"`);
  check(a.title && a.book && a.text && a.page, `${at}: the title, book, text or page is missing`);
  if (a.video) check(a.video.label && a.video.url?.startsWith('https://'), `${at}: the video needs a label and an https address`);
}

const books = [...pilot.before.months.flatMap((m) => m.sessions), ...pilot.pilot.themes.flatMap((t) => t.books)].flatMap((b) => [b.junior, b.senior]);
for (const b of books) check(byId(playActivities).has(b.tuningIn), `pilot schedule: "${b.title}" links to an unknown Tuning In activity "${b.tuningIn}"`);
for (const s of pilot.sessions) {
  for (const x of s.segments) check(x.minutes && x.part && x.title && x.text && x.objective, `pilot ${s.id}: a segment is incomplete`);
}

unique(bank.games, 'games');
for (const g of bank.games) {
  const at = `game ${g.id}`;
  check(g.title && g.summary && g.variations.length, `${at}: the title, summary or ways to play are missing`);
  if (g.videoId) link('video', g.videoId, at);
  for (const t of g.tags) check(byId(bank.tags).has(t), `${at}: unknown tag "${t}"`);
  for (const v of g.variations) {
    check(byId(bank.skills).has(v.skill), `${at}: unknown skill "${v.skill}"`);
    if (v.help) check(v.help.title && v.help.text, `${at}: the help box in "${v.title}" is incomplete`);
    check(v.title && v.objective && v.steps.length && v.tips.length && v.easier && v.harder, `${at}: the variation "${v.title}" is incomplete`);
  }
}

const PAGES = ['/pilot', '/resources', '/play', '/assessment', '/sounds', '/videos', '/scenarios', '/learning'];
for (const a of answers) {
  const at = `coach answer ${a.id}`;
  link('topic', a.topic, at);
  check(a.question && a.answer, `${at}: the question or answer is missing`);
  for (const { to } of a.links) {
    const [path, target] = to.split(/[#?]/);
    const [, page, id, screenId] = path.split('/');
    if (page === 'pilot' && id === 'games') check(!target || byId(bank.games).has(target), `${at}: unknown game "${target}"`);
    else if (page === 'pilot' && id) check(byId(pilot.sessions).has(id), `${at}: unknown session plan "${id}"`);
    else if (page === 'pilot') check(!target || target === 'schedule', `${at}: unknown link "${to}"`);
    else if (page === 'learning' && screenId) linkScreen({ moduleId: id, screenId }, at);
    else if (page === 'learning' && id) link('module', id, at);
    else if (page === 'sounds' && id) link('entry', id, at);
    else if (page === 'scenarios' && target) check(byId(scenarios).has(target), `${at}: unknown scenario "${target}"`);
    else if (page === 'videos' && target) link('video', target, at);
    else if (page === 'sounds' && target) link('category', target.replace('show=', ''), at);
    else check(PAGES.includes(path), `${at}: unknown page "${to}"`);
  }
}
for (const { area, answerIds } of assessment) for (const id of answerIds) link('answer', id, `coach assessment ${area}`);
check(safeguarding.response && safeguarding.rules.length, 'coach.json: the safeguarding response or rules are missing');

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
const waiting = recordings.filter((r) => !r.url).length;
const drafts = [...scenarios, ...answers, ...playActivities].filter((x) => x.status === 'draft').length;
console.log('Learning Hub content: no problems found.');
console.log(`Still to come: ${waiting} of ${recordings.length} recordings, ${videos.filter((v) => !v.source).length} of ${videos.length} videos.`);
console.log(`Drafts to review: ${drafts} scenarios, Coach answers and Tuning In activities.`);
