/**
 * useOrgClientAppointments.ts — Citas de un cliente en su ficha de la empresa, y cancelar una.
 * Contexto: mientras un cliente no tiene entrenador, sus citas las ve y las cancela quien lleva el
 * centro. Con entrenador, también.
 * Notas de mantenimiento: cancelar pide confirmación. El error se queda en ese mismo modal.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useState } from "react";
import { useCancelAppointmentMutation, type FutureAppointment } from "@nexia/shared";
import {
    CLIENT_APPOINTMENT_CANCELLED,
    CLIENT_APPOINTMENT_CANCEL_FAILED,
} from "@/components/organization/appointmentHandoverCopy";
import { useToast } from "@/components/ui/feedback";
import { useAppointmentsAhead } from "./useAppointmentsAhead";
import { readInvitationError } from "./useOrgAthleteInvite";

export function useOrgClientAppointments(orgId: number | null, clientId: number | null) {
    const ahead = useAppointmentsAhead(orgId, clientId == null ? [] : [clientId]);
    const [target, setTarget] = useState<FutureAppointment | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [cancel, { isLoading: cancelling }] = useCancelAppointmentMutation();
    const { showSuccess } = useToast();

    const ask = (item: FutureAppointment | null) => {
        setError(null);
        setTarget(item);
    };

    const confirm = async () => {
        if (target == null || cancelling) return;
        setError(null);
        try {
            await cancel({ kind: target.kind, id: target.id }).unwrap();
            setTarget(null);
            showSuccess(CLIENT_APPOINTMENT_CANCELLED);
        } catch (caught) {
            setError(readInvitationError(caught, CLIENT_APPOINTMENT_CANCEL_FAILED));
        }
    };

    return { ...ahead, target, error, cancelling, ask, confirm };
}

export type OrgClientAppointmentsState = ReturnType<typeof useOrgClientAppointments>;
