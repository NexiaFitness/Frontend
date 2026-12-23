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
import { ORG_RESPONSIBLE_FAILED, orgResponsibleSaved } from "@/components/organization/organizationPortalPresentation";
import { personLabel } from "@/components/organization/orgSupervisionCopy";
import { useToast } from "@/components/ui/feedback";
import { readInvitationError } from "./useOrgAthleteInvite";
import { useAppointmentHandover } from "./useAppointmentHandover";
import { useOrgTrainerSeats } from "./useOrgTrainerSeats";

export function useOrgClientResponsible(client: SupervisionRosterRow | null) {
    const { activeOrgId, seats, soleGymId, ...seatsRead } = useOrgTrainerSeats();
    const { showSuccess } = useToast();
    const [open, setOpen] = useState(false);
    const [assign, assignState] = useAssignOrgClientMutation();
    const [reassign, reassignState] = useReassignOrgClientMutation();
    const [trainerId, setTrainerId] = useState<number | null>(null);
    const handover = useAppointmentHandover({
        orgId: activeOrgId,
        clientIds: client == null ? [] : [client.client_id],
        trainerId,
        active: open && trainerId != null,
    });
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
    const trainerName = choice.options.find((option) => option.value === trainerId)?.label ?? null;
    const clientName = client == null ? "" : personLabel(client.nombre, client.apellidos);
    const sending = assignState.isLoading || reassignState.isLoading;
    const failed = assignState.isError ? assignState.error : reassignState.isError ? reassignState.error : null;

    const start = (opened: boolean) => {
        setOpen(opened);
        setTrainerId(null);
        assignState.reset();
        reassignState.reset();
    };

    const submit = async () => {
        if (activeOrgId == null || client == null || sending) return;
        if (trainerId == null || !handover.ready) return;
        const body = {
            orgId: activeOrgId,
            clientId: client.client_id,
            trainerId,
            appointments: handover.decisions,
        };
        try {
            if (client.trainer_id == null) {
                await assign(body).unwrap();
            } else {
                await reassign({ ...body, previousTrainerId: client.trainer_id }).unwrap();
            }
            start(false);
            if (trainerName != null) showSuccess(orgResponsibleSaved(clientName, trainerName));
        } catch {
            // The modal shows the API text, and the list what has been taken meanwhile.
            handover.refresh();
        }
    };

    return {
        open: open && client != null,
        openModal: () => start(true),
        close: () => start(false),
        submit,
        sending,
        handover,
        trainerId,
        trainerName,
        chooseTrainer: setTrainerId,
        error:
            failed != null
                ? readInvitationError(failed, ORG_RESPONSIBLE_FAILED)
                : seatsRead.isError
                  ? readInvitationError(seatsRead.error, ORG_RESPONSIBLE_FAILED)
                  : null,
        mode: responsibleAction(client?.trainer_id != null),
        options: choice.options,
        unavailable: choice.unavailable,
        reading: !seatsRead.isSuccess && !seatsRead.isError,
        clientName,
        currentTrainerName:
            client?.trainer_id == null
                ? null
                : personLabel(client.trainer_nombre ?? "", client.trainer_apellidos ?? ""),
    };
}
