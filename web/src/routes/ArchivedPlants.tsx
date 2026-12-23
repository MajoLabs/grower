import { useLocale } from "../i18n/context";
import { Archive, ArrowLeft } from "lucide-react";
import { AppShell, EmptyState, IconButton, TopBar } from "../design";
import { useLocations } from "../locations/queries";
import { useBack } from "../lib/useBack";
import { PlantGrid } from "../plants/PlantGrid";
import { usePlants } from "../plants/queries";
import { LoadError } from "./LoadError";
import { Pending } from "./Pending";

export function ArchivedPlants() {
  const { t } = useLocale();
  const plants = usePlants(true);
  const locations = useLocations();
  const back = useBack("/plants");

  let content;
  if (plants.isPending) content = <Pending inline />;
  else if (plants.isError) content = <LoadError onRetry={() => void plants.refetch()} />;
  else if (plants.data.length === 0)
    content = (
      <EmptyState
        icon={<Archive size={28} strokeWidth={1.75} />}
        title={t("plants.noArchived")}
        body={t("plants.noArchivedBody")}
      />
    );
  else content = <PlantGrid plants={plants.data} locations={locations.data} />;

  return (
    <AppShell
      topBar={
        <TopBar
          title={t("plants.archived")}
          leading={<IconButton aria-label={t("common.back")} icon={<ArrowLeft size={20} strokeWidth={1.75} />} onClick={back} />}
        />
      }
    >
      {content}
    </AppShell>
  );
}
