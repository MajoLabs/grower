import { useLocale } from "../i18n/context";
import { useId, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { ChevronDown, CircleCheck, Clock, ListChecks } from "lucide-react";
import type { EventKind, Today as TodayData, TodayItem } from "../api/client";
import { useCurrentUser } from "../auth/useCurrentUser";
import { dueLine, dueWhen, taskWithPlant } from "../care/copy";
import { useLogEvent, useToday } from "../care/queries";
import { TaskActionsSheet, type ActionExtra } from "../care/TaskActionsSheet";
import { AppShell, Button, EmptyState, TaskRow } from "../design";
import { formatCivil, formatTodayHeading, greeting } from "../lib/dates";
import { useNow } from "../lib/useNow";
import { VacationCard } from "../vacation/VacationCard";
import { LoadError } from "./LoadError";
import { Pending } from "./Pending";
import styles from "./Today.module.css";

export function Today() {
  const { locale } = useLocale();
  const me = useCurrentUser();
  const now = useNow();
  const tz = me.settings.timezone;
  const today = useToday();
  // The server's date is the source of truth; the device's stands in until it loads.
  const date = today.data?.date;

  return (
    <AppShell>
      <header className={styles.header}>
        <p className={`t-caption ${styles.greeting}`}>{greeting(now, tz, locale)}</p>
        <h1 className="t-display">
          {date ? formatCivil(date, { weekday: "long", month: "short", day: "numeric" }, locale) : formatTodayHeading(now, tz, locale)}
        </h1>
      </header>
      {today.isPending ? (
        <Pending inline />
      ) : today.isError ? (
        <LoadError onRetry={() => void today.refetch()} />
      ) : (
        <TodayLists {...today.data} />
      )}
    </AppShell>
  );
}

function TodayLists({ date, task_count, overdue, due, upcoming }: TodayData) {
  const { t, locale } = useLocale();
  const [selected, setSelected] = useState<TodayItem | null>(null);
  // Kept here, not in ComingUp: a done briefly empties the list, and it should stay open after.
  const [comingUpOpen, setComingUpOpen] = useState(false);
  const log = useLogEvent();

  const act = (item: TodayItem, kind: EventKind, extra?: ActionExtra) =>
    log.mutate({ task: item.task, plantName: item.plant.display_name, kind, ...extra, today: date });

  const rows = (items: TodayItem[], quiet = false) => (
    <ul className={styles.list}>
      {items.map((item) => (
        <TaskRow
          key={item.task.id}
          plantName={item.plant.display_name}
          photo={item.plant.cover?.urls.small}
          kind={item.task.kind}
          label={item.task.label}
          check={item.task.moisture_check}
          due={dueLine(item.task.next_due, date, locale)}
          overdue={item.task.next_due < date}
          quiet={quiet}
          onOpen={() => setSelected(item)}
          onComplete={() => act(item, "done")}
        />
      ))}
    </ul>
  );

  const next = upcoming[0];
  return (
    <div className={styles.page}>
      <VacationCard date={date} />
      {overdue.length > 0 && (
        <Section
          title={
            <span className={styles.overdueTitle}>
              <Clock size={20} strokeWidth={1.75} aria-hidden="true" />
              {t("today.overdue")}
            </span>
          }
          count={overdue.length}
          overdue
        >
          {rows(overdue)}
        </Section>
      )}
      {due.length > 0 && (
        <Section title={t("today.due")} count={due.length}>
          {rows(due)}
        </Section>
      )}
      {overdue.length + due.length === 0 &&
        (next ? (
          <EmptyState
            icon={<CircleCheck size={28} strokeWidth={1.75} />}
            title={t("today.caughtUp")}
            body={t("today.next", { task: taskWithPlant(next.task, next.plant.display_name, locale), when: dueWhen(next.task.next_due, date, locale) })}
          />
        ) : log.isPending ? null : (
          // While a save is out, an empty list only means the optimistic removal; wait for the answer.
          <NothingThisWeek hasTasks={task_count > 0} />
        ))}
      {upcoming.length > 0 && (
        <ComingUp count={upcoming.length} open={comingUpOpen} onToggle={() => setComingUpOpen((o) => !o)}>
          {rows(upcoming, true)}
        </ComingUp>
      )}
      <TaskActionsSheet item={selected} today={date} onClose={() => setSelected(null)} onAction={act} />
    </div>
  );
}

function Section({
  title,
  count,
  overdue = false,
  children,
}: {
  title: ReactNode;
  count: number;
  overdue?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <h2 className={`t-heading ${styles.sectionTitle}`}>
        {title}
        <span className={`t-caption ${styles.count} ${overdue ? styles.countOverdue : ""}`}>{count}</span>
      </h2>
      {children}
    </section>
  );
}

/** Collapsed by default: Today is about what's due now. */
function ComingUp({
  count,
  open,
  onToggle,
  children,
}: {
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const panelId = useId();
  return (
    <section className={styles.section}>
      <h2 className="t-heading">
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          {t("today.upcoming")}
          <span className={`t-caption ${styles.count}`}>{count}</span>
          <ChevronDown className={styles.chevron} size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </h2>
      <div id={panelId} hidden={!open}>
        {children}
      </div>
    </section>
  );
}

/** Nothing due this week: either no care tasks exist yet, or everything is done. */
function NothingThisWeek({ hasTasks }: { hasTasks: boolean }) {
  const { t } = useLocale();
  const navigate = useNavigate();
  const goToPlants = (
    <Button variant="secondary" onClick={() => navigate("/plants")}>
      {t("today.goPlants")}
    </Button>
  );
  return !hasTasks ? (
    <EmptyState
      icon={<ListChecks size={28} strokeWidth={1.75} />}
      title={t("today.empty")}
      body={t("today.emptyBody")}
      action={goToPlants}
    />
  ) : (
    <EmptyState
      icon={<CircleCheck size={28} strokeWidth={1.75} />}
      title={t("today.caughtUp")}
      body={t("today.weekEmpty")}
      action={goToPlants}
    />
  );
}
