/**
 * useOrgClientResponsible.ts — Abre el modal y llama a asignar o reasignar.
 * Contexto: F1-P4. La lista es quien ya entrena en la empresa, con o sin clientes.
 * Notas de mantenimiento: el texto de error es el de la API. Soltar no está aquí.
 * @author Frontend Team
 * @since 2026-12-04
 */

import { useMemo, useState } from "react";
import {
    responsibleAction,
    responsibleChoices,
    useAssignOrgClientMutation,
    useGetOrgSupervisionTrainersQuery,
    useReassignOrgClientMutation,
    type SupervisionRosterRow,
    type SupervisionTrainer,
} from "@nexia/shared";
import { assignableTrainers } from "@/components/organization/orgSupervisionList";
import { ORG_RESPONSIBLE_FAILED } from "@/components/organization/organizationPortalPresentation";
import { personLabel } from "@/components/organization/orgSupervisionCopy";
import { readInvitationError } from "./useOrgAthleteInvite";
import { useOrgCompany } from "./useOrgCompany";

function seatOf(trainer: SupervisionTrainer & { trainer_id: number }) {
    return {
        trainerId: trainer.trainer_id,
        label: personLabel(trainer.nombre, trainer.apellidos),
        accessAllGyms: trainer.access_all_gyms,
        gymIds: trainer.gym_ids,
    };
}

export function useOrgClientResponsible(client: SupervisionRosterRow | null) {
    const { activeOrgId, org } = useOrgCompany();
    const companyReady = activeOrgId != null && org != null && org.is_personal === false;
    const trainersQuery = useGetOrgSupervisionTrainersQuery(
        { orgId: activeOrgId ?? 0, includeWithoutClients: true },
        { skip: !companyReady },
    );
    const [open, setOpen] = useState(false);
    const [assign, assignState] = useAssignOrgClientMutation();
    const [reassign, reassignState] = useReassignOrgClientMutation();
    const soleGymId = org?.sole_active_gym_id ?? null;
    const choice = useMemo(
        () =>
            responsibleChoices(
                assignableTrainers(trainersQuery.data ?? []).map(seatOf),
                client?.home_gym_id ?? null,
                client?.trainer_id ?? null,
                soleGymId,
            ),
        [client?.home_gym_id, client?.trainer_id, soleGymId, trainersQuery.data],
    );
    const sending = assignState.isLoading || reassignState.isLoading;
    const failed = assignState.isError ? assignState.error : reassignState.isError ? reassignState.error : null;

    const close = () => {
        setOpen(false);
        assignState.reset();
        reassignState.reset();
    };

    const submit = async (trainerId: number) => {
        if (activeOrgId == null || client == null) return;
        const body = { orgId: activeOrgId, clientId: client.client_id, trainerId };
        try {
            if (client.trainer_id == null) {
                await assign(body).unwrap();
            } else {
                await reassign({ ...body, previousTrainerId: client.trainer_id }).unwrap();
            }
            close();
        } catch {
            // The modal shows the API text.
        }
    };

    return {
        open: open && client != null,
        openModal: () => {
            assignState.reset();
            reassignState.reset();
            setOpen(true);
        },
        close,
        submit,
        sending,
        error:
            failed != null
                ? readInvitationError(failed, ORG_RESPONSIBLE_FAILED)
                : trainersQuery.isError
                  ? readInvitationError(trainersQuery.error, ORG_RESPONSIBLE_FAILED)
                  : null,
        mode: responsibleAction(client?.trainer_id != null),
        options: choice.options,
        unavailable: choice.unavailable,
        clientName: client == null ? "" : personLabel(client.nombre, client.apellidos),
    };
}
