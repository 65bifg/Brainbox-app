// Brainbox API: serves the revision app and its GCSE decks and exam guide as JSON.
// No dependencies: uses Node's built-in http module (Node 18+).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const decks = require('./data/decks.json');
const { subjectMap, guide } = require('./data/guide.json');
const BOARDS = ['AQA', 'Edexcel (Pearson)', 'OCR'];
const PUBLIC = path.join(__dirname, 'public');

// Accept short board names like "edexcel" as well as the full ones.
function board(b) {
  if (!b) return null;
  const s = String(b).toLowerCase();
  return BOARDS.find(x => x.toLowerCase() === s || x.toLowerCase().startsWith(s)) || null;
}
const sameText = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const deckSummary = d => ({ id: d.id, subject: d.subject, boards: d.boards, name: d.name, cardCount: d.cards.length });

function route(method, url) {
  if (method !== 'GET') return [405, { error: 'Only GET is supported' }];
  const u = new URL(url, 'http://localhost');
  const parts = u.pathname.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] !== 'api') return null;
  const q = u.searchParams;

  // GET /api
  if (parts.length === 1) return [200, {
    name: 'Brainbox API',
    endpoints: ['/api/boards', '/api/subjects', '/api/decks?subject=&board=', '/api/decks/:id', '/api/guide/:subject/:board'],
  }];
  // GET /api/boards
  if (parts[1] === 'boards' && parts.length === 2) return [200, BOARDS];
  // GET /api/subjects
  if (parts[1] === 'subjects' && parts.length === 2) {
    const subjects = [...new Set([...Object.keys(subjectMap), ...decks.map(d => d.subject)])].sort();
    return [200, subjects.map(s => ({
      subject: s,
      guide: subjectMap[s] ? Object.keys(guide[subjectMap[s]]) : [],
      decks: decks.filter(d => d.subject === s).length,
    }))];
  }
  // GET /api/decks and /api/decks/:id
  if (parts[1] === 'decks') {
    if (parts.length === 3) {
      const d = decks.find(x => x.id === parts[2]);
      return d ? [200, d] : [404, { error: `No deck with id "${parts[2]}"` }];
    }
    if (parts.length !== 2) return [404, { error: 'Not found' }];
    let list = decks;
    const subject = q.get('subject');
    if (subject) {
      const sciences = ['Biology', 'Chemistry', 'Physics'];
      list = list.filter(d => sameText(d.subject, subject) || (sameText(subject, 'Combined Science') && sciences.includes(d.subject)));
    }
    if (q.get('board')) {
      const b = board(q.get('board'));
      if (!b) return [400, { error: `Unknown board. Use one of: ${BOARDS.join(', ')}` }];
      list = list.filter(d => d.boards === 'all' || d.boards.includes(b));
    }
    return [200, q.get('full') === 'true' ? list : list.map(deckSummary)];
  }
  // GET /api/guide/:subject/:board
  if (parts[1] === 'guide') {
    const subject = Object.keys(subjectMap).find(s => sameText(s, parts[2] || ''));
    if (!subject) return [404, { error: 'Unknown subject. See /api/subjects' }];
    const entry = guide[subjectMap[subject]];
    if (parts.length === 3) return [200, { subject, boards: Object.keys(entry) }];
    const b = board(parts[3]);
    if (!b || !entry[b]) return [404, { error: `No guide for ${subject} with that board. Available: ${Object.keys(entry).join(', ')}` }];
    return [200, { subject, board: b, ...entry[b] }];
  }
  return [404, { error: 'Not found. See /api for the list of endpoints' }];
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };

function handler(req, res) {
  const r = route(req.method, req.url);
  if (r) {
    res.writeHead(r[0], { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    return res.end(JSON.stringify(r[1], null, 2));
  }
  // Anything else: serve the web app.
  let file = path.normalize(path.join(PUBLIC, new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(PUBLIC, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  http.createServer(handler).listen(port, () => console.log(`Brainbox running at http://localhost:${port} (API at /api)`));
}
module.exports = { route, handler };
