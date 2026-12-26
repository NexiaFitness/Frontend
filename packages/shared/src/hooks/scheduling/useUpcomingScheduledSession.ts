/**
 * useUpcomingScheduledSession.ts — Hook para obtener próxima sesión agendada
 *
 * Contexto:
 * - Obtiene la próxima cita por hacer (ni cancelada ni completada)
 * - La hora la marca useCurrentTime: con la pantalla abierta, al pasar la hora deja de ser la próxima
 * - Ordena por fecha/hora ascendente
 *
 * Uso:
 * ```tsx
 * const { upcomingSession, isLoading, error } = useUpcomingScheduledSession({
 *   trainer_id: 1
 * });
 * ```
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 */

import { useMemo } from "react";
import { useGetScheduledSessionsQuery } from "../../api/schedulingApi";
import type { ScheduledSession } from "../../types/scheduling";
import { findUpcomingAppointment } from "../../utils/scheduling/upcomingAppointment";
import { toLocalISO } from "../../utils/periodBlockOverlap";
import { useCurrentTime } from "./useCurrentTime";

interface UseUpcomingScheduledSessionParams {
    trainer_id?: number | null;
    client_id?: number | null;
}

interface UseUpcomingScheduledSessionResult {
    upcomingSession: ScheduledSession | null;
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => void;
}

export const useUpcomingScheduledSession = (
    params?: UseUpcomingScheduledSessionParams
): UseUpcomingScheduledSessionResult => {
    const now = useCurrentTime();
    const today = toLocalISO(now);

    const {
        data: sessions = [],
        isLoading,
        isError,
        error,
        refetch,
    } = useGetScheduledSessionsQuery(
        {
            trainer_id: params?.trainer_id ?? null,
            client_id: params?.client_id ?? null,
            start_date: today,
            skip: 0,
            limit: 100,
        },
        {
            skip: !params?.trainer_id && !params?.client_id,
        }
    );

    const upcomingSession = useMemo(
        () => findUpcomingAppointment(sessions, now),
        [sessions, now],
    );

    return {
        upcomingSession,
        isLoading,
        isError,
        error,
        refetch,
    };
};
