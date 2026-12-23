import { createContext, useContext } from "react";
import { translate, type Locale, type MessageParams } from "./locale";
import type { MessageKey } from "./messages";

interface LocaleContextValue {
  locale: Locale;
  t: (key: MessageKey, params?: MessageParams) => string;
  setLocale: (locale: Locale) => void;
}

// Isolated components without the application provider retain the upstream English copy.
export const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  t: (key, params) => translate("en", key, params),
  setLocale: () => {},
});

export function useLocale() {
  return useContext(LocaleContext);
}
