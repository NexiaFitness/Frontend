/**
 * OrgStatisticsSections.tsx — Bloques bajo las tarjetas: empresa (§3.2) y centro (§3.3).
 * Contexto: primero quién necesita atención (centros y entrenadores), luego la evolución y
 * al final las altas, las bajas y la atención al cliente.
 * Notas de mantenimiento: un bloque sin nada que contar es una línea, no una tarjeta vacía.
 * @author Frontend Team
 * @since 2026-12-15
 */

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
    monthCensusBarMax,
    portfolioMonthMovementCaption,
    portfolioMonthMovementParts,
    sumLeaveReasonCounts,
    withoutRunningWeek,
    type OrgCompare,
    type OrgEvolution,
    type OrgPortfolio,
} from "@nexia/shared";
import { NexiaProgressBar } from "@/components/ui/progress";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { OrgCompareTable } from "./OrgCompareTable";
import { OrgComplianceWeeks } from "./OrgComplianceWeeks";
import { OrgHorizontalBarList } from "./OrgHorizontalBarList";
import { OrgLineChart } from "./OrgLineChart";
import { ORG_COMPARE_NAME_LINK } from "./orgComparePresentation";
import {
    ORG_CLIENTS_MIN_POINTS,
    ORG_EVOLUTION_WEEKS,
    ORG_WEEKS_MIN_POINTS,
    seriesCanDraw,
    seriesEmptyCopy,
    weekLabel,
} from "./orgEvolutionCopy";
import { orgBarSharePercent } from "./orgHorizontalBarShare";
import {
    ORG_STAT_ACTIVE,
    ORG_STAT_CARE,
    ORG_STAT_LEAVE_REASONS,
    ORG_STAT_MOVEMENT,
    ORG_STAT_SEE_ATTENTION,
    ORG_STAT_SEE_CLIENTS,
    ORG_STAT_UNFILTERED_CENTERS,
    ORG_STAT_UNFILTERED_TRAINERS,
    careFigures,
    formatHours,
    leaveReasonLabel,
    quietMovementLine,
    withoutTrainerLabel,
} from "./orgStatisticsCopy";
import { portfolioMonthLabel } from "./orgWindowCopy";
import {
    ORG_PORTAL_BLOCK_TITLE,
    ORG_PORTAL_META,
    ORG_PORTAL_ROW,
    ORG_PORTAL_ROW_MAIN,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";

export interface OrgCompareSource {
    table?: OrgCompare;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
}

export interface OrgStatisticsSectionsProps {
    portfolio: OrgPortfolio;
    evolution: OrgEvolution;
    /** Solo en la empresa. En un centro no hay centros que comparar. */
    centers?: OrgCompareSource;
    trainers: OrgCompareSource;
    /** Centro de la ruta. */
    gymId?: number;
    /** Hay un filtro puesto: las tablas no se recortan y lo dicen. */
    filtered: boolean;
    withoutTrainerHref: string;
    attentionHref: string;
    clientsHref: string;
}

export function OrgStatisticsSections({
    portfolio,
    evolution,
    centers,
    trainers,
    gymId,
    filtered,
    withoutTrainerHref,
    attentionHref,
    clientsHref,
}: OrgStatisticsSectionsProps) {
    const withoutTrainer = trainers.table?.clients_without_trainer ?? 0;
    return (
        <div className="flex flex-col gap-4">
            {centers != null ? (
                <OrgCompareTable
                    row={centers.table}
                    status={centers.status}
                    error={centers.error}
                    onRetry={centers.onRetry}
                    scopeNote={filtered ? ORG_STAT_UNFILTERED_CENTERS : undefined}
                />
            ) : null}
            <OrgCompareTable
                row={trainers.table}
                status={trainers.status}
                error={trainers.error}
                onRetry={trainers.onRetry}
                scopeNote={filtered ? ORG_STAT_UNFILTERED_TRAINERS : undefined}
                gymId={gymId}
                above={centers?.table}
                notice={
                    withoutTrainer > 0 ? (
                        <Link to={withoutTrainerHref} className={`${ORG_COMPARE_NAME_LINK} text-sm`}>
                            {withoutTrainerLabel(withoutTrainer)}
                        </Link>
                    ) : null
                }
            />
            {centers == null ? (
                <CenterWeeksCard evolution={evolution} />
            ) : centers.table != null ? (
                <OrgComplianceWeeks table={centers.table} scopeNote={filtered ? ORG_STAT_UNFILTERED_CENTERS : undefined} />
            ) : null}
            <MovementBlock portfolio={portfolio} evolution={evolution} />
            <CareCard portfolio={portfolio} attentionHref={attentionHref} clientsHref={clientsHref} />
        </div>
    );
}

function CenterWeeksCard({ evolution }: { evolution: OrgEvolution }) {
    const points = withoutRunningWeek(evolution.service_weeks, (week) => week.value != null);
    return (
        <SectionCard title={ORG_EVOLUTION_WEEKS}>
            {seriesCanDraw(points, ORG_WEEKS_MIN_POINTS) ? (
                <>
                    <OrgLineChart points={points} unit="percent" label={ORG_EVOLUTION_WEEKS} />
                    <ul className="sr-only">
                        {points.map((point) => (
                            <li key={point.start}>
                                {`${weekLabel(point)}: ${point.value == null ? "sin datos" : `${Math.round(point.value * 100)} %`}`}
                            </li>
                        ))}
                    </ul>
                </>
            ) : (
                <p className={ORG_PORTAL_META}>{seriesEmptyCopy(points, ORG_WEEKS_MIN_POINTS)}</p>
            )}
        </SectionCard>
    );
}

function MovementBlock({ portfolio, evolution }: { portfolio: OrgPortfolio; evolution: OrgEvolution }) {
    const quiet = quietMovementLine(portfolio);
    if (quiet != null) {
        return (
            <SectionCard title={ORG_STAT_MOVEMENT}>
                <p className={ORG_PORTAL_META}>{quiet}</p>
            </SectionCard>
        );
    }
    const leaves = sumLeaveReasonCounts(portfolio.leave_reasons);
    const drawn = seriesCanDraw(evolution.clients, ORG_CLIENTS_MIN_POINTS);
    const moved = portfolioMonthMovementParts(portfolio.months).length > 0;
    return (
        <div className={leaves > 0 ? "grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]" : undefined}>
            <SectionCard title={ORG_STAT_MOVEMENT}>
                <p className={ORG_PORTAL_META}>{portfolioMonthMovementCaption(portfolio.months)}</p>
                {drawn ? (
                    <OrgLineChart points={evolution.clients} unit="count" filled={false} label={ORG_STAT_ACTIVE} />
                ) : null}
                {moved ? <MonthBars months={portfolio.months} /> : null}
            </SectionCard>
            {leaves > 0 ? (
                <SectionCard title={ORG_STAT_LEAVE_REASONS}>
                    <OrgHorizontalBarList
                        rows={portfolio.leave_reasons.map((row) => ({
                            label: leaveReasonLabel(row.reason),
                            value: row.count,
                        }))}
                        empty=""
                    />
                </SectionCard>
            ) : null}
        </div>
    );
}

function CareCard({
    portfolio,
    attentionHref,
    clientsHref,
}: {
    portfolio: OrgPortfolio;
    attentionHref: string;
    clientsHref: string;
}) {
    const work = portfolio.today;
    const oldest = work.feedback_oldest_hours;
    return (
        <SectionCard title={ORG_STAT_CARE}>
            <div>
                <CareRow
                    label="Clientes nuevos sin primera sesión"
                    meta="Más de 7 días desde el alta"
                    value={String(work.joined_without_first_session_7d)}
                    link={work.joined_without_first_session_7d > 0 ? { to: clientsHref, text: ORG_STAT_SEE_CLIENTS } : undefined}
                />
                <CareRow
                    label="Comentarios sin responder"
                    meta={oldest == null ? undefined : `El más antiguo, de hace ${formatHours(oldest)}`}
                    value={String(work.feedback_unanswered)}
                    link={work.feedback_unanswered > 0 ? { to: attentionHref, text: ORG_STAT_SEE_ATTENTION } : undefined}
                />
                {careFigures(portfolio).map((figure) => (
                    <CareRow key={figure.label} {...figure} />
                ))}
            </div>
        </SectionCard>
    );
}

function CareRow({
    label,
    meta,
    value,
    link,
}: {
    label: string;
    meta?: string;
    value: string;
    link?: { to: string; text: string };
}) {
    return (
        <div className={ORG_PORTAL_ROW}>
            <div className={ORG_PORTAL_ROW_MAIN}>
                <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    {meta != null ? <p className={ORG_PORTAL_META}>{meta}</p> : null}
                </div>
                <p className="shrink-0 font-display text-xl font-semibold tabular-nums text-foreground">{value}</p>
            </div>
            {link != null ? (
                <Link to={link.to} className={`${ORG_COMPARE_NAME_LINK} self-start text-sm`}>
                    {link.text}
                </Link>
            ) : null}
        </div>
    );
}

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className={ORG_PORTAL_SECTION} aria-label={title}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{title}</h2>
            {children}
        </section>
    );
}

function MonthBars({ months }: { months: OrgPortfolio["months"] }) {
    const max = monthCensusBarMax(months);
    return (
        <ul className="flex flex-col gap-2 border-t border-border/60 pt-3">
            {months.map((month) => (
                <li
                    key={month.month}
                    className="grid grid-cols-[4.5rem_1fr_1fr] items-center gap-2 text-xs sm:grid-cols-[8rem_1fr_1fr] sm:text-sm"
                >
                    <span className="text-muted-foreground">{portfolioMonthLabel(month.month)}</span>
                    <MonthSide count={month.left} max={max} leaving />
                    <MonthSide count={month.joined + month.reactivated} max={max} />
                </li>
            ))}
        </ul>
    );
}

/** Bajas a la izquierda, altas a la derecha. Quien vuelve cuenta como alta en la barra. */
function MonthSide({ count, max, leaving = false }: { count: number; max: number; leaving?: boolean }) {
    if (count === 0) return <span />;
    const noun = leaving ? "baja" : "alta";
    const label = `${count} ${noun}${count === 1 ? "" : "s"}`;
    return (
        <div className={`flex min-w-0 items-center gap-2 ${leaving ? "" : "flex-row-reverse"}`}>
            <span className="shrink-0 tabular-nums text-muted-foreground">{label}</span>
            <NexiaProgressBar
                className="min-w-0 flex-1"
                value={orgBarSharePercent(count, max)}
                tone={leaving ? "destructive" : "success"}
                origin={leaving ? "end" : "start"}
                aria-label={label}
            />
        </div>
    );
}
