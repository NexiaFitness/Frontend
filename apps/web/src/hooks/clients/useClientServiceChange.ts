/**
 * useClientServiceChange.ts — Pausar, reanudar y volver a dar de alta, con su error.
 * Una sola acción a la vez. Cada intento lleva su X-Request-ID: un doble clic
 * no escribe dos veces. El error se limpia al empezar otra acción o al cambiar de cliente.
 */

import { useCallback, useState } from "react";
import {
    getMutationErrorMessage,
    usePauseClientMutation,
    useReactivateClientMutation,
    useResumeClientMutation,
    type AppointmentDecision,
} from "@nexia/shared";

export type ServiceAction = "pause" | "resume" | "reactivate";

export function useClientServiceChange(orgId: number | null) {
    const [pause] = usePauseClientMutation();
    const [resume] = useResumeClientMutation();
    const [reactivate] = useReactivateClientMutation();
    const [pending, setPending] = useState<ServiceAction | null>(null);
    const [error, setError] = useState<string | null>(null);

    const run = useCallback(
        async (
            action: ServiceAction,
            clientId: number,
            /** Solo al volver a dar de alta: qué se hace con las citas que coinciden. */
            appointments: AppointmentDecision[] = [],
        ): Promise<boolean> => {
            if (orgId == null || pending != null) return false;
            const sent = { orgId, clientId, requestId: crypto.randomUUID() };
            setPending(action);
            setError(null);
            try {
                if (action === "reactivate") await reactivate({ ...sent, appointments }).unwrap();
                else await (action === "pause" ? pause : resume)(sent).unwrap();
                return true;
            } catch (caught) {
                setError(getMutationErrorMessage(caught));
                return false;
            } finally {
                setPending(null);
            }
        },
        [orgId, pending, pause, resume, reactivate],
    );

    const clearError = useCallback(() => setError(null), []);

    return { run, pending, error, clearError };
}
