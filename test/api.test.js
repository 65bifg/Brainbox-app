const test = require('node:test');
const assert = require('node:assert');
const { route } = require('../server.js');

test('lists endpoints', () => {
  const [code, body] = route('GET', '/api');
  assert.equal(code, 200);
  assert.ok(body.endpoints.length >= 4);
});

test('lists subjects with guide boards', () => {
  const [, body] = route('GET', '/api/subjects');
  const maths = body.find(s => s.subject === 'Maths');
  assert.deepEqual(maths.guide, ['AQA', 'Edexcel (Pearson)', 'OCR']);
});

test('filters decks by subject and board', () => {
  const [, aqa] = route('GET', '/api/decks?subject=Biology&board=AQA');
  assert.ok(aqa.some(d => d.id === 'bio-aqa-rp'));
  assert.ok(!aqa.some(d => d.id === 'bio-edx-cp'));
  const [, edx] = route('GET', '/api/decks?subject=biology&board=edexcel');
  assert.ok(edx.some(d => d.id === 'bio-edx-cp'));
});

test('combined science returns all three sciences', () => {
  const [, body] = route('GET', '/api/decks?subject=Combined%20Science');
  const subjects = new Set(body.map(d => d.subject));
  assert.ok(subjects.has('Biology') && subjects.has('Chemistry') && subjects.has('Physics'));
});

test('gets one deck with its cards', () => {
  const [code, deck] = route('GET', '/api/decks/macbeth');
  assert.equal(code, 200);
  assert.ok(deck.cards.length > 5 && deck.cards[0].front && deck.cards[0].back);
});

test('gets a guide by subject and short board name', () => {
  const [code, g] = route('GET', '/api/guide/History/edexcel');
  assert.equal(code, 200);
  assert.equal(g.board, 'Edexcel (Pearson)');
  assert.ok(g.common.length && g.lessCommon.length);
});

test('errors are clear', () => {
  assert.equal(route('GET', '/api/decks/nope')[0], 404);
  assert.equal(route('GET', '/api/decks?board=WJEC')[0], 400);
  assert.equal(route('GET', '/api/guide/French/OCR')[0], 404);
  assert.equal(route('POST', '/api/decks')[0], 405);
});
