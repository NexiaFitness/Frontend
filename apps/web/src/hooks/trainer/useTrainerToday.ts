/**
 * useTrainerToday.ts — El día del entrenador: sesiones, citas y check-ins, colocados por hora.
 * Contexto: tarjeta Hoy del Inicio. Las reglas de orden y de fase viven en @nexia/shared.
 * Notas de mantenimiento: sesiones (GET /sessions) y citas (GET /scheduling/sessions) fallan por
 * separado; si falta una se dice cuál, porque un día a medias no puede parecer un día entero.
 * Un sondeo de check-ins fallido no borra el último dato: el error solo cuenta si nunca llegó.
 * @author Frontend Team
 * @since 2026-12-26
 */

import { useMemo } from "react";
import { mergeTrainerTodayItems, useGetScheduledSessions } from "@nexia/shared";
import { useGetSessionsQuery } from "@nexia/shared/api/sessionsApi";
import {
    useGetWellbeingCheckInsBySessionsQuery,
    wellbeingBySessionId,
} from "@nexia/shared/api/wellbeingCheckInApi";
import { formatLocalDateOnly } from "@nexia/shared/training/activePeriodBlock";
import {
    buildTrainerTodayTimeline,
    type TrainerTodayTimeline,
} from "@nexia/shared/utils/trainerTodayTimeline";
import { buildTodayWellbeingQueryOptions } from "@/components/dashboard/trainer/trainerHomeLiveQuery";
import { useMinuteClock } from "@/hooks/useMinuteClock";
import { useTrainerClientDirectory, type TrainerClientDirectory } from "./useTrainerClientDirectory";

const DAY_LIMIT = 20;

export interface TrainerToday {
    now: Date;
    total: number;
    timeline: TrainerTodayTimeline;
    clients: TrainerClientDirectory["clients"];
    checkIns: {
        byId: ReturnType<typeof wellbeingBySessionId>;
        isLoading: boolean;
        /** Falló y nunca hubo respuesta: la tarjeta avisa. Con dato previo se conserva. */
        isError: boolean;
    };
    isLoading: boolean;
    sessionsFailed: boolean;
    appointmentsFailed: boolean;
    refetch: () => void;
}

export function useTrainerToday(): TrainerToday {
    const now = useMinuteClock();
    const today = formatLocalDateOnly(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const directory = useTrainerClientDirectory();
    const { trainerId } = directory;

    const sessions = useGetSessionsQuery(
        {
            trainerId: trainerId ?? 0,
            dateFrom: today,
            dateTo: today,
            limit: DAY_LIMIT,
            orderBy: "session_date",
            order: "asc",
        },
        { skip: trainerId == null },
    );
    const appointments = useGetScheduledSessions({
        trainer_id: trainerId,
        start_date: today,
        end_date: today,
    });

    const items = useMemo(
        () => mergeTrainerTodayItems(sessions.data?.items ?? [], appointments.sessions),
        [sessions.data, appointments.sessions],
    );
    const timeline = useMemo(() => buildTrainerTodayTimeline(items, nowMinutes), [items, nowMinutes]);

    const checkInIds = useMemo(
        () =>
            items.flatMap((item) =>
                item.kind === "training" && item.session.session_kind === "training" ? [item.session.id] : [],
            ),
        [items],
    );
    const checkIns = useGetWellbeingCheckInsBySessionsQuery(
        checkInIds,
        buildTodayWellbeingQueryOptions(checkInIds),
    );
    const checkInById = useMemo(() => wellbeingBySessionId(checkIns.data?.items), [checkIns.data]);
    const checkInsNeverLoaded = checkIns.isError && checkIns.data == null;

    const profileFailed = trainerId == null && directory.isError;

    return {
        now,
        total: items.length,
        timeline,
        clients: directory.clients,
        checkIns: {
            byId: checkInById,
            isLoading: checkIns.data == null && checkIns.isLoading,
            isError: checkInsNeverLoaded,
        },
        isLoading: !profileFailed && (trainerId == null || sessions.isLoading || appointments.isLoading),
        sessionsFailed: profileFailed || sessions.isError,
        appointmentsFailed: profileFailed || appointments.isError,
        refetch: () => {
            if (trainerId == null) {
                directory.refetch();
                return;
            }
            if (sessions.isError) void sessions.refetch();
            if (appointments.isError) appointments.refetch();
            if (checkInsNeverLoaded) void checkIns.refetch();
        },
    };
}
