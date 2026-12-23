import type { FactionId } from '../data/types.ts';

export interface CardTheme {
  paper: string;
  /** 防偽底紋 */
  pattern: string;
  ink: string;
  label: string;
  band: string;
  bandInk: string;
  accent: string;
  seal: string;
  rule: string;
  strap: string;
}

export const CARD: Record<FactionId, CardTheme> = {
  kosen: {
    paper: '#edf4ec', pattern: '#9dbfac', ink: '#12312a', label: '#44695c', band: '#1f463b', bandInk: '#f2f7ee',
    accent: '#1f463b', seal: '#c8361f', rule: '#a9c4b5', strap: '#e0a92e',
  },
  mahoraga: {
    paper: '#e9edf3', pattern: '#a9b8d8', ink: '#131a2a', label: '#4c5a72', band: '#2440d8', bandInk: '#ffffff',
    accent: '#2440d8', seal: '#2440d8', rule: '#b4c0d2', strap: '#131a2a',
  },
  sukuna: {
    paper: '#1d0e0c', pattern: '#5c1a12', ink: '#fff1e6', label: '#e3a48f', band: '#c9230f', bandInk: '#fff1e6',
    accent: '#ff7a52', seal: '#ff5a36', rule: '#6b2a20', strap: '#1d0b0a',
  },
};
