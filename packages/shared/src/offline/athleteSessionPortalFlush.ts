/**
 * athleteSessionPortalFlush.ts — Drena todas las sesiones con cola, no solo la abierta.
 * Contexto: Terminar sin red deja al atleta en la lista; el emisor del portal usa el mismo flush.
 * Cada sesión va aislada. Solo un 401 o la falta de red paran el resto.
 */

import { listSessionIdsWithPendingWork } from "./athleteSessionDb";
import { flushPendingSessionSync, type FlushResult } from "./athleteSessionFlush";
import type { AthleteSessionSyncAdapter } from "./athleteSessionTypes";
import {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
    AthleteSyncSessionClosedError,
    isAuthExpiredSyncError,
    isForbiddenKeepQueueSyncError,
    isNetworkSyncError,
    isSessionClosedSyncError,
    isTransientSyncError,
} from "./athleteSessionSyncErrors";

export interface PortalFlushResult {
    sessionIds: number[];
    results: FlushResult[];
    closedSessionIds: number[];
    forbiddenSessionIds: number[];
    forbidden: boolean;
    hadTransient: boolean;
}

export async function flushAllPendingAthleteSessions(
    adapter: AthleteSessionSyncAdapter
): Promise<PortalFlushResult> {
    const sessionIds = await listSessionIdsWithPendingWork();
    const results: FlushResult[] = [];
    const closedSessionIds: number[] = [];
    const forbiddenSessionIds: number[] = [];
    let forbidden = false;
    let hadTransient = false;

    for (const sessionId of sessionIds) {
        try {
            results.push(await flushPendingSessionSync(sessionId, adapter));
        } catch (error) {
            if (error instanceof AthleteSyncAuthError || isAuthExpiredSyncError(error)) {
                throw error instanceof AthleteSyncAuthError ? error : new AthleteSyncAuthError();
            }
            if (isNetworkSyncError(error)) {
                throw error;
            }
            if (
                error instanceof AthleteSyncSessionClosedError ||
                isSessionClosedSyncError(error)
            ) {
                closedSessionIds.push(sessionId);
                continue;
            }
            if (
                error instanceof AthleteSyncForbiddenError ||
                isForbiddenKeepQueueSyncError(error)
            ) {
                forbidden = true;
                forbiddenSessionIds.push(sessionId);
                continue;
            }
            if (isTransientSyncError(error)) {
                hadTransient = true;
                continue;
            }
            hadTransient = true;
        }
    }

    return {
        sessionIds,
        results,
        closedSessionIds,
        forbiddenSessionIds,
        forbidden,
        hadTransient,
    };
}
