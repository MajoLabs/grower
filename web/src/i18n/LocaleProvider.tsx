import { useEffect, useState, type ReactNode } from "react";
import { LocaleContext } from "./context";
import { readLocale, saveLocale, translate, type Locale } from "./locale";

export function LocaleProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocale] = useState(() => initialLocale ?? readLocale());
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LocaleContext.Provider value={{
      locale,
      t: (key) => translate(locale, key),
      setLocale: (next) => {
        saveLocale(next);
        setLocale(next);
      },
    }}>
      {children}
    </LocaleContext.Provider>
  );
}
