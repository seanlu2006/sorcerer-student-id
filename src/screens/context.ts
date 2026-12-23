import type { Action, GameState } from '../state.ts';

/** 每個畫面拿到的東西 */
export interface Ctx {
  root: HTMLElement;
  state: () => GameState;
  dispatch: (action: Action) => void;
  /** 換到目前步驟的畫面 */
  go: (origin?: { x: number; y: number }) => void;
  /** 給螢幕報讀器的即時訊息 */
  announce: (text: string) => void;
}

/** 回傳離開畫面時的清理函式 */
export type Screen = (ctx: Ctx) => () => void;
