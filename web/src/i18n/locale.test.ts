import { afterEach, describe, expect, it } from "vitest";
import { en, ptBR } from "./messages";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, readLocale, saveLocale, translate } from "./locale";

afterEach(() => localStorage.removeItem(LOCALE_STORAGE_KEY));

describe("locale", () => {
  it("defaults to Brazilian Portuguese", () => {
    expect(readLocale()).toBe(DEFAULT_LOCALE);
    expect(DEFAULT_LOCALE).toBe("pt-BR");
  });

  it("persists English", () => {
    saveLocale("en");
    expect(readLocale()).toBe("en");
  });

  it("ignores invalid stored preferences", () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, "invalid");
    expect(readLocale()).toBe(DEFAULT_LOCALE);
  });

  it("has matching dictionary keys", () => {
    expect(Object.keys(ptBR).sort()).toEqual(Object.keys(en).sort());
  });

  it("translates login labels", () => {
    expect(translate("en", "login.submit")).toBe("Log in");
    expect(translate("pt-BR", "login.submit")).toBe("Entrar");
  });
});
