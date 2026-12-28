/**
 * athleteSessionSyncNotice.ts — Aviso de 401/403 al drenar la cola, fuera de una sola pantalla.
 * Contexto: el emisor global y el run tienen que pedir entrar de nuevo sin marcar la cola.
 */

export type AthleteSyncNotice = "auth" | "forbidden" | "session_closed" | null;

let notice: AthleteSyncNotice = null;
let closedSessionIds: number[] = [];
const listeners = new Set<() => void>();

export function getAthleteSyncNotice(): AthleteSyncNotice {
    return notice;
}

export function getAthleteSyncClosedSessionIds(): readonly number[] {
    return closedSessionIds;
}

export function setAthleteSyncNotice(
    next: AthleteSyncNotice,
    sessionIds: readonly number[] = []
): void {
    const nextIds = next === "session_closed" ? [...sessionIds] : [];
    const sameIds =
        nextIds.length === closedSessionIds.length &&
        nextIds.every((id, index) => id === closedSessionIds[index]);
    if (notice === next && sameIds) return;
    notice = next;
    closedSessionIds = nextIds;
    listeners.forEach((listener) => listener());
}

export function subscribeAthleteSyncNotice(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
