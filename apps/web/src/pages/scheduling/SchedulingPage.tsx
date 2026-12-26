/**
 * SchedulingPage.tsx — Agenda del entrenador.
 * Contexto: /dashboard/scheduling. En móvil y tableta el mes elige el día; en escritorio el mes
 * es el mapa de ocupación y el día se lee en el panel. Crear siempre pasa por Nueva cita.
 * Notas de mantenimiento: las canceladas se listan y no cuentan como citas vivas.
 * @author Frontend Team
 * @since 9.3.0
 */

import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Alert, extractHttpStatus } from "@/components/ui/feedback";
import { Button } from "@/components/ui/buttons";
import {
    localMonthRange,
    useGetScheduledSessions,
    useUpcomingScheduledSession,
    getMutationErrorMessage,
} from "@nexia/shared";
import { appointmentsOfMonth, appointmentsOnDay } from "@nexia/shared/types/scheduling";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import {
    ScheduledSessionCalendar,
    UpcomingScheduledSessionCard,
    TrainerAvailabilitySection,
} from "@/components/scheduling";
import { ScheduledSessionSummarySheet } from "@/components/scheduling/ScheduledSessionSummarySheet";
import { TrainerAgendaDayPanel } from "@/components/scheduling/TrainerAgendaDayPanel";
import { TrainerAgendaMonthPicker } from "@/components/scheduling/TrainerAgendaMonthPicker";
import { TrainerAgendaSkeleton } from "@/components/scheduling/TrainerAgendaSkeleton";
import {
    TRAINER_AGENDA_ALERT,
    TRAINER_AGENDA_COPY,
    TRAINER_AGENDA_DESKTOP_GRID,
    TRAINER_AGENDA_HEADER,
    TRAINER_AGENDA_HEADER_CTA,
    TRAINER_AGENDA_PAGE,
    TRAINER_AGENDA_SIDE,
    TRAINER_AGENDA_STACK,
    TRAINER_AGENDA_SUBTITLE,
    TRAINER_AGENDA_TITLE,
    TRAINER_AGENDA_TITLE_WRAP,
    TRAINER_AGENDA_TOUCH,
    trainerAgendaShowsUpcoming,
} from "@/components/scheduling/trainerAgendaPresentation";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { useTrainerAgendaBoard } from "@/hooks/trainer/useTrainerAgendaBoard";

export const SchedulingPage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const {
        data: trainerProfile,
        isLoading: isLoadingProfile,
        isError: isErrorProfile,
        error: profileError,
        refetch: refetchProfile,
    } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });

    const trainerId = trainerProfile?.id ?? 0;
    const isLg = useIsLgViewport();
    const board = useTrainerAgendaBoard();

    const monthRange = useMemo(() => localMonthRange(board.currentMonth), [board.currentMonth]);

    const {
        sessions,
        isLoading: isLoadingSessions,
        isError: isErrorSessions,
        error: sessionsError,
        refetch: refetchSessions,
    } = useGetScheduledSessions({
        trainer_id: trainerId,
        start_date: monthRange.start_date,
        end_date: monthRange.end_date,
    });

    const {
        upcomingSession,
        isLoading: isLoadingUpcoming,
        isError: isErrorUpcoming,
        refetch: refetchUpcoming,
    } = useUpcomingScheduledSession({
        trainer_id: trainerId,
    });

    const monthSessions = useMemo(
        () => appointmentsOfMonth(sessions, board.monthKey),
        [sessions, board.monthKey],
    );
    const daySessions = useMemo(
        () => appointmentsOnDay(monthSessions, board.selectedDay),
        [monthSessions, board.selectedDay],
    );

    const openNew = (dayISO: string) => {
        navigate(`/dashboard/scheduling/new?date=${dayISO}`);
    };

    const handleSessionClick = (session: ScheduledSession) => {
        if (isLg) {
            navigate(`/dashboard/scheduling/${session.id}/edit`);
            return;
        }
        board.setSummarySession(session);
    };

    const handleEditSession = (session: ScheduledSession) => {
        board.setSummarySession(null);
        navigate(`/dashboard/scheduling/${session.id}/edit`);
    };

    const retryAgenda = () => {
        void refetchProfile();
        void refetchSessions();
        void refetchUpcoming();
    };

    const isLoading = isLoadingProfile || (trainerId > 0 && (isLoadingSessions || isLoadingUpcoming));
    const noProfile = isErrorProfile && extractHttpStatus(profileError) === 404;

    const upcoming = (
        <UpcomingScheduledSessionCard
            session={upcomingSession}
            isError={isErrorUpcoming}
            onSessionClick={upcomingSession ? () => handleSessionClick(upcomingSession) : undefined}
        />
    );

    const dayPanel = (
        <TrainerAgendaDayPanel
            dayISO={board.selectedDay}
            todayISO={board.todayISO}
            sessions={daySessions}
            onSessionClick={handleSessionClick}
            onScheduleDay={openNew}
        />
    );

    const availability = trainerId > 0 ? <TrainerAvailabilitySection trainerId={trainerId} /> : null;
    const showUpcoming = trainerAgendaShowsUpcoming(upcomingSession?.scheduled_date, board.selectedDay);

    return (
        <div className={TRAINER_AGENDA_PAGE}>
            <div className={TRAINER_AGENDA_HEADER}>
                <div className={TRAINER_AGENDA_TITLE_WRAP}>
                    <h1 className={TRAINER_AGENDA_TITLE}>{TRAINER_AGENDA_COPY.title}</h1>
                    <p className={TRAINER_AGENDA_SUBTITLE}>{TRAINER_AGENDA_COPY.subtitle}</p>
                </div>
                {trainerId > 0 ? (
                    <Button
                        type="button"
                        variant="primary"
                        className={TRAINER_AGENDA_HEADER_CTA}
                        onClick={() => openNew(board.selectedDay)}
                    >
                        {TRAINER_AGENDA_COPY.newAppointment}
                    </Button>
                ) : null}
            </div>

            {isLoading ? (
                <TrainerAgendaSkeleton />
            ) : isErrorProfile && !noProfile ? (
                <div className={TRAINER_AGENDA_ALERT}>
                    <Alert
                        variant="error"
                        action={
                            <Button type="button" variant="ghost-primary" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={retryAgenda}>
                                {TRAINER_AGENDA_COPY.retry}
                            </Button>
                        }
                    >
                        {getMutationErrorMessage(profileError) || TRAINER_AGENDA_COPY.profileError}
                    </Alert>
                </div>
            ) : noProfile || trainerId <= 0 ? (
                <Alert variant="error">{TRAINER_AGENDA_COPY.noProfile}</Alert>
            ) : isErrorSessions ? (
                <div className={TRAINER_AGENDA_STACK}>
                    <Alert
                        variant="error"
                        action={
                            <Button type="button" variant="ghost-primary" size="sm" className={TRAINER_AGENDA_TOUCH} onClick={retryAgenda}>
                                {TRAINER_AGENDA_COPY.retry}
                            </Button>
                        }
                    >
                        {getMutationErrorMessage(sessionsError) || TRAINER_AGENDA_COPY.loadError}
                    </Alert>
                    {availability}
                </div>
            ) : isLg ? (
                <div className={TRAINER_AGENDA_DESKTOP_GRID}>
                    <ScheduledSessionCalendar
                        sessions={monthSessions}
                        currentMonth={board.currentMonth}
                        selectedDay={board.selectedDay}
                        onMonthChange={board.changeMonth}
                        onSelectDay={board.selectDay}
                        onSessionClick={handleSessionClick}
                    />
                    <div className={TRAINER_AGENDA_SIDE}>
                        {dayPanel}
                        {showUpcoming ? upcoming : null}
                        {availability}
                    </div>
                </div>
            ) : (
                <div className={TRAINER_AGENDA_STACK}>
                    {dayPanel}
                    <TrainerAgendaMonthPicker
                        currentMonth={board.currentMonth}
                        selectedDay={board.selectedDay}
                        todayISO={board.todayISO}
                        sessions={monthSessions}
                        onMonthChange={board.changeMonth}
                        onSelectDay={board.selectDay}
                    />
                    {showUpcoming ? upcoming : null}
                    {availability}
                </div>
            )}

            <ScheduledSessionSummarySheet
                session={board.summarySession}
                onClose={() => board.setSummarySession(null)}
                onEdit={handleEditSession}
            />
        </div>
    );
};
