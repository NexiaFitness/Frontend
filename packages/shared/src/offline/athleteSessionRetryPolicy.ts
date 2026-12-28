/**
 * athleteSessionRetryPolicy.ts — Espera del reintento de cola y qué no se reenvía solo.
 * Un 4xx rechazado espera a que el atleta corrija. Un 403 espera a pestaña o red.
 * Un 5xx reintenta con espera creciente.
 */

export const PORTAL_SYNC_RETRY_BASE_MS = 15_000;
export const PORTAL_SYNC_RETRY_MAX_MS = 120_000;

export function nextPortalSyncRetryDelayMs(attempt: number): number {
    const safeAttempt = Number.isFinite(attempt) && attempt > 0 ? Math.floor(attempt) : 0;
    const delay = PORTAL_SYNC_RETRY_BASE_MS * 2 ** safeAttempt;
    return Math.min(delay, PORTAL_SYNC_RETRY_MAX_MS);
}

export function shouldAutoRetryPortalSync(input: {
    retryableSessionIds: readonly number[];
    forbiddenSessionIds: readonly number[];
    closedSessionIds: readonly number[];
}): boolean {
    return input.retryableSessionIds.some(
        (id) =>
            !input.forbiddenSessionIds.includes(id) && !input.closedSessionIds.includes(id)
    );
}
