/**
 * useOrgTrainerSeats.ts — Quién entrena en la empresa y en qué centros.
 * Contexto: lo usan Asignar, Reasignar, el cambio de centro y la vuelta de una baja.
 * Notas de mantenimiento: incluye a quien aún no lleva clientes.
 * @author Frontend Team
 * @since 9.1.0
 */

import { useMemo } from "react";
import {
    useGetOrgSupervisionTrainersQuery,
    type ResponsibleSeat,
    type SupervisionTrainer,
} from "@nexia/shared";
import { personLabel } from "@/components/organization/orgSupervisionCopy";
import { assignableTrainers } from "@/components/organization/orgSupervisionList";
import { useOrgCompany } from "./useOrgCompany";

function seatOf(trainer: SupervisionTrainer & { trainer_id: number }): ResponsibleSeat {
    return {
        trainerId: trainer.trainer_id,
        label: personLabel(trainer.nombre, trainer.apellidos),
        accessAllGyms: trainer.access_all_gyms,
        gymIds: trainer.gym_ids,
    };
}

export function useOrgTrainerSeats() {
    const { activeOrgId, org } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const { data, isError, isSuccess, error } = useGetOrgSupervisionTrainersQuery(
        { orgId: activeOrgId ?? 0, includeWithoutClients: true },
        { skip: !companyReady },
    );
    const seats = useMemo(() => assignableTrainers(data ?? []).map(seatOf), [data]);
    return { activeOrgId, seats, soleGymId: org?.sole_active_gym_id ?? null, isError, isSuccess, error };
}
