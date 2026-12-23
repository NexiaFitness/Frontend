/**
 * useOrgClientRelease.ts — Dejar a un cliente sin entrenador desde su ficha.
 * Contexto: el cliente sigue en la empresa. Sus citas no se cancelan: esperan a quien le asignen.
 * Notas de mantenimiento: las citas se leen al abrir, para avisar antes de confirmar. El error se
 * queda en la misma ventana.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useState } from "react";
import { useReleaseOrgClientMutation } from "@nexia/shared";
import { ORG_RELEASE_FAILED, releasedLabel } from "@/components/organization/orgTrainerPresentation";
import { useToast } from "@/components/ui/feedback";
import { useAppointmentsAhead } from "./useAppointmentsAhead";
import { readInvitationError } from "./useOrgAthleteInvite";

export interface ReleasableClient {
    clientId: number;
    name: string;
}

export function useOrgClientRelease(orgId: number | null, client: ReleasableClient | null) {
    const [open, setOpen] = useState(false);
    const [release, { isLoading: sending, error, reset }] = useReleaseOrgClientMutation();
    const ahead = useAppointmentsAhead(orgId, client == null ? [] : [client.clientId], open);
    const { showSuccess } = useToast();

    const show = (next: boolean) => {
        reset();
        setOpen(next);
    };

    const confirm = async () => {
        if (orgId == null || client == null || sending) return;
        try {
            await release({ orgId, clientId: client.clientId }).unwrap();
            setOpen(false);
            showSuccess(releasedLabel(client.name));
        } catch {
            // La ventana sigue abierta con el texto del servidor.
        }
    };

    return {
        open: open && client != null,
        openModal: () => show(true),
        close: () => show(false),
        confirm,
        sending,
        ahead,
        error: error == null ? null : readInvitationError(error, ORG_RELEASE_FAILED),
    };
}

export type OrgClientRelease = ReturnType<typeof useOrgClientRelease>;
