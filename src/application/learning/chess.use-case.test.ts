import { expect, test } from 'vitest';
import { chessLessons } from './chess.use-case';

const start =
  'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
const lines = [
  {
    id: 'london-classic',
    setup: [],
    moves: [
      'd2d4',
      'd7d5',
      'c1f4',
      'g8f6',
      'e2e3',
      'e7e6',
      'g1f3',
      'c7c5',
      'c2c3',
      'b8c6',
      'f1d3',
      'f8d6',
      'b1d2',
    ],
  },
  {
    id: 'london-pressure',
    setup: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3', 'c7c5'],
    moves: ['c2c3', 'b8c6', 'b1d2', 'e7e6', 'g1f3', 'f8d6', 'f1d3'],
  },
  {
    id: 'london-exchange',
    setup: ['d2d4', 'd7d5', 'c1f4', 'g8f6', 'e2e3', 'e7e6', 'g1f3', 'f8d6'],
    moves: ['f4d6', 'd8d6', 'f1d3', 'c7c5', 'b1d2'],
  },
  {
    id: 'london-center',
    setup: [
      'd2d4',
      'd7d5',
      'c1f4',
      'g8f6',
      'e2e3',
      'e7e6',
      'g1f3',
      'f8e7',
      'f1d3',
      'c7c5',
      'c2c3',
      'b8c6',
      'b1d2',
      'a7a6',
    ],
    moves: ['e3e4', 'd5e4', 'd2e4', 'f6e4', 'd3e4'],
  },
  {
    id: 'italian-development',
    setup: [],
    moves: [
      'e2e4',
      'e7e5',
      'g1f3',
      'b8c6',
      'f1c4',
      'f8c5',
      'c2c3',
      'g8f6',
      'd2d3',
      'd7d6',
      'b1d2',
    ],
  },
] as const;

function index(square: string) {
  return (8 - Number(square[1])) * 8 + square.charCodeAt(0) - 97;
}

function attacks(board: string, from: number, to: number) {
  const piece = board[from];
  const row = Math.floor(to / 8) - Math.floor(from / 8);
  const col = (to % 8) - (from % 8);
  const dr = Math.abs(row);
  const dc = Math.abs(col);
  if (from === to || piece === '.') return false;
  if (piece.toLowerCase() === 'p')
    return row === (piece === 'P' ? -1 : 1) && dc === 1;
  if (piece.toLowerCase() === 'n') return dr * dc === 2;
  if (piece.toLowerCase() === 'k') return Math.max(dr, dc) === 1;
  const diagonal = dr === dc;
  const straight = row === 0 || col === 0;
  if (
    !(piece.toLowerCase() === 'b'
      ? diagonal
      : piece.toLowerCase() === 'r'
        ? straight
        : diagonal || straight)
  )
    return false;
  const stride = Math.sign(row) * 8 + Math.sign(col);
  for (let square = from + stride; square !== to; square += stride) {
    if (board[square] !== '.') return false;
  }
  return true;
}

function play(board: string, move: string, white: boolean) {
  const from = index(move.slice(0, 2));
  const to = index(move.slice(2));
  const piece = board[from];
  const target = board[to];
  expect(piece).toMatch(white ? /^[KQRBNP]$/ : /^[kqrbnp]$/);
  expect(target).toMatch(white ? /^[.qrbnp]$/ : /^[.QRBNP]$/);
  if (piece.toLowerCase() === 'p' && target === '.') {
    const direction = white ? -8 : 8;
    expect(to % 8).toBe(from % 8);
    expect([direction, direction * 2]).toContain(to - from);
    if (to - from === direction * 2) {
      expect(Math.floor(from / 8)).toBe(white ? 6 : 1);
      expect(board[from + direction]).toBe('.');
    }
    expect(Math.floor(to / 8)).not.toBe(white ? 0 : 7);
  } else {
    expect(attacks(board, from, to), move).toBe(true);
  }
  const next = [...board];
  next[to] = piece;
  next[from] = '.';
  const result = next.join('');
  const king = result.indexOf(white ? 'K' : 'k');
  for (let square = 0; square < 64; square++) {
    if ((white ? /[kqrbnp]/ : /[KQRBNP]/).test(result[square])) {
      expect(attacks(result, square, king), `${move}: king exposed`).toBe(
        false,
      );
    }
  }
  return result;
}

test('first London decision advances the queen pawn from the initial position', () => {
  expect(chessLessons('fr')[0].steps[0]).toMatchObject({
    board: start,
    from: 51,
    to: 35,
  });
});

test.each(['fr', 'en'] as const)(
  '%s lessons contain legal reachable white decisions and visible black replies',
  (locale) => {
    const lessons = chessLessons(locale);
    expect(lessons.map(({ id }) => id)).toEqual(lines.map(({ id }) => id));
    for (const [lessonIndex, line] of lines.entries()) {
      let board: string = start;
      line.setup.forEach((move, turn) => {
        board = play(board, move, turn % 2 === 0);
      });
      const lesson = lessons[lessonIndex];
      expect(lesson.steps).toHaveLength((line.moves.length + 1) / 2);
      for (let turn = 0; turn < line.moves.length; turn++) {
        const move = line.moves[turn];
        if (turn % 2 === 0) {
          const step = lesson.steps[turn / 2];
          expect(step).toMatchObject({
            board,
            from: index(move.slice(0, 2)),
            to: index(move.slice(2)),
          });
          expect(step.board).toMatch(/^[.KQRBNPkqrbnp]{64}$/);
          expect([...step.board].filter((piece) => piece === 'K')).toHaveLength(
            1,
          );
          expect([...step.board].filter((piece) => piece === 'k')).toHaveLength(
            1,
          );
        }
        board = play(board, move, turn % 2 === 0);
      }
    }
  },
);

test('translations preserve identities, positions and moves while localizing all teaching text', () => {
  const french = chessLessons('fr');
  const english = chessLessons('en');
  expect(new Set(french.map(({ id }) => id)).size).toBe(french.length);
  french.forEach((lesson, i) => {
    expect(english[i].id).toBe(lesson.id);
    expect(english[i].title).not.toBe(lesson.title);
    lesson.steps.forEach((step, j) => {
      const translated = english[i].steps[j];
      expect([translated.board, translated.from, translated.to]).toEqual([
        step.board,
        step.from,
        step.to,
      ]);
      expect(translated.prompt).not.toBe(step.prompt);
      expect(translated.why).not.toBe(step.why);
      for (const text of [
        step.prompt,
        step.why,
        translated.prompt,
        translated.why,
      ]) {
        expect(text.trim().length).toBeGreaterThan(10);
        expect(text).not.toMatch(/\b[a-h][1-8]\b|\b[KRQBN][a-h][1-8]\b|O-O/);
      }
      expect(step.prompt.length).toBeLessThan(110);
      expect(translated.prompt.length).toBeLessThan(110);
    });
  });
});
