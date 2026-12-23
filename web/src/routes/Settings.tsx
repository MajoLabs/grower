import { useState, type ReactNode } from "react";
import { ChevronRight, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useLogout } from "../auth/hooks";
import { useCurrentUser } from "../auth/useCurrentUser";
import type { Settings as SettingsData } from "../api/client";
import { AppShell, Button, ErrorText, SegmentedControl, TopBar } from "../design";
import { readTheme, saveTheme, type Theme } from "../lib/theme";
import { ApiTokensSection } from "../settings/ApiTokensSection";
import { DataSection } from "../settings/DataSection";
import { NotificationsSection } from "../settings/NotificationsSection";
import { PasswordSheet } from "../settings/PasswordSheet";
import { useUpdateSettings } from "../settings/queries";
import { TimeZoneSheet } from "../settings/TimeZoneSheet";
import { zoneLabel } from "../settings/timeZones";
import { VacationSection } from "../vacation/VacationSection";
import { useLocale } from "../i18n/context";
import { LanguageSelector } from "../i18n/LanguageSelector";
import type { MessageKey } from "../i18n/messages";
import styles from "./Settings.module.css";

const icon = (Icon: typeof Sun) => <Icon size={16} strokeWidth={1.75} aria-hidden="true" />;
const THEMES: { value: Theme; label: MessageKey; icon: ReactNode }[] = [
  { value: "system", label: "settings.system", icon: icon(Monitor) },
  { value: "light", label: "settings.light", icon: icon(Sun) },
  { value: "dark", label: "settings.dark", icon: icon(Moon) },
];
const HEMISPHERES: { value: SettingsData["hemisphere"]; label: MessageKey }[] = [
  { value: "north", label: "settings.north" },
  { value: "south", label: "settings.south" },
];

export function Settings() {
  const { t } = useLocale();
  const me = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(readTheme);
  const [sheet, setSheet] = useState<"timezone" | "password" | null>(null);
  const closeSheet = () => setSheet(null);

  const onLogout = () => logout.mutate(undefined, { onSuccess: () => navigate("/login", { replace: true }) });

  return (
    <AppShell topBar={<TopBar title={t("nav.settings")} />}>
      <div className={styles.sections}>
        <Section id="settings-appearance" title={t("settings.appearance")}>
          <div className={`${styles.card} ${styles.padded}`}>
            <SegmentedControl
              label={t("settings.theme")}
              options={THEMES.map((option) => ({ ...option, label: t(option.label) }))}
              value={theme}
              onChange={(t) => {
                setTheme(t);
                saveTheme(t);
              }}
            />
            <LanguageSelector />
          </div>
        </Section>

        <Section id="settings-general" title={t("settings.general")}>
          <div className={styles.card}>
            <RowButton label={t("settings.timezone")} value={zoneLabel(me.settings.timezone)} onClick={() => setSheet("timezone")} />
            <Hemisphere />
            <Link to="/settings/locations" className={`${styles.row} ${styles.action}`}>
              <span className="t-body">{t("settings.locations")}</span>
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" className={styles.muted} />
            </Link>
          </div>
        </Section>

        <Section id="settings-notifications" title={t("settings.notifications")}>
          <NotificationsSection />
        </Section>

        <Section id="settings-vacation" title={t("settings.vacation")}>
          <VacationSection />
        </Section>

        <Section id="settings-integrations" title={t("settings.integrations")}>
          <ApiTokensSection />
        </Section>

        <Section id="settings-account" title={t("settings.account")}>
          <div className={styles.card}>
            <div className={styles.row}>
              <div className={styles.rowText}>
                <p className={`t-caption ${styles.muted}`}>{t("settings.signedIn")}</p>
                <p className={`t-body-strong ${styles.value}`}>{me.user.username}</p>
              </div>
              <Button
                variant="secondary"
                icon={<LogOut size={20} strokeWidth={1.75} aria-hidden="true" />}
                loading={logout.isPending}
                onClick={onLogout}
              >
                {t("settings.logout")}
              </Button>
            </div>
            {logout.isError && (
              <p className={`t-caption ${styles.error}`} role="alert">
                {t("settings.logoutError")}
              </p>
            )}
            <RowButton label={t("settings.changePassword")} onClick={() => setSheet("password")} />
          </div>
        </Section>

        <Section id="settings-data" title={t("settings.data")}>
          <DataSection />
        </Section>

        <Section id="settings-about" title={t("settings.about")}>
          <dl className={styles.card}>
            <div className={styles.row}>
              <dt className="t-body">{t("settings.version")}</dt>
              <dd className={`t-caption ${styles.muted}`}>{me.version}</dd>
            </div>
          </dl>
        </Section>
      </div>

      <TimeZoneSheet open={sheet === "timezone"} current={me.settings.timezone} onClose={closeSheet} />
      <PasswordSheet open={sheet === "password"} username={me.user.username} onClose={closeSheet} />
    </AppShell>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={styles.section}>
      <h2 id={id} className="t-heading">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Which months are winter, for seasonal care. Saved as soon as it's picked. */
function Hemisphere() {
  const { t } = useLocale();
  const me = useCurrentUser();
  const save = useUpdateSettings();
  return (
    <div className={`${styles.row} ${styles.block}`}>
      <SegmentedControl
        label={t("settings.hemisphere")}
        options={HEMISPHERES.map((option) => ({ ...option, label: t(option.label) }))}
        value={(save.isPending && save.variables.hemisphere) || me.settings.hemisphere}
        onChange={(hemisphere) => save.mutate({ hemisphere })}
      />
      <p className={`t-caption ${styles.muted}`}>{t("settings.hemisphereHint")}</p>
      {save.isError && <ErrorText>{t("settings.hemisphereError")}</ErrorText>}
    </div>
  );
}

/** A row that opens a sheet: label, the current value, and a chevron. */
function RowButton({ label, value, onClick }: { label: string; value?: string; onClick: () => void }) {
  return (
    <button type="button" className={`${styles.row} ${styles.action}`} aria-haspopup="dialog" onClick={onClick}>
      <span className="t-body">{label}</span>
      {/* Flex drops the space visually; it keeps the accessible name "Time zone America/Chicago". */}{" "}
      <span className={styles.trailing}>
        {value && <span className={`t-caption ${styles.muted}`}>{value}</span>}
        <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" className={styles.muted} />
      </span>
    </button>
  );
}
