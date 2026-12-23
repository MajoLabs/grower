import { useLocale } from "../i18n/context";
import { CloudOff } from "lucide-react";
import { Button, EmptyState } from "../design";

/** A screen's data failed to load: say so plainly and offer a retry. */
export function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useLocale();
  return (
    <EmptyState
      icon={<CloudOff size={28} strokeWidth={1.75} />}
      title={t("common.loadError")}
      body={t("common.connection")}
      action={
        <Button variant="secondary" onClick={onRetry}>
          {t("common.retry")}
        </Button>
      }
    />
  );
}
