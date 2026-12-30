/**
 * athleteSessionDb.draft.spec.ts — Borrador ligado al usuario, upgrade v3→v4 y fallo de IndexedDB.
 *
 * Contexto: la cola de series ya puede estar en v3. Subir a v4 no puede perderla.
 * Sin fake-indexeddb en el repo: este spec monta un IndexedDB mínimo en memoria.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AthleteLoggerDraft, PendingExecutionLog } from "./athleteSessionTypes";

type StoreData = Map<string, Record<string, unknown>>;

interface FakeStore {
    keyPath: string;
    indexes: Map<string, string | string[]>;
    rows: StoreData;
}

interface FakeDbState {
    version: number;
    stores: Map<string, FakeStore>;
}

const databases = new Map<string, FakeDbState>();

function keyOf(row: Record<string, unknown>, keyPath: string): string {
    return String(row[keyPath]);
}

function indexValue(row: Record<string, unknown>, keyPath: string | string[]): IDBValidKey {
    if (Array.isArray(keyPath)) {
        return keyPath.map((part) => row[part]) as IDBValidKey;
    }
    return row[keyPath] as IDBValidKey;
}

function keysEqual(a: IDBValidKey, b: IDBValidKey): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

class FakeRequest<T> {
    result!: T;
    error: Error | null = null;
    onsuccess: ((ev: { target: FakeRequest<T> }) => void) | null = null;
    onerror: ((ev: { target: FakeRequest<T> }) => void) | null = null;
    onupgradeneeded: ((ev: { target: FakeRequest<T>; oldVersion: number }) => void) | null =
        null;
}

function succeed<T>(request: FakeRequest<T>, result: T, tx?: FakeTransaction): void {
    request.result = result;
    setTimeout(() => {
        request.onsuccess?.({ target: request });
        tx?.endRequest();
    }, 0);
}

function createFakeIndexedDb() {
    return {
        open(name: string, version: number) {
            const request = new FakeRequest<FakeDatabase>();
            setTimeout(() => {
                let state = databases.get(name);
                const oldVersion = state?.version ?? 0;
                if (!state) {
                    state = { version: 0, stores: new Map() };
                    databases.set(name, state);
                }
                const db = new FakeDatabase(name, state);
                request.result = db;
                try {
                    if (version > oldVersion) {
                        request.onupgradeneeded?.({ target: request, oldVersion });
                        state.version = version;
                    }
                    succeed(request, db);
                } catch (error) {
                    request.error = error instanceof Error ? error : new Error(String(error));
                    setTimeout(() => request.onerror?.({ target: request }), 0);
                }
            });
            return request;
        },
    };
}

class FakeDatabase {
    constructor(
        readonly name: string,
        readonly state: FakeDbState
    ) {}

    get objectStoreNames() {
        const names = [...this.state.stores.keys()];
        return {
            contains: (storeName: string) => names.includes(storeName),
            *[Symbol.iterator]() {
                yield* names;
            },
            length: names.length,
        };
    }

    createObjectStore(storeName: string, options: { keyPath: string }) {
        const store: FakeStore = {
            keyPath: options.keyPath,
            indexes: new Map(),
            rows: new Map(),
        };
        this.state.stores.set(storeName, store);
        return {
            createIndex: (indexName: string, keyPath: string | string[]) => {
                store.indexes.set(indexName, keyPath);
            },
        };
    }

    transaction(storeNames: string | string[], _mode: IDBTransactionMode) {
        const names = Array.isArray(storeNames) ? storeNames : [storeNames];
        const tx = new FakeTransaction(this.state, names);
        return tx;
    }

    close() {
        // In-memory: nothing to release.
    }
}

class FakeTransaction {
    onerror: (() => void) | null = null;
    onabort: (() => void) | null = null;
    error: Error | null = null;
    private completeHandler: (() => void) | null = null;
    private pending = 0;
    private completed = false;

    constructor(
        private readonly state: FakeDbState,
        private readonly storeNames: string[]
    ) {}

    get oncomplete() {
        return this.completeHandler;
    }

    set oncomplete(handler: (() => void) | null) {
        this.completeHandler = handler;
        this.scheduleCompleteIfIdle();
    }

    beginRequest() {
        this.pending += 1;
        this.completed = false;
    }

    endRequest() {
        this.pending = Math.max(0, this.pending - 1);
        this.scheduleCompleteIfIdle();
    }

    private scheduleCompleteIfIdle() {
        if (this.pending > 0 || this.completeHandler == null) return;
        setTimeout(() => {
            if (this.pending > 0 || this.completed) return;
            this.completed = true;
            this.completeHandler?.();
        }, 0);
    }

    objectStore(storeName: string) {
        const store = this.state.stores.get(storeName);
        if (!store) throw new Error(`missing store ${storeName}`);
        return new FakeObjectStore(store, this);
    }
}

class FakeObjectStore {
    constructor(
        private readonly store: FakeStore,
        private readonly tx: FakeTransaction
    ) {}

    put(row: Record<string, unknown>) {
        const request = new FakeRequest<IDBValidKey>();
        this.tx.beginRequest();
        this.store.rows.set(keyOf(row, this.store.keyPath), row);
        succeed(request, keyOf(row, this.store.keyPath), this.tx);
        return request;
    }

    get(key: string) {
        const request = new FakeRequest<Record<string, unknown> | undefined>();
        this.tx.beginRequest();
        succeed(request, this.store.rows.get(String(key)), this.tx);
        return request;
    }

    getAll() {
        const request = new FakeRequest<Record<string, unknown>[]>();
        this.tx.beginRequest();
        succeed(request, [...this.store.rows.values()], this.tx);
        return request;
    }

    delete(key: string) {
        const request = new FakeRequest<undefined>();
        this.tx.beginRequest();
        this.store.rows.delete(String(key));
        succeed(request, undefined, this.tx);
        return request;
    }

    index(indexName: string) {
        const keyPath = this.store.indexes.get(indexName);
        if (keyPath == null) throw new Error(`missing index ${indexName}`);
        return {
            getAll: (query: IDBValidKey) => {
                const request = new FakeRequest<Record<string, unknown>[]>();
                this.tx.beginRequest();
                const rows = [...this.store.rows.values()].filter((row) =>
                    keysEqual(indexValue(row, keyPath), query)
                );
                succeed(request, rows, this.tx);
                return request;
            },
            openCursor: (range: { only: IDBValidKey }) => {
                const request = new FakeRequest<{
                    delete: () => void;
                    continue: () => void;
                } | null>();
                this.tx.beginRequest();
                const matches = [...this.store.rows.entries()].filter(([, row]) =>
                    keysEqual(indexValue(row, keyPath), range.only)
                );
                let cursorIndex = 0;
                const emit = () => {
                    if (cursorIndex >= matches.length) {
                        succeed(request, null, this.tx);
                        return;
                    }
                    const [rowKey] = matches[cursorIndex];
                    succeed(
                        request,
                        {
                            delete: () => {
                                this.store.rows.delete(rowKey);
                            },
                            continue: () => {
                                cursorIndex += 1;
                                this.tx.beginRequest();
                                setTimeout(emit, 0);
                            },
                        },
                        this.tx
                    );
                };
                setTimeout(emit, 0);
                return request;
            },
        };
    }
}

const pendingExecution: PendingExecutionLog = {
    id: "exec-1",
    sessionId: 41,
    stepKey: "block-1-r1-A1",
    payload: {
        session_id: 41,
        step_key: "block-1-r1-A1",
        exercise_id: 7,
        weight_kg: 20,
        reps: 11,
    } as PendingExecutionLog["payload"],
    ts: 1,
    retryCount: 0,
};

function draftFor(userId: number): AthleteLoggerDraft {
    return {
        id: `${userId}:41:single-1`,
        userId,
        sessionId: 41,
        stepKey: "single-1",
        updatedAt: 10,
        single: { reps: 14 },
    };
}

async function seedVersion3WithPendingExecution(): Promise<void> {
    await new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("nexia-athlete-offline", 3);
        request.onerror = () => reject(request.error ?? new Error("seed open failed"));
        request.onupgradeneeded = () => {
            const db = request.result;
            db.createObjectStore("sessionSnapshots", { keyPath: "sessionId" });
            const logs = db.createObjectStore("pendingLogs", { keyPath: "id" });
            logs.createIndex("sessionId", "sessionId", { unique: false });
            const executions = db.createObjectStore("pendingExecutions", { keyPath: "id" });
            executions.createIndex("sessionId", "sessionId", { unique: false });
            executions.createIndex("sessionStep", ["sessionId", "stepKey"], { unique: false });
            const timed = db.createObjectStore("pendingTimedResults", { keyPath: "id" });
            timed.createIndex("sessionId", "sessionId", { unique: false });
            timed.createIndex("sessionStep", ["sessionId", "stepKey"], { unique: false });
            db.createObjectStore("pendingCompletes", { keyPath: "sessionId" });
            const notes = db.createObjectStore("pendingExerciseNotes", { keyPath: "id" });
            notes.createIndex("sessionId", "sessionId", { unique: false });
            notes.createIndex("sessionSlot", ["sessionId", "blockExerciseId"], {
                unique: false,
            });
        };
        request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("pendingExecutions", "readwrite");
            tx.objectStore("pendingExecutions").put(pendingExecution);
            tx.oncomplete = () => {
                db.close();
                resolve();
            };
            tx.onerror = () => reject(tx.error ?? new Error("seed put failed"));
        };
    });
}

describe("athleteSessionDb drafts", () => {
    beforeEach(() => {
        databases.clear();
        vi.stubGlobal("indexedDB", createFakeIndexedDb());
        vi.stubGlobal("IDBKeyRange", {
            only: (value: IDBValidKey) => ({ only: value }),
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it("subir de v3 a v4 conserva la cola de series pendientes", async () => {
        await seedVersion3WithPendingExecution();
        const { getPendingExecutions, getAthleteLoggerDraft } = await import("./athleteSessionDb");
        const pending = await getPendingExecutions(41);
        expect(pending).toHaveLength(1);
        expect(pending[0]?.id).toBe("exec-1");
        expect(pending[0]?.payload.reps).toBe(11);
        await expect(getAthleteLoggerDraft(1, 41, "single-1")).resolves.toBeNull();
    });

    it("tras el upgrade, guardar un borrador no borra la cola", async () => {
        await seedVersion3WithPendingExecution();
        const { saveAthleteLoggerDraft, getPendingExecutions, getAthleteLoggerDraft } =
            await import("./athleteSessionDb");
        await expect(getPendingExecutions(41)).resolves.toHaveLength(1);
        await expect(saveAthleteLoggerDraft(draftFor(1))).resolves.toBe(true);
        await expect(getAthleteLoggerDraft(1, 41, "single-1")).resolves.toMatchObject({
            single: { reps: 14 },
        });
        const pending = await getPendingExecutions(41);
        expect(pending).toHaveLength(1);
        expect(pending[0]?.payload.reps).toBe(11);
        const { clearAthleteLoggerDraftsForUser } = await import("./athleteSessionDb");
        await expect(clearAthleteLoggerDraftsForUser(1)).resolves.toBe(true);
        await expect(getAthleteLoggerDraft(1, 41, "single-1")).resolves.toBeNull();
        await expect(getPendingExecutions(41)).resolves.toHaveLength(1);
    });

    it("el borrador de un usuario no lo lee otro", async () => {
        const {
            saveAthleteLoggerDraft,
            getAthleteLoggerDraft,
        } = await import("./athleteSessionDb");
        await expect(saveAthleteLoggerDraft(draftFor(1))).resolves.toBe(true);
        await expect(getAthleteLoggerDraft(2, 41, "single-1")).resolves.toBeNull();
        await expect(getAthleteLoggerDraft(1, 41, "single-1")).resolves.toMatchObject({
            userId: 1,
        });
    });

    it("si IndexedDB no está, el borrador no lanza", async () => {
        vi.stubGlobal("indexedDB", undefined);
        const {
            saveAthleteLoggerDraft,
            getAthleteLoggerDraft,
            removeAthleteLoggerDraft,
            clearAthleteLoggerDraftsForUser,
        } = await import("./athleteSessionDb");
        await expect(saveAthleteLoggerDraft(draftFor(1))).resolves.toBe(false);
        await expect(getAthleteLoggerDraft(1, 41, "single-1")).resolves.toBeNull();
        await expect(removeAthleteLoggerDraft(1, 41, "single-1")).resolves.toBe(false);
        await expect(clearAthleteLoggerDraftsForUser(1)).resolves.toBe(false);
    });
});
