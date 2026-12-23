import { en, ptBR, type MessageKey } from "./messages";

export type Locale = "en" | "pt-BR";

export type MessageParams = Record<string, string | number>;

export function translate(locale: Locale, key: MessageKey, params: MessageParams = {}): string {
  const message = (locale === "pt-BR" ? ptBR[key] : en[key]) ?? en[key];
  return message.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (placeholder, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : placeholder,
  );
}
