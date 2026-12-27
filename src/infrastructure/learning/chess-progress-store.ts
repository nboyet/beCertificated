import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { ChessProgressStore } from '@/application/learning/record-chess-position.use-case';

const schema = z
  .record(
    z.string(),
    z
      .object({
        errors: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
        firstTry: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
      })
      .readonly(),
  )
  .readonly();

export function createChessProgressStore(storage: {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}): ChessProgressStore {
  const key = '@beCertified/chess/v1';
  return {
    async read() {
      const saved = await storage.getItem(key);
      return saved === null ? {} : schema.parse(JSON.parse(saved));
    },
    async write(progress) {
      await storage.setItem(key, JSON.stringify(schema.parse(progress)));
    },
  };
}

export const chessProgressStore = createChessProgressStore(AsyncStorage);
