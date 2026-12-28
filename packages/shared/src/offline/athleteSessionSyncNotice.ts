/**
 * athleteSessionSyncNotice.ts — Aviso de 401/403 al drenar la cola, fuera de una sola pantalla.
 * Contexto: el emisor global y el run tienen que pedir entrar de nuevo sin marcar la cola.
 */

export type AthleteSyncNotice = "auth" | "forbidden" | null;

let notice: AthleteSyncNotice = null;
const listeners = new Set<() => void>();

export function getAthleteSyncNotice(): AthleteSyncNotice {
    return notice;
}

export function setAthleteSyncNotice(next: AthleteSyncNotice): void {
    if (notice === next) return;
    notice = next;
    listeners.forEach((listener) => listener());
}

export function subscribeAthleteSyncNotice(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
