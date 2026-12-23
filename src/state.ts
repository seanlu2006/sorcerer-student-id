import { ROSTER } from './data/game.ts';
import type { FactionId, GradeId, SorcererId } from './data/types.ts';

export type Step = 'faction' | 'sorcerer' | 'grade' | 'license';
export const STEPS: readonly Step[] = ['faction', 'sorcerer', 'grade', 'license'];

export interface GameState {
  step: Step;
  faction: FactionId | null;
  sorcerer: SorcererId | null;
  grade: GradeId | null;
  /** 第幾句評語 */
  blessing: number;
  /** 這次的等級是不是跟上一次一樣 */
  sameGrade: boolean;
  sorcererDraws: number;
  gradeDraws: number;
  name: string;
  handle: string;
  /** data URL，只存在這個瀏覽器分頁 */
  avatar: string | null;
  /** 頭貼從哪來：'upload' 或當時查詢的帳號。換了帳號才知道要重抓。 */
  avatarFrom: string | null;
  issuedAt: number | null;
  serial: string | null;
}

export const INITIAL: Readonly<GameState> = {
  step: 'faction',
  faction: null,
  sorcerer: null,
  grade: null,
  blessing: 0,
  sameGrade: false,
  sorcererDraws: 0,
  gradeDraws: 0,
  name: '',
  handle: '',
  avatar: null,
  avatarFrom: null,
  issuedAt: null,
  serial: null,
};

export type Action =
  | { type: 'chooseFaction'; faction: FactionId }
  | { type: 'sorcererDrawn'; sorcerer: SorcererId }
  | { type: 'gradeDrawn'; grade: GradeId; blessing: number }
  | { type: 'next' }
  | { type: 'profile'; name?: string; handle?: string }
  | { type: 'photo'; avatar: string | null; from: string | null }
  | { type: 'issued'; at: number; serial: string }
  | { type: 'edit' }
  | { type: 'restart' };

/** 流程順序固定：陣營 → 術師 → 等級 → 學生證，前一步沒完成就不能往下。 */
export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'chooseFaction':
      if (state.step !== 'faction') return state;
      return { ...state, step: 'sorcerer', faction: action.faction };
    case 'sorcererDrawn':
      if (state.step !== 'sorcerer' || !state.faction || !ROSTER[state.faction].includes(action.sorcerer)) return state;
      return { ...state, sorcerer: action.sorcerer, sorcererDraws: state.sorcererDraws + 1 };
    case 'gradeDrawn':
      if (state.step !== 'grade') return state;
      return {
        ...state,
        grade: action.grade,
        blessing: action.blessing,
        sameGrade: state.grade === action.grade,
        gradeDraws: state.gradeDraws + 1,
      };
    case 'next':
      if (state.step === 'sorcerer' && state.sorcerer) return { ...state, step: 'grade' };
      if (state.step === 'grade' && state.grade) return { ...state, step: 'license' };
      return state;
    case 'profile':
      return {
        ...state,
        name: action.name ?? state.name,
        handle: action.handle ?? state.handle,
      };
    case 'photo':
      return { ...state, avatar: action.avatar, avatarFrom: action.avatar === null ? null : action.from };
    case 'issued':
      if (state.step !== 'license') return state;
      return { ...state, issuedAt: action.at, serial: action.serial };
    case 'edit':
      return { ...state, issuedAt: null, serial: null };
    case 'restart':
      // 帳號資料留著，重玩不用再打一次
      return { ...INITIAL, name: state.name, handle: state.handle, avatar: state.avatar, avatarFrom: state.avatarFrom };
  }
}

const KEY = 'sorcerer-id/v1';

/** 分享時手機常會把分頁丟掉重載，存在 sessionStorage 才不會白抽。 */
export function saveState(state: GameState, storage: Storage = sessionStorage): void {
  try {
    storage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 無痕模式或空間不足：不存也能玩
  }
}

export function loadState(storage: Storage = sessionStorage): GameState {
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return { ...INITIAL };
    const saved = { ...INITIAL, ...(JSON.parse(raw) as Partial<GameState>) };
    return isConsistent(saved) ? saved : { ...INITIAL };
  } catch {
    return { ...INITIAL };
  }
}

function isConsistent(s: GameState): boolean {
  const at = STEPS.indexOf(s.step);
  if (at < 0) return false;
  if (at >= 1 && !(s.faction && s.faction in ROSTER)) return false;
  if (at >= 2 && !(s.faction && s.sorcerer && ROSTER[s.faction].includes(s.sorcerer))) return false;
  return at < 3 || s.grade !== null;
}
