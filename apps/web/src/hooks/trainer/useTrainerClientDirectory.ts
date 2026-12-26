/**
 * useTrainerClientDirectory.ts — Nombre de los clientes del entrenador, por id.
 * Contexto: Hoy usa el directorio para el avatar y como respaldo si la sesión no trae nombre.
 * Notas de mantenimiento: el servidor sirve 50 por página. Con más clientes, `isComplete` es
 * falso: que un id no esté no significa que no sea suyo. Las tarjetas comparten esta petición.
 * @author Frontend Team
 * @since 2026-12-26
 */

import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetTrainerClientsQuery } from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import type { Client } from "@nexia/shared/types/client";

const DIRECTORY_PAGE_SIZE = 50;

export type TrainerClientName = Pick<Client, "nombre" | "apellidos">;

export interface TrainerClientDirectory {
    trainerId: number | null;
    clients: ReadonlyMap<number, TrainerClientName>;
    isComplete: boolean;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
}

export function useTrainerClientDirectory(): TrainerClientDirectory {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const profile = useGetCurrentTrainerProfileQuery(undefined, { skip: !isAuthenticated });
    const trainerId = profile.data?.id ?? null;
    const roster = useGetTrainerClientsQuery(
        { trainerId: trainerId ?? 0, page: 1, per_page: DIRECTORY_PAGE_SIZE },
        { skip: trainerId == null },
    );

    const clients = useMemo(
        () =>
            new Map<number, TrainerClientName>(
                (roster.data?.items ?? []).map(({ id, nombre, apellidos }) => [id, { nombre, apellidos }]),
            ),
        [roster.data],
    );

    const isError = profile.isError || roster.isError;

    return {
        trainerId,
        clients,
        isComplete: roster.data != null && !roster.data.has_more,
        isLoading: !isError && roster.data == null,
        isError,
        refetch: () => {
            if (trainerId == null) {
                void profile.refetch();
                return;
            }
            void roster.refetch();
        },
    };
}
