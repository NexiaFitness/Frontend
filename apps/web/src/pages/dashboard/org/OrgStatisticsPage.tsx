/**
 * OrgStatisticsPage.tsx — Página de Estadísticas del portal.
 */

import { madridYesterdayIso } from "@/components/organization/orgEvolutionCopy";
import { orgPortalPathForSection } from "@/components/organization/orgPortalPaths";
import { OrgStatisticsView } from "@/components/organization/OrgStatisticsView";
import { useOrgStatistics } from "@/hooks/organization/useOrgStatistics";

export default function OrgStatisticsPage() {
    const statistics = useOrgStatistics();
    const clientsPausedHref = `${orgPortalPathForSection("clients", statistics.gymId ?? null)}?vista=en-pausa`;
    return (
        <OrgStatisticsView
            clientsPausedHref={clientsPausedHref}
            row={statistics.row}
            portfolio={statistics.portfolio}
            status={statistics.status}
            portfolioStatus={statistics.portfolioStatus}
            datesReady={statistics.datesReady}
            error={statistics.error}
            portfolioError={statistics.portfolioError}
            onRetry={statistics.retry}
            companyWide={statistics.companyWide}
            gymId={statistics.gymId}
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
