import { NavLink } from "react-router";
import { CalendarCheck, Settings, Sprout, type LucideIcon } from "lucide-react";
import { useLocale } from "../i18n/context";
import type { MessageKey } from "../i18n/messages";
import { Logo } from "./Logo";
import styles from "./BottomTabBar.module.css";

interface Tab {
  to: string;
  label: MessageKey;
  icon: LucideIcon;
}

const TABS: Tab[] = [
  { to: "/", label: "nav.today", icon: CalendarCheck },
  { to: "/plants", label: "nav.plants", icon: Sprout },
  { to: "/settings", label: "nav.settings", icon: Settings },
];

/** Bottom tab bar on phones; a left rail from 900px up (see the CSS). */
export function BottomTabBar() {
  const { t } = useLocale();
  return (
    <nav className={styles.bar} aria-label={t("nav.main")}>
      <div className={styles.railLogo}>
        <Logo size={40} />
      </div>
      <ul className={styles.list}>
        {TABS.map(({ to, label, icon: Icon }) => (
          <li key={to} className={styles.item}>
            <NavLink to={to} end={to === "/"} className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ""}`}>
              <span className={styles.pill} aria-hidden="true">
                <Icon size={24} strokeWidth={1.75} />
              </span>
              <span className={`t-caption ${styles.label}`}>{t(label)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
