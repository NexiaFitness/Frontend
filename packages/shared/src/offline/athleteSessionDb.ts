/**
 * athleteSessionDb.ts — IndexedDB wrapper para offline atleta (F1).
 *
 * El texto de «Ver técnica» (H8-A) vive en otra base (athleteTechniqueDb) para no subir
 * la versión de esta: la cola de series no depende de él.
 * v4 añade loggerDrafts. El upgrade solo crea almacenes que falten: no borra la cola.
 * Pasa de 400 líneas: la cola, la copia de sesión y el borrador local comparten esta base.
 */

import { athleteLoggerDraftId } from "./athleteLoggerDraft";
import { clearSessionTechnique } from "./athleteTechniqueDb";
import type {
    AthleteLoggerDraft,
    AthleteSessionSnapshot,
    PendingAthleteExerciseNoteLog,
    PendingExecutionLog,
    PendingExerciseLog,
    PendingSessionComplete,
    PendingTimedResultLog,
} from "./athleteSessionTypes";

const DB_NAME = "nexia-athlete-offline";
const DB_VERSION = 4;

const STORE_SNAPSHOTS = "sessionSnapshots";
const STORE_PENDING_LOGS = "pendingLogs";
const STORE_PENDING_EXECUTIONS = "pendingExecutions";
const STORE_PENDING_TIMED = "pendingTimedResults";
const STORE_PENDING_EXERCISE_NOTES = "pendingExerciseNotes";
const STORE_PENDING_COMPLETES = "pendingCompletes";
const STORE_LOGGER_DRAFTS = "loggerDrafts";

export function isIndexedDbAvailable(): boolean {
    return typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (!isIndexedDbAvailable()) {
            reject(new Error("IndexedDB not available"));
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error ?? new Error("IDB open failed"));
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
                db.createObjectStore(STORE_SNAPSHOTS, { keyPath: "sessionId" });
            }
            if (!db.objectStoreNames.contains(STORE_PENDING_LOGS)) {
                const store = db.createObjectStore(STORE_PENDING_LOGS, { keyPath: "id" });
                store.createIndex("sessionId", "sessionId", { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PENDING_EXECUTIONS)) {
                const store = db.createObjectStore(STORE_PENDING_EXECUTIONS, {
                    keyPath: "id",
                });
                store.createIndex("sessionId", "sessionId", { unique: false });
                store.createIndex("sessionStep", ["sessionId", "stepKey"], { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PENDING_TIMED)) {
                const store = db.createObjectStore(STORE_PENDING_TIMED, { keyPath: "id" });
                store.createIndex("sessionId", "sessionId", { unique: false });
                store.createIndex("sessionStep", ["sessionId", "stepKey"], { unique: false });
            }
            if (!db.objectStoreNames.contains(STORE_PENDING_COMPLETES)) {
                db.createObjectStore(STORE_PENDING_COMPLETES, { keyPath: "sessionId" });
            }
            if (!db.objectStoreNames.contains(STORE_PENDING_EXERCISE_NOTES)) {
                const store = db.createObjectStore(STORE_PENDING_EXERCISE_NOTES, {
                    keyPath: "id",
                });
                store.createIndex("sessionId", "sessionId", { unique: false });
                store.createIndex("sessionSlot", ["sessionId", "blockExerciseId"], {
                    unique: false,
                });
            }
            if (!db.objectStoreNames.contains(STORE_LOGGER_DRAFTS)) {
                const store = db.createObjectStore(STORE_LOGGER_DRAFTS, { keyPath: "id" });
                store.createIndex("sessionId", "sessionId", { unique: false });
                store.createIndex("userId", "userId", { unique: false });
                store.createIndex("userSession", ["userId", "sessionId"], { unique: false });
            }
        };
    });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error("IDB request failed"));
    });
}

export async function saveSessionSnapshot(snapshot: AthleteSessionSnapshot): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_SNAPSHOTS, "readwrite");
    await requestToPromise(tx.objectStore(STORE_SNAPSHOTS).put(snapshot));
    db.close();
}

export async function getSessionSnapshot(
    sessionId: number
): Promise<AthleteSessionSnapshot | null> {
    const db = await openDb();
    const tx = db.transaction(STORE_SNAPSHOTS, "readonly");
    const result = await requestToPromise(tx.objectStore(STORE_SNAPSHOTS).get(sessionId));
    db.close();
    return (result as AthleteSessionSnapshot | undefined) ?? null;
}

export async function addPendingLog(log: PendingExerciseLog): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_LOGS, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_LOGS).put(log));
    db.close();
}

export async function getPendingLogs(sessionId?: number): Promise<PendingExerciseLog[]> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_LOGS, "readonly");
    const store = tx.objectStore(STORE_PENDING_LOGS);
    const result =
        sessionId != null
            ? await requestToPromise(store.index("sessionId").getAll(sessionId))
            : await requestToPromise(store.getAll());
    db.close();
    return (result as PendingExerciseLog[]) ?? [];
}

export async function removePendingLog(id: string): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_LOGS, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_LOGS).delete(id));
    db.close();
}

export async function addPendingExecution(log: PendingExecutionLog): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXECUTIONS, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_EXECUTIONS).put(log));
    db.close();
}

export async function getPendingExecutions(
    sessionId?: number
): Promise<PendingExecutionLog[]> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXECUTIONS, "readonly");
    const store = tx.objectStore(STORE_PENDING_EXECUTIONS);
    const result =
        sessionId != null
            ? await requestToPromise(store.index("sessionId").getAll(sessionId))
            : await requestToPromise(store.getAll());
    db.close();
    return (result as PendingExecutionLog[]) ?? [];
}

export async function removePendingExecution(id: string): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXECUTIONS, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_EXECUTIONS).delete(id));
    db.close();
}

export async function addPendingTimedResult(log: PendingTimedResultLog): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_TIMED, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_TIMED).put(log));
    db.close();
}

export async function getPendingTimedResults(
    sessionId?: number
): Promise<PendingTimedResultLog[]> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_TIMED, "readonly");
    const store = tx.objectStore(STORE_PENDING_TIMED);
    const result =
        sessionId != null
            ? await requestToPromise(store.index("sessionId").getAll(sessionId))
            : await requestToPromise(store.getAll());
    db.close();
    return (result as PendingTimedResultLog[]) ?? [];
}

export async function removePendingTimedResult(id: string): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_TIMED, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_TIMED).delete(id));
    db.close();
}

export async function addPendingExerciseNote(log: PendingAthleteExerciseNoteLog): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXERCISE_NOTES, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_EXERCISE_NOTES).put(log));
    db.close();
}

export async function getPendingExerciseNotes(
    sessionId?: number
): Promise<PendingAthleteExerciseNoteLog[]> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXERCISE_NOTES, "readonly");
    const store = tx.objectStore(STORE_PENDING_EXERCISE_NOTES);
    const result =
        sessionId != null
            ? await requestToPromise(store.index("sessionId").getAll(sessionId))
            : await requestToPromise(store.getAll());
    db.close();
    return (result as PendingAthleteExerciseNoteLog[]) ?? [];
}

export async function removePendingExerciseNote(id: string): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_EXERCISE_NOTES, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_EXERCISE_NOTES).delete(id));
    db.close();
}

export async function addPendingComplete(entry: PendingSessionComplete): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_COMPLETES, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_COMPLETES).put(entry));
    db.close();
}

export async function getPendingCompletes(): Promise<PendingSessionComplete[]> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_COMPLETES, "readonly");
    const result = await requestToPromise(tx.objectStore(STORE_PENDING_COMPLETES).getAll());
    db.close();
    return (result as PendingSessionComplete[]) ?? [];
}

export async function removePendingComplete(sessionId: number): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(STORE_PENDING_COMPLETES, "readwrite");
    await requestToPromise(tx.objectStore(STORE_PENDING_COMPLETES).delete(sessionId));
    db.close();
}

export async function clearSessionOfflineData(sessionId: number): Promise<void> {
    const db = await openDb();
    const tx = db.transaction(
        [
            STORE_SNAPSHOTS,
            STORE_PENDING_LOGS,
            STORE_PENDING_EXECUTIONS,
            STORE_PENDING_TIMED,
            STORE_PENDING_EXERCISE_NOTES,
            STORE_PENDING_COMPLETES,
            STORE_LOGGER_DRAFTS,
        ],
        "readwrite"
    );
    tx.objectStore(STORE_SNAPSHOTS).delete(sessionId);
    tx.objectStore(STORE_PENDING_COMPLETES).delete(sessionId);

    for (const storeName of [
        STORE_PENDING_LOGS,
        STORE_PENDING_EXECUTIONS,
        STORE_PENDING_TIMED,
        STORE_PENDING_EXERCISE_NOTES,
        STORE_LOGGER_DRAFTS,
    ]) {
        const logStore = tx.objectStore(storeName);
        const index = logStore.index("sessionId");
        await new Promise<void>((resolve, reject) => {
            const req = index.openCursor(IDBKeyRange.only(sessionId));
            req.onsuccess = () => {
                const cursor = req.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                } else {
                    resolve();
                }
            };
            req.onerror = () => reject(req.error ?? new Error("IDB cursor failed"));
        });
    }

    await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IDB clear failed"));
    });
    db.close();
    // After the run data, and never failing it: the technique cache is secondary (H8-A).
    await clearSessionTechnique(sessionId);
}

/** Sesiones con cola o cierre pendiente, para drenar al arrancar el portal. */
export async function listSessionIdsWithPendingWork(): Promise<number[]> {
    if (!isIndexedDbAvailable()) return [];
    const ids = new Set<number>();
    for (const row of await getPendingLogs()) ids.add(row.sessionId);
    for (const row of await getPendingExecutions()) ids.add(row.sessionId);
    for (const row of await getPendingTimedResults()) ids.add(row.sessionId);
    for (const row of await getPendingExerciseNotes()) ids.add(row.sessionId);
    for (const row of await getPendingCompletes()) ids.add(row.sessionId);
    return [...ids].sort((a, b) => a - b);
}

/** Sesiones con trabajo que aún se puede reenviar solo (no rechazado). */
export async function listSessionIdsWithRetryableWork(): Promise<number[]> {
    if (!isIndexedDbAvailable()) return [];
    const ids = new Set<number>();
    const rejectedIds = new Set<number>();
    for (const row of await getPendingLogs()) {
        if (row.rejected) rejectedIds.add(row.sessionId);
        else ids.add(row.sessionId);
    }
    for (const row of await getPendingExecutions()) {
        if (row.rejected) rejectedIds.add(row.sessionId);
        else ids.add(row.sessionId);
    }
    for (const row of await getPendingTimedResults()) {
        if (row.rejected) rejectedIds.add(row.sessionId);
        else ids.add(row.sessionId);
    }
    for (const row of await getPendingExerciseNotes()) {
        if (row.rejected) rejectedIds.add(row.sessionId);
        else ids.add(row.sessionId);
    }
    for (const row of await getPendingCompletes()) {
        if (!rejectedIds.has(row.sessionId)) ids.add(row.sessionId);
    }
    return [...ids].sort((a, b) => a - b);
}

export async function countPendingForSession(sessionId: number): Promise<number> {
    const logs = await getPendingLogs(sessionId);
    const executions = await getPendingExecutions(sessionId);
    const timed = await getPendingTimedResults(sessionId);
    const notes = await getPendingExerciseNotes(sessionId);
    const completes = await getPendingCompletes();
    const hasComplete = completes.some((c) => c.sessionId === sessionId);
    return logs.length + executions.length + timed.length + notes.length + (hasComplete ? 1 : 0);
}

async function withDraftStore<T>(
    mode: IDBTransactionMode,
    run: (store: IDBObjectStore) => Promise<T>
): Promise<T | null> {
    try {
        const db = await openDb();
        try {
            const tx = db.transaction(STORE_LOGGER_DRAFTS, mode);
            return await run(tx.objectStore(STORE_LOGGER_DRAFTS));
        } finally {
            db.close();
        }
    } catch {
        return null;
    }
}

/** Guarda el borrador. false si IndexedDB no está o falla; nunca lanza. */
export async function saveAthleteLoggerDraft(draft: AthleteLoggerDraft): Promise<boolean> {
    const saved = await withDraftStore("readwrite", async (store) => {
        await requestToPromise(store.put(draft));
        return true;
    });
    return saved === true;
}

/** Borrador de este usuario, sesión y paso. null si no hay, es de otro usuario o falló. */
export async function getAthleteLoggerDraft(
    userId: number,
    sessionId: number,
    stepKey: string
): Promise<AthleteLoggerDraft | null> {
    const found = await withDraftStore("readonly", async (store) => {
        const result = await requestToPromise(
            store.get(athleteLoggerDraftId(userId, sessionId, stepKey))
        );
        return (result as AthleteLoggerDraft | undefined) ?? null;
    });
    if (!found || found.userId !== userId) return null;
    return found;
}

export async function removeAthleteLoggerDraft(
    userId: number,
    sessionId: number,
    stepKey: string
): Promise<boolean> {
    const removed = await withDraftStore("readwrite", async (store) => {
        await requestToPromise(
            store.delete(athleteLoggerDraftId(userId, sessionId, stepKey))
        );
        return true;
    });
    return removed === true;
}

/** Borra los borradores de un usuario. El logout a propósito lo llama; la sesión caducada no. */
export async function clearAthleteLoggerDraftsForUser(userId: number): Promise<boolean> {
    try {
        const db = await openDb();
        try {
            const tx = db.transaction(STORE_LOGGER_DRAFTS, "readwrite");
            const index = tx.objectStore(STORE_LOGGER_DRAFTS).index("userId");
            await new Promise<void>((resolve, reject) => {
                const req = index.openCursor(IDBKeyRange.only(userId));
                req.onsuccess = () => {
                    const cursor = req.result;
                    if (cursor) {
                        cursor.delete();
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };
                req.onerror = () => reject(req.error ?? new Error("IDB cursor failed"));
            });
            await new Promise<void>((resolve, reject) => {
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error ?? new Error("IDB clear failed"));
            });
            return true;
        } finally {
            db.close();
        }
    } catch {
        return false;
    }
}
