import type { ProfileColor } from '../../domain/learning/entities/learning-progress';

export type ProfileColors = {
  readonly selected: ProfileColor;
  readonly unlocked: readonly ProfileColor[];
};

export function readProfileColors(
  total: number,
  selected: ProfileColor,
): ProfileColors {
  const unlocked: ProfileColor[] = ['neutral'];
  if (total >= 100) unlocked.push('blue');
  if (total >= 200) unlocked.push('gold');
  return { selected, unlocked };
}
