import type { ProfileColor } from '../../domain/learning/entities/learning-progress';
import {
  readProfileColors,
  type ProfileColors,
} from './read-profile-colors.use-case';

export function equipProfileColor(
  total: number,
  color: ProfileColor,
): ProfileColors {
  const profile = readProfileColors(total, color);
  if (!profile.unlocked.includes(color))
    throw new Error('Profile color is locked');
  return profile;
}
