/**
 * OrgStatisticsPage.tsx — Página de Estadísticas del portal.
 */

import { madridYesterdayIso } from "@/components/organization/orgEvolutionCopy";
import { OrgStatisticsView } from "@/components/organization/OrgStatisticsView";
import { useOrgStatistics } from "@/hooks/organization/useOrgStatistics";

export default function OrgStatisticsPage() {
    const statistics = useOrgStatistics();
    return (
        <OrgStatisticsView
            row={statistics.row}
            status={statistics.status}
            datesReady={statistics.datesReady}
            error={statistics.error}
            onRetry={statistics.retry}
            companyWide={statistics.companyWide}
            range={statistics.range}
            start={statistics.start}
            end={statistics.end}
            max={madridYesterdayIso()}
            onRange={statistics.selectRange}
            onStart={statistics.selectStart}
            onEnd={statistics.selectEnd}
            today={statistics.today}
            compare={statistics.compare}
            compareStatus={statistics.compareStatus}
            compareError={statistics.compareError}
            onCompareRetry={statistics.retryCompare}
        />
    );
}
