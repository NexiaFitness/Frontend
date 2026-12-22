/**
 * OrgStatisticsView.tsx — Estadísticas de empresa o de centro (spec 19 §3).
 */

import { Link } from "react-router-dom";
import type { OrgCompare, OrgEvolution, OrgEvolutionRange, OrgPortfolio } from "@nexia/shared";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { OrgCenterAccessDeniedAlert } from "./OrgCenterAccessDeniedAlert";
import { OrgPortalHeader } from "./OrgPortalHeader";
import { OrgRangeBar } from "./OrgRangeBar";
import { OrgStatisticsScopeBar } from "./OrgStatisticsScopeBar";
import {
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_STATISTICS_KPI_GRID,
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";
import { ORG_EVOLUTION_LIVE } from "./orgEvolutionCopy";
import { orgCompanyClientsPath, orgCompanyHomePath, orgCenterClientsPath } from "./orgPortalPaths";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";
import {
    ORG_STAT_ACTIVE,
    ORG_STAT_QUEUE_LINK,
    ORG_STAT_TABLES_COMPANY,
    inactive14Label,
    portfolioKpiFigures,
} from "./orgStatisticsCopy";
import {
    OrgStatisticsCenterSections,
    OrgStatisticsCompanySections,
} from "./OrgStatisticsSections";
import { ORG_STATISTICS_TITLE, windowRangeLabel } from "./orgWindowCopy";
export function OrgStatisticsView({
    row,
    portfolio,
    status,
    portfolioStatus,
    datesReady,
    error,
    portfolioError,
    onRetry,
    companyWide,
    range,
    start,
    end,
    max,
    onRange,
    onStart,
    onEnd,
    compare,
    compareStatus,
    compareError,
    onCompareRetry,
    compareTrainers,
    compareTrainersStatus,
    compareTrainersError,
    onCompareTrainersRetry,
    gymId,
    clientsPausedHref,
    showCenterFilter,
    gyms,
    centerId,
    trainerId,
    trainers,
    onCenterChange,
    onTrainerChange,
    scopeCenterName,
    scopeTrainerName,
}: {
    row?: OrgEvolution;
    portfolio?: OrgPortfolio;
    status: OrgQueryStatus;
    portfolioStatus: OrgQueryStatus;
    datesReady: boolean;
    error: unknown;
    portfolioError: unknown;
    onRetry: () => void;
    companyWide: boolean;
    range: OrgEvolutionRange;
    start: string;
    end: string;
    max: string;
    onRange: (range: OrgEvolutionRange) => void;
    onStart: (value: string) => void;
    onEnd: (value: string) => void;
    compare?: OrgCompare;
    compareStatus: OrgQueryStatus;
    compareError: unknown;
    onCompareRetry: () => void;
    compareTrainers?: OrgCompare;
    compareTrainersStatus: OrgQueryStatus;
    compareTrainersError: unknown;
    onCompareTrainersRetry: () => void;
    gymId?: number;
    clientsPausedHref?: string;
    showCenterFilter?: boolean;
    gyms?: { id: number; name: string }[];
    centerId?: string;
    trainerId?: string;
    trainers?: { value: string; label: string }[];
    onCenterChange?: (value: string) => void;
    onTrainerChange?: (value: string) => void;
    scopeCenterName?: string;
    scopeTrainerName?: string;
}) {
    const pageHeader = useOrgPortalPageHeader(ORG_STATISTICS_TITLE);
    const rangeLabel = row != null ? windowRangeLabel(row.start, row.end) : null;
    const scopeParts: string[] = [];
    if (companyWide) {
        if (scopeCenterName != null) scopeParts.push(scopeCenterName);
        else if (scopeTrainerName != null) scopeParts.push(scopeTrainerName);
        else scopeParts.push("Toda la empresa");
    }
    if (scopeTrainerName != null && scopeCenterName != null) scopeParts.push(scopeTrainerName);
    else if (!companyWide && scopeTrainerName != null) scopeParts.push(scopeTrainerName);
    const subtitle = [...scopeParts, rangeLabel].filter((part) => part != null && part !== "").join(" · ");
    const tablesScopeNote =
        companyWide && (scopeCenterName != null || scopeTrainerName != null)
            ? ORG_STAT_TABLES_COMPANY
            : undefined;
    const inactiveHref =
        gymId != null
            ? `${orgCenterClientsPath(gymId)}?vista=sin-entrenar-14d`
            : `${orgCompanyClientsPath()}?vista=sin-entrenar-14d`;
    const ready =
        datesReady &&
        status === "ready" &&
        portfolioStatus === "ready" &&
        row != null &&
        portfolio != null;
    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader
                    eyebrow={pageHeader.eyebrow}
                    title={pageHeader.title}
                    subtitle={subtitle || undefined}
                />
                <div className="flex flex-col gap-1">
                    <Link to={orgCompanyHomePath()} className="text-sm font-medium text-primary">
                        {ORG_STAT_QUEUE_LINK}
                    </Link>
                    {portfolio != null ? (
                        <Link to={inactiveHref} className="text-sm font-medium text-primary">
                            {inactive14Label(portfolio.today.inactive_14d)}
                        </Link>
                    ) : null}
                </div>
                <div className="flex flex-col gap-3">
                    {trainers != null && onTrainerChange != null ? (
                        <OrgStatisticsScopeBar
                            showCenter={showCenterFilter === true}
                            gyms={gyms ?? []}
                            centerId={centerId ?? ""}
                            onCenterChange={onCenterChange ?? (() => undefined)}
                            trainers={trainers}
                            trainerId={trainerId ?? ""}
                            onTrainerChange={onTrainerChange}
                        />
                    ) : null}
                    <OrgRangeBar
                        range={range}
                        start={start}
                        end={end}
                        max={max}
                        onRange={onRange}
                        onStart={onStart}
                        onEnd={onEnd}
                    />
                </div>
                {!datesReady ? null : status === "error" || portfolioStatus === "error" ? (
                    <ResourceQueryState
                        error={error ?? portfolioError}
                        resource="generic"
                        onRetry={onRetry}
                    />
                ) : !ready ? (
                    <SkeletonGrid />
                ) : (
                    <div className="flex flex-col gap-4">
                        <KpiGrid
                            row={row}
                            portfolio={portfolio}
                            clientsPausedHref={clientsPausedHref}
                        />
                        {row.live ? <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_LIVE}</p> : null}
                        {companyWide ? (
                            <OrgStatisticsCompanySections
                                portfolio={portfolio}
                                evolution={row}
                                compare={compare}
                                compareTrainers={compareTrainers}
                                compareTrainersStatus={compareTrainersStatus}
                                compareTrainersError={compareTrainersError}
                                onCompareTrainersRetry={onCompareTrainersRetry}
                                tablesScopeNote={tablesScopeNote}
                            />
                        ) : gymId != null ? (
                            <OrgStatisticsCenterSections
                                portfolio={portfolio}
                                evolution={row}
                                compare={compare}
                                gymId={gymId}
                            />
                        ) : null}
                        {compareStatus === "error" ? (
                            <ResourceQueryState error={compareError} resource="generic" onRetry={onCompareRetry} />
                        ) : null}
                    </div>
                )}
            </div>
        </div>
    );
}

function KpiGrid({
    row,
    portfolio,
    clientsPausedHref,
}: {
    row: OrgEvolution;
    portfolio: OrgPortfolio;
    clientsPausedHref?: string;
}) {
    const figures = portfolioKpiFigures(portfolio, row);
    return (
        <div className={ORG_STATISTICS_KPI_GRID}>
            {figures.map((figure) => {
                const card = (
                    <NexiaKpiCard
                        label={figure.label}
                        value={figure.value}
                        meta={figure.meta}
                        caption={figure.caption}
                        tone="neutral"
                        valueClassName={
                            figure.tone != null && figure.tone !== "neutral"
                                ? orgSupervisionMetricValueClass(figure.tone)
                                : undefined
                        }
                    />
                );
                const linkPaused =
                    figure.label === ORG_STAT_ACTIVE &&
                    portfolio.paused_at_end > 0 &&
                    clientsPausedHref != null;
                return (
                    <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                        {linkPaused ? (
                            <Link to={clientsPausedHref} className="block rounded-xl">
                                {card}
                            </Link>
                        ) : (
                            card
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function SkeletonGrid() {
    return (
        <div className={ORG_STATISTICS_KPI_GRID}>
            {Array.from({ length: 4 }, (_, index) => (
                <NexiaSkeletonCard key={index} className="min-h-[6.5rem]" />
            ))}
        </div>
    );
}