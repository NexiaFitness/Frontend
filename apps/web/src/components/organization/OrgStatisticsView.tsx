/**
 * OrgStatisticsView.tsx — Estadísticas de un ámbito, en el rango elegido.
 * Las tres tarjetas se quedan. Debajo, las tres líneas y la comparación.
 */

import type { OrgCompare, OrgEvolution, OrgEvolutionRange } from "@nexia/shared";
import { NexiaKpiCard } from "@/components/ui/cards/NexiaKpiCard";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { OrgCenterAccessDeniedAlert } from "./OrgCenterAccessDeniedAlert";
import { OrgCompareTable } from "./OrgCompareTable";
import { OrgEvolutionCharts } from "./OrgEvolutionCharts";
import { OrgPortalHeader } from "./OrgPortalHeader";
import { OrgRangeBar } from "./OrgRangeBar";
import {
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_STATISTICS_KPI_GRID,
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";
import { ORG_EVOLUTION_LIVE, evolutionEmptyNote, evolutionFigures, evolutionTodayLine } from "./orgEvolutionCopy";
import { ORG_STATISTICS_TITLE, windowRangeLabel } from "./orgWindowCopy";

export function OrgStatisticsView({
    row,
    status,
    datesReady,
    error,
    onRetry,
    companyWide,
    range,
    start,
    end,
    max,
    onRange,
    onStart,
    onEnd,
    today,
    compare,
    compareStatus,
    compareError,
    onCompareRetry,
}: {
    row?: OrgEvolution;
    compare?: OrgCompare;
    compareStatus: OrgQueryStatus;
    compareError: unknown;
    onCompareRetry: () => void;
    status: OrgQueryStatus;
    datesReady: boolean;
    error: unknown;
    onRetry: () => void;
    companyWide: boolean;
    range: OrgEvolutionRange;
    start: string;
    end: string;
    max: string;
    onRange: (range: OrgEvolutionRange) => void;
    onStart: (value: string) => void;
    onEnd: (value: string) => void;
    today: { attention: number; active: number } | null;
}) {
    const pageHeader = useOrgPortalPageHeader(ORG_STATISTICS_TITLE);
    const rangeLabel = row != null ? windowRangeLabel(row.start, row.end) : null;
    const scope = companyWide ? "Toda la empresa" : null;
    const subtitle = [scope, rangeLabel].filter((part) => part != null && part !== "").join(" · ");
    const figures = row != null ? evolutionFigures(row) : [];
    const empty = row != null ? evolutionEmptyNote(row) : null;
    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader
                    eyebrow={pageHeader.eyebrow}
                    title={pageHeader.title}
                    subtitle={subtitle || undefined}
                    note={today != null ? evolutionTodayLine(today.attention, today.active) : undefined}
                />
                <OrgRangeBar
                    range={range}
                    start={start}
                    end={end}
                    max={max}
                    onRange={onRange}
                    onStart={onStart}
                    onEnd={onEnd}
                />
                {!datesReady ? null : status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : status !== "ready" || row == null ? (
                    <SkeletonGrid />
                ) : (
                    <div className="flex flex-col gap-4">
                        <div className={ORG_STATISTICS_KPI_GRID}>
                            {figures.map((figure) => (
                                <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                                    <NexiaKpiCard
                                        label={figure.label}
                                        value={figure.value}
                                        meta={figure.meta}
                                        caption={figure.caption}
                                        tone="neutral"
                                    />
                                </div>
                            ))}
                        </div>
                        {row.live ? <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_LIVE}</p> : null}
                        {empty != null ? <p className={ORG_PORTAL_META}>{empty}</p> : null}
                        <OrgEvolutionCharts row={row} />
                        <OrgCompareTable
                            row={compare}
                            status={compareStatus}
                            error={compareError}
                            onRetry={onCompareRetry}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

function SkeletonGrid() {
    return (
        <div className={ORG_STATISTICS_KPI_GRID}>
            {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className={ORG_PORTAL_KPI_GRID_CELL}>
                    <NexiaSkeletonCard className="h-full min-h-[8.5rem]" />
                </div>
            ))}
        </div>
    );
}
