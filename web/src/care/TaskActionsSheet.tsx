import { useLocale } from "../i18n/context";
import { useId, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { AlarmClockOff, ArrowLeft, Check, Clock, SkipForward, Sprout } from "lucide-react";
import type { EventKind, TodayItem } from "../api/client";
import { BottomSheet, Button, TaskIcon, TextField, taskName } from "../design";
import { addDays, daysBetween, formatWeekdayDay } from "../lib/dates";
import { CheckIn } from "../journal/CheckIn";
import { CheckSoil } from "./CheckSoil";
import { dueLine } from "./copy";
import styles from "./TaskActionsSheet.module.css";

/** A snooze's date, or a soil check's reading. */
export interface ActionExtra {
  snoozeUntil?: string;
  reading?: number;
}

export interface TaskActionsSheetProps {
  /** The task to act on; the sheet is open while it's set. */
  item: TodayItem | null;
  /** Today's date from the server. */
  today: string;
  onClose: () => void;
  onAction: (item: TodayItem, kind: EventKind, extra?: ActionExtra) => void;
}

const icon = (Icon: typeof Check) => <Icon size={20} strokeWidth={1.75} aria-hidden="true" />;

/** Done, snooze, skip or open the plant, for one task row. A soil check opens on its reading, a check-in on its form. */
export function TaskActionsSheet({ item, today, onClose, onAction }: TaskActionsSheetProps) {
  const { locale } = useLocale();
  const title = item
    ? `${taskName(item.task.kind, item.task.label, item.task.moisture_check, locale)} · ${item.plant.display_name}`
    : "";
  return (
    <BottomSheet open={item !== null} onClose={onClose} title={title}>
      {item && <Actions key={item.task.id} item={item} today={today} onClose={onClose} onAction={onAction} />}
    </BottomSheet>
  );
}

function Actions({ item, today, onClose, onAction }: TaskActionsSheetProps & { item: TodayItem }) {
  const { t, locale } = useLocale();
  const check = item.task.moisture_check;
  // Soil checks and check-ins open on their own form; snooze and skip sit behind it.
  const first = check ? "check" : item.task.kind === "check_in" ? "checkIn" : "actions";
  const [view, setView] = useState<"check" | "checkIn" | "actions" | "snooze">(first);
  const navigate = useNavigate();
  const act = (kind: EventKind, extra?: ActionExtra) => {
    onClose();
    onAction(item, kind, extra);
  };

  if (view === "snooze") {
    return (
      <SnoozeOptions
        item={item}
        today={today}
        onBack={() => setView("actions")}
        onSnooze={(d) => act("snoozed", { snoozeUntil: d })}
      />
    );
  }

  const overdue = item.task.next_due < today;
  return (
    <>
      <p className={`t-caption ${styles.due} ${overdue ? styles.overdue : ""}`}>
        {overdue ? (
          <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <TaskIcon kind={item.task.kind} check={check} size={16} />
        )}
        {dueLine(item.task.next_due, today, locale)}
      </p>
      {view === "check" ? (
        <CheckSoil
          task={item.task}
          onLog={(kind, reading) => act(kind, reading === undefined ? {} : { reading })}
          onMore={() => setView("actions")}
        />
      ) : view === "checkIn" ? (
        <CheckIn
          task={item.task}
          plant={item.plant}
          today={today}
          onDone={onClose}
          onMore={() => setView("actions")}
        />
      ) : (
        <div className={styles.buttons}>
          {first === "actions" && (
            <Button fullWidth icon={icon(Check)} onClick={() => act("done")}>
              {t("care.done")}
            </Button>
          )}
          <Button variant="secondary" fullWidth icon={icon(AlarmClockOff)} onClick={() => setView("snooze")}>
            {t("care.snooze")}
          </Button>
          <div className={styles.withNote}>
            <Button variant="secondary" fullWidth icon={icon(SkipForward)} onClick={() => act("skipped")}>
              {t("care.skip")}
            </Button>
            <p className={`t-caption ${styles.note}`}>{t("care.skipNote")}</p>
          </div>
          <Button
            variant="ghost"
            fullWidth
            icon={icon(Sprout)}
            // Takes the sheet's history entry, so Back from the plant returns to Today.
            onClick={() => navigate(`/plants/${item.plant.id}`, { replace: true })}
          >
            {t("care.openPlant")}
          </Button>
          {first !== "actions" && (
            <Button variant="ghost" fullWidth icon={icon(ArrowLeft)} onClick={() => setView(first)}>
              {t("common.back")}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

function SnoozeOptions({
  item,
  today,
  onBack,
  onSnooze,
}: {
  item: TodayItem;
  today: string;
  onBack: () => void;
  onSnooze: (until: string) => void;
}) {
  const { t, locale } = useLocale();
  // Snoozing to a day on or before the due date changes nothing, so start after both.
  const earliest = addDays(item.task.next_due > today ? item.task.next_due : today, 1);
  const presets = [
    { label: t("care.tomorrow"), days: 1 },
    { label: t("care.inDays", { days: 3 }), days: 3 },
    { label: t("care.inWeek"), days: 7 },
  ]
    .map((p) => ({ ...p, date: addDays(today, p.days) }))
    .filter((p) => p.date >= earliest);
  const [picked, setPicked] = useState(earliest);
  const [error, setError] = useState(false);
  const headingId = useId();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!picked || daysBetween(earliest, picked) < 0) {
      setError(true);
      return;
    }
    onSnooze(picked);
  };

  return (
    <>
      <p id={headingId} className={`t-caption ${styles.heading}`}>
        {t("care.snoozeUntil")}
      </p>
      <div className={styles.buttons} role="group" aria-labelledby={headingId}>
        {presets.map((p, i) => (
          <Button
            key={p.days}
            variant="secondary"
            fullWidth
            className={styles.preset}
            // The view swapped under the focused Snooze button; land on the first choice.
            autoFocus={i === 0}
            onClick={() => onSnooze(p.date)}
          >
            {p.label}
            <span className={`t-caption ${styles.presetDate}`}>{formatWeekdayDay(p.date, today, locale)}</span>
          </Button>
        ))}
      </div>
      <form className={styles.pick} onSubmit={onSubmit} noValidate>
        <TextField
          label={t("care.pickDate")}
          type="date"
          min={earliest}
          value={picked}
          onChange={(e) => {
            setPicked(e.target.value);
            setError(false);
          }}
          error={error ? t("care.pickError", { date: formatWeekdayDay(earliest, today, locale) }) : undefined}
        />
        <Button type="submit" variant="secondary" icon={icon(AlarmClockOff)}>
          {t("care.snooze")}
        </Button>
      </form>
      <Button variant="ghost" icon={icon(ArrowLeft)} onClick={onBack}>
        {t("common.back")}
      </Button>
    </>
  );
}
