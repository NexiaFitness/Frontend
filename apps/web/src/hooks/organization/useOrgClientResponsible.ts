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
    useReassignOrgClientMutation,
    type SupervisionRosterRow,
} from "@nexia/shared";
import { ORG_RESPONSIBLE_FAILED } from "@/components/organization/organizationPortalPresentation";
import { personLabel } from "@/components/organization/orgSupervisionCopy";
import { readInvitationError } from "./useOrgAthleteInvite";
import { useAppointmentNote } from "./useAppointmentNote";
import { useOrgTrainerSeats } from "./useOrgTrainerSeats";

export function useOrgClientResponsible(client: SupervisionRosterRow | null) {
    const { activeOrgId, seats, soleGymId, ...seatsRead } = useOrgTrainerSeats();
    const [open, setOpen] = useState(false);
    const [assign, assignState] = useAssignOrgClientMutation();
    const [reassign, reassignState] = useReassignOrgClientMutation();
    /** Solo al reasignar hay un entrenador anterior que se quede con las citas. */
    const changing = useMemo(
        () => (open && client?.trainer_id != null ? [client.client_id] : []),
        [client?.client_id, client?.trainer_id, open],
    );
    const note = useAppointmentNote(activeOrgId, changing);
    const choice = useMemo(
        () =>
            responsibleChoices(
                seats,
                client?.home_gym_id ?? null,
                client?.trainer_id ?? null,
                soleGymId,
            ),
        [client?.home_gym_id, client?.trainer_id, seats, soleGymId],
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
        note,
        error:
            failed != null
                ? readInvitationError(failed, ORG_RESPONSIBLE_FAILED)
                : seatsRead.isError
                  ? readInvitationError(seatsRead.error, ORG_RESPONSIBLE_FAILED)
                  : null,
        mode: responsibleAction(client?.trainer_id != null),
        options: choice.options,
        unavailable: choice.unavailable,
        clientName: client == null ? "" : personLabel(client.nombre, client.apellidos),
    };
}
