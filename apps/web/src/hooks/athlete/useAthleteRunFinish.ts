/**
 * useAthleteRunFinish.ts — Cierre del último paso del guiado.
 * Extraído de useAthleteSessionRun para no hacer crecer un archivo ya fuera de límite.
 * Si la cola no fue aceptada, no navega: el aviso de la sesión ofrece la salida.
 */

import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AthletePendingSyncError } from "@nexia/shared/offline/athleteSessionPendingWork";
import { athleteSyncStopMessage } from "@nexia/shared/offline/athleteSessionSyncErrors";
import { getMutationErrorMessage } from "@nexia/shared/utils/errorMessage";

export interface UseAthleteRunFinishOptions {
    sessionId: number;
    finishSession: () => Promise<"synced" | "queued" | "offline">;
    onSessionFinished?: (result: "synced" | "queued" | "offline") => void;
    onError?: (message: string) => void;
}

export function useAthleteRunFinish({
    sessionId,
    finishSession,
    onSessionFinished,
    onError,
}: UseAthleteRunFinishOptions) {
    const navigate = useNavigate();
    const [completing, setCompleting] = useState(false);

    const handleFinish = useCallback(async () => {
        setCompleting(true);
        try {
            const result = await finishSession();
            onSessionFinished?.(result);
            if (result === "synced") {
                navigate(`/dashboard/sessions/${sessionId}/feedback?from=finish`, { replace: true });
            } else {
                navigate("/dashboard/sessions", { replace: true });
            }
        } catch (err) {
            const message =
                err instanceof AthletePendingSyncError
                    ? err.message
                    : athleteSyncStopMessage(err) ||
                      getMutationErrorMessage(err) ||
                      "No se pudo completar la sesión";
            onError?.(message);
        } finally {
            setCompleting(false);
        }
    }, [finishSession, navigate, onError, onSessionFinished, sessionId]);

    return { handleFinish, completing };
}
