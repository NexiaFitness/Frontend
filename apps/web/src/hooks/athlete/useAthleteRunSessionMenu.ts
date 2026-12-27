/**
 * useAthleteRunSessionMenu.ts — Menú ⋯ en /run: registro manual y terminar sesión (FE-5).
 *
 * Propósito: acciones secundarias del guiado sin inflar la página.
 * Contexto: AthleteSessionRunPage.
 * Notas de mantenimiento: navegación a ?mode=log vive en preview/lista (FE-9).
 *
 * @author Frontend Team
 * @since v8.3.0
 */

import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAthleteRunForceFinish } from "@/hooks/athlete/useAthleteRunForceFinish";
import { leaveAthleteRunToPreview } from "@/lib/athleteRunPreviewNavigation";
import { navigateDashboardBack } from "@/lib/sessionDetailNavigation";

export interface UseAthleteRunSessionMenuOptions {
    sessionId: number;
    isOnline: boolean;
    syncPendingCount: number;
    progressPendingStepCount: number;
    finishSession: () => Promise<"synced" | "queued" | "offline">;
    onFinishNavigate?: (result: "synced" | "offline" | "queued") => void;
    onError?: (message: string) => void;
}

export function useAthleteRunSessionMenu({
    sessionId,
    isOnline,
    syncPendingCount,
    progressPendingStepCount,
    finishSession,
    onFinishNavigate,
    onError,
}: UseAthleteRunSessionMenuOptions) {
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [terminateConfirmOpen, setTerminateConfirmOpen] = useState(false);

    const { forceFinishSession, isFinishing } = useAthleteRunForceFinish({
        sessionId,
        isOnline,
        syncPendingCount,
        finishSession,
        onError,
    });

    const exitToSessionPreview = useCallback(() => {
        navigateDashboardBack(
            navigate,
            location.state,
            `/dashboard/sessions/${sessionId}`,
            true,
        );
    }, [location.state, navigate, sessionId]);

    const switchToManualLog = useCallback(() => {
        setMenuOpen(false);
        leaveAthleteRunToPreview(navigate, sessionId, {
            modeLog: true,
            state: location.state,
        });
    }, [location.state, navigate, sessionId]);

    const completeAndLeave = useCallback(async () => {
        const ok = await forceFinishSession();
        if (!ok) return false;
        setTerminateConfirmOpen(false);
        setMenuOpen(false);
        const result = isOnline ? "synced" : "offline";
        onFinishNavigate?.(result);
        if (result === "synced") {
            navigate(`/dashboard/sessions/${sessionId}/feedback?from=finish`, {
                replace: true,
            });
        } else {
            navigate("/dashboard/sessions", { replace: true });
        }
        return true;
    }, [forceFinishSession, isOnline, navigate, onFinishNavigate, sessionId]);

    const requestTerminateSession = useCallback(() => {
        setMenuOpen(false);
        if (progressPendingStepCount > 0) {
            setTerminateConfirmOpen(true);
            return;
        }
        void completeAndLeave();
    }, [completeAndLeave, progressPendingStepCount]);

    return {
        menuOpen,
        setMenuOpen,
        terminateConfirmOpen,
        setTerminateConfirmOpen,
        exitToSessionPreview,
        switchToManualLog,
        requestTerminateSession,
        confirmTerminateSession: completeAndLeave,
        isFinishing,
        pendingStepCount: progressPendingStepCount,
    };
}
