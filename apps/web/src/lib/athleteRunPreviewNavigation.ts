/**
 * athleteRunPreviewNavigation.ts — Salir de /run hacia el preview sin reabrir el guiado.
 * Contexto: preview → /run apila el guiado. Un navigate nuevo al preview deja /run debajo
 * y Volver lo reabre. Con historial se vuelve atrás; sin historial se sustituye /run.
 * Notas: el registro manual pide mode=log en el preview ya existente, sin segunda preview.
 *
 * @author Frontend Team
 * @since v11.1.1
 */

import type { NavigateFunction } from "react-router-dom";

let pendingManualLogSessionId: number | null = null;

export function athleteSessionPreviewPath(
    sessionId: number,
    modeLog = false,
): string {
    return modeLog
        ? `/dashboard/sessions/${sessionId}?mode=log`
        : `/dashboard/sessions/${sessionId}`;
}

function historyHasPreviousEntry(): boolean {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    return typeof idx === "number" && idx > 0;
}

/** True una vez si /run pidió abrir el registro manual al volver al preview. */
export function consumeAthletePreviewManualLog(sessionId: number): boolean {
    if (pendingManualLogSessionId !== sessionId) return false;
    pendingManualLogSessionId = null;
    return true;
}

export function leaveAthleteRunToPreview(
    navigate: NavigateFunction,
    sessionId: number,
    options: { modeLog?: boolean; state?: unknown } = {},
): void {
    const modeLog = options.modeLog === true;
    if (historyHasPreviousEntry()) {
        if (modeLog) pendingManualLogSessionId = sessionId;
        navigate(-1);
        return;
    }
    pendingManualLogSessionId = null;
    navigate(athleteSessionPreviewPath(sessionId, modeLog), {
        replace: true,
        state: options.state,
    });
}
