/**
 * OrgStatisticsSections.tsx — Bloques §3.2 empresa y §3.3 centro.
 */

import { Link } from "react-router-dom";
import type { OrgCompare, OrgEvolution, OrgPortfolio } from "@nexia/shared";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import type { ReactNode } from "react";
import {
    ORG_PORTAL_BLOCK_TITLE,
    ORG_PORTAL_META,
    ORG_PORTAL_ROW,
    ORG_PORTAL_ROW_MAIN,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";
import { OrgCompareTable } from "./OrgCompareTable";
import { OrgHorizontalBarList } from "./OrgHorizontalBarList";
import { orgBarSharePercent } from "./orgHorizontalBarShare";
import { NexiaProgressBar } from "@/components/ui/progress";
import { OrgLineChart } from "./OrgLineChart";
import { OrgMultiComplianceChart } from "./OrgMultiComplianceChart";
import {
    monthCensusBarMax,
    sumLeaveReasonCounts,
} from "@nexia/shared";
import {
    formatMedianCount,
    formatMedianDays,
    formatMedianHours,
    leaveReasonLabel,
    monthMovementTotal,
    ORG_STAT_COMPLIANCE_CENTERS,
    ORG_STAT_COMPLIANCE_TRAINERS,
    ORG_STAT_TEAM_CONTROL,
} from "./orgStatisticsCopy";
import { orgCompanyClientsPath, orgCenterClientsPath } from "./orgPortalPaths";
import {
    ORG_EVOLUTION_CLIENTS,
    ORG_EVOLUTION_WEEKS,
    ORG_EVOLUTION_MONTHS,
    ORG_EVOLUTION_SERVICE_NOTE,
    ORG_MONTHS_MIN_POINTS,
    ORG_WEEKS_MIN_POINTS,
    seriesCanDraw,
    seriesEmptyCopy,
    ORG_CLIENTS_MIN_POINTS,
    clientsNote,
} from "./orgEvolutionCopy";
import { portfolioMonthLabel } from "./orgWindowCopy";

export function OrgStatisticsCompanySections({
    portfolio,
    evolution,
    compare,
    compareTrainers,
    compareTrainersStatus,
    compareTrainersError,
    onCompareTrainersRetry,
    gymId,
}: {
    portfolio: OrgPortfolio;
    evolution: OrgEvolution;
    compare?: OrgCompare;
    compareTrainers?: OrgCompare;
    compareTrainersStatus: OrgQueryStatus;
    compareTrainersError: unknown;
    onCompareTrainersRetry: () => void;
    gymId?: number;
}) {
    const clientsPath = gymId != null ? orgCenterClientsPath(gymId) : orgCompanyClientsPath();
    return (
        <div className="flex flex-col gap-4">
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                <div className={ORG_PORTAL_SECTION}>
                    <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_CLIENTS}</h2>
                    {seriesCanDraw(evolution.clients, ORG_CLIENTS_MIN_POINTS) ? (
                        <OrgLineChart points={evolution.clients} unit="count" filled={false} />
                    ) : (
                        <p className={ORG_PORTAL_META}>{clientsNote(evolution, false)}</p>
                    )}
                    <MonthBars months={portfolio.months} />
                    <p className={ORG_PORTAL_META}>{monthMovementTotal(portfolio)}</p>
                </div>
                <LeaveReasonCard portfolio={portfolio} />
            </section>
            <SatisfactionMonthsSection evolution={evolution} />
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                <div className={ORG_PORTAL_SECTION}>
                    <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_WEEKS}</h2>
                    <p className={ORG_PORTAL_META}>{ORG_STAT_COMPLIANCE_CENTERS}</p>
                    {compare != null ? <OrgMultiComplianceChart compare={compare} /> : null}
                </div>
                <TrainingAttentionCard portfolio={portfolio} clientsPath={clientsPath} />
            </section>
            {compare != null ? (
                <OrgCompareTable row={compare} status="ready" error={undefined} onRetry={() => undefined} />
            ) : null}
            <section className="flex flex-col gap-4">
                <p className={ORG_PORTAL_META}>{ORG_STAT_TEAM_CONTROL}</p>
                <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                    <div className={ORG_PORTAL_SECTION}>
                        <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_WEEKS}</h2>
                        <p className={ORG_PORTAL_META}>{ORG_STAT_COMPLIANCE_TRAINERS}</p>
                        {compareTrainers != null ? (
                            <OrgMultiComplianceChart compare={compareTrainers} />
                        ) : null}
                    </div>
                    <SectionCard title="Clientes por entrenador">
                        <OrgHorizontalBarList
                            rows={(compareTrainers?.rows ?? []).map((row) => ({
                                label: row.name,
                                value: row.active_clients ?? 0,
                            }))}
                            empty="Ningún entrenador tiene clientes en este periodo."
                        />
                    </SectionCard>
                </section>
                <OrgCompareTable
                    row={compareTrainers}
                    status={compareTrainersStatus}
                    error={compareTrainersError}
                    onRetry={onCompareTrainersRetry}
                />
            </section>
        </div>
    );
}

export function OrgStatisticsCenterSections({
    portfolio,
    evolution,
    compare,
    gymId,
}: {
    portfolio: OrgPortfolio;
    evolution: OrgEvolution;
    compare?: OrgCompare;
    gymId: number;
}) {
    const clientsPath = orgCenterClientsPath(gymId);
  return (
        <div className="flex flex-col gap-4">
            {compare != null ? (
                <OrgCompareTable row={compare} status="ready" error={undefined} onRetry={() => undefined} />
            ) : null}
            <SatisfactionMonthsSection evolution={evolution} />
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className={ORG_PORTAL_SECTION}>
                    <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_CLIENTS}</h2>
                    {seriesCanDraw(evolution.clients, ORG_CLIENTS_MIN_POINTS) ? (
                        <OrgLineChart points={evolution.clients} unit="count" filled={false} />
                    ) : (
                        <p className={ORG_PORTAL_META}>{clientsNote(evolution, false)}</p>
                    )}
                    <p className={ORG_PORTAL_META}>{monthMovementTotal(portfolio)}</p>
                </div>
                <div className={ORG_PORTAL_SECTION}>
                    <h2 className={ORG_PORTAL_BLOCK_TITLE}>Carga de clientes</h2>
                    <p className={ORG_PORTAL_META}>Clientes por entrenador</p>
                    <OrgHorizontalBarList
                        rows={(compare?.rows ?? []).map((row) => ({
                            label: row.name,
                            value: row.active_clients ?? 0,
                        }))}
                        empty="Ningún entrenador tiene clientes en este periodo."
                    />
                </div>
            </section>
            <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                <div className={ORG_PORTAL_SECTION}>
                    <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_WEEKS}</h2>
                    {seriesCanDraw(evolution.service_weeks, ORG_WEEKS_MIN_POINTS) ? (
                        <OrgLineChart points={evolution.service_weeks} unit="percent" />
                    ) : (
                        <p className={ORG_PORTAL_META}>
                            {seriesEmptyCopy(evolution.service_weeks, ORG_WEEKS_MIN_POINTS)}
                        </p>
                    )}
                </div>
                <ActTodayCard portfolio={portfolio} clientsPath={clientsPath} />
            </section>
        </div>
    );
}

function LeaveReasonCard({ portfolio }: { portfolio: OrgPortfolio }) {
    return (
        <SectionCard title="Por qué se van" note={`${sumLeaveReasonCounts(portfolio.leave_reasons)} bajas`}>
            <OrgHorizontalBarList
                rows={portfolio.leave_reasons.map((row) => ({
                    label: leaveReasonLabel(row.reason),
                    value: row.count,
                }))}
                empty="Sin bajas con motivo en este periodo."
            />
            <div className="border-t border-border/60 pt-3">
                <div className={ORG_PORTAL_ROW}>
                    <div className={ORG_PORTAL_ROW_MAIN}>
                        <div>
                            <p className="text-sm font-medium text-foreground">Antigüedad mediana</p>
                            <p className={ORG_PORTAL_META}>de los clientes activos</p>
                        </div>
                        <p className="font-display text-xl font-semibold tabular-nums text-foreground">
                            {formatMedianDays(portfolio.median_tenure_days)}
                        </p>
                    </div>
                </div>
            </div>
        </SectionCard>
    );
}

function TrainingAttentionCard({ portfolio, clientsPath }: { portfolio: OrgPortfolio; clientsPath: string }) {
    const work = portfolio.today;
    return (
        <SectionCard title="Entrenamiento y atención">
            <MetricRow label="Primera sesión" meta="mediana desde el alta" value={formatMedianCount(portfolio.first_session_median_days)} />
            <MetricRow
                label="Respuesta a comentarios"
                meta="mediana del equipo"
                value={formatMedianHours(portfolio.feedback_response_median_hours)}
            />
            <MetricRow
                label="Sin entrenar 14 días · hoy"
                meta="clientes"
                value={String(work.inactive_14d)}
                link={`${clientsPath}?vista=sin-entrenar-14d`}
            />
        </SectionCard>
    );
}

function ActTodayCard({ portfolio, clientsPath }: { portfolio: OrgPortfolio; clientsPath: string }) {
    const work = portfolio.today;
    const feedbackMeta =
        work.feedback_oldest_hours != null
            ? `el más antiguo, ${formatMedianHours({ status: "value", median: work.feedback_oldest_hours, sample: 1 })}`
            : undefined;
    return (
        <SectionCard title="Para actuar hoy">
            <MetricRow
                label="Sin entrenar 14 días"
                meta="clientes"
                value={String(work.inactive_14d)}
                link={`${clientsPath}?vista=sin-entrenar-14d`}
            />
            <MetricRow
                label="Altas sin primera sesión"
                meta="más de 7 días"
                value={String(work.joined_without_first_session_7d)}
                link={clientsPath}
            />
            <MetricRow
                label="Comentarios sin responder"
                meta={feedbackMeta}
                value={String(work.feedback_unanswered)}
                link={clientsPath}
            />
        </SectionCard>
    );
}

function MetricRow({
    label,
    meta,
    value,
    link,
}: {
    label: string;
    meta?: string;
    value: string;
    link?: string;
}) {
    return (
        <div className={ORG_PORTAL_ROW}>
            <div className={ORG_PORTAL_ROW_MAIN}>
                <div>
                    <p className="text-sm font-medium text-foreground">{label}</p>
                    {meta != null ? <p className={ORG_PORTAL_META}>{meta}</p> : null}
                </div>
                <p className="font-display text-xl font-semibold tabular-nums text-foreground">{value}</p>
            </div>
            {link != null ? (
                <Link to={link} className="text-sm font-medium text-primary">
                    Ver quiénes son
                </Link>
            ) : null}
        </div>
    );
}

function SectionCard({
    title,
    note,
    children,
}: {
    title: string;
    note?: string;
    children: ReactNode;
}) {
    return (
        <div className={ORG_PORTAL_SECTION}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={ORG_PORTAL_BLOCK_TITLE}>{title}</h2>
                {note != null ? <span className={ORG_PORTAL_META}>{note}</span> : null}
            </div>
            {children}
        </div>
    );
}

function SatisfactionMonthsSection({ evolution }: { evolution: OrgEvolution }) {
    return (
        <section className={ORG_PORTAL_SECTION}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_MONTHS}</h2>
            <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_SERVICE_NOTE}</p>
            {seriesCanDraw(evolution.service_months, ORG_MONTHS_MIN_POINTS) ? (
                <OrgLineChart points={evolution.service_months} unit="score" />
            ) : (
                <p className={ORG_PORTAL_META}>
                    {seriesEmptyCopy(evolution.service_months, ORG_MONTHS_MIN_POINTS)}
                </p>
            )}
        </section>
    );
}

function MonthBars({ months }: { months: OrgPortfolio["months"] }) {
    if (months.length === 0) return null;
    const max = monthCensusBarMax(months);
    return (
        <div className="flex flex-col gap-2 border-t border-border/60 pt-3">
            {months.map((month) => (
                <div key={month.month} className="grid grid-cols-[8rem_1fr_1fr] items-center gap-2 text-xs sm:text-sm">
                    <span className="text-muted-foreground">{portfolioMonthLabel(month.month)}</span>
                    <BarSide count={month.left} max={max} tone="negative" align="end" />
                    <BarSide count={month.joined + month.reactivated} max={max} tone="positive" align="start" />
                </div>
            ))}
        </div>
    );
}

function BarSide({
    count,
    max,
    tone,
    align,
}: {
    count: number;
    max: number;
    tone: "positive" | "negative";
    align: "start" | "end";
}) {
    if (count === 0) return <span />;
    const label =
        tone === "positive"
            ? count === 1
                ? "1 alta"
                : `${count} altas`
            : count === 1
              ? "1 baja"
              : `${count} bajas`;
    const bar = (
        <NexiaProgressBar
            className="min-w-0 flex-1"
            value={orgBarSharePercent(count, max)}
            tone={tone === "positive" ? "success" : "destructive"}
            origin={align === "end" ? "end" : "start"}
            aria-label={label}
        />
    );
    const caption = <span className="shrink-0 tabular-nums text-muted-foreground">{label}</span>;
    return (
        <div className="flex min-w-0 items-center gap-2">
            {align === "end" ? (
                <>
                    {caption}
                    {bar}
                </>
            ) : (
                <>
                    {bar}
                    {caption}
                </>
            )}
        </div>
    );
}