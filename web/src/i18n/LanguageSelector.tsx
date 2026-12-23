import { SegmentedControl } from "../design/SegmentedControl";
import { useLocale } from "./context";
import type { Locale } from "./locale";

const options: { value: Locale; label: string }[] = [
  { value: "pt-BR", label: "Português (Brasil)" },
  { value: "en", label: "English" },
];

export function LanguageSelector() {
  const { locale, t, setLocale } = useLocale();
  return <SegmentedControl label={t("language.label")} options={options} value={locale} onChange={setLocale} />;
}
