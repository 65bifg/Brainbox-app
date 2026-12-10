// Builds a static copy of the API as JSON files in api/, so it can be served
// from GitHub (raw files, jsDelivr or GitHub Pages) without running a server.
const fs = require('node:fs');
const path = require('node:path');
const { route } = require('../server.js');
const { subjectMap } = require('../data/guide.json');

const OUT = path.join(__dirname, '..', 'api');
fs.rmSync(OUT, { recursive: true, force: true });
const slug = s => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const write = (file, body) => {
  const f = path.join(OUT, file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(body, null, 2) + '\n');
};
const get = url => { const [code, body] = route('GET', url); if (code !== 200) throw new Error(url + ' ' + code); return body; };

write('index.json', {
  name: 'Brainbox API (static)',
  files: ['boards.json', 'subjects.json', 'decks.json', 'decks-full.json', 'decks/{id}.json', 'guide/{subject}/{aqa|edexcel|ocr}.json'],
  subjects: Object.fromEntries(Object.keys(subjectMap).map(s => [s, slug(s)])),
});
write('boards.json', get('/api/boards'));
write('subjects.json', get('/api/subjects'));
write('decks.json', get('/api/decks'));
write('decks-full.json', get('/api/decks?full=true'));
let n = 0;
for (const d of get('/api/decks')) { write(`decks/${d.id}.json`, get('/api/decks/' + d.id)); n++; }
let g = 0;
for (const s of Object.keys(subjectMap)) {
  for (const b of get('/api/guide/' + encodeURIComponent(s)).boards) {
    write(`guide/${slug(s)}/${slug(b.split(' ')[0])}.json`, get(`/api/guide/${encodeURIComponent(s)}/${encodeURIComponent(b)}`)); g++;
  }
}
console.log(`Wrote ${n} decks and ${g} guides to api/`);
