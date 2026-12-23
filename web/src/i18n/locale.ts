import type { Locale } from "./translate";
export { translate, type Locale, type MessageParams } from "./translate";
export const DEFAULT_LOCALE: Locale = "pt-BR";
export const LOCALE_STORAGE_KEY = "grower.locale";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt-BR";
}

export function readLocale(): Locale {
  try {
    const value = localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(value) ? value : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // The current session can still use the selected language.
  }
}
