/**
 * athleteSessionSyncNotice.ts — Aviso de 401/403 al drenar la cola, fuera de una sola pantalla.
 * Contexto: el emisor global y el run tienen que pedir entrar de nuevo sin marcar la cola.
 * Una sesión cancelada y un 403 de permisos pueden coincidir: el atleta tiene que ver los dos.
 */

export type AthleteSyncNotice = "auth" | "forbidden" | "session_closed" | null;

export interface AthleteSyncNoticeState {
    auth: boolean;
    forbidden: boolean;
    sessionClosed: boolean;
    closedSessionIds: readonly number[];
}

const EMPTY_STATE: AthleteSyncNoticeState = {
    auth: false,
    forbidden: false,
    sessionClosed: false,
    closedSessionIds: [],
};

let state: AthleteSyncNoticeState = EMPTY_STATE;
const listeners = new Set<() => void>();

function primaryNotice(next: AthleteSyncNoticeState): AthleteSyncNotice {
    if (next.auth) return "auth";
    if (next.sessionClosed) return "session_closed";
    if (next.forbidden) return "forbidden";
    return null;
}

function sameIds(a: readonly number[], b: readonly number[]): boolean {
    return a.length === b.length && a.every((id, index) => id === b[index]);
}

function emit(next: AthleteSyncNoticeState): void {
    if (
        state.auth === next.auth &&
        state.forbidden === next.forbidden &&
        state.sessionClosed === next.sessionClosed &&
        sameIds(state.closedSessionIds, next.closedSessionIds)
    ) {
        return;
    }
    state = next;
    listeners.forEach((listener) => listener());
}

export function getAthleteSyncNotice(): AthleteSyncNotice {
    return primaryNotice(state);
}

export function getAthleteSyncNoticeState(): AthleteSyncNoticeState {
    return state;
}

export function getAthleteSyncClosedSessionIds(): readonly number[] {
    return state.closedSessionIds;
}

export function setAthleteSyncNotice(
    next: AthleteSyncNotice,
    sessionIds: readonly number[] = []
): void {
    if (next == null) {
        emit(EMPTY_STATE);
        return;
    }
    if (next === "auth") {
        emit({
            auth: true,
            forbidden: false,
            sessionClosed: false,
            closedSessionIds: [],
        });
        return;
    }
    if (next === "session_closed") {
        emit({
            auth: false,
            forbidden: state.forbidden,
            sessionClosed: true,
            closedSessionIds: [...sessionIds],
        });
        return;
    }
    emit({
        auth: false,
        forbidden: true,
        sessionClosed: state.sessionClosed,
        closedSessionIds: state.closedSessionIds,
    });
}

export function setAthleteSyncNoticeState(next: {
    auth?: boolean;
    forbidden?: boolean;
    sessionClosed?: boolean;
    closedSessionIds?: readonly number[];
}): void {
    emit({
        auth: next.auth === true,
        forbidden: next.forbidden === true,
        sessionClosed: next.sessionClosed === true,
        closedSessionIds: next.sessionClosed === true ? [...(next.closedSessionIds ?? [])] : [],
    });
}

export function subscribeAthleteSyncNotice(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}
