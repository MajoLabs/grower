import { translate, type Locale } from "../i18n/locale";
import type { MessageKey } from "../i18n/messages";
import { Droplet, Gauge, NotebookPen, RotateCw, Shovel, Sparkles, SprayCan, Sprout, type LucideIcon } from "lucide-react";
import styles from "./TaskIcon.module.css";

export type CareKind = "water" | "fertilize" | "mist" | "repot" | "rotate" | "custom" | "check_in";

const KINDS: Record<CareKind, { icon: LucideIcon; name: MessageKey }> = {
  water: { icon: Droplet, name: "care.water" },
  fertilize: { icon: Sprout, name: "care.fertilize" },
  mist: { icon: SprayCan, name: "care.mist" },
  repot: { icon: Shovel, name: "care.repot" },
  rotate: { icon: RotateCw, name: "care.rotate" },
  custom: { icon: Sparkles, name: "care.custom" },
  check_in: { icon: NotebookPen, name: "care.check_in" },
};

/** "Water", "Fertilize", … the label of a custom task, or "Check soil" for a moisture-check water task. */
export function taskName(kind: CareKind, label = "", check = false, locale: Locale = "en"): string {
  if (check) return translate(locale, "care.checkSoil");
  return kind === "custom" ? label.trim() || translate(locale, KINDS.custom.name) : translate(locale, KINDS[kind].name);
}

export interface TaskIconProps {
  kind: CareKind;
  size?: number;
  /** A soil check: the meter's gauge, in the water accent. */
  check?: boolean;
}

/** The care type's icon in its accent colour. Decorative: the task name always sits beside it. */
export function TaskIcon({ kind, size = 20, check = false }: TaskIconProps) {
  const Icon = check ? Gauge : KINDS[kind].icon;
  return <Icon className={styles[check ? "water" : kind]} size={size} strokeWidth={1.75} aria-hidden="true" />;
}
