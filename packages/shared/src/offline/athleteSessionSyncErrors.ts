/**
 * athleteSessionSyncErrors.ts — Cómo clasificar un fallo al drenar la cola.
 * Contexto: 4xx de dato se marca rechazado; 401 y 403 que no son el plazo paran el envío.
 * Notas: el plazo D5 sigue siendo el único 403 que descarta el ítem.
 */

export class AthleteSyncAuthError extends Error {
    readonly status = 401;

    constructor(
        message = "Tu sesión ha caducado. Entra de nuevo. Lo guardado en el móvil se queda."
    ) {
        super(message);
        this.name = "AthleteSyncAuthError";
    }
}

export class AthleteSyncForbiddenError extends Error {
    readonly status = 403;

    constructor(
        message = "No se pudo enviar. Lo guardado en el móvil se queda. Si sigue así, entra de nuevo."
    ) {
        super(message);
        this.name = "AthleteSyncForbiddenError";
    }
}

export function readSyncErrorStatus(error: unknown): number | undefined {
    const status =
        (error as { status?: number })?.status ??
        (error as { originalStatus?: number })?.originalStatus;
    return typeof status === "number" ? status : undefined;
}

/** FE-9: 403 cuando la ventana D5 cerró — descartar ítem, no reintentar en bucle. */
export function isRegistrationWindowClosedSyncError(error: unknown): boolean {
    if (readSyncErrorStatus(error) !== 403) return false;
    const data = (error as { data?: { detail?: unknown } })?.data;
    const detail =
        typeof data?.detail === "string"
            ? data.detail
            : String((error as { message?: string })?.message ?? "");
    return /plazo de registro|registration/i.test(detail);
}

export function isAuthExpiredSyncError(error: unknown): boolean {
    return readSyncErrorStatus(error) === 401;
}

/** 403 que no es el plazo: no reintentar en bucle y no marcar la cola como rechazada. */
export function isForbiddenKeepQueueSyncError(error: unknown): boolean {
    return readSyncErrorStatus(error) === 403 && !isRegistrationWindowClosedSyncError(error);
}

export function isConflictSyncError(error: unknown): boolean {
    return readSyncErrorStatus(error) === 409;
}

/** Red, timeout, 5xx, 408 y 429 cortan el drenaje; otros 4xx de dato solo afectan a su elemento. */
export function isTransientSyncError(error: unknown): boolean {
    const status = readSyncErrorStatus(error);
    if (status == null) return true;
    if (status === 408 || status === 429) return true;
    return status < 400 || status >= 500;
}

/** Mensaje para el atleta si el envío se paró por sesión o permiso; si no, null. */
export function athleteSyncStopMessage(error: unknown): string | null {
    if (error instanceof AthleteSyncAuthError || error instanceof AthleteSyncForbiddenError) {
        return error.message;
    }
    if (isAuthExpiredSyncError(error)) {
        return new AthleteSyncAuthError().message;
    }
    if (isForbiddenKeepQueueSyncError(error)) {
        return new AthleteSyncForbiddenError().message;
    }
    return null;
}
