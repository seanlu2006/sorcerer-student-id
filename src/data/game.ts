import type { FactionId, GradeId, SorcererId } from './types.ts';

export const FACTIONS: readonly FactionId[] = ['kosen', 'mahoraga', 'sukuna'];

export const ROSTER: Readonly<Record<FactionId, readonly SorcererId[]>> = {
  kosen: ['shiho', 'haruomi', 'mio', 'sennosuke'],
  mahoraga: ['saku', 'teppei', 'setsu', 'toru'],
  sukuna: ['toki', 'go', 'sou', 'tomori'],
};

export interface Grade {
  id: GradeId;
  /** 抽中機率，全部加起來是 100 */
  weight: number;
  /** 演出強度 0 到 5 */
  tier: number;
}

export const GRADES: readonly Grade[] = [
  { id: 'g4', weight: 20, tier: 0 },
  { id: 'g3', weight: 23, tier: 1 },
  { id: 'g2', weight: 24, tier: 2 },
  { id: 'g1s', weight: 16, tier: 3 },
  { id: 'g1', weight: 11, tier: 4 },
  { id: 'sp', weight: 6, tier: 5 },
];

/** 每個等級有幾句評語 */
export const BLESSINGS_PER_GRADE = 3;

export function gradeOf(id: GradeId): Grade {
  const grade = GRADES.find((g) => g.id === id);
  if (!grade) throw new Error(`unknown grade: ${id}`);
  return grade;
}
