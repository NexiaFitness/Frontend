/**
 * OrgStatisticsView.tsx — Estadísticas de empresa o de centro (spec 19 §3).
 * Contexto: tarjetas arriba y, debajo, los bloques de OrgStatisticsSections. Los enlaces a
 * Clientes conservan el centro y el entrenador elegidos, para que la lista cuadre con la cifra.
 * Notas de mantenimiento: solo pinta; las consultas y la URL viven en useOrgStatistics.
 * @author Frontend Team
 * @since 2026-12-15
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
import { OrgStatisticsSections } from "./OrgStatisticsSections";
import { ORG_COMPARE_NAME_LINK } from "./orgComparePresentation";
import { ORG_EVOLUTION_PICK_DATES, openDayNote, rangeOptions } from "./orgEvolutionCopy";
import { orgPortalPathForSection } from "./orgPortalPaths";
import {
    ORG_STAT_ACTIVE,
    ORG_STAT_QUEUE_LINK,
    inactive14Label,
    portfolioKpiFigures,
} from "./orgStatisticsCopy";
import type { OrgClientView } from "./orgSupervisionList";
import { orgSupervisionMetricValueClass } from "./orgSupervisionMetricPresentation";
import { ORG_STATISTICS_TITLE, windowRangeLabel } from "./orgWindowCopy";
import {
    ORG_CENTER_SELECTOR_ALL,
    ORG_PORTAL_KPI_GRID_CELL,
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_STATISTICS_KPI_GRID,
} from "./organizationPortalPresentation";

export interface OrgStatisticsViewProps {
    row?: OrgEvolution;
    portfolio?: OrgPortfolio;
    status: OrgQueryStatus;
    portfolioStatus: OrgQueryStatus;
    datesReady: boolean;
    error: unknown;
    portfolioError: unknown;
    onRetry: () => void;
    /** false en la página de un centro. */
    companyWide: boolean;
    range: OrgEvolutionRange;
    start: string;
    end: string;
    /** Ayer en Madrid: el periodo no puede acabar después. */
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
    /** El centro de la ruta o el del filtro. */
    gymId?: number;
    showCenterFilter?: boolean;
    gyms?: { id: number; name: string }[];
    centerId?: string;
    trainerId?: string;
    trainers?: { value: string; label: string }[];
    onCenterChange?: (value: string) => void;
    onTrainerChange?: (value: string) => void;
    onClear?: () => void;
    scopeCenterName?: string;
    scopeTrainerName?: string;
}

export function OrgStatisticsView(props: OrgStatisticsViewProps) {
    const { row, portfolio, companyWide, gymId, trainerId = "", datesReady, max } = props;
    const pageHeader = useOrgPortalPageHeader(ORG_STATISTICS_TITLE);
    const routeGymId = companyWide ? undefined : gymId;
    const filtered = props.scopeCenterName != null || props.scopeTrainerName != null;
    const failed = props.status === "error" || props.portfolioStatus === "error";
    const ready = props.status === "ready" && props.portfolioStatus === "ready";
    const clients = (view?: OrgClientView) => clientsHref(gymId, trainerId, view);
    const openDay = row == null ? null : openDayNote(row, max);
    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgCenterAccessDeniedAlert />
                <OrgPortalHeader eyebrow={pageHeader.eyebrow} title={pageHeader.title} subtitle={subtitle(props)} />
                <div className="flex flex-col items-start md:gap-1">
                    <Link
                        to={orgPortalPathForSection("home", routeGymId ?? null)}
                        className={`${ORG_COMPARE_NAME_LINK} text-sm`}
                    >
                        {ORG_STAT_QUEUE_LINK}
                    </Link>
                    {portfolio != null && portfolio.today.inactive_14d > 0 ? (
                        <Link to={clients("sin-entrenar-14d")} className={`${ORG_COMPARE_NAME_LINK} text-sm`}>
                            {inactive14Label(portfolio.today.inactive_14d)}
                        </Link>
                    ) : null}
                </div>
                <div className="flex flex-col gap-3">
                    {props.trainers != null && props.onTrainerChange != null ? (
                        <OrgStatisticsScopeBar
                            showCenter={props.showCenterFilter === true}
                            gyms={props.gyms ?? []}
                            centerId={props.centerId ?? ""}
                            onCenterChange={props.onCenterChange ?? (() => undefined)}
                            trainers={props.trainers}
                            trainerId={trainerId}
                            onTrainerChange={props.onTrainerChange}
                            onClear={props.onClear}
                        />
                    ) : null}
                    <OrgRangeBar
                        options={rangeOptions(props.range, portfolio?.history_since, max)}
                        range={props.range}
                        start={props.start}
                        end={props.end}
                        max={max}
                        onRange={props.onRange}
                        onStart={props.onStart}
                        onEnd={props.onEnd}
                    />
                </div>
                {!datesReady ? (
                    <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_PICK_DATES}</p>
                ) : failed ? (
                    <ResourceQueryState
                        error={props.error ?? props.portfolioError}
                        resource="generic"
                        onRetry={props.onRetry}
                    />
                ) : !ready || row == null || portfolio == null ? (
                    <SkeletonGrid />
                ) : (
                    <div className="flex flex-col gap-4">
                        <KpiGrid
                            row={row}
                            portfolio={portfolio}
                            byTrainer={trainerId !== ""}
                            pausedHref={clients("en-pausa")}
                        />
                        {openDay != null ? <p className={ORG_PORTAL_META}>{openDay}</p> : null}
                        <OrgStatisticsSections
                            portfolio={portfolio}
                            evolution={row}
                            centers={
                                companyWide
                                    ? {
                                          table: props.compare,
                                          status: props.compareStatus,
                                          error: props.compareError,
                                          onRetry: props.onCompareRetry,
                                      }
                                    : undefined
                            }
                            trainers={{
                                table: props.compareTrainers,
                                status: props.compareTrainersStatus,
                                error: props.compareTrainersError,
                                onRetry: props.onCompareTrainersRetry,
                            }}
                            gymId={routeGymId}
                            filtered={filtered}
                            withoutTrainerHref={clientsHref(routeGymId, "", "sin-entrenador")}
                            attentionHref={clients("atencion")}
                            clientsHref={clients()}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

function subtitle({ row, companyWide, scopeCenterName, scopeTrainerName }: OrgStatisticsViewProps) {
    const scope = [scopeCenterName, scopeTrainerName].filter((part) => part != null);
    if (companyWide && scope.length === 0) scope.push(ORG_CENTER_SELECTOR_ALL);
    const dates = row == null ? null : windowRangeLabel(row.start, row.end);
    return [...scope, dates].filter((part) => part != null).join(" · ") || undefined;
}

function clientsHref(gymId: number | undefined, trainerId: string, view?: OrgClientView): string {
    const params = new URLSearchParams();
    if (view != null) params.set("vista", view);
    if (trainerId !== "") params.set("entrenador", trainerId);
    const query = params.toString();
    const path = orgPortalPathForSection("clients", gymId ?? null);
    return query === "" ? path : `${path}?${query}`;
}

function KpiGrid({
    row,
    portfolio,
    byTrainer,
    pausedHref,
}: {
    row: OrgEvolution;
    portfolio: OrgPortfolio;
    byTrainer: boolean;
    pausedHref: string;
}) {
    return (
        <div className={ORG_STATISTICS_KPI_GRID}>
            {portfolioKpiFigures(portfolio, row, byTrainer).map((figure) => {
                const tone = figure.tone ?? "neutral";
                const card = (
                    <NexiaKpiCard
                        label={figure.label}
                        value={figure.value}
                        meta={figure.meta}
                        caption={figure.caption}
                        valueClassName={tone === "neutral" ? undefined : orgSupervisionMetricValueClass(tone)}
                    />
                );
                return (
                    <div key={figure.label} className={ORG_PORTAL_KPI_GRID_CELL}>
                        {figure.label === ORG_STAT_ACTIVE && portfolio.paused_at_end > 0 ? (
                            <Link to={pausedHref} className="block h-full rounded-xl">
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
                <div key={index} className={ORG_PORTAL_KPI_GRID_CELL}>
                    <NexiaSkeletonCard className="min-h-[7.5rem]" />
                </div>
            ))}
        </div>
    );
}
