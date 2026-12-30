/**
 * useAthleteRunLoggerDraft.ts — Borrador local del logger guiado, sin preguntar al salir.
 *
 * Contexto: AthleteSessionRunPage. No cuenta como hecho hasta Guardar.
 * Notas de mantenimiento: solo campos tocados; si IndexedDB falla, el guiado sigue como hoy.
 * El archivo de orquestación del run y la página no crecen: este hook envuelve los setters.
 * Pasa de 400 líneas: restore, persistencia y los setters envueltos viven juntos a propósito.
 *
 * @author Frontend Team
 * @since v14.0.21
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { selectUser } from "@nexia/shared";
import {
    athleteLoggerDraftHasContent,
    athleteLoggerDraftId,
} from "@nexia/shared/offline/athleteLoggerDraft";
import {
    getAthleteLoggerDraft,
    removeAthleteLoggerDraft,
    saveAthleteLoggerDraft,
} from "@nexia/shared/offline/athleteSessionDb";
import type {
    AthleteLoggerDraft,
    AthleteLoggerDraftSlotFields,
} from "@nexia/shared/offline/athleteSessionTypes";
import type { SlotLogValues } from "@/components/athlete/logging/AthleteMultiSlotLogger";
import type { AthleteRunRestPhase } from "@/hooks/athlete/useAthleteRunRestFlow";
import {
    getAthleteRunLiveEmomClose,
    setAthleteRunDraftResume,
} from "@/hooks/athlete/athleteRunDraftResume";

export interface UseAthleteRunLoggerDraftOptions {
    sessionId: number;
    stepKey: string | null;
    isTimedBlock: boolean;
    isCurrentStepSaved: boolean;
    restPhase: AthleteRunRestPhase;
    weight: number | null;
    reps: number;
    rpe: number | null;
    slotLogs: Record<string, SlotLogValues>;
    roundRpe: number | null;
    amrapRounds: number;
    amrapPartialReps: Record<string, number>;
    emomAsPlanned: boolean | null;
    emomAthleteNote: string;
    forTimeTotalSeconds: number;
    noteSlotIds: readonly number[];
    getDraftForSlot: (blockExerciseId: number) => string;
    setWeight: (value: number | null) => void;
    setReps: (value: number) => void;
    setRpe: (value: number | null) => void;
    updateSlotLog: (slotKey: string, patch: Partial<SlotLogValues>) => void;
    setRoundRpe: (value: number | null) => void;
    setAmrapRounds: (value: number) => void;
    updateAmrapPartialReps: (stepKey: string, value: number) => void;
    convertAmrapPartialToFullRound: () => void;
    setEmomAsPlanned: (value: boolean) => void;
    setEmomAthleteNote: (value: string) => void;
    onForTimeTotalSecondsChange: (seconds: number) => void;
    setDraftForSlot: (blockExerciseId: number, value: string) => void;
}

interface TouchedDraftFields {
    singleWeight: boolean;
    singleReps: boolean;
    singleRpe: boolean;
    slots: Record<string, AthleteLoggerDraftSlotFields>;
    roundRpe: boolean;
    amrapRounds: boolean;
    amrapPartial: boolean;
    emomAsPlanned: boolean;
    emomAthleteNote: boolean;
    forTimeTotalSeconds: boolean;
    notes: Record<string, string>;
}

function emptyTouched(): TouchedDraftFields {
    return {
        singleWeight: false,
        singleReps: false,
        singleRpe: false,
        slots: {},
        roundRpe: false,
        amrapRounds: false,
        amrapPartial: false,
        emomAsPlanned: false,
        emomAthleteNote: false,
        forTimeTotalSeconds: false,
        notes: {},
    };
}

export function useAthleteRunLoggerDraft(options: UseAthleteRunLoggerDraftOptions) {
    const userId = useSelector(selectUser)?.id ?? null;
    const [unsavedVisible, setUnsavedVisible] = useState(false);
    const [readyToPersist, setReadyToPersist] = useState(false);
    const [notesEpoch, setNotesEpoch] = useState(0);
    const touchedRef = useRef<TouchedDraftFields>(emptyTouched());
    const restoredUnsavedRef = useRef(false);
    const persistSnapshotRef = useRef<{
        userId: number;
        options: UseAthleteRunLoggerDraftOptions;
        touched: TouchedDraftFields;
    } | null>(null);
    const persistQueueRef = useRef(Promise.resolve());
    const restoreEpochRef = useRef(0);
    const previousStepKeyRef = useRef<string | null>(null);
    const optionsRef = useRef(options);
    optionsRef.current = options;

    const persistNow = useCallback(() => {
        const epoch = restoreEpochRef.current;
        const run = persistQueueRef.current.then(async () => {
            const snapshot = persistSnapshotRef.current;
            if (!snapshot) return;
            const current = snapshot.options;
            const persistUserId = snapshot.userId;
            if (!current.stepKey) return;
            if (current.stepKey !== optionsRef.current.stepKey) return;
            const persistStepKey = current.stepKey;
            const applyUiIfCurrent = () =>
                restoreEpochRef.current === epoch &&
                optionsRef.current.stepKey === persistStepKey;
            if (current.isCurrentStepSaved) {
                await removeAthleteLoggerDraft(
                    persistUserId,
                    current.sessionId,
                    persistStepKey
                );
                if (!applyUiIfCurrent()) return;
                restoredUnsavedRef.current = false;
                setUnsavedVisible(false);
                return;
            }

            const touched = snapshot.touched;
            const loggingRest = current.restPhase === "logging_rest";
            const timedClose = current.isTimedBlock && loggingRest;
            const liveEmom = getAthleteRunLiveEmomClose();
            const draft: AthleteLoggerDraft = {
                id: athleteLoggerDraftId(persistUserId, current.sessionId, current.stepKey),
                userId: persistUserId,
                sessionId: current.sessionId,
                stepKey: current.stepKey,
                updatedAt: Date.now(),
            };

            if (timedClose) {
                draft.timedClose = true;
                draft.emomFinishedEarly = liveEmom.finishedEarly;
                draft.emomIntervalIndex = liveEmom.intervalIndex;
                if (current.forTimeTotalSeconds > 0) {
                    draft.forTimeTotalSeconds = current.forTimeTotalSeconds;
                }
            }
            if (touched.singleWeight || touched.singleReps || touched.singleRpe) {
                draft.single = {};
                if (touched.singleWeight) draft.single.weight = current.weight;
                if (touched.singleReps) draft.single.reps = current.reps;
                if (touched.singleRpe) draft.single.rpe = current.rpe;
            }
            if (Object.keys(touched.slots).length > 0) {
                draft.slots = {};
                for (const [slotKey, fields] of Object.entries(touched.slots)) {
                    const live = current.slotLogs[slotKey];
                    const next: AthleteLoggerDraftSlotFields = {};
                    if (fields.weight !== undefined) next.weight = live?.weight ?? fields.weight;
                    if (fields.reps !== undefined) next.reps = live?.reps ?? fields.reps;
                    if (fields.durationSeconds !== undefined) {
                        next.durationSeconds = live?.durationSeconds ?? fields.durationSeconds;
                    }
                    if (fields.effortValue !== undefined) {
                        next.effortValue = live?.effortValue ?? fields.effortValue;
                    }
                    draft.slots[slotKey] = next;
                }
            }
            if (touched.roundRpe) draft.roundRpe = current.roundRpe;
            if (touched.amrapRounds) draft.amrapRounds = current.amrapRounds;
            if (touched.amrapPartial) draft.amrapPartialReps = { ...current.amrapPartialReps };
            if (touched.emomAsPlanned) draft.emomAsPlanned = current.emomAsPlanned;
            if (touched.emomAthleteNote) draft.emomAthleteNote = current.emomAthleteNote;
            if (touched.forTimeTotalSeconds) {
                draft.forTimeTotalSeconds = current.forTimeTotalSeconds;
            }
            if (Object.keys(touched.notes).length > 0) {
                draft.notes = { ...touched.notes };
            }
            if (loggingRest && athleteLoggerDraftHasContent(draft)) {
                draft.loggingRest = true;
            }

            if (!athleteLoggerDraftHasContent(draft)) {
                await removeAthleteLoggerDraft(
                    persistUserId,
                    current.sessionId,
                    persistStepKey
                );
                if (!applyUiIfCurrent()) return;
                restoredUnsavedRef.current = false;
                setUnsavedVisible(false);
                return;
            }

            await saveAthleteLoggerDraft(draft);
            if (applyUiIfCurrent() && restoredUnsavedRef.current) {
                setUnsavedVisible(true);
            }
        });
        persistQueueRef.current = run.then(
            () => undefined,
            () => undefined
        );
        return run;
    }, []);

    useEffect(() => {
        restoreEpochRef.current += 1;
        touchedRef.current = emptyTouched();
        restoredUnsavedRef.current = false;
        setReadyToPersist(false);
        setUnsavedVisible(false);
        setAthleteRunDraftResume(null);

        const current = optionsRef.current;
        const previousStepKey = previousStepKeyRef.current;
        previousStepKeyRef.current = current.stepKey;
        // Tras Guardar el guiado avanza: el borrador del paso anterior ya no sirve
        // y no puede reaparecer si el atleta vuelve a esa clave.
        if (
            userId != null &&
            previousStepKey != null &&
            current.stepKey != null &&
            previousStepKey !== current.stepKey
        ) {
            void removeAthleteLoggerDraft(userId, current.sessionId, previousStepKey);
        }
        // Sin clave de paso el logger aún no está listo: persistir ahora
        // borraría el borrador con campos vacíos de hidratación.
        if (userId == null || !current.stepKey) {
            return;
        }

        let cancelled = false;
        const stepKey = current.stepKey;
        const epoch = restoreEpochRef.current;

        void (async () => {
            if (current.isCurrentStepSaved) {
                await removeAthleteLoggerDraft(userId, current.sessionId, stepKey);
                if (!cancelled && restoreEpochRef.current === epoch) {
                    setReadyToPersist(true);
                }
                return;
            }

            const draft = await getAthleteLoggerDraft(userId, current.sessionId, stepKey);
            if (cancelled || restoreEpochRef.current !== epoch) return;
            if (!draft || !athleteLoggerDraftHasContent(draft)) {
                setReadyToPersist(true);
                return;
            }

            const latest = optionsRef.current;
            if (draft.loggingRest || draft.timedClose) {
                setAthleteRunDraftResume({
                    stepKey,
                    loggingRest: Boolean(draft.loggingRest || draft.timedClose),
                    timedClose: Boolean(draft.timedClose),
                    emomFinishedEarly: Boolean(draft.emomFinishedEarly),
                    emomIntervalIndex: draft.emomIntervalIndex ?? 0,
                    forTimeElapsedSeconds: draft.forTimeTotalSeconds ?? null,
                });
            }

            const touched = emptyTouched();
            if (draft.single) {
                if (draft.single.weight !== undefined) {
                    latest.setWeight(draft.single.weight);
                    touched.singleWeight = true;
                }
                if (draft.single.reps !== undefined) {
                    latest.setReps(draft.single.reps);
                    touched.singleReps = true;
                }
                if (draft.single.rpe !== undefined) {
                    latest.setRpe(draft.single.rpe);
                    touched.singleRpe = true;
                }
            }
            if (draft.slots) {
                for (const [slotKey, fields] of Object.entries(draft.slots)) {
                    latest.updateSlotLog(slotKey, fields);
                    touched.slots[slotKey] = { ...fields };
                }
            }
            if (draft.roundRpe !== undefined) {
                latest.setRoundRpe(draft.roundRpe);
                touched.roundRpe = true;
            }
            if (draft.amrapRounds !== undefined) {
                latest.setAmrapRounds(draft.amrapRounds);
                touched.amrapRounds = true;
            }
            if (draft.amrapPartialReps) {
                for (const [slotKey, value] of Object.entries(draft.amrapPartialReps)) {
                    latest.updateAmrapPartialReps(slotKey, value);
                }
                touched.amrapPartial = true;
            }
            if (draft.emomAsPlanned !== undefined && draft.emomAsPlanned !== null) {
                latest.setEmomAsPlanned(draft.emomAsPlanned);
                touched.emomAsPlanned = true;
            }
            if (draft.emomAthleteNote !== undefined) {
                latest.setEmomAthleteNote(draft.emomAthleteNote);
                touched.emomAthleteNote = true;
            }
            if (draft.forTimeTotalSeconds !== undefined) {
                latest.onForTimeTotalSecondsChange(draft.forTimeTotalSeconds);
                touched.forTimeTotalSeconds = true;
            }
            if (draft.notes) {
                for (const [slotId, note] of Object.entries(draft.notes)) {
                    latest.setDraftForSlot(Number(slotId), note);
                    touched.notes[slotId] = note;
                }
            }
            touchedRef.current = touched;
            restoredUnsavedRef.current = true;
            setUnsavedVisible(true);
            setReadyToPersist(true);
        })();

        return () => {
            cancelled = true;
        };
    }, [options.sessionId, options.stepKey, options.isCurrentStepSaved, userId]);

    useEffect(() => {
        if (!readyToPersist || userId == null) return;
        persistSnapshotRef.current = {
            userId,
            options: optionsRef.current,
            touched: {
                ...touchedRef.current,
                slots: Object.fromEntries(
                    Object.entries(touchedRef.current.slots).map(([slotKey, fields]) => [
                        slotKey,
                        { ...fields },
                    ])
                ),
                notes: { ...touchedRef.current.notes },
            },
        };
        void persistNow();
    }, [
        readyToPersist,
        persistNow,
        options.restPhase,
        options.weight,
        options.reps,
        options.rpe,
        options.slotLogs,
        options.roundRpe,
        options.amrapRounds,
        options.amrapPartialReps,
        options.emomAsPlanned,
        options.emomAthleteNote,
        options.forTimeTotalSeconds,
        options.isCurrentStepSaved,
        notesEpoch,
        userId,
    ]);

    useEffect(() => {
        if (!readyToPersist) return;
        const flush = () => {
            void persistNow();
        };
        const onVisibility = () => {
            if (document.visibilityState === "hidden") flush();
        };
        window.addEventListener("pagehide", flush);
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            window.removeEventListener("pagehide", flush);
            document.removeEventListener("visibilitychange", onVisibility);
            flush();
        };
    }, [readyToPersist, persistNow]);

    const setWeight = useCallback(
        (value: number | null) => {
            optionsRef.current.setWeight(value);
            touchedRef.current.singleWeight = true;
        },
        []
    );
    const setReps = useCallback(
        (value: number) => {
            optionsRef.current.setReps(value);
            touchedRef.current.singleReps = true;
        },
        []
    );
    const setRpe = useCallback(
        (value: number | null) => {
            optionsRef.current.setRpe(value);
            touchedRef.current.singleRpe = true;
        },
        []
    );
    const updateSlotLog = useCallback(
        (slotKey: string, patch: Partial<SlotLogValues>) => {
            optionsRef.current.updateSlotLog(slotKey, patch);
            const previous = touchedRef.current.slots[slotKey] ?? {};
            touchedRef.current.slots[slotKey] = {
                ...previous,
                ...(patch.weight !== undefined ? { weight: patch.weight } : {}),
                ...(patch.reps !== undefined ? { reps: patch.reps } : {}),
                ...(patch.durationSeconds !== undefined
                    ? { durationSeconds: patch.durationSeconds }
                    : {}),
                ...(patch.effortValue !== undefined ? { effortValue: patch.effortValue } : {}),
            };
        },
        []
    );
    const setRoundRpe = useCallback(
        (value: number | null) => {
            optionsRef.current.setRoundRpe(value);
            touchedRef.current.roundRpe = true;
        },
        []
    );
    const setAmrapRounds = useCallback(
        (value: number) => {
            optionsRef.current.setAmrapRounds(value);
            touchedRef.current.amrapRounds = true;
        },
        []
    );
    const updateAmrapPartialReps = useCallback(
        (stepKey: string, value: number) => {
            optionsRef.current.updateAmrapPartialReps(stepKey, value);
            touchedRef.current.amrapPartial = true;
        },
        []
    );
    const convertAmrapPartialToFullRound = useCallback(() => {
        optionsRef.current.convertAmrapPartialToFullRound();
        touchedRef.current.amrapRounds = true;
        touchedRef.current.amrapPartial = true;
    }, []);
    const setEmomAsPlanned = useCallback(
        (value: boolean) => {
            optionsRef.current.setEmomAsPlanned(value);
            touchedRef.current.emomAsPlanned = true;
        },
        []
    );
    const setEmomAthleteNote = useCallback(
        (value: string) => {
            optionsRef.current.setEmomAthleteNote(value);
            touchedRef.current.emomAthleteNote = true;
        },
        []
    );
    const onForTimeTotalSecondsChange = useCallback(
        (seconds: number) => {
            optionsRef.current.onForTimeTotalSecondsChange(seconds);
            touchedRef.current.forTimeTotalSeconds = true;
        },
        []
    );
    const setDraftForSlot = useCallback(
        (blockExerciseId: number, value: string) => {
            optionsRef.current.setDraftForSlot(blockExerciseId, value);
            touchedRef.current.notes[String(blockExerciseId)] = value;
            setNotesEpoch((n) => n + 1);
        },
        []
    );

    return {
        unsavedVisible,
        setWeight,
        setReps,
        setRpe,
        updateSlotLog,
        setRoundRpe,
        setAmrapRounds,
        updateAmrapPartialReps,
        convertAmrapPartialToFullRound,
        setEmomAsPlanned,
        setEmomAthleteNote,
        onForTimeTotalSecondsChange,
        setDraftForSlot,
    };
}
