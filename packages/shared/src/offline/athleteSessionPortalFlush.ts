/**
 * athleteSessionPortalFlush.ts — Drena todas las sesiones con cola, no solo la abierta.
 * Contexto: Terminar sin red deja al atleta en la lista; el emisor del portal usa el mismo flush.
 */

import { listSessionIdsWithPendingWork } from "./athleteSessionDb";
import { flushPendingSessionSync, type FlushResult } from "./athleteSessionFlush";
import type { AthleteSessionSyncAdapter } from "./athleteSessionTypes";

export interface PortalFlushResult {
    sessionIds: number[];
    results: FlushResult[];
}

export async function flushAllPendingAthleteSessions(
    adapter: AthleteSessionSyncAdapter
): Promise<PortalFlushResult> {
    const sessionIds = await listSessionIdsWithPendingWork();
    const results: FlushResult[] = [];
    for (const sessionId of sessionIds) {
        results.push(await flushPendingSessionSync(sessionId, adapter));
    }
    return { sessionIds, results };
}
