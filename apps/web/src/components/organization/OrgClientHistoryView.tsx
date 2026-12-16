/**
 * OrgClientHistoryView.tsx — Ficha de cliente del portal empresa (F5).
 */

import React from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { OrgClientHistory } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { Alert } from "@/components/ui/feedback/Alert";
import { NexiaEmptyState } from "@/components/ui/feedback/NexiaEmptyState";
import {
    LEAVE_TITLE,
    PAUSE_ACTION,
    PAUSE_LOADING,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    RESUME_LOADING,
    SERVICE_LABEL,
    SERVICE_PAUSED_LABEL,
    SERVICE_ZONE_TITLE,
    pausedBody,
} from "@/components/clients/clientLeavePresentation";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    adherenceLabel,
    lastSessionLabel,
    nextSessionLabel,
    personLabel,
} from "./orgSupervisionCopy";
import {
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NEXT_SESSION,
    ORG_COLUMN_TRAINER,
    ORG_NO_TRAINER,
    ORG_PORTAL_SECTION,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";
import {
    ORG_CLIENT_HISTORY_BACK,
    ORG_CLIENT_HISTORY_ERROR,
    ORG_CLIENT_HISTORY_FIRST_SESSION,
    ORG_CLIENT_HISTORY_FOLLOWED,
    ORG_CLIENT_HISTORY_MISSING,
    ORG_CLIENT_HISTORY_META,
    ORG_CLIENT_HISTORY_NOT_FOLLOWED,
    ORG_CLIENT_HISTORY_NO_UPCOMING,
    ORG_CLIENT_HISTORY_RATINGS,
    ORG_CLIENT_HISTORY_SECTION_TITLE,
    ORG_CLIENT_HISTORY_SINCE,
    ORG_CLIENT_HISTORY_TIMELINE,
    ORG_CLIENT_HISTORY_UPCOMING,
    ORG_CLIENT_HISTORY_UPCOMING_HINT,
    ORG_CLIENT_HISTORY_WEEKS,
    ORG_CLIENT_HISTORY_WEEKS_HINT,
    ORG_CLIENT_HISTORY_WITH_COMPANY,
} from "./orgClientHistoryPresentation";
import {
    orgClientHistoryEventDate,
    orgClientHistoryEventDetail,
    orgClientHistoryEventLabel,
} from "./orgClientHistoryCopy";
import { OrgClientComplianceWeeks } from "./OrgClientComplianceWeeks";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useIsMdViewport } from "@/hooks/useIsMdViewport";

export type OrgClientHistoryViewProps = {
    history: OrgClientHistory | null;
    status: OrgQueryStatus;
    error: unknown;
    backHref: string;
    showSite: boolean;
    onRetry: () => void;
    assignLabel: "Asignar" | "Reasignar";
    onAssign: () => void;
    onLeave?: () => void;
    onReactivate?: () => void;
    onPause?: () => void;
    onResume?: () => void;
    servicePending?: ServiceAction | null;
    serviceError?: string | null;
    today?: Date;
};

function OrgClientHistorySection({
    id,
    title,
    open,
    onOpenChange,
    summary,
    children,
    collapsible,
}: {
    id: string;
    title: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    summary?: string;
    children: React.ReactNode;
    collapsible: boolean;
}) {
    const titleId = `${id}-title`;
    const bodyId = `${id}-body`;
    const expanded = !collapsible || open;

    return (
        <section className={ORG_PORTAL_SECTION} aria-labelledby={titleId}>
            {collapsible ? (
                <button
                    type="button"
                    className="flex min-h-touch w-full items-center gap-2 text-left"
                    aria-expanded={open}
                    aria-controls={bodyId}
                    onClick={() => onOpenChange(!open)}
                >
                    <h2 id={titleId} className={ORG_CLIENT_HISTORY_SECTION_TITLE}>
                        {title}
                    </h2>
                    {summary && !open ? (
                        <span className={cn(ORG_CLIENT_HISTORY_META, "min-w-0 flex-1 truncate")}>
                            {summary}
                        </span>
                    ) : null}
                    <ChevronDown
                        aria-hidden="true"
                        className={cn(
                            "ml-auto size-4 shrink-0 text-muted-foreground motion-reduce:transition-none motion-safe:transition-transform motion-safe:duration-200",
                            open && "rotate-180",
                        )}
                    />
                </button>
            ) : (
                <h2 id={titleId} className={ORG_CLIENT_HISTORY_SECTION_TITLE}>
                    {title}
                </h2>
            )}
            {expanded ? (
                <div id={bodyId} className={collapsible ? "mt-3" : undefined}>
                    {children}
                </div>
            ) : null}
        </section>
    );
}

function pauseToggleLabel(paused: boolean, pending: ServiceAction | null): string {
    if (pending === "pause") return PAUSE_LOADING;
    if (pending === "resume") return RESUME_LOADING;
    return paused ? RESUME_ACTION : PAUSE_ACTION;
}

export const OrgClientHistoryView: React.FC<OrgClientHistoryViewProps> = ({
    history,
    status,
    error: _error,
    backHref,
    showSite,
    onRetry,
    assignLabel,
    onAssign,
    onLeave,
    onReactivate,
    onPause,
    onResume,
    servicePending = null,
    serviceError = null,
    today = new Date(),
}) => {
    const header = useOrgPortalPageHeader(
        history == null ? "Cliente" : personLabel(history.nombre, history.apellidos),
    );
    const [confirmBack, setConfirmBack] = React.useState(false);
    const isMd = useIsMdViewport();
    const collapsible = !isMd;
    const [sectionOpen, setSectionOpen] = React.useState({
        company: true,
        weeks: false,
        ratings: false,
        upcoming: false,
    });
    const left = history?.service_status === "left";
    const paused = history?.service_status === "paused";
    const busy = servicePending != null;
    const pauseToggle = paused ? onResume : onPause;

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgPortalHeader
                    eyebrow={header.eyebrow}
                    title={header.title}
                    subtitle={header.subtitle}
                    action={
                        <Link
                            to={backHref}
                            className="text-sm font-medium text-primary underline-offset-2 hover:underline"
                        >
                            {ORG_CLIENT_HISTORY_BACK}
                        </Link>
                    }
                />
                {status === "loading" ? (
                    <div className="flex justify-center py-16">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : status === "error" ? (
                    <Alert variant="error">
                        {ORG_CLIENT_HISTORY_ERROR}
                        <Button type="button" variant="ghost" className="ml-2" onClick={onRetry}>
                            Reintentar
                        </Button>
                    </Alert>
                ) : history == null ? (
                    <NexiaEmptyState title={ORG_CLIENT_HISTORY_MISSING} />
                ) : (
                    <>
                        {!isMd && paused ? (
                            <Alert
                                variant="warning"
                                className="md:hidden"
                                title={SERVICE_PAUSED_LABEL}
                                description={pausedBody(history.trainer_id != null)}
                            />
                        ) : null}
                        {!isMd && serviceError ? (
                            <Alert variant="error" className="md:hidden" description={serviceError} />
                        ) : null}
                        <section className={ORG_PORTAL_SECTION}>
                            <h2 className={ORG_CLIENT_HISTORY_SECTION_TITLE}>{ORG_COLUMN_ADHERENCE}</h2>
                            <p className="mt-2 text-lg font-medium">
                                {adherenceLabel(
                                    history.adherence_status,
                                    history.adherence_completed,
                                    history.adherence_due,
                                    history.adherence_ratio,
                                )}
                            </p>
                            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className={ORG_CLIENT_HISTORY_META}>{ORG_COLUMN_TRAINER}</dt>
                                    <dd>
                                        {history.trainer_id == null
                                            ? ORG_NO_TRAINER
                                            : personLabel(
                                                  history.trainer_nombre ?? "",
                                                  history.trainer_apellidos ?? "",
                                              )}
                                    </dd>
                                </div>
                                {showSite && history.home_gym_name ? (
                                    <div>
                                        <dt className={ORG_CLIENT_HISTORY_META}>Centro</dt>
                                        <dd>{history.home_gym_name}</dd>
                                    </div>
                                ) : null}
                                <div>
                                    <dt className={ORG_CLIENT_HISTORY_META}>{ORG_COLUMN_LAST_SESSION}</dt>
                                    <dd>{lastSessionLabel(history.last_completed_on, today)}</dd>
                                </div>
                                <div>
                                    <dt className={ORG_CLIENT_HISTORY_META}>{ORG_COLUMN_NEXT_SESSION}</dt>
                                    <dd>{nextSessionLabel(history.next_session_on, today)}</dd>
                                </div>
                                {paused && isMd ? (
                                    <div className="sm:col-span-2">
                                        <dt className={ORG_CLIENT_HISTORY_META}>{SERVICE_LABEL}</dt>
                                        <dd className="font-medium">{SERVICE_PAUSED_LABEL}</dd>
                                        <dd className={ORG_CLIENT_HISTORY_META}>
                                            {pausedBody(history.trainer_id != null)}
                                        </dd>
                                    </div>
                                ) : null}
                            </dl>
                        </section>

                        <OrgClientHistorySection
                            id="org-client-company"
                            title={ORG_CLIENT_HISTORY_WITH_COMPANY}
                            collapsible={collapsible}
                            open={sectionOpen.company}
                            onOpenChange={(open) =>
                                setSectionOpen((prev) => ({ ...prev, company: open }))
                            }
                            summary={
                                history.with_company_since
                                    ? orgClientHistoryEventDate(history.with_company_since)
                                    : undefined
                            }
                        >
                            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_SINCE}</dt>
                                    <dd>
                                        {history.with_company_since
                                            ? orgClientHistoryEventDate(history.with_company_since)
                                            : "—"}
                                    </dd>
                                </div>
                                <div>
                                    <dt className={ORG_CLIENT_HISTORY_META}>
                                        {ORG_CLIENT_HISTORY_FIRST_SESSION}
                                    </dt>
                                    <dd>
                                        {history.first_session_on
                                            ? orgClientHistoryEventDate(history.first_session_on)
                                            : "—"}
                                    </dd>
                                </div>
                            </dl>
                            {history.events.length > 0 ? (
                                <ol className="mt-4 space-y-3 border-t border-border/60 pt-4 text-sm">
                                    {history.events.map((event) => {
                                        const detail = orgClientHistoryEventDetail(event);
                                        return (
                                            <li
                                                key={`${event.occurred_at}-${event.event_type}`}
                                                className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between"
                                            >
                                                <span className="font-medium">
                                                    {orgClientHistoryEventLabel(event.event_type)}
                                                    {detail.length > 0 ? ` · ${detail}` : ""}
                                                </span>
                                                <span className={ORG_CLIENT_HISTORY_META}>
                                                    {orgClientHistoryEventDate(event.occurred_at)}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            ) : (
                                <p className={`mt-4 ${ORG_CLIENT_HISTORY_META}`}>
                                    {ORG_CLIENT_HISTORY_TIMELINE}: sin hechos registrados.
                                </p>
                            )}
                        </OrgClientHistorySection>

                        <OrgClientHistorySection
                            id="org-client-weeks"
                            title={ORG_CLIENT_HISTORY_WEEKS}
                            collapsible={collapsible}
                            open={sectionOpen.weeks}
                            onOpenChange={(open) =>
                                setSectionOpen((prev) => ({ ...prev, weeks: open }))
                            }
                            summary={`${history.compliance_weeks.length} semanas`}
                        >
                            <p className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_WEEKS_HINT}</p>
                            <div className="mt-4">
                                <OrgClientComplianceWeeks weeks={history.compliance_weeks} />
                            </div>
                        </OrgClientHistorySection>

                        <OrgClientHistorySection
                            id="org-client-ratings"
                            title={ORG_CLIENT_HISTORY_RATINGS}
                            collapsible={collapsible}
                            open={sectionOpen.ratings}
                            onOpenChange={(open) =>
                                setSectionOpen((prev) => ({ ...prev, ratings: open }))
                            }
                            summary={`${history.ratings.length} valoraciones`}
                        >
                            {history.ratings.length === 0 ? (
                                <p className={`mt-2 ${ORG_CLIENT_HISTORY_META}`}>Sin valoraciones.</p>
                            ) : (
                                <ul className="mt-3 space-y-2 text-sm">
                                    {history.ratings.map((row) => (
                                        <li
                                            key={`${row.rated_on}-${row.rating}`}
                                            className="flex items-baseline justify-between gap-2"
                                        >
                                            <span>
                                                {row.rating} / 5 ·{" "}
                                                {orgClientHistoryEventDate(row.rated_on)}
                                            </span>
                                            <span className={ORG_CLIENT_HISTORY_META}>
                                                {row.followed_up
                                                    ? ORG_CLIENT_HISTORY_FOLLOWED
                                                    : ORG_CLIENT_HISTORY_NOT_FOLLOWED}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </OrgClientHistorySection>

                        <OrgClientHistorySection
                            id="org-client-upcoming"
                            title={ORG_CLIENT_HISTORY_UPCOMING}
                            collapsible={collapsible}
                            open={sectionOpen.upcoming}
                            onOpenChange={(open) =>
                                setSectionOpen((prev) => ({ ...prev, upcoming: open }))
                            }
                            summary={`${history.upcoming_sessions.length} sesiones`}
                        >
                            <p className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_UPCOMING_HINT}</p>
                            {history.upcoming_sessions.length === 0 ? (
                                <p className={`mt-3 ${ORG_CLIENT_HISTORY_META}`}>
                                    {ORG_CLIENT_HISTORY_NO_UPCOMING}
                                </p>
                            ) : (
                                <ul className="mt-3 space-y-2 text-sm">
                                    {history.upcoming_sessions.map((session) => (
                                        <li
                                            key={`${session.session_on}-${session.kind}`}
                                            className="flex justify-between gap-2"
                                        >
                                            <span>
                                                {orgClientHistoryEventDate(session.session_on)} ·{" "}
                                                {session.kind === "training" ? "Entreno" : "Sesión"}
                                            </span>
                                            <span className={ORG_CLIENT_HISTORY_META}>
                                                {session.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </OrgClientHistorySection>

                        <section className={ORG_PORTAL_SECTION}>
                            <h2 className={ORG_CLIENT_HISTORY_SECTION_TITLE}>{SERVICE_ZONE_TITLE}</h2>
                            {serviceError && isMd ? (
                                <p role="alert" className="mt-2 text-sm text-destructive">
                                    {serviceError}
                                </p>
                            ) : null}
                            <div className="mt-4 flex flex-wrap gap-2">
                                {left ? (
                                    <Button
                                        type="button"
                                        onClick={() => setConfirmBack(true)}
                                        disabled={busy}
                                        isLoading={servicePending === "reactivate"}
                                    >
                                        {REACTIVATE_TITLE}
                                    </Button>
                                ) : (
                                    <>
                                        {pauseToggle ? (
                                            <Button
                                                type="button"
                                                variant="ghost-primary"
                                                onClick={pauseToggle}
                                                disabled={busy}
                                                isLoading={
                                                    servicePending === "pause" ||
                                                    servicePending === "resume"
                                                }
                                            >
                                                {pauseToggleLabel(paused, servicePending)}
                                            </Button>
                                        ) : null}
                                        {onLeave ? (
                                            <Button
                                                type="button"
                                                variant="danger"
                                                onClick={onLeave}
                                                disabled={busy}
                                            >
                                                {LEAVE_TITLE}
                                            </Button>
                                        ) : null}
                                        <Button type="button" onClick={onAssign} disabled={busy}>
                                            {assignLabel}
                                        </Button>
                                    </>
                                )}
                            </div>
                        </section>
                    </>
                )}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={confirmBack}
                onClose={() => setConfirmBack(false)}
                onConfirm={() => {
                    setConfirmBack(false);
                    onReactivate?.();
                }}
                title={REACTIVATE_TITLE}
                confirmLabel={REACTIVATE_TITLE}
                description={REACTIVATE_BODY}
            />
        </div>
    );
};