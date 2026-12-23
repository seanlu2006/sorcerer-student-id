import type { Lang } from '../data/types.ts';
import { en } from './en.ts';
import { ja } from './ja.ts';
import { zh, type Key } from './zh.ts';

export type { Key };
export const LANGS: readonly Lang[] = ['zh', 'en', 'ja'];
export const LANG_LABEL: Record<Lang, string> = { zh: '中文', en: 'EN', ja: '日本語' };
export const HTML_LANG: Record<Lang, string> = { zh: 'zh-Hant', en: 'en', ja: 'ja' };

export const TABLES: Record<Lang, Record<Key, string>> = { zh, en, ja };

export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: Key, vars: Vars = {}): string {
  return TABLES[lang][key].replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole));
}

/** 依瀏覽器語言清單挑第一個會的，都不會就用繁體中文。 */
export function detectLang(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0];
    if (base === 'zh' || base === 'en' || base === 'ja') return base;
  }
  return 'zh';
}

const KEY = 'sorcerer-id/lang';
let current: Lang = 'zh';
const listeners = new Set<() => void>();

export function initLang(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // 讀不到就依瀏覽器語言
  }
  const known = LANGS.find((l) => l === saved);
  current = known ?? detectLang(navigator.languages);
  document.documentElement.lang = HTML_LANG[current];
}

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  current = lang;
  document.documentElement.lang = HTML_LANG[lang];
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // 存不了就只在這次有效
  }
  applyI18n(document);
  listeners.forEach((fn) => fn());
}

export function onLangChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key: Key, vars?: Vars): string {
  return translate(current, key, vars);
}

/** 把文案綁在節點上，之後切語言只換字，不重畫、不打斷動畫。 */
export function bind(el: Element, key: Key, vars?: Vars): void {
  el.setAttribute('data-t', key);
  if (vars) el.setAttribute('data-v', JSON.stringify(vars));
  else el.removeAttribute('data-v');
  el.textContent = t(key, vars);
}

export function bindLabel(el: Element, key: Key): void {
  el.setAttribute('data-t-label', key);
  el.setAttribute('aria-label', t(key));
}

export function applyI18n(root: ParentNode): void {
  root.querySelectorAll('[data-t]').forEach((el) => {
    const vars = el.getAttribute('data-v');
    el.textContent = t(el.getAttribute('data-t') as Key, vars ? (JSON.parse(vars) as Vars) : undefined);
  });
  root.querySelectorAll('[data-t-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.getAttribute('data-t-label') as Key));
  });
}
