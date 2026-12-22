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
            todayScope={statistics.todayScope}
            compare={statistics.compare}
            compareStatus={statistics.compareStatus}
            compareError={statistics.compareError}
            onCompareRetry={statistics.retryCompare}
            compareTrainers={statistics.compareTrainers}
            compareTrainersStatus={statistics.compareTrainersStatus}
            compareTrainersError={statistics.compareTrainersError}
            onCompareTrainersRetry={statistics.retryCompareTrainers}
            showCenterFilter={statistics.showCenterFilter}
            gyms={statistics.gyms}
            centerId={statistics.centerId}
            trainerId={statistics.trainerId}
            trainers={statistics.trainers}
            onCenterChange={statistics.setFilterCenter}
            onTrainerChange={statistics.setFilterTrainer}
            scopeCenterName={statistics.scopeCenterName}
            scopeTrainerName={statistics.scopeTrainerName}
        />
    );
}
