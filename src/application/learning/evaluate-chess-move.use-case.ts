function reaches(
  board: string,
  from: number,
  to: number,
  attack = false,
): boolean {
  const piece = board[from];
  const row = Math.floor(from / 8);
  const dr = Math.floor(to / 8) - row;
  const dc = (to % 8) - (from % 8);
  const r = Math.abs(dr);
  const c = Math.abs(dc);
  if (from === to) return false;
  switch (piece.toUpperCase()) {
    case 'P': {
      const direction = piece === 'P' ? -1 : 1;
      if (attack) return dr === direction && c === 1;
      if (c === 1) return dr === direction && board[to] !== '.';
      return (
        c === 0 &&
        board[to] === '.' &&
        (dr === direction ||
          (row === (piece === 'P' ? 6 : 1) &&
            dr === direction * 2 &&
            board[from + direction * 8] === '.'))
      );
    }
    case 'N':
      return r * c === 2;
    case 'K':
      return Math.max(r, c) === 1;
    case 'B':
      if (r !== c) return false;
      break;
    case 'R':
      if (dr !== 0 && dc !== 0) return false;
      break;
    case 'Q':
      if (r !== c && dr !== 0 && dc !== 0) return false;
      break;
    default:
      return false;
  }
  const stride = Math.sign(dr) * 8 + Math.sign(dc);
  for (let square = from + stride; square !== to; square += stride) {
    if (board[square] !== '.') return false;
  }
  return true;
}

function attacked(board: string, square: number) {
  return [...board].some(
    (piece, from) =>
      /^[kqrbnp]$/.test(piece) && reaches(board, from, square, true),
  );
}

export function playChessMove(board: string, from: number, to: number): string {
  const moved = board.split('');
  moved[to] = moved[from];
  moved[from] = '.';
  if (/^[Kk]$/.test(board[from]) && to - from === 2) {
    moved[to - 1] = moved[to + 1];
    moved[to + 1] = '.';
  }
  return moved.join('');
}

export function evaluateChessMove(
  board: string,
  from: number,
  to: number,
): boolean {
  if (
    board.length !== 64 ||
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    from > 63 ||
    to < 0 ||
    to > 63 ||
    !/^[KQRBNP]$/.test(board[from]) ||
    /^[KQRBNPk]$/.test(board[to])
  )
    return false;
  // shortcut: no promotion, en passant, queenside castling or castling-right history; add move history before offering them.
  if (board[from] === 'P' && to < 8) return false;
  if (from === 60 && to === 62 && board[from] === 'K')
    return (
      board.slice(60) === 'K..R' &&
      ![60, 61, 62].some((square) => attacked(board, square))
    );
  if (!reaches(board, from, to)) return false;
  const next = playChessMove(board, from, to);
  const king = next.indexOf('K');
  return king >= 0 && !attacked(next, king);
}
