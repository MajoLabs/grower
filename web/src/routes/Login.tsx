import { useState, type FormEvent } from "react";
import { CircleAlert } from "lucide-react";
import { ApiError } from "../api/client";
import { useLogin } from "../auth/hooks";
import { Button, Logo, TextField } from "../design";
import { useLocale } from "../i18n/context";
import { LanguageSelector } from "../i18n/LanguageSelector";
import { translate, type Locale } from "../i18n/locale";
import type { MessageKey } from "../i18n/messages";
import styles from "./Login.module.css";

/** Maps a failed login to the copy we show. Exported for reuse in tests. */
export function loginErrorMessage(error: Error, locale: Locale = "en"): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return translate(locale, "login.mismatch");
    if (error.status === 429) return translate(locale, "login.rateLimit");
    if (error.status === 400) return translate(locale, "login.invalid");
    return translate(locale, "login.serverError");
  }
  return translate(locale, "login.offline");
}

interface FieldErrors {
  username?: MessageKey;
  password?: MessageKey;
}

export function Login() {
  const login = useLogin();
  const { locale, t } = useLocale();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  // On success the /me cache is filled and <RedirectIfSignedIn> takes the user on to ?next.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: FieldErrors = {};
    if (!username.trim()) errors.username = "login.usernameRequired";
    if (!password) errors.password = "login.passwordRequired";
    setFieldErrors(errors);
    if (errors.username || errors.password) return;
    login.mutate({ username: username.trim(), password });
  };

  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <div className={styles.hero}>
          <Logo size={64} wordmark layout="stacked" />
          <p className={`t-body ${styles.tagline}`}>{t("login.tagline")}</p>
        </div>

        <form className={styles.form} onSubmit={onSubmit} noValidate aria-label={t("login.submit")}>
          <TextField
            label={t("login.username")}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="next"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={fieldErrors.username ? t(fieldErrors.username) : undefined}
          />
          <TextField
            label={t("login.password")}
            name="password"
            type="password"
            autoComplete="current-password"
            enterKeyHint="go"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password ? t(fieldErrors.password) : undefined}
          />
          <div className={styles.alertSlot} aria-live="assertive">
            {login.isError && !login.isPending && (
              <p className={`t-body ${styles.alert}`} role="alert">
                <CircleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
                {loginErrorMessage(login.error, locale)}
              </p>
            )}
          </div>
          <Button type="submit" fullWidth loading={login.isPending}>
            {t("login.submit")}
          </Button>
        </form>
        <LanguageSelector />
      </div>
    </div>
  );
}
