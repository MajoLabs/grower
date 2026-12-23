import { useLocale } from "../i18n/context";
import { LanguageSelector } from "../i18n/LanguageSelector";
import { translate, type Locale } from "../i18n/locale";
import type { MessageKey } from "../i18n/messages";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import { ApiError } from "../api/client";
import { setupDone, setupKey, useCompleteSetup, useSetupStatus } from "../auth/hooks";
import { Button, Logo, TextField } from "../design";
import { deviceTimeZone, zoneLabel } from "../settings/timeZones";
import loginStyles from "./Login.module.css";
import styles from "./Setup.module.css";

const MIN_PASSWORD_LENGTH = 10;

export interface SetupFormValues {
  username: string;
  password: string;
  confirm: string;
}

type SetupErrors = Partial<Record<keyof SetupFormValues, string>>;

type SetupErrorKeys = Partial<Record<keyof SetupFormValues, MessageKey>>;

function validateSetupKeys({ username, password, confirm }: SetupFormValues): SetupErrorKeys {
  const errors: SetupErrorKeys = {};
  if (!username.trim()) errors.username = "setup.choose";
  else if (/\s/.test(username.trim())) errors.username = "setup.noSpaces";
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = "setup.minPassword";
  else if (confirm !== password) errors.confirm = "setup.mismatch";
  return errors;
}

export function validateSetup(values: SetupFormValues, locale: Locale = "en"): SetupErrors {
  const keys = validateSetupKeys(values);
  return Object.fromEntries(Object.entries(keys).map(([field, key]) => [field, translate(locale, key, { length: MIN_PASSWORD_LENGTH })]));
}

/** Maps a failed setup to the copy we show; the server's words where it has them. */
export function setupErrorMessage(error: Error, locale: Locale = "en"): string {
  if (error instanceof ApiError) {
    if (locale === "en" && [400, 403, 409, 429].includes(error.status) && error.problem?.detail) return error.problem.detail;
    if (error.status === 429) return translate(locale, "login.rateLimit");
    if (locale !== "en") {
      if (error.status === 403) return translate(locale, "setup.closed");
      if (error.status === 409) return translate(locale, "setup.exists");
      if (error.status === 400) return translate(locale, "setup.invalid");
    }
    return translate(locale, "login.serverError");
  }
  return translate(locale, "login.offline");
}

export function Setup() {
  const { t } = useLocale();
  const status = useSetupStatus(true);
  const open = status.data?.open ?? false;

  return (
    <div className={loginStyles.page}>
      <div className={loginStyles.panel}>
        <div className={loginStyles.hero}>
          <Logo size={64} wordmark layout="stacked" />
          <h1 className="t-title">{t("setup.title")}</h1>
          <p className={`t-body ${loginStyles.tagline}`}>
            {open
              ? t("setup.intro")
              : t("setup.closed")}
          </p>
        </div>
        {open && <SetupForm />}
        <LanguageSelector />
      </div>
    </div>
  );
}

function SetupForm() {
  const { t, locale } = useLocale();
  const setup = useCompleteSetup();
  const queryClient = useQueryClient();
  const [values, setValues] = useState<SetupFormValues>({ username: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<SetupErrorKeys>({});
  const timezone = deviceTimeZone();

  const set = (key: keyof SetupFormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  // On success /me is filled and <RequireSetupNeeded> takes the new user on to Today.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateSetupKeys(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setup.mutate({ username: values.username.trim(), password: values.password, timezone });
  };

  const alreadySetUp = setup.error instanceof ApiError && setup.error.status === 409;

  return (
    <form className={loginStyles.form} onSubmit={onSubmit} noValidate aria-label={t("setup.title")}>
      <TextField
        label={t("login.username")}
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        value={values.username}
        onChange={set("username")}
        error={errors.username ? t(errors.username, { length: MIN_PASSWORD_LENGTH }) : undefined}
      />
      <TextField
        label={t("login.password")}
        name="new-password"
        type="password"
        hint={t("setup.hint", { length: MIN_PASSWORD_LENGTH })}
        autoComplete="new-password"
        enterKeyHint="next"
        value={values.password}
        onChange={set("password")}
        error={errors.password ? t(errors.password, { length: MIN_PASSWORD_LENGTH }) : undefined}
      />
      <TextField
        label={t("setup.confirm")}
        name="confirm-password"
        type="password"
        autoComplete="new-password"
        enterKeyHint="go"
        value={values.confirm}
        onChange={set("confirm")}
        error={errors.confirm ? t(errors.confirm, { length: MIN_PASSWORD_LENGTH }) : undefined}
      />
      {timezone && (
        <p className={`t-caption ${styles.note}`}>
          {t("setup.zone", { zone: zoneLabel(timezone) })}
        </p>
      )}
      <div className={loginStyles.alertSlot} aria-live="assertive">
        {setup.isError && !setup.isPending && (
          <p className={`t-body ${loginStyles.alert}`} role="alert">
            <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {setupErrorMessage(setup.error, locale)}
              {alreadySetUp && (
                <>
                  {" "}
                  {/* Someone else finished setup: record that, or the guards send us back here. */}
                  <Link
                    to="/login"
                    className={`t-body-strong ${styles.link}`}
                    onClick={() => queryClient.setQueryData(setupKey, setupDone)}
                  >
                    {t("setup.goLogin")}
                  </Link>
                </>
              )}
            </span>
          </p>
        )}
      </div>
      <Button type="submit" fullWidth loading={setup.isPending}>
        {t("setup.submit")}
      </Button>
    </form>
  );
}
