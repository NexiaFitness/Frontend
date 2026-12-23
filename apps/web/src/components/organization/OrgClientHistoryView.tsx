/**
 * OrgClientHistoryView.tsx — Ficha de cliente del portal empresa (F5).
 * El archivo supera 400 líneas: son las secciones de una sola ficha. Volver de una baja
 * se confirma en ReactivateClientFlow, que monta la página.
 */

import React from "react";
import { Link } from "react-router-dom";
import type { OrgClientHistory } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals/NexiaPremiumConfirmModal";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { Alert } from "@/components/ui/feedback/Alert";
import { NexiaEmptyState } from "@/components/ui/feedback/NexiaEmptyState";
import {
    LEAVE_TITLE,
    PAUSE_ACTION,
    PAUSE_CONFIRM_BODY,
    PAUSE_LOADING,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    RESUME_CONFIRM_BODY,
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
    ORG_CLIENT_HISTORY_NEXT_TRAINING,
    ORG_CLIENT_HISTORY_NO_UPCOMING,
    orgClientHistorySessionStatus,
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
import { OrgClientHistorySection } from "./OrgClientHistorySection";
import { OrgClientAppointments } from "./OrgClientAppointments";
import { clientAppointmentsTitle, noTrainerBody, noTrainerTitle } from "./appointmentHandoverCopy";
import type { OrgClientAppointmentsState } from "@/hooks/organization/useOrgClientAppointments";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useMediaQuery } from "@/hooks/useMediaQuery";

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
    appointments: OrgClientAppointmentsState;
    today?: Date;
};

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
    appointments,
    today = new Date(),
}) => {
    const header = useOrgPortalPageHeader(
        history == null ? "Cliente" : personLabel(history.nombre, history.apellidos),
    );
    const [confirmPause, setConfirmPause] = React.useState(false);
    const isMd = useMediaQuery("(min-width: 768px)");
    const collapsible = !isMd;
    const [sectionOpen, setSectionOpen] = React.useState({
        company: true,
        appointments: true,
        weeks: false,
        ratings: false,
        upcoming: false,
    });
    const left = history?.service_status === "left";
    const paused = history?.service_status === "paused";
    const busy = servicePending != null;
    const alone = history != null && history.trainer_id == null && !left && !paused;
    const ahead = appointments.items.length;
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
                        {alone ? (
                            <Alert
                                variant="warning"
                                title={noTrainerTitle(personLabel(history.nombre, history.apellidos))}
                                description={
                                    appointments.reading || appointments.failed ? undefined : noTrainerBody(ahead)
                                }
                                action={
                                    <Button type="button" variant="ghost-primary" onClick={onAssign} disabled={busy}>
                                        {assignLabel}
                                    </Button>
                                }
                            />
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
                                    <dt className={ORG_CLIENT_HISTORY_META}>{ORG_CLIENT_HISTORY_NEXT_TRAINING}</dt>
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
                            id="org-client-appointments"
                            title={clientAppointmentsTitle(ahead)}
                            collapsible={collapsible}
                            open={sectionOpen.appointments}
                            onOpenChange={(open) =>
                                setSectionOpen((prev) => ({ ...prev, appointments: open }))
                            }
                        >
                            <OrgClientAppointments appointments={appointments} />
                        </OrgClientHistorySection>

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
                                                {orgClientHistorySessionStatus(session.status)}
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
                                        onClick={onReactivate}
                                        disabled={busy}
                                    >
                                        {REACTIVATE_TITLE}
                                    </Button>
                                ) : (
                                    <>
                                        {pauseToggle ? (
                                            <Button
                                                type="button"
                                                variant="ghost-primary"
                                                onClick={() => setConfirmPause(true)}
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
                                        {alone ? null : (
                                            <Button type="button" onClick={onAssign} disabled={busy}>
                                                {assignLabel}
                                            </Button>
                                        )}
                                    </>
                                )}
                            </div>
                        </section>
                    </>
                )}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={confirmPause}
                onClose={() => {
                    if (busy) return;
                    setConfirmPause(false);
                }}
                onConfirm={() => {
                    pauseToggle?.();
                    setConfirmPause(false);
                }}
                title={paused ? RESUME_ACTION : PAUSE_ACTION}
                confirmLabel={paused ? RESUME_ACTION : PAUSE_ACTION}
                confirmVariant="primary"
                description={paused ? RESUME_CONFIRM_BODY : PAUSE_CONFIRM_BODY}
            />
        </div>
    );
};
