export type ChessProgress = Readonly<
  Record<string, Readonly<{ errors: number; firstTry: number }>>
>;

export interface ChessProgressStore {
  read(): Promise<ChessProgress>;
  write(progress: ChessProgress): Promise<void>;
}

export function recordChessPosition(
  progress: ChessProgress,
  id: string,
  correct: boolean,
): ChessProgress {
  const previous = progress[id] ?? { errors: 0, firstTry: 0 };
  return {
    ...progress,
    [id]: {
      errors: previous.errors + (correct ? 0 : 1),
      firstTry: previous.firstTry + (correct ? 1 : 0),
    },
  };
}
