/**
 * athleteLoggerDraft.ts — Clave, contenido y lectura segura del borrador del guiado.
 *
 * Contexto: el logger vive en React hasta Guardar. Este módulo no toca IndexedDB:
 * arma la clave por usuario y decide si un borrador tiene algo que restaurar.
 * Notas de mantenimiento: un borrador nunca cuenta como serie hecha ni entra en la cola.
 *
 * @author Frontend Team
 * @since v14.0.21
 */

import type { AthleteLoggerDraft } from "./athleteSessionTypes";

export function athleteLoggerDraftId(
    userId: number,
    sessionId: number,
    stepKey: string
): string {
    return `${userId}:${sessionId}:${stepKey}`;
}

export function athleteLoggerDraftBelongsToUser(
    draft: AthleteLoggerDraft,
    userId: number
): boolean {
    return draft.userId === userId;
}

function hasObjectKeys(value: Record<string, unknown> | undefined): boolean {
    return value != null && Object.keys(value).length > 0;
}

/** True si hay campos tocados, notas sin enviar o un cierre de bloque que reponer. */
export function athleteLoggerDraftHasContent(draft: AthleteLoggerDraft): boolean {
    if (draft.loggingRest || draft.timedClose) return true;
    if (draft.single && hasObjectKeys(draft.single as Record<string, unknown>)) return true;
    if (draft.slots) {
        for (const slot of Object.values(draft.slots)) {
            if (hasObjectKeys(slot as Record<string, unknown>)) return true;
        }
    }
    if (draft.roundRpe !== undefined) return true;
    if (draft.amrapRounds !== undefined) return true;
    if (hasObjectKeys(draft.amrapPartialReps)) return true;
    if (draft.emomAsPlanned !== undefined) return true;
    if (draft.emomAthleteNote !== undefined) return true;
    if (draft.forTimeTotalSeconds !== undefined) return true;
    if (draft.notes) {
        for (const note of Object.values(draft.notes)) {
            if (note.trim() !== "") return true;
        }
    }
    return false;
}
