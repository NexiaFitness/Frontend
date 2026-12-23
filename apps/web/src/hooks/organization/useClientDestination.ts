/**
 * useClientDestination.ts — A quién van los clientes de quien se quita o deja de entrenar.
 * Contexto: pasan a otro entrenador, con sus citas, o se quedan sin él hasta que se les asigne.
 * Notas de mantenimiento: lo comparten useOrgRemoveMember y useOrgStopCoaching. Sin clientes no
 * hay nada que elegir.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useCallback, useState } from "react";
import type { AppointmentDecision } from "@nexia/shared";
import type { SearchOption } from "@nexia/shared/utils/text/searchText";
import { useAppointmentHandover } from "./useAppointmentHandover";
import { useAppointmentsAhead } from "./useAppointmentsAhead";

export interface ChosenDestination {
    destinationTrainerId?: number;
    releaseClients: boolean;
    appointments: AppointmentDecision[];
}

const NOBODY: number[] = [];

export function useClientDestination(
    orgId: number | null,
    clientIds: number[] | undefined,
    options: readonly SearchOption<number>[],
) {
    const ids = clientIds ?? NOBODY;
    const [release, setRelease] = useState(false);
    const [trainerId, setTrainerId] = useState<number | null>(null);
    const [missing, setMissing] = useState(false);
    const needed = ids.length > 0;
    const handover = useAppointmentHandover({
        orgId,
        clientIds: ids,
        trainerId,
        active: !release && trainerId != null,
    });
    const ahead = useAppointmentsAhead(orgId, ids, release);

    const reset = useCallback(() => {
        setRelease(false);
        setTrainerId(null);
        setMissing(false);
    }, []);

    return {
        needed,
        clientCount: ids.length,
        release,
        trainerId,
        trainerName: options.find((option) => option.value === trainerId)?.label ?? null,
        missing,
        handover,
        ahead,
        ready: release ? !ahead.reading : handover.ready,
        chooseRelease: (value: boolean) => {
            setRelease(value);
            setMissing(false);
        },
        chooseTrainer: (id: number) => {
            setTrainerId(id);
            setMissing(false);
        },
        reset,
        /** Lo que viaja, o nada si falta elegir. */
        read: (): ChosenDestination | null => {
            if (!needed) return { releaseClients: false, appointments: [] };
            if (release) return { releaseClients: true, appointments: [] };
            if (trainerId == null) {
                setMissing(true);
                return null;
            }
            return { destinationTrainerId: trainerId, releaseClients: false, appointments: handover.decisions };
        },
    };
}

export type ClientDestination = ReturnType<typeof useClientDestination>;
