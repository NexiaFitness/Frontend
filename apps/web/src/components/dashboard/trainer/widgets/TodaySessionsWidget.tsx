/**
 * TodaySessionsWidget — El día del entrenador: sesiones de entrenamiento y citas.
 * QA-10 / G7: sesiones desde GET /sessions. Las citas salen de GET /scheduling/sessions.
 * Contexto: Inicio. Bajo lg la cita abre el resumen; en lg+ va a edición, como Agenda.
 */

import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import { useGetSessionsQuery } from "@nexia/shared/api/sessionsApi";
import { useGetTrainerClientsQuery } from "@nexia/shared/api/clientsApi";
import { useGetScheduledSessions, mergeTrainerTodayItems } from "@nexia/shared";
import { useSelector } from "react-redux";
import type { RootState } from "@nexia/shared/store";
import type { SessionOut } from "@nexia/shared/types/sessions";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import {
    appointmentClientLabel,
    scheduledSessionTypeLabel,
} from "@nexia/shared/types/scheduling";
import { formatLocalDateOnly } from "@nexia/shared/training/activePeriodBlock";
import { ArrowUpRight } from "lucide-react";
import { ClientAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/buttons";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import { TrainerWellbeingCheckInBadgeView } from "@/components/trainer/wellbeing/TrainerWellbeingCheckInBadge";
import {
    useGetWellbeingCheckInsBySessionsQuery,
    wellbeingBySessionId,
} from "@nexia/shared/api/wellbeingCheckInApi";
import { ScheduledSessionSummarySheet } from "@/components/scheduling/ScheduledSessionSummarySheet";
import {
    scheduledSessionHour,
    scheduledSessionStatus,
} from "@/components/scheduling/scheduledSessionPresentation";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import {
    TRAINER_DASHBOARD_COPY,
    TRAINER_DASHBOARD_COUNT_BADGE,
    TRAINER_DASHBOARD_EMPTY_TITLE,
    TRAINER_DASHBOARD_LINK,
    TRAINER_DASHBOARD_LIST,
    TRAINER_DASHBOARD_LIST_ITEM,
    TRAINER_DASHBOARD_LIST_ITEM_NAME,
    TRAINER_DASHBOARD_LIST_ITEM_TIME,
    TRAINER_DASHBOARD_LOADING_BLOCK,
    TRAINER_DASHBOARD_PRIMARY_CTA,
    TRAINER_DASHBOARD_SESSION_STATUS_BADGE,
    TRAINER_DASHBOARD_TYPE_CHIP,
    TRAINER_DASHBOARD_WIDGET,
    TRAINER_DASHBOARD_WIDGET_HEADER,
    TRAINER_DASHBOARD_WIDGET_TITLE,
    TRAINER_DASHBOARD_WIDGET_TITLE_ROW,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";
import { buildTodayWellbeingQueryOptions } from "@/components/dashboard/trainer/trainerHomeLiveQuery";

const SESSION_STATUS_LABEL: Record<string, string> = {
    planned: "Planificada",
    completed: "Completada",
    cancelled: "Cancelada",
};

const SESSION_KIND_LABEL: Record<string, string> = {
    training: "Programa",
    standalone: "Fuera del plan",
};

function formatSessionTime(session: SessionOut): string {
    if (session.session_time) {
        return session.session_time.slice(0, 5);
    }
    return "—";
}

function formatSessionDurationMeta(session: SessionOut): string | null {
    if (session.session_time || session.planned_duration == null) return null;
    return `${session.planned_duration} min`;
}

function getTrainingSessionDetailUrl(s: SessionOut): string {
    return s.session_kind === "training"
        ? `/dashboard/session-programming/sessions/${s.id}`
        : `/dashboard/standalone-sessions/${s.id}`;
}

export const TodaySessionsWidget: React.FC = () => {
    const navigate = useNavigate();
    const isLg = useIsLgViewport();
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const { data: trainerProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !isAuthenticated,
    });
    const [summarySession, setSummarySession] = useState<ScheduledSession | null>(null);

    const today = formatLocalDateOnly(new Date());
    const trainerId = trainerProfile?.id ?? 0;
    const { data: sessionsResponse, isLoading: sessionsLoading } = useGetSessionsQuery(
        {
            trainerId,
            dateFrom: today,
            dateTo: today,
            limit: 20,
            orderBy: "session_date",
            order: "asc",
        },
        { skip: !trainerProfile?.id },
    );

    const {
        sessions: appointments,
        isLoading: appointmentsLoading,
    } = useGetScheduledSessions({
        trainer_id: trainerId,
        start_date: today,
        end_date: today,
    });

    const { data: clientsData } = useGetTrainerClientsQuery(
        { trainerId, page: 1, per_page: 50 },
        { skip: !trainerProfile?.id },
    );

    const clientMap = useMemo(() => {
        const map = new Map<number, { nombre: string; apellidos: string }>();
        (clientsData?.items || []).forEach((c) => {
            map.set(c.id, { nombre: c.nombre, apellidos: c.apellidos });
        });
        return map;
    }, [clientsData]);

    const getClientName = (session: SessionOut) => {
        if (session.client_name?.trim()) return session.client_name.trim();
        const c = clientMap.get(session.client_id);
        return c ? `${c.nombre} ${c.apellidos}`.trim() : `Cliente #${session.client_id}`;
    };

    const todayItems = useMemo(
        () => mergeTrainerTodayItems(sessionsResponse?.items ?? [], appointments),
        [sessionsResponse?.items, appointments],
    );
    const trainingSessionIds = useMemo(
        () =>
            todayItems
                .filter((item) => item.kind === "training" && item.session.session_kind === "training")
                .map((item) => (item.kind === "training" ? item.session.id : 0))
                .filter((id) => id > 0),
        [todayItems],
    );
    const {
        data: wellbeingBatch,
        isLoading: wellbeingLoading,
        isError: wellbeingError,
    } = useGetWellbeingCheckInsBySessionsQuery(
        trainingSessionIds,
        buildTodayWellbeingQueryOptions(trainingSessionIds),
    );
    const wellbeingById = useMemo(
        () => wellbeingBySessionId(wellbeingBatch?.items),
        [wellbeingBatch?.items],
    );

    const handleAppointmentClick = (session: ScheduledSession) => {
        if (isLg) {
            navigate(`/dashboard/scheduling/${session.id}/edit`);
            return;
        }
        setSummarySession(session);
    };

    const handleEditAppointment = (session: ScheduledSession) => {
        setSummarySession(null);
        navigate(`/dashboard/scheduling/${session.id}/edit`);
    };

    if (sessionsLoading || appointmentsLoading) {
        return (
            <section className={TRAINER_DASHBOARD_WIDGET}>
                <NexiaGlassAccentRim />
                <div className={TRAINER_DASHBOARD_LOADING_BLOCK} />
            </section>
        );
    }

    return (
        <section className={TRAINER_DASHBOARD_WIDGET}>
            <NexiaGlassAccentRim />
            <div className={TRAINER_DASHBOARD_WIDGET_HEADER}>
                <div className={TRAINER_DASHBOARD_WIDGET_TITLE_ROW}>
                    <h2 className={TRAINER_DASHBOARD_WIDGET_TITLE}>{TRAINER_DASHBOARD_COPY.todayTitle}</h2>
                    <span className={TRAINER_DASHBOARD_COUNT_BADGE}>{todayItems.length}</span>
                </div>
            </div>

            {todayItems.length === 0 ? (
                <div className="py-6 text-center">
                    <p className={TRAINER_DASHBOARD_EMPTY_TITLE}>{TRAINER_DASHBOARD_COPY.noTodayItems}</p>
                    <Button
                        variant="primary"
                        size="sm"
                        className={TRAINER_DASHBOARD_PRIMARY_CTA}
                        onClick={() => navigate("/dashboard/sessions")}
                    >
                        {TRAINER_DASHBOARD_COPY.viewAllSessions}
                    </Button>
                </div>
            ) : (
                <>
                    <div className={TRAINER_DASHBOARD_LIST}>
                        {todayItems.map((item) => {
                            if (item.kind === "appointment") {
                                const appointment = item.appointment;
                                const client = clientMap.get(appointment.client_id);
                                const status = scheduledSessionStatus(appointment.status);
                                return (
                                    <button
                                        key={`appointment-${appointment.id}`}
                                        type="button"
                                        className={cn(TRAINER_DASHBOARD_LIST_ITEM, "items-start")}
                                        onClick={() => handleAppointmentClick(appointment)}
                                    >
                                        <span className={TRAINER_DASHBOARD_LIST_ITEM_TIME}>
                                            {scheduledSessionHour(appointment)}
                                        </span>
                                        <ClientAvatar
                                            clientId={appointment.client_id}
                                            nombre={client?.nombre}
                                            apellidos={client?.apellidos}
                                            size="sm"
                                            className="h-8 w-8 shrink-0"
                                        />
                                        <div className="min-w-0 flex-1 text-left">
                                            <p className={TRAINER_DASHBOARD_LIST_ITEM_NAME}>
                                                {appointmentClientLabel(appointment)}
                                            </p>
                                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                <span className={TRAINER_DASHBOARD_TYPE_CHIP}>
                                                    {scheduledSessionTypeLabel(appointment.session_type)}
                                                </span>
                                                <span className={cn("shrink-0", status.tag)}>
                                                    {status.label}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            }

                            const session = item.session;
                            const client = clientMap.get(session.client_id);
                            return (
                                <button
                                    key={`${session.session_kind}-${session.id}`}
                                    type="button"
                                    className={cn(TRAINER_DASHBOARD_LIST_ITEM, "items-start")}
                                    onClick={() => navigate(getTrainingSessionDetailUrl(session))}
                                >
                                    <span className={TRAINER_DASHBOARD_LIST_ITEM_TIME}>
                                        {formatSessionTime(session)}
                                    </span>
                                    <ClientAvatar
                                        clientId={session.client_id}
                                        nombre={client?.nombre}
                                        apellidos={client?.apellidos}
                                        size="sm"
                                        className="h-8 w-8 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1 text-left">
                                        <p className={TRAINER_DASHBOARD_LIST_ITEM_NAME}>
                                            {getClientName(session)}
                                        </p>
                                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                            <span className={TRAINER_DASHBOARD_TYPE_CHIP}>
                                                {SESSION_KIND_LABEL[session.session_kind] ?? session.session_type}
                                            </span>
                                            {formatSessionDurationMeta(session) ? (
                                                <span className={TRAINER_DASHBOARD_TYPE_CHIP}>
                                                    {formatSessionDurationMeta(session)}
                                                </span>
                                            ) : null}
                                            <span
                                                className={cn(
                                                    "shrink-0",
                                                    TRAINER_DASHBOARD_SESSION_STATUS_BADGE[
                                                        session.status as keyof typeof TRAINER_DASHBOARD_SESSION_STATUS_BADGE
                                                    ] ?? TRAINER_DASHBOARD_SESSION_STATUS_BADGE.planned,
                                                )}
                                            >
                                                {SESSION_STATUS_LABEL[session.status] ?? session.status}
                                            </span>
                                        </div>
                                        {session.session_kind === "training" ? (
                                            <TrainerWellbeingCheckInBadgeView
                                                checkIn={wellbeingById.get(session.id) ?? null}
                                                isLoading={wellbeingLoading}
                                                isError={wellbeingError}
                                                className="mt-1"
                                            />
                                        ) : null}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard/sessions")}
                            className={TRAINER_DASHBOARD_LINK}
                        >
                            {TRAINER_DASHBOARD_COPY.viewAllSessions}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard/scheduling")}
                            className={TRAINER_DASHBOARD_LINK}
                        >
                            {TRAINER_DASHBOARD_COPY.viewAgenda}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </button>
                    </div>
                </>
            )}

            <ScheduledSessionSummarySheet
                session={summarySession}
                onClose={() => setSummarySession(null)}
                onEdit={handleEditAppointment}
            />
        </section>
    );
};
