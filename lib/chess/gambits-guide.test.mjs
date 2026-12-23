// Draft-board validation for gambits-traps-and-quick-mates.md.
// Every analysis-board line in the draft must replay legally with chess.js,
// have one caption per cursor position (start + each move), and the four
// quick-mate boards must actually end in checkmate.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';

const md = readFileSync(new URL('../../drafts/gambits-traps-and-quick-mates.md', import.meta.url), 'utf-8');

function boards() {
  const out = [];
  for (const m of md.matchAll(/<div data-widget="analysis-board"([^>]*)><\/div>/g)) {
    const attrs = m[1];
    const moves = attrs.match(/data-moves="([^"]*)"/)?.[1] ?? null;
    const eyebrow = attrs.match(/data-eyebrow="([^"]*)"/)?.[1] ?? '(sandbox)';
    // Browser-accurate attribute read: a single-quoted attribute ends at
    // the next single quote, so a straight apostrophe inside a caption
    // truncates the JSON exactly as el.dataset.captions would in the page.
    // (A greedy/full-payload parse here would hide that crash.)
    let captions = null;
    const capStart = attrs.indexOf("data-captions='");
    if (capStart !== -1) {
      const valueStart = capStart + "data-captions='".length;
      const valueEnd = attrs.indexOf("'", valueStart);
      const raw = attrs.slice(valueStart, valueEnd === -1 ? undefined : valueEnd);
      captions = JSON.parse(raw);
    }
    const checkpoint = attrs.match(/data-checkpoint="([^"]*)"/)?.[1] ?? null;
    const finishLabel = attrs.match(/data-finish-label="([^"]*)"/)?.[1] ?? null;
    out.push({ eyebrow, moves, captions, checkpoint, finishLabel });
  }
  return out;
}

describe('gambits, traps and quick mates draft boards', () => {
  it('has 18 named boards plus the free sandbox', () => {
    const all = boards();
    assert.equal(all.length, 19);
    assert.equal(all.filter((b) => b.moves).length, 18);
    assert.equal(all.filter((b) => !b.moves).length, 1);
  });

  it('every line replays legally with exact SAN and captions match cursor positions', () => {
    for (const b of boards()) {
      if (!b.moves) continue;
      const sans = b.moves.trim().split(/\s+/);
      const chess = new Chess();
      for (const san of sans) {
        const played = chess.move(san);
        assert.ok(played, `${b.eyebrow}: illegal move ${san}`);
        // Exact notation: chess.js returns the canonical SAN, so Qh4+
        // where Qxh4+ is correct (a pawn stood on h4) fails here.
        assert.equal(played.san, san, `${b.eyebrow}: notation ${san} should be ${played.san}`);
      }
      assert.equal(b.captions.length, sans.length + 1, `${b.eyebrow}: caption count`);
    }
  });

  it('every board ends in checkmate except the two labelled material traps', () => {
    const all = boards().filter((b) => b.moves);
    const material = all.filter((b) => b.finishLabel?.toLowerCase().includes('material'));
    assert.deepEqual(material.map((b) => b.eyebrow.split('.')[0]), ['16', '17']);
    for (const b of all) {
      const chess = new Chess();
      for (const san of b.moves.trim().split(/\s+/)) chess.move(san);
      if (b.finishLabel?.toLowerCase().includes('material')) {
        assert.ok(!chess.isCheckmate(), `${b.eyebrow}: material trap must not claim mate`);
      } else {
        assert.ok(chess.isCheckmate(), `${b.eyebrow}: should end in mate`);
      }
    }
  });

  it('every board has a checkpoint inside its line', () => {
    for (const b of boards().filter((x) => x.moves)) {
      const plies = b.moves.trim().split(/\s+/).length;
      assert.ok(b.checkpoint !== null, `${b.eyebrow}: missing checkpoint`);
      const cp = Number(b.checkpoint);
      assert.ok(cp >= 1 && cp <= plies, `${b.eyebrow}: checkpoint ${cp} outside 1..${plies}`);
    }
  });

  it('every piece-on-a-square named in a final caption is there in the final position', () => {
    const TYPE = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' };
    for (const b of boards().filter((x) => x.moves)) {
      const chess = new Chess();
      for (const san of b.moves.trim().split(/\s+/)) chess.move(san);
      const finalCaption = (b.captions.at(-1) ?? '').toLowerCase();
      const named = [
        ...finalCaption.matchAll(/(bishop|knight|rook|queen|king|pawn) on ([a-h][1-8])/g),
      ].map((m) => [m[1], m[2]]);
      named.push(
        ...[...finalCaption.matchAll(/([a-h][1-8]) (pawn|bishop|knight|rook|queen|king)\b/g)].map((m) => [m[2], m[1]]),
      );
      for (const [piece, square] of named) {
        const at = chess.get(square);
        assert.ok(at && at.type === TYPE[piece], `${b.eyebrow}: caption names ${piece} on ${square}, final position has ${at ? at.type : 'empty'}`);
      }
    }
  });

  it('final material matches the story each section tells', () => {
    const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const material = (b) => {
      const chess = new Chess();
      for (const san of b.moves.trim().split(/\s+/)) chess.move(san);
      let sum = 0;
      for (const row of chess.board()) {
        for (const cell of row) if (cell) sum += cell.color === 'w' ? VALUE[cell.type] : -VALUE[cell.type];
      }
      return sum;
    };
    const byNum = (n) => boards().find((b) => b.eyebrow.startsWith(`${n}.`));
    assert.equal(material(byNum(15)), 0, 'Englund trap: mate with material level');
  });
});
