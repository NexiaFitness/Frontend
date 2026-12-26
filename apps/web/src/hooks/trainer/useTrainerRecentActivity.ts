/**
 * useTrainerRecentActivity.ts — Actividad de los clientes para el Inicio.
 * Contexto: la usan Actividad reciente y el punto de Mis clientes. Misma petición, una sola vez.
 * Notas de mantenimiento: el servidor admite hasta 50. Con 30 la tarjeta elástica tiene con qué
 * llenar la columna en un día cargado sin pedir más que antes.
 * @author Frontend Team
 * @since 2026-12-26
 */

import { useSelector } from "react-redux";
import { useGetRecentActivityQuery } from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import type { RecentActivityItem } from "@nexia/shared/types/client";
import { trainerHomeLiveQueryOptions } from "@/components/dashboard/trainer/trainerHomeLiveQuery";

const ACTIVITY_LIMIT = 30;
const NO_ITEMS: RecentActivityItem[] = [];

export interface TrainerRecentActivity {
    items: RecentActivityItem[];
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
}

export function useTrainerRecentActivity(): TrainerRecentActivity {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const profile = useGetCurrentTrainerProfileQuery(undefined, { skip: !isAuthenticated });
    const trainerId = profile.data?.id;
    const activity = useGetRecentActivityQuery(
        { limit: ACTIVITY_LIMIT, trainer_id: trainerId },
        { skip: trainerId == null, ...trainerHomeLiveQueryOptions },
    );

    const failed = profile.isError || activity.isError;

    return {
        items: activity.data?.items ?? NO_ITEMS,
        isLoading: !failed && activity.data == null,
        /** Con datos ya en pantalla, un sondeo fallido no los sustituye por un error. */
        isError: failed && activity.data == null,
        refetch: () => {
            if (trainerId == null) {
                void profile.refetch();
                return;
            }
            void activity.refetch();
        },
    };
}
