/**
 * SchedulingPage.tsx — Página principal de programación de sesiones agendadas
 *
 * Contexto:
 * - Vista consolidada para gestionar citas agendadas con clientes
 * - Layout: Calendario mensual (65%) + Sidebar (35%)
 * - Funcionalidades: Ver, crear, editar, eliminar sesiones agendadas
 * - Usa ScheduledSession (citas), NO TrainingSession (sesiones de entrenamiento)
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 */

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { PageTitle } from "@/components/dashboard/shared";
import { LoadingSpinner, Alert } from "@/components/ui/feedback";
import {
    localMonthRange,
    toLocalISO,
    useGetScheduledSessions,
    useUpcomingScheduledSession,
    getMutationErrorMessage,
} from "@nexia/shared";

import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import {
    ScheduledSessionCalendar,
    UpcomingScheduledSessionCard,
    TrainerAvailabilitySection,
} from "@/components/scheduling";
import { ScheduledSessionSummarySheet } from "@/components/scheduling/ScheduledSessionSummarySheet";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";

export const SchedulingPage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useSelector((state: RootState) => state.auth);
    const { data: trainerProfile, isLoading: isLoadingProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });

    const trainerId = trainerProfile?.id ?? 0;

    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [summarySession, setSummarySession] = useState<ScheduledSession | null>(null);
    const isLg = useIsLgViewport();

    // Calcular rango de fechas del mes actual
    const monthRange = useMemo(() => localMonthRange(currentMonth), [currentMonth]);

    // Obtener sesiones del mes actual
    const {
        sessions,
        isLoading: isLoadingSessions,
        isError: isErrorSessions,
        error: sessionsError,
    } = useGetScheduledSessions({
        trainer_id: trainerId,
        start_date: monthRange.start_date,
        end_date: monthRange.end_date,
    });

    // Obtener próxima sesión
    const {
        upcomingSession,
        isLoading: isLoadingUpcoming,
        isError: isErrorUpcoming,
    } = useUpcomingScheduledSession({
        trainer_id: trainerId,
    });

    const handleDateClick = (date: Date) => {
        navigate(`/dashboard/scheduling/new?date=${toLocalISO(date)}`);
    };

    const handleSessionClick = (session: ScheduledSession) => {
        if (isLg) {
            navigate(`/dashboard/scheduling/${session.id}/edit`);
            return;
        }
        setSummarySession(session);
    };

    const handleEditSession = (session: ScheduledSession) => {
        setSummarySession(null);
        navigate(`/dashboard/scheduling/${session.id}/edit`);
    };

    const handleMonthChange = (date: Date) => {
        setCurrentMonth(date);
    };

    // Sin la ficha no se han pedido las citas: aún no se puede decir que no haya.
    const isLoading = isLoadingProfile || isLoadingSessions || isLoadingUpcoming;

    return (
        <>
            <PageTitle
                title="Agenda"
                subtitle="Gestiona tus citas y disponibilidad"
                className="mb-6"
            />

                <div className="px-4 lg:px-8 pb-12 lg:pb-20">
                    {isLoading ? (
                        <div className="flex items-center justify-center min-h-[400px]">
                            <LoadingSpinner size="lg" />
                        </div>
                    ) : isErrorSessions ? (
                        <div className="p-6">
                            <Alert variant="error">
                                {getMutationErrorMessage(sessionsError)}
                            </Alert>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Columna Izquierda: Calendario (2 de 3 columnas en desktop) */}
                            <div className="lg:col-span-2">
                                <ScheduledSessionCalendar
                                    sessions={sessions}
                                    currentMonth={currentMonth}
                                    onMonthChange={handleMonthChange}
                                    onDateClick={handleDateClick}
                                    onSessionClick={handleSessionClick}
                                />
                            </div>

                            {/* Columna Derecha: Sidebar (1 de 3 columnas) */}
                            <div className="space-y-6">
                                {/* Mi Disponibilidad */}
                                {trainerId > 0 && (
                                    <TrainerAvailabilitySection trainerId={trainerId} />
                                )}

                                {/* Próxima Sesión */}
                                <UpcomingScheduledSessionCard
                                    session={upcomingSession}
                                    isError={isErrorUpcoming}
                                    onSessionClick={upcomingSession ? () => handleSessionClick(upcomingSession) : undefined}
                                />


                            </div>
                        </div>
                    )}
                </div>
            <ScheduledSessionSummarySheet
                session={summarySession}
                onClose={() => setSummarySession(null)}
                onEdit={handleEditSession}
            />
        </>
    );
};

