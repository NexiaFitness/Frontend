/**
 * useAthleteRunForceFinish.ts — Terminar sesión desde guiado (FE-5).
 * Usa el mismo cierre que «Finalizar sesión»: finishSession.
 * Sin red, la cola válida se queda y el cierre espera a reconectar.
 * Si el servidor rechazó un registro, finishSession lanza y no cierra.
 */

import { useCallback, useState } from "react";
import { AthletePendingSyncError } from "@nexia/shared/offline/athleteSessionPendingWork";
import { athleteSyncStopMessage } from "@nexia/shared/offline/athleteSessionSyncErrors";
import { getMutationErrorMessage } from "@nexia/shared/utils/errorMessage";

export type AthleteRunFinishResult = "synced" | "queued" | "offline";

export interface UseAthleteRunForceFinishOptions {
    finishSession: () => Promise<AthleteRunFinishResult>;
    onError?: (message: string) => void;
}

export function useAthleteRunForceFinish({
    finishSession,
    onError,
}: UseAthleteRunForceFinishOptions) {
    const [isFinishing, setIsFinishing] = useState(false);

    const forceFinishSession = useCallback(async (): Promise<
        AthleteRunFinishResult | false
    > => {
        setIsFinishing(true);
        try {
            return await finishSession();
        } catch (error) {
            const message =
                error instanceof AthletePendingSyncError
                    ? error.message
                    : athleteSyncStopMessage(error) ||
                      getMutationErrorMessage(error) ||
                      "No se pudo cerrar la sesión. Revisa la conexión e inténtalo de nuevo.";
            onError?.(message);
            return false;
        } finally {
            setIsFinishing(false);
        }
    }, [finishSession, onError]);

    return { forceFinishSession, isFinishing };
}
