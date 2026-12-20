// Run with node --test tests/scoring.test.cjs. Exercise the exact offline build.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const html = readFileSync(join(__dirname, '..', 'YoHoHome.html'), 'utf8');
const script = html.match(/<script id="scoring">([\s\S]*?)<\/script>/);
assert.ok(script, 'The offline build must contain the scoring script');
const { fresh, restore, score, standings, toClassic, changes } = runInNewContext(script[1] + '\nScoring');
const names = ['Mary', 'Bonny', 'Graybeard'];
const check = (actual, expected) => assert.deepEqual(structuredClone(actual), expected);

test('new games default to classic with independent rows and no scores', () => {
  const game = fresh(names);
  assert.equal(game.edition, 'classic');
  game.gameData[1][0][0] = 1;
  assert.equal(game.gameData[1][1][0], -1);
  assert.equal(game.gameData[2][0][0], -1);
  check(standings(game)[0], { id: 0, rank: 1, total: 0, roundPoints: 0, history: [], sources: [0, 0, 0] });
});

test('base points for all legal bids and results in all ten rounds', () => {
  for (const edition of ['classic', 'modern']) {
    const game = fresh(names, edition);
    for (let r = 1; r <= 10; r++) {
      for (let bid = 0; bid <= r; bid++) {
        for (let won = 0; won <= r; won++) {
          game.gameData[r][0].splice(0, 2, bid, won);
          const miss = Math.abs(bid - won);
          const expected = bid ? (miss ? -10 * miss : 20 * won) : (won ? -10 : 10) * r;
          assert.equal(score(game, r, 0).total, expected);
        }
      }
    }
  }
});

test('classic counts only pirates and the king on a successful positive bid', () => {
  const game = fresh(names);
  game.gameData[4][0] = [2, 2, 1, 1, 1, 2, 1, 1];
  game.gameData[4][1][0] = 0;
  game.alliances[4][1][0] = 1;
  check(score(game, 4, 0), { base: 40, bonus: 110, total: 150, potential: 110 });
  game.gameData[4][0][1] = 3;
  check(score(game, 4, 0), { base: -10, bonus: 0, total: -10, potential: 110 });
  game.gameData[4][0].splice(0, 2, 0, 0);
  assert.equal(score(game, 4, 0).total, 40);
});

test('modern keeps 14s, captures, penalties and two-way conditional alliances', () => {
  const game = fresh(names, 'modern');
  game.gameData[5][0] = [2, 2, 1, 1, 1, 2, 1, 1];
  game.gameData[5][1][0] = 0;
  game.gameData[5][2][0] = 1;
  game.alliances[5][0][1] = 1;
  game.alliances[5][2][0] = 1;
  check(score(game, 5, 0), { base: 40, bonus: 160, total: 200, potential: 180 });
  assert.equal(score(game, 5, 1).total, 70);
  assert.equal(score(game, 5, 2).total, -10);
  game.gameData[5][0][1] = 0;
  check(score(game, 5, 0), { base: -20, bonus: -10, total: -30, potential: 180 });
  assert.equal(score(game, 5, 1).total, 50);
});

test('leaderboard, chart sources and history reflect ties and edits to earlier rounds', () => {
  const game = fresh(names, 'modern');
  game.currentRound = 3;
  game.gameData[1].forEach(row => row[0] = 0);
  game.gameData[1][2][1] = 1;
  game.gameData[2][0].splice(0, 2, 1, 1);
  game.gameData[2][1][0] = 0;
  game.gameData[2][2].splice(0, 2, 2, 1);
  game.alliances[2][0][1] = 1;
  check(standings(game).map(p => p.rank), [1, 1, 3]);
  check(standings(game)[1].sources, [30, 0, 20]);
  check(standings(game, 1).map(p => p.total), [10, 10, -10]);
  game.gameData[1][0].splice(0, 2, 1, 1);
  game.gameData[1][2][1] = 0;
  check(standings(game)[0], { id: 0, rank: 1, total: 60, roundPoints: 40, history: [20, 40], sources: [0, 40, 20] });
  for (const p of standings(game)) assert.equal(p.sources.reduce((a, b) => a + b), p.total);
});

test('legacy saves remain modern, decoding names once across repeated restores', () => {
  const game = fresh(['&lt;A&amp;B&gt;&#x2F;&#x27;&quot;', '&amp;lt;']);
  delete game.edition;
  delete game.avatars;
  game.gameData[1][0] = [1, 1, 0, 0, 0, 0, 1, 0];
  game.gameData[1][1][0] = 0;
  game.currentRound = 2;
  game.currentGameView = 2;
  const restored = restore(JSON.parse(JSON.stringify(game)));
  assert.equal(restored.edition, 'modern');
  check(restore(restored).players, [`<A&B>/'"`, '&lt;']);
  assert.equal(standings(restored)[0].total, 60);
});

test('finished games retain edition, avatars and ten scored rounds on reload', () => {
  const game = fresh(names);
  for (let r = 1; r <= 10; r++) {
    game.gameData[r].forEach(row => row[0] = 0);
    game.gameData[r][0].splice(0, 2, r, r);
  }
  game.gameData[10][0][6] = 1;
  game.currentRound = 11;
  game.currentGameView = 2;
  game.avatars = [7, 2, 4];
  const restored = restore(JSON.parse(JSON.stringify(game)));
  assert.equal(restored.edition, 'classic');
  check(restored.avatars, [7, 2, 4]);
  assert.equal(standings(restored)[0].total, 1150);
  assert.equal(standings(restored)[0].roundPoints, 250);
});

test('unusable saves are rejected before reaching the scoreboard', () => {
  const game = fresh(names);
  for (const broken of [null, {}, { ...game, edition: 'unknown' }, { ...game, currentRound: 12 },
    { ...game, alliances: [] }, { ...game, players: ['A', 'A', 'B'] }]) {
    assert.equal(restore(broken), null);
  }
  game.gameData[1][0][0] = 2;
  assert.equal(restore(game), null);
});

test('classic preview handles untagged saves and never double-counts a manual king adjustment', () => {
  const saved = fresh(['A&amp;B', 'C']);
  delete saved.edition;
  delete saved.avatars;
  saved.currentRound = 2;
  saved.gameData[1][0] = [1, 1, 1, 0, 0, 0, 1, 0];
  saved.gameData[1][1][0] = 0;
  const backup = structuredClone(saved);
  const preview = toClassic(saved);
  check(preview.players, ['A&B', 'C']);
  assert.equal(preview.edition, 'classic');
  check(preview.gameData[1][0], [1, 1, 0, 0, 0, 0, 1, 0]);
  check(changes(saved, preview), [
    { round: 1, players: [{ id: 0, before: 70, after: 70, modernOnly: true }] }
  ]);
  preview.players[0] = 'Test';
  preview.gameData[1][0][6] = 0;
  preview.alliances[1][0][1] = 1;
  check(saved, backup);
});

test('modern conversion reviews both alliance partners and separates the provisional round', () => {
  const game = fresh(names, 'modern');
  game.avatars = [5, 6, 7];
  game.currentRound = 2;
  game.currentGameView = 1;
  game.gameData[1][0] = [1, 1, 0, 0, 0, 0, 1, 0];
  game.gameData[1][1][0] = 0;
  game.gameData[1][2][0] = 1;
  game.alliances[1][2][1] = 1; // Missed bid, so neither partner was paid.
  game.gameData[2][0] = [2, 2, 1, 1, 1, 2, 1, 1];
  game.gameData[2][1][0] = 0;
  game.gameData[2][2][0] = 0;
  game.alliances[2][0][1] = 1;
  const backup = structuredClone(game);
  const classic = toClassic(game);
  check(classic.gameData[2][0], [2, 2, 0, 0, 0, 2, 1, 0]);
  check(classic.avatars, [5, 6, 7]);
  assert.equal(classic.currentGameView, 1);
  assert.equal(classic.alliances[1][2][1], 0);
  assert.equal(classic.alliances[2][0][1], 0);
  check(changes(game, classic), [
    { round: 1, players: [
      { id: 0, before: 60, after: 70, modernOnly: false },
      { id: 1, before: 10, after: 10, modernOnly: true },
      { id: 2, before: -10, after: -10, modernOnly: true }
    ] },
    { round: 2, players: [
      { id: 0, before: 200, after: 150, modernOnly: true },
      { id: 1, before: 40, after: 20, modernOnly: true }
    ] }
  ]);
  check(standings(restore(classic)).map(p => p.total), [70, 10, -10]);
  check(game, backup);
});

test('final review includes corrected captures even on missed bids and skips unaffected rows', () => {
  const game = fresh(names, 'modern');
  game.currentRound = 11;
  game.currentGameView = 2;
  for (let r = 1; r <= 10; r++) {
    game.gameData[r].forEach(row => row[0] = 0);
    game.gameData[r][0].splice(0, 2, r, r);
  }
  game.gameData[1][0][5] = 1;
  game.gameData[10][0] = [9, 10, 0, 0, 0, 0, 1, 0];
  const classic = toClassic(game);
  check(changes(game, classic), [
    { round: 10, players: [{ id: 0, before: -10, after: -10, modernOnly: false }] }
  ]);
  classic.gameData[1][0][5] = 2;
  classic.gameData[10][0][6] = 0;
  classic.gameData[10][1][5] = 1;
  check(changes(game, classic), [
    { round: 1, players: [{ id: 0, before: 50, after: 80, modernOnly: false }] },
    { round: 10, players: [
      { id: 0, before: -10, after: -10, modernOnly: false },
      { id: 1, before: 100, after: 100, modernOnly: false }
    ] }
  ]);
  assert.equal(game.gameData[1][0][5], 1);
});
