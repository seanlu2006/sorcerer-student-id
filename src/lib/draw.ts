import { BLESSINGS_PER_GRADE, GRADES, ROSTER } from '../data/game.ts';
import type { FactionId, GradeId, SorcererId } from '../data/types.ts';

export type Rng = () => number;

/** 抽術師。重抽時排除上一位，保證換人。 */
export function drawSorcerer(faction: FactionId, rng: Rng, exclude?: SorcererId): SorcererId {
  const pool = ROSTER[faction].filter((id) => id !== exclude);
  const picked = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  if (!picked) throw new Error(`empty roster: ${faction}`);
  return picked;
}

/** 依權重抽等級。重抽不排除同級，抽到一樣的會有專屬台詞。 */
export function drawGrade(rng: Rng): GradeId {
  const total = GRADES.reduce((sum, g) => sum + g.weight, 0);
  let roll = rng() * total;
  for (const grade of GRADES) {
    roll -= grade.weight;
    if (roll < 0) return grade.id;
  }
  return 'sp';
}

export function drawBlessing(rng: Rng): number {
  return Math.min(BLESSINGS_PER_GRADE - 1, Math.floor(rng() * BLESSINGS_PER_GRADE));
}
