/**
 * TodaySessionsWidget.tsx — Hoy: el día del entrenador respecto a la hora actual.
 * Contexto: Inicio. Datos y fases en useTrainerToday; cada fila, en TodayRow.
 * Notas de mantenimiento: lo pendiente se ve entero; solo se pliega lo hecho. Bajo lg la cita
 * abre el resumen; en lg+ va a edición, como en Agenda. Si el check-in nunca llegó, el aviso
 * queda en la tarjeta: la fila no repite el error ni finge «Sin check-in».
 * @author Frontend Team
 * @since v6.2.0
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronDown } from "lucide-react";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import type { SessionOut } from "@nexia/shared/types/sessions";
import type { TrainerTodayItem } from "@nexia/shared/utils/trainerTodayItems";
import type { TrainerTodayEntry } from "@nexia/shared/utils/trainerTodayTimeline";
import { TrainerWellbeingCheckInBadgeView } from "@/components/trainer/wellbeing/TrainerWellbeingCheckInBadge";
import { ScheduledSessionSummarySheet } from "@/components/scheduling/ScheduledSessionSummarySheet";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { useTrainerToday, type TrainerToday } from "@/hooks/trainer/useTrainerToday";
import { cn } from "@/lib/utils";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME_COPY,
    TRAINER_HOME_DONE_TOGGLE,
    TRAINER_HOME_LIST,
    TRAINER_HOME_NOTE,
    TRAINER_HOME_NOTE_ROW,
    TRAINER_HOME_NOW,
    TRAINER_HOME_NOW_LINE,
    TRAINER_HOME_SKELETON_ROW,
} from "@/components/dashboard/trainer/trainerHomePresentation";
import { TrainerHomeCard, TrainerHomeError, TrainerHomeLink } from "./TrainerHomeCard";
import { TodayRow } from "./TodayRow";

function trainingSessionPath(session: SessionOut): string {
    return session.session_kind === "training"
        ? `/dashboard/session-programming/sessions/${session.id}`
        : `/dashboard/standalone-sessions/${session.id}`;
}

function itemKey(item: TrainerTodayItem): string {
    return item.kind === "appointment"
        ? `appointment-${item.appointment.id}`
        : `${item.session.session_kind}-${item.session.id}`;
}

function clientIdOf(item: TrainerTodayItem): number {
    return item.kind === "appointment" ? item.appointment.client_id : item.session.client_id;
}

function doneLabel(count: number): string {
    return count === 1 ? "1 completada" : `${count} completadas`;
}

function failureMessage(day: TrainerToday): string | null {
    if (day.sessionsFailed && day.appointmentsFailed) return TRAINER_HOME_COPY.todayError;
    if (day.sessionsFailed) return TRAINER_HOME_COPY.sessionsError;
    if (day.appointmentsFailed) return TRAINER_HOME_COPY.appointmentsError;
    if (day.checkIns.isError) return TRAINER_HOME_COPY.checkInsError;
    return null;
}

export const TodaySessionsWidget: React.FC = () => {
    const navigate = useNavigate();
    const isLg = useIsLgViewport();
    const day = useTrainerToday();
    const [doneOpen, setDoneOpen] = useState(false);
    const [summary, setSummary] = useState<ScheduledSession | null>(null);

    const editAppointment = (appointment: ScheduledSession) => {
        setSummary(null);
        navigate(`/dashboard/scheduling/${appointment.id}/edit`);
    };

    const openItem = (item: TrainerTodayItem) => {
        if (item.kind === "training") {
            navigate(trainingSessionPath(item.session));
            return;
        }
        if (isLg) {
            editAppointment(item.appointment);
            return;
        }
        setSummary(item.appointment);
    };

    const { done, overdue, upcoming, untimed } = day.timeline;
    const hasPending = overdue.length + upcoming.length + untimed.length > 0;
    const isBusy = upcoming.some(({ phase }) => phase === "current");
    const failure = failureMessage(day);

    const renderEntry = ({ item, phase, minutesUntil }: TrainerTodayEntry) => (
        <TodayRow
            key={itemKey(item)}
            item={item}
            phase={phase}
            minutesUntil={minutesUntil}
            isBusy={isBusy}
            client={day.clients.get(clientIdOf(item))}
            onOpen={() => openItem(item)}
        >
            {item.kind === "training" &&
            item.session.session_kind === "training" &&
            !day.checkIns.isError ? (
                <TrainerWellbeingCheckInBadgeView
                    checkIn={day.checkIns.byId.get(item.session.id) ?? null}
                    isLoading={day.checkIns.isLoading}
                    isError={false}
                    className="mt-1 w-fit"
                />
            ) : null}
        </TodayRow>
    );

    const renderDay = () => {
        if (day.isLoading) {
            return (
                <div aria-hidden>
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                </div>
            );
        }
        if (day.total === 0) {
            return failure ? null : (
                <div className={TRAINER_HOME_NOTE_ROW}>
                    <p>{TRAINER_DASHBOARD_COPY.noTodayItems}</p>
                    <TrainerHomeLink to="/dashboard/scheduling/new">
                        {TRAINER_DASHBOARD_COPY.newAppointment}
                    </TrainerHomeLink>
                </div>
            );
        }
        return (
            <>
                {done.length > 0 ? (
                    <button
                        type="button"
                        className={TRAINER_HOME_DONE_TOGGLE}
                        aria-expanded={doneOpen}
                        onClick={() => setDoneOpen((open) => !open)}
                    >
                        <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
                        <span className="flex-1">{doneLabel(done.length)}</span>
                        <ChevronDown
                            className={cn(
                                "size-4 shrink-0 transition-transform motion-reduce:transition-none",
                                doneOpen && "rotate-180",
                            )}
                            aria-hidden
                        />
                    </button>
                ) : null}
                {done.length > 0 && doneOpen ? (
                    <ul className={TRAINER_HOME_LIST}>
                        {done.map((item) => (
                            <TodayRow
                                key={itemKey(item)}
                                item={item}
                                phase="done"
                                client={day.clients.get(clientIdOf(item))}
                                onOpen={() => openItem(item)}
                            />
                        ))}
                    </ul>
                ) : null}
                {overdue.length > 0 ? <ul className={TRAINER_HOME_LIST}>{overdue.map(renderEntry)}</ul> : null}
                {overdue.length + upcoming.length > 0 ? (
                    <p className={TRAINER_HOME_NOW}>
                        {`${TRAINER_HOME_COPY.now} ${day.now.toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}`}
                        <span className={TRAINER_HOME_NOW_LINE} aria-hidden />
                    </p>
                ) : null}
                {upcoming.length + untimed.length > 0 ? (
                    <ul className={TRAINER_HOME_LIST}>{[...upcoming, ...untimed].map(renderEntry)}</ul>
                ) : null}
                {hasPending ? null : <p className={TRAINER_HOME_NOTE}>{TRAINER_HOME_COPY.nothingPending}</p>}
            </>
        );
    };

    return (
        <TrainerHomeCard
            title={TRAINER_DASHBOARD_COPY.todayTitle}
            count={day.total > 0 ? day.total : undefined}
            actions={
                <>
                    <TrainerHomeLink to="/dashboard/sessions">{TRAINER_HOME_COPY.sessions}</TrainerHomeLink>
                    <TrainerHomeLink to="/dashboard/scheduling">{TRAINER_HOME_COPY.agenda}</TrainerHomeLink>
                </>
            }
        >
            {failure ? <TrainerHomeError message={failure} onRetry={day.refetch} /> : null}
            {renderDay()}
            <ScheduledSessionSummarySheet
                session={summary}
                onClose={() => setSummary(null)}
                onEdit={editAppointment}
            />
        </TrainerHomeCard>
    );
};
