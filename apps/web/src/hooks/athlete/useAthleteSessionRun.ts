/**
 * useAthleteSessionRun.ts — Lógica de ejecución sesión atleta (F1 100%, V05 B.2).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    useUpdateTrainingSessionMutation,
    useUpdateSessionExerciseMutation,
} from "@nexia/shared/api/trainingSessionsApi";
import { useUpdateSessionBlockExerciseMutation } from "@nexia/shared/api/sessionProgrammingApi";
import { useGetAthleteRunReferenceQuery } from "@nexia/shared/api/athleteApi";
import {
    useAthleteDropPendingExecutionPoster,
    useAthleteDropPendingNotePoster,
    useAthleteDropPendingTimedPoster,
} from "@/hooks/athlete/useAthleteDropPendingPosters";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "@nexia/shared/types/athleteRunReference";
import {
    buildAthleteRunExecutionPayload,
    buildAthleteRunExecutionPayloadFromSlot,
    buildAthleteRunReferenceQuery,
} from "@nexia/shared/utils/athlete/runReferenceUtils";
import { getMutationErrorMessage } from "@nexia/shared/utils/errorMessage";
import {
    buildAmrapTimedResultPayload,
    buildAthleteRunTimedReferenceQuery,
    buildForTimeTimedResultPayload,
} from "@nexia/shared/utils/athlete/timedBlockRunUtils";
import { resolveLocalRunReference } from "@nexia/shared/utils/athlete/localRunReferenceUtils";
import { useAthleteRunSlotReferences } from "@/hooks/athlete/useAthleteRunSlotReferences";
import { useAthleteContext } from "@nexia/shared/hooks/athlete/useAthleteContext";
import { useOfflineSessionLog } from "@nexia/shared/hooks/offline";
import { useAthleteRunSessionData } from "@/hooks/athlete/useAthleteRunSessionData";
import { resolveAthleteSessionDisplayTitle } from "@nexia/shared/utils/athlete/athleteAgendaViewUtils";
import { resolveSeriesWeightAutofillKey } from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import {
    resolveRestAfterCompletingRunStep,
    runStepToFlatExercise,
    type AthleteRunRoundSlot,
    type AthleteRunStep,
} from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import {
    canPersistRunStepAfterLocalComplete,
    isRunStepSavedForUi,
    releasePersistedRunStepTouch,
    touchRunStepKeysForPersist,
} from "@nexia/shared/utils/athlete/athleteRunProgressSteps";
import {
    guidedRunConfirmLabel,
    shouldShowGuidedStepActions,
} from "./guidedRunStepActions";
import {
    buildAthleteRunGroupContext,
    buildAthleteRunGroupContextFromForTimeRound,
    buildAthleteRunGroupContextFromStep,
    type AthleteRunGroupContextView,
} from "@nexia/shared/utils/athlete/athleteRunGroupContext";
import {
    applyAmrapPartialChange,
    buildAmrapSavePayloads,
    buildInitialAmrapPartial,
    computeAmrapPartialTotal,
} from "@nexia/shared/utils/athlete/amrapResult";
import { isEmomCompletionValid } from "@nexia/shared/utils/athlete/emomResult";
import {
    buildForTimeSavePayloads,
    clampForTimeTotalSeconds,
    isForTimeCompletionValid,
} from "@nexia/shared/utils/athlete/forTimeResult";
import type { SlotLogValues } from "@/components/athlete/execution/AthleteMultiSlotLogger";
import { useAthleteExercisePr } from "@/hooks/athlete/useAthleteExercisePr";
import { useAthleteRunRestConfirm } from "@/hooks/athlete/useAthleteRunRestConfirm";
import { useAthleteBlockTimer } from "@/hooks/athlete/useAthleteBlockTimer";
import { useAthleteRunWakeLock } from "@/hooks/athlete/useAthleteRunWakeLock";
import { useAthleteRunFinish } from "@/hooks/athlete/useAthleteRunFinish";
import { useAthleteBlockWorkPhase } from "@/hooks/athlete/useAthleteBlockWorkPhase";
import { useAthleteForTimeFlow } from "@/hooks/athlete/useAthleteForTimeFlow";
import { useAthleteEmomRunPhase } from "@/hooks/athlete/useAthleteEmomRunPhase";
import { useAthleteRunProgressResume } from "@/hooks/athlete/useAthleteRunProgressResume";
import { useAthleteRunLoggerDefaultEffects } from "@/hooks/athlete/useAthleteRunLoggerDefaultEffects";
import { useAthleteRunLoggerTouchState } from "@/hooks/athlete/useAthleteRunLoggerTouchState";
import { useAthleteRunBatchStepOnStepKeyChange } from "@/hooks/athlete/useAthleteRunBatchStepOnStepKeyChange";
import {
    isRunLoggerSlotConfirmValid,
    resolveInitialSlotWeight,
} from "@nexia/shared/utils/athlete/runLoggerHydrationPolicy";
import { shouldSkipSlotOnGroupRoundSave } from "@nexia/shared/utils/athlete/athleteRunGroupRoundPersist";
import { persistGroupRoundStandardSlots } from "@/hooks/athlete/runAthleteGroupRoundSlotPersist";
import { consumeRegistrationPerformedOnForPost } from "@nexia/shared/utils/athlete/athleteSessionPerformedOn";
export interface AthletePrCelebration {
    exerciseName: string;
    weight: number;
    previousMaxWeight: number | null;
}

export interface AthleteSessionRunSaveContext {
    isGroupRound: boolean;
    isTimedBlock?: boolean;
    groupKind?: AthleteRunStep["groupKind"];
}

export interface UseAthleteSessionRunOptions {
    sessionId: number;
    onSetSaved?: (result: "synced" | "queued" | "offline", context: AthleteSessionRunSaveContext) => void;
    onSessionFinished?: (result: "synced" | "queued" | "offline") => void;
    onSyncSuccess?: () => void;
    onConflict?: () => void;
    onError?: (message: string) => void;
    /** D6 — tras guardar serie/ronda en confirm (notas por slot). */
    afterStepConfirm?: () => Promise<void>;
}

export function useAthleteSessionRun({
    sessionId,
    onSetSaved,
    onSessionFinished,
    onSyncSuccess,
    onConflict,
    onError,
    afterStepConfirm,
}: UseAthleteSessionRunOptions) {
    const { clientId } = useAthleteContext();

    const { session, structureSource, runSteps, flatExercisesFromApi, ...sessionData } =
        useAthleteRunSessionData(sessionId);

    const [updateBlockExercise] = useUpdateSessionBlockExerciseMutation();
    const [updateSessionExercise] = useUpdateSessionExerciseMutation();
    const [updateSession] = useUpdateTrainingSessionMutation();
    const postRunExecution = useAthleteDropPendingExecutionPoster();
    const postTimedResult = useAthleteDropPendingTimedPoster();
    const putExerciseNote = useAthleteDropPendingNotePoster();

    const adapter = useMemo(
        () => ({
            updateExercise: async (
                blockExerciseId: number,
                data: Parameters<typeof updateBlockExercise>[0]["data"]
            ) => {
                if (structureSource === "legacy") {
                    await updateSessionExercise({
                        id: blockExerciseId,
                        clientId: clientId ?? undefined,
                        data: {
                            actual_weight: data.actual_weight,
                            actual_reps: data.actual_reps,
                            actual_sets: data.actual_sets,
                        },
                    }).unwrap();
                    return;
                }
                await updateBlockExercise({ id: blockExerciseId, data }).unwrap();
            },
            completeSession: async (sid: number) => {
                await updateSession({ id: sid, body: { status: "completed" } }).unwrap();
            },
            postExecution: async (payload: AthleteRunExecutionCreate) => {
                await postRunExecution(payload).unwrap();
            },
            postTimedResult: async (payload: AthleteRunTimedResultCreate) => {
                await postTimedResult(payload).unwrap();
            },
            putExerciseNote: async (payload: import("@nexia/shared/utils/athlete/athleteExerciseNoteUtils").AthleteExerciseNoteUpsert) => {
                await putExerciseNote(payload).unwrap();
            },
        }),
        [
            structureSource,
            updateBlockExercise,
            updateSessionExercise,
            updateSession,
            clientId,
            postRunExecution,
            postTimedResult,
            putExerciseNote,
        ]
    );

    const {
        isOnline,
        pendingCount,
        registrationSyncBlocked,
        syncRejected,
        canSendWithoutEffort,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
        cachedSnapshot,
        localExecutions,
        isUsingCache,
        logSet,
        logExecution,
        logTimedResult,
        finishSession,
    } = useOfflineSessionLog({
        sessionId,
        clientId,
        sessionName: session ? resolveAthleteSessionDisplayTitle(session) : "Entrenamiento",
        flatExercises: flatExercisesFromApi,
        adapter,
        onSynced: () => onSyncSuccess?.(),
        onConflict,
    });

    const flatExercises = useMemo(
        () =>
            flatExercisesFromApi.length > 0
                ? flatExercisesFromApi
                : isUsingCache
                  ? (cachedSnapshot?.flatExercises ?? [])
                  : [],
        [flatExercisesFromApi, isUsingCache, cachedSnapshot?.flatExercises]
    );

    const registrationPerformedOnRef = useRef<string | undefined>(undefined);
    const getPerformedOnForPost = useCallback(
        () =>
            consumeRegistrationPerformedOnForPost({
                frozenRef: registrationPerformedOnRef,
                sessionDate: session?.session_date ?? undefined,
                sessionPerformedOn: session?.performed_on,
            }),
        [session?.session_date, session?.performed_on]
    );

    const flatExercisesRef = useRef(flatExercises);
    flatExercisesRef.current = flatExercises;

    const runStepsRef = useRef(runSteps);
    runStepsRef.current = runSteps;

    const [step, setStep] = useState(0);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [weight, setWeight] = useState<number | null>(null);
    const [reps, setReps] = useState(8);
    const [rpe, setRpe] = useState<number | null>(null);
    const weightRef = useRef(weight);
    const repsRef = useRef(reps);
    const rpeRef = useRef(rpe);
    weightRef.current = weight;
    repsRef.current = reps;
    rpeRef.current = rpe;
    const [slotLogs, setSlotLogs] = useState<Record<string, SlotLogValues>>({});
    const [roundRpe, setRoundRpe] = useState<number | null>(null);
    const [forTimeTotalSeconds, setForTimeTotalSeconds] = useState(0);
    const [amrapRounds, setAmrapRounds] = useState(0);
    const [amrapPartialReps, setAmrapPartialReps] = useState<Record<string, number>>({});
    const [amrapValidationVisible, setAmrapValidationVisible] = useState(false);
    const [emomAsPlanned, setEmomAsPlanned] = useState<boolean | null>(null);
    const [emomAthleteNote, setEmomAthleteNote] = useState("");
    const [saving, setSaving] = useState(false);
    const [prCelebration, setPrCelebration] = useState<AthletePrCelebration | null>(null);

    const loggedSetsRef = useRef<Map<number, number>>(new Map());
    const completedStepKeysRef = useRef<Set<string>>(new Set());
    const touchedWeightStepKeysRef = useRef<Set<string>>(new Set());
    const seriesAutofillWeightRef = useRef<Map<string, number>>(new Map());
    const [savedStepKeys, setSavedStepKeys] = useState<ReadonlySet<string>>(() => new Set());
    const [, setPersistTouchEpoch] = useState(0);

    useEffect(() => {
        setStep(0);
        loggedSetsRef.current = new Map();
        completedStepKeysRef.current = new Set();
        touchedWeightStepKeysRef.current = new Set();
        seriesAutofillWeightRef.current = new Map();
        setSavedStepKeys(new Set());
        setSlotLogs({});
        setRoundRpe(null);
        setAmrapRounds(0);
        setAmrapPartialReps({});
        setAmrapValidationVisible(false);
        setEmomAsPlanned(null);
        setEmomAthleteNote("");
        setForTimeTotalSeconds(0);
    }, [sessionId]);

    const {
        runProgress,
        skipPersistForCurrentStep,
        findNextPendingStepIndex,
    } = useAthleteRunProgressResume({
        sessionId,
        runSteps,
        isOnline,
        completedStepKeysRef,
        touchedWeightStepKeysRef,
        setSavedStepKeys,
        setStep,
    });

    const saveEmomBlockRef = useRef<
        () => Promise<"synced" | "queued" | "offline">
    >(async () => "synced");

    const currentRunStep: AthleteRunStep | undefined = runSteps[step];
    const currentStepKey = currentRunStep?.stepKey ?? null;
    const { markSlotField, markRoundRpe, markSingleField, getTouchedSnapshot } =
        useAthleteRunLoggerTouchState(currentStepKey ?? undefined);
    const isGroupRound = currentRunStep?.kind === "group_round";
    const isTimedBlock = currentRunStep?.kind === "timed_block";
    const isBatchStep = isGroupRound || isTimedBlock;

    const current = useMemo(() => {
        if (!currentRunStep || isBatchStep) return undefined;
        return runStepToFlatExercise(currentRunStep);
    }, [currentRunStep, isBatchStep]);

    const nextRunStep = step < runSteps.length - 1 ? runSteps[step + 1] : undefined;

    const groupContext: AthleteRunGroupContextView | null = useMemo(() => {
        if (!currentRunStep) return null;
        if (currentRunStep.kind === "group_round" || currentRunStep.kind === "timed_block") {
            return buildAthleteRunGroupContextFromStep(currentRunStep);
        }
        if (!currentStepKey || !current) return null;
        return buildAthleteRunGroupContext(flatExercises, currentStepKey);
    }, [current, currentRunStep, currentStepKey, flatExercises]);

    const singleExerciseId = isBatchStep ? null : (current?.exerciseId ?? null);

    const { evaluatePr } = useAthleteExercisePr(clientId, singleExerciseId);

    const runReferenceQueryArg = useMemo(() => {
        if (!current || !sessionId) return null;
        return buildAthleteRunReferenceQuery(sessionId, current);
    }, [current, sessionId]);

    const { data: runReference, isLoading: isRunReferenceQueryLoading } =
        useGetAthleteRunReferenceQuery(
        runReferenceQueryArg ?? {
            training_session_id: 0,
            step_key: "",
            exercise_id: 0,
        },
        { skip: !runReferenceQueryArg || isBatchStep || !isOnline }
    );

    const localReferencePoint = useMemo(() => {
        if (!current || isOnline) return null;
        return resolveLocalRunReference({
            exerciseId: current.exerciseId,
            setIndex: current.setIndex,
            roundIndex: current.roundIndex,
            slotLabel: current.slotLabel,
            groupKind: current.groupKind,
            groupId: current.groupId,
            localExecutions,
        });
    }, [current, isOnline, localExecutions]);

    const effectiveRunReference = useMemo(() => {
        if (runReference) {
            if (runReference.reference || !localReferencePoint) return runReference;
            return { ...runReference, reference: localReferencePoint };
        }
        if (!current || !localReferencePoint) return undefined;
        return {
            exercise_id: current.exerciseId,
            step_key: current.stepKey,
            reference: localReferencePoint,
            personal_best: null,
            suggestion: null,
        };
    }, [runReference, localReferencePoint, current]);

    const { slotReferences, isLoading: isSlotReferencesLoading } = useAthleteRunSlotReferences(
        sessionId,
        currentRunStep,
        isGroupRound && isOnline
    );

    const timedReferenceQueryArg = useMemo(() => {
        if (!isTimedBlock || !sessionId || !currentRunStep?.groupId) return null;
        return buildAthleteRunTimedReferenceQuery(sessionId, currentRunStep);
    }, [currentRunStep, isTimedBlock, sessionId]);

    const { data: timedRunReference, isLoading: isTimedRunReferenceQueryLoading } =
        useGetAthleteRunReferenceQuery(
        timedReferenceQueryArg ?? {
            training_session_id: 0,
            step_key: "",
            exercise_id: 0,
        },
        { skip: !timedReferenceQueryArg || !isOnline }
    );

    const isRunReferenceLoading =
        isOnline && !isBatchStep && Boolean(runReferenceQueryArg) && isRunReferenceQueryLoading;
    const isTimedRunReferenceLoading =
        isOnline && Boolean(timedReferenceQueryArg) && isTimedRunReferenceQueryLoading;

    const currentRunSuggestion =
        effectiveRunReference?.suggestion ?? runReference?.suggestion ?? null;

    const touchRunStepForPersist = useCallback((step: AthleteRunStep | undefined) => {
        touchRunStepKeysForPersist(touchedWeightStepKeysRef.current, step);
        setPersistTouchEpoch((n) => n + 1);
    }, []);

    const handleWeightChange = useCallback(
        (value: number | null) => {
            setWeight(value);
            if (!current) return;
            markSingleField(current.stepKey, "weight");
            touchRunStepForPersist(currentRunStep ?? undefined);
            touchedWeightStepKeysRef.current.add(current.stepKey);
            if (value != null && value > 0) {
                seriesAutofillWeightRef.current.set(
                    resolveSeriesWeightAutofillKey(current),
                    value
                );
            }
        },
        [current, currentRunStep, markSingleField, touchRunStepForPersist]
    );

    const handleRepsChange = useCallback(
        (value: number) => {
            setReps(value);
            if (current) markSingleField(current.stepKey, "reps");
            touchRunStepForPersist(currentRunStep ?? undefined);
            if (current) touchedWeightStepKeysRef.current.add(current.stepKey);
        },
        [current, currentRunStep, markSingleField, touchRunStepForPersist]
    );

    const handleRpeChange = useCallback(
        (value: number | null) => {
            setRpe(value);
            if (current) markSingleField(current.stepKey, "rpe");
            touchRunStepForPersist(currentRunStep ?? undefined);
            if (current) touchedWeightStepKeysRef.current.add(current.stepKey);
        },
        [current, currentRunStep, markSingleField, touchRunStepForPersist]
    );

    const handleRoundRpeChange = useCallback(
        (value: number | null) => {
            setRoundRpe(value);
            if (currentStepKey) markRoundRpe(currentStepKey);
            touchRunStepForPersist(currentRunStep ?? undefined);
        },
        [currentStepKey, currentRunStep, markRoundRpe, touchRunStepForPersist]
    );

    useEffect(() => {
        setPrCelebration(null);
    }, [currentStepKey]);

    useAthleteRunBatchStepOnStepKeyChange({
        currentStepKey,
        runStepsRef,
        setSlotLogs,
        setRoundRpe,
        setAmrapRounds,
        setAmrapPartialReps,
        setAmrapValidationVisible,
        setEmomAsPlanned,
        setEmomAthleteNote,
    });

    const blockTimerRef = useRef(0);
    const forTimeDataRef = useRef<{ totalSeconds: number }>({
        totalSeconds: 0,
    });

    const updateSlotLog = useCallback(
        (slotKey: string, patch: Partial<SlotLogValues>) => {
            if (patch.weight !== undefined) {
                markSlotField(slotKey, "weight");
            }
            if (patch.reps != null) {
                markSlotField(slotKey, "reps");
            }
            if (patch.durationSeconds != null) {
                markSlotField(slotKey, "durationSeconds");
            }
            if (patch.effortValue !== undefined) {
                markSlotField(slotKey, "rpe");
            }
            if (
                patch.weight !== undefined ||
                patch.reps != null ||
                patch.durationSeconds != null ||
                patch.effortValue !== undefined
            ) {
                // Solo paso + slot: tocar todos los slots anula el skip S5 y reenvia los no editados.
                touchedWeightStepKeysRef.current.add(slotKey);
                if (currentRunStep) touchedWeightStepKeysRef.current.add(currentRunStep.stepKey);
                setPersistTouchEpoch((n) => n + 1);
            }
            setSlotLogs((prev) => {
                const current = prev[slotKey];
                if (!current) return prev;
                return { ...prev, [slotKey]: { ...current, ...patch } };
            });
        },
        [currentRunStep, markSlotField]
    );

    const updateAmrapPartialReps = useCallback(
        (stepKey: string, value: number) => {
            if (!currentRunStep?.slots?.length) return;
            const partialSlots = currentRunStep.slots.map((slot) => ({
                stepKey: slot.stepKey,
                maxReps: slot.defaultReps,
            }));
            setAmrapPartialReps((prev) =>
                applyAmrapPartialChange(prev, partialSlots, stepKey, value)
            );
        },
        [currentRunStep?.slots]
    );

    const convertAmrapPartialToFullRound = useCallback(() => {
        if (!currentRunStep?.slots?.length) return;
        setAmrapRounds((prev) => prev + 1);
        setAmrapPartialReps(
            buildInitialAmrapPartial(
                currentRunStep.slots.map((slot) => ({
                    stepKey: slot.stepKey,
                    maxReps: slot.defaultReps,
                }))
            )
        );
        setAmrapValidationVisible(false);
    }, [currentRunStep?.slots]);

    const getNextActualSets = useCallback((blockExerciseId: number, loggedSets = 0) => {
        const fromRef = loggedSetsRef.current.get(blockExerciseId) ?? 0;
        return Math.max(fromRef, loggedSets) + 1;
    }, []);

    const handleSaveSet = useCallback(async () => {
        if (!current) return;
        if (
            !canPersistRunStepAfterLocalComplete(
                current.stepKey,
                currentRunStep,
                completedStepKeysRef.current,
                touchedWeightStepKeysRef.current
            )
        ) {
            return;
        }
        if (currentRunStep && skipPersistForCurrentStep(currentRunStep)) {
            completedStepKeysRef.current.add(current.stepKey);
            setSavedStepKeys(new Set(completedStepKeysRef.current));
            onSetSaved?.("synced", {
                isGroupRound: false,
                isTimedBlock: false,
                groupKind: currentRunStep.groupKind,
            });
            return;
        }

        const payloadWeight = weightRef.current;
        const payloadReps = repsRef.current;
        const payloadRpe = rpeRef.current;

        setSaving(true);
        setSaveError(null);
        try {
            let result: "synced" | "queued" | "offline";

            if (isOnline) {
                await postRunExecution(
                    buildAthleteRunExecutionPayload(sessionId, current, {
                        weight: payloadWeight,
                        reps: payloadReps,
                        rpe: payloadRpe,
                        durationSeconds: payloadReps,
                    }, currentRunSuggestion, getPerformedOnForPost())
                ).unwrap();
                loggedSetsRef.current.set(
                    current.blockExerciseId,
                    (loggedSetsRef.current.get(current.blockExerciseId) ??
                        current.loggedSets ??
                        0) + 1
                );
                result = "synced";
            } else {
                result = await logExecution(
                    buildAthleteRunExecutionPayload(sessionId, current, {
                        weight: payloadWeight,
                        reps: payloadReps,
                        rpe: payloadRpe,
                        durationSeconds: payloadReps,
                    }, currentRunSuggestion, getPerformedOnForPost())
                );
                loggedSetsRef.current.set(
                    current.blockExerciseId,
                    (loggedSetsRef.current.get(current.blockExerciseId) ??
                        current.loggedSets ??
                        0) + 1
                );
            }

            releasePersistedRunStepTouch(touchedWeightStepKeysRef.current, currentRunStep);
            completedStepKeysRef.current.add(current.stepKey);
            setSavedStepKeys(new Set(completedStepKeysRef.current));

            if (payloadWeight != null && payloadWeight > 0) {
                seriesAutofillWeightRef.current.set(
                    resolveSeriesWeightAutofillKey(current),
                    payloadWeight
                );
            }

            if (payloadWeight != null && payloadWeight > 0) {
                const prResult = evaluatePr(payloadWeight);
                if (prResult.isPr) {
                    setPrCelebration({
                        exerciseName: current.name,
                        weight: payloadWeight,
                        previousMaxWeight: prResult.previousMaxWeight,
                    });
                }
            }

            onSetSaved?.(result, {
                isGroupRound: false,
                isTimedBlock: false,
                groupKind: currentRunStep?.groupKind,
            });
        } catch (err) {
            const message = getMutationErrorMessage(err) || "No se pudo guardar la serie";
            setSaveError(message);
            onError?.(message);
            throw new Error("save failed");
        } finally {
            setSaving(false);
        }
    }, [
        current,
        currentRunSuggestion,
        isOnline,
        logExecution,
        onError,
        onSetSaved,
        currentRunStep,
        evaluatePr,
        getPerformedOnForPost,
        postRunExecution,
        sessionId,
        skipPersistForCurrentStep,
    ]);

    const handleSaveBatch = useCallback(async () => {
        if (!currentRunStep) return;
        if (currentRunStep.kind !== "group_round" && currentRunStep.kind !== "timed_block") {
            return;
        }
        if (
            !canPersistRunStepAfterLocalComplete(
                currentRunStep.stepKey,
                currentRunStep,
                completedStepKeysRef.current,
                touchedWeightStepKeysRef.current
            )
        ) {
            return;
        }
        if (skipPersistForCurrentStep(currentRunStep)) {
            completedStepKeysRef.current.add(currentRunStep.stepKey);
            setSavedStepKeys(new Set(completedStepKeysRef.current));
            onSetSaved?.("synced", {
                isGroupRound,
                isTimedBlock,
                groupKind: currentRunStep.groupKind,
            });
            return;
        }

        const isAmrap = currentRunStep.groupKind === "amrap";
        const isEmom = currentRunStep.groupKind === "emom";
        const isForTime = currentRunStep.groupKind === "for_time";

        if (isAmrap && !currentRunStep.slots?.length) return;
        if (isEmom && !currentRunStep.emomIntervals?.length) return;
        if (isForTime && !currentRunStep.forTimeRounds?.length) return;
        if (!isAmrap && !isEmom && !isForTime && !currentRunStep.slots?.length) return;

        setSaving(true);
        setSaveError(null);
        let lastResult: "synced" | "queued" | "offline" = "synced";

        try {
            if (isAmrap && currentRunStep.slots) {
                const payloads = buildAmrapSavePayloads({
                    fullRounds: amrapRounds,
                    slots: currentRunStep.slots.map((slot) => ({
                        stepKey: slot.stepKey,
                        blockExerciseId: slot.blockExerciseId,
                        plannedRepsPerRound: slot.defaultReps,
                        defaultWeight: slot.defaultWeight,
                        loggedSets: slot.loggedSets,
                    })),
                    partialReps: amrapPartialReps,
                    getNextActualSets,
                });

                if (isOnline) {
                    await postTimedResult(
                        buildAmrapTimedResultPayload({
                            sessionId,
                            runStep: currentRunStep,
                            fullRounds: amrapRounds,
                            slots: currentRunStep.slots,
                            partialReps: amrapPartialReps,
                            blockEffortValue: roundRpe,
                            performedOn: getPerformedOnForPost(),
                        })
                    ).unwrap();
                } else {
                    lastResult = await logTimedResult(
                        buildAmrapTimedResultPayload({
                            sessionId,
                            runStep: currentRunStep,
                            fullRounds: amrapRounds,
                            slots: currentRunStep.slots,
                            partialReps: amrapPartialReps,
                            blockEffortValue: roundRpe,
                            performedOn: getPerformedOnForPost(),
                        })
                    );
                }

                for (const payload of payloads) {
                    const slot = currentRunStep.slots.find(
                        (item) => item.blockExerciseId === payload.blockExerciseId
                    );
                    if (
                        !slot ||
                        shouldSkipSlotOnGroupRoundSave(
                            slot.stepKey,
                            completedStepKeysRef.current,
                            touchedWeightStepKeysRef.current
                        )
                    ) {
                        continue;
                    }

                    loggedSetsRef.current.set(
                        payload.blockExerciseId,
                        payload.data.actual_sets
                    );

                    const executionPayload = buildAthleteRunExecutionPayloadFromSlot(
                        sessionId,
                        currentRunStep,
                        slot,
                        {
                            weight: payload.data.actual_weight,
                            reps: Number.parseInt(payload.data.actual_reps, 10) || 0,
                            effortValue: null,
                        },
                        slotReferences[slot.stepKey]?.suggestion,
                        getPerformedOnForPost()
                    );

                    if (isOnline) {
                        await postRunExecution(executionPayload).unwrap();
                        lastResult = "synced";
                    } else {
                        lastResult = await logExecution(executionPayload);
                    }
                    completedStepKeysRef.current.add(slot.stepKey);
                }
                completedStepKeysRef.current.add(currentRunStep.stepKey);
            } else if (isEmom && currentRunStep.emomIntervals) {
                await saveEmomBlockRef.current();
                return;
            } else if (isForTime && currentRunStep.forTimeRounds) {
                const { totalSeconds } = forTimeDataRef.current;
                if (!isForTimeCompletionValid(totalSeconds)) {
                    return;
                }
                const payloads = buildForTimeSavePayloads({
                    rounds: currentRunStep.forTimeRounds,
                    cumulativeSplits: [],
                    totalSeconds,
                    getNextActualSets,
                });

                if (isOnline) {
                    await postTimedResult(
                        buildForTimeTimedResultPayload({
                            sessionId,
                            runStep: currentRunStep,
                            totalSeconds,
                            cumulativeSplits: [],
                            blockEffortValue: roundRpe,
                            performedOn: getPerformedOnForPost(),
                        })
                    ).unwrap();
                } else {
                    lastResult = await logTimedResult(
                        buildForTimeTimedResultPayload({
                            sessionId,
                            runStep: currentRunStep,
                            totalSeconds,
                            cumulativeSplits: [],
                            blockEffortValue: roundRpe,
                            performedOn: getPerformedOnForPost(),
                        })
                    );
                }

                // Post-session %: bloques AMRAP/EMOM/FOR TIME cuentan por TimedBlockResult;
                // además persistimos sets vía payloads de ejecución abajo.

                for (const payload of payloads) {
                    const round = currentRunStep.forTimeRounds.find(
                        (item) => item.roundKey === payload.roundKey
                    );
                    const slot =
                        round?.slots.find(
                            (item) => item.blockExerciseId === payload.blockExerciseId
                        ) ?? null;

                    loggedSetsRef.current.set(
                        payload.blockExerciseId,
                        payload.data.actual_sets
                    );

                    if (slot) {
                        const executionPayload = {
                            ...buildAthleteRunExecutionPayloadFromSlot(
                                sessionId,
                                currentRunStep,
                                slot,
                                {
                                    weight: payload.data.actual_weight,
                                    reps: Number.parseInt(payload.data.actual_reps, 10) || 0,
                                    effortValue: null,
                                },
                                slotReferences[slot.stepKey]?.suggestion,
                                getPerformedOnForPost()
                            ),
                            input_mode: "duration" as const,
                        };
                        if (isOnline) {
                            await postRunExecution(executionPayload).unwrap();
                            lastResult = "synced";
                        } else {
                            lastResult = await logExecution(executionPayload);
                        }
                    } else if (!isOnline) {
                        lastResult = await logSet(payload.blockExerciseId, payload.data);
                    }
                }
                completedStepKeysRef.current.add(currentRunStep.stepKey);
            } else if (currentRunStep.slots) {
                const groupResult = await persistGroupRoundStandardSlots({
                    sessionId,
                    runStep: currentRunStep,
                    slotLogs,
                    completedStepKeys: completedStepKeysRef.current,
                    touchedKeys: touchedWeightStepKeysRef.current,
                    slotReferences,
                    getNextActualSets,
                    loggedSetsRef,
                    isOnline,
                    postRunExecution,
                    logExecution,
                });
                lastResult = groupResult.lastResult;
                if (groupResult.roundComplete) {
                    completedStepKeysRef.current.add(currentRunStep.stepKey);
                }
            } else {
                completedStepKeysRef.current.add(currentRunStep.stepKey);
            }

            releasePersistedRunStepTouch(touchedWeightStepKeysRef.current, currentRunStep);
            setSavedStepKeys(new Set(completedStepKeysRef.current));
            onSetSaved?.(lastResult, {
                isGroupRound,
                isTimedBlock,
                groupKind: currentRunStep.groupKind,
            });
        } catch (err) {
            const message = getMutationErrorMessage(err) || "No se pudo guardar la ronda";
            setSaveError(message);
            onError?.(message);
            throw new Error("save failed");
        } finally {
            setSaving(false);
        }
    }, [
        amrapPartialReps,
        amrapRounds,
        currentRunStep,
        getNextActualSets,
        getPerformedOnForPost,
        isGroupRound,
        isOnline,
        isTimedBlock,
        logExecution,
        logSet,
        logTimedResult,
        onError,
        onSetSaved,
        postRunExecution,
        postTimedResult,
        roundRpe,
        sessionId,
        skipPersistForCurrentStep,
        slotLogs,
        slotReferences,
    ]);

    const advanceAfterRest = useCallback(() => {
        const nextIndex = findNextPendingStepIndex(step);
        if (nextIndex < runSteps.length) {
            setStep(nextIndex);
            setSavedStepKeys(new Set(completedStepKeysRef.current));
        }
    }, [findNextPendingStepIndex, runSteps.length, step]);

    const restAfterSeconds = useMemo(() => {
        if (!currentRunStep) return null;
        return resolveRestAfterCompletingRunStep(currentRunStep, nextRunStep);
    }, [currentRunStep, nextRunStep]);

    const isDropsetRound = currentRunStep?.groupKind === "dropset";
    const isAmrapBlock = currentRunStep?.groupKind === "amrap";
    const isEmomBlock = currentRunStep?.groupKind === "emom";
    const isForTimeBlock = currentRunStep?.groupKind === "for_time";

    const amrapPartialTotal = useMemo(() => {
        if (!isAmrapBlock || !currentRunStep?.slots?.length) return 0;
        return computeAmrapPartialTotal(
            currentRunStep.slots.map((slot) => amrapPartialReps[slot.stepKey] ?? 0)
        );
    }, [amrapPartialReps, currentRunStep?.slots, isAmrapBlock]);

    const confirmLabel = guidedRunConfirmLabel(
        isTimedBlock,
        isAmrapBlock || isEmomBlock || isForTimeBlock,
        isGroupRound,
        isDropsetRound
    );

    const isConfirmValid = useMemo(() => {
        if (isBatchStep && currentRunStep) {
            if (isAmrapBlock && currentRunStep.slots?.length) {
                return amrapRounds > 0 || amrapPartialTotal > 0;
            }

            if (isEmomBlock && currentRunStep.emomIntervals?.length) {
                return isEmomCompletionValid({
                    asPlanned: emomAsPlanned,
                    intervals: currentRunStep.emomIntervals,
                });
            }

            if (isForTimeBlock && currentRunStep.forTimeRounds?.length) {
                const total =
                    forTimeTotalSeconds > 0
                        ? forTimeTotalSeconds
                        : forTimeDataRef.current.totalSeconds;
                return isForTimeCompletionValid(total);
            }

            if (!currentRunStep.slots?.length) return false;

            const slotsValid = currentRunStep.slots.every((slot) => {
                const log = slotLogs[slot.stepKey] ?? {
                    weight: resolveInitialSlotWeight(slot.defaultWeight),
                    reps: slot.defaultReps,
                    durationSeconds: slot.defaultReps,
                };
                return isRunLoggerSlotConfirmValid(
                    log,
                    slot.inputMode ?? "weight_reps"
                );
            });
            return slotsValid;
        }
        return isRunLoggerSlotConfirmValid(
            { weight, reps, durationSeconds: reps },
            current?.inputMode ?? "weight_reps"
        );
    }, [
        amrapPartialTotal,
        amrapRounds,
        current,
        currentRunStep,
        emomAsPlanned,
        isAmrapBlock,
        isEmomBlock,
        isForTimeBlock,
        isBatchStep,
        slotLogs,
        reps,
        weight,
        forTimeTotalSeconds,
    ]);

    const isLastStep = step === runSteps.length - 1;
    const isCurrentStepSaved = isRunStepSavedForUi(
        currentRunStep,
        currentStepKey,
        savedStepKeys,
        runProgress,
        touchedWeightStepKeysRef.current
    );
    const handleForTimeTotalSecondsChange = useCallback(
        (seconds: number) => {
            const clamped = clampForTimeTotalSeconds(seconds);
            setForTimeTotalSeconds(clamped);
            forTimeDataRef.current.totalSeconds = clamped;
            touchRunStepForPersist(currentRunStep ?? undefined);
        },
        [currentRunStep, touchRunStepForPersist]
    );

    const { restFlow } = useAthleteRunRestConfirm({
        restAfterSeconds,
        confirmLabel,
        currentStepKey,
        isAmrapBlock,
        amrapRounds,
        amrapPartialTotal,
        setAmrapValidationVisible,
        isBatchStep,
        handleSaveBatch,
        handleSaveSet,
        advanceAfterRest,
        isConfirmValid,
        isDropsetRound,
        isTimedBlock,
        isEmomBlock,
        isForTimeBlock,
        afterStepConfirm,
    });

    const showStepActions = useMemo(
        () =>
            shouldShowGuidedStepActions(
                currentRunStep != null,
                isCurrentStepSaved,
                isLastStep,
                restFlow
            ),
        [currentRunStep, isCurrentStepSaved, isLastStep, restFlow]
    );

    useAthleteRunLoggerDefaultEffects({
        current: current ?? null,
        isBatchStep,
        restShowLogger: restFlow.showLogger,
        isGroupRound,
        currentRunStep,
        effectiveRunReference,
        slotReferences,
        localExecutions,
        seriesAutofillWeightRef,
        getTouchedSnapshot,
        weight,
        reps,
        rpe,
        setWeight,
        setReps,
        setRpe,
        setSlotLogs,
    });

    const blockWork = useAthleteBlockWorkPhase(
        currentStepKey,
        isTimedBlock && showStepActions
    );

    const timedGroupKind = currentRunStep?.groupKind ?? "";

    const beginLoggingRest = useCallback(() => {
        restFlow.startRest();
    }, [restFlow]);

    const restFlowForUi = useMemo(
        () => ({ ...restFlow, startRest: beginLoggingRest }),
        [beginLoggingRest, restFlow]
    );

    const emomPhase = useAthleteEmomRunPhase({
        sessionId,
        currentRunStep,
        currentStepKey,
        isEmomBlock,
        isTimedBlock,
        showStepActions,
        blockWork,
        restPhase: restFlow.phase,
        timedGroupKind,
        beginLoggingRest,
        emomAsPlanned,
        emomAthleteNote,
        setEmomAsPlanned,
        setEmomAthleteNote,
        isOnline,
        roundRpe,
        slotReferences,
        getNextActualSets,
        postRunExecution,
        postTimedResult,
        logExecution,
        logTimedResult,
        logSet,
        onSetSaved,
        onError,
        completedStepKeysRef,
        setSavedStepKeys,
        setSaving,
        getPerformedOnForPost,
    });
    saveEmomBlockRef.current = emomPhase.saveEmomBlock;

    const forTimeFlow = useAthleteForTimeFlow(
        currentStepKey,
        currentRunStep?.forTimeRounds ?? [],
        isForTimeBlock &&
            blockWork.isRunning &&
            restFlow.phase === "doing" &&
            showStepActions
    );

    const resolvedForTimeTotalSeconds =
        forTimeTotalSeconds > 0 ? forTimeTotalSeconds : forTimeFlow.elapsedSeconds;

    forTimeDataRef.current = {
        totalSeconds: resolvedForTimeTotalSeconds,
    };

    useEffect(() => {
        if (!isForTimeBlock || !forTimeFlow.allRoundsComplete) return;
        setForTimeTotalSeconds((previous) =>
            previous > 0 ? previous : forTimeFlow.elapsedSeconds
        );
    }, [forTimeFlow.allRoundsComplete, forTimeFlow.elapsedSeconds, isForTimeBlock]);

    const forTimeActiveGroupContext = useMemo(() => {
        if (!isForTimeBlock || !currentRunStep || !forTimeFlow.currentRound) return null;
        return buildAthleteRunGroupContextFromForTimeRound(
            currentRunStep,
            forTimeFlow.currentRound
        );
    }, [currentRunStep, forTimeFlow.currentRound, isForTimeBlock]);

    const displayGroupContext = emomPhase.mergeDisplayGroupContext(
        isForTimeBlock &&
            forTimeActiveGroupContext &&
            blockWork.isRunning &&
            restFlow.phase === "doing"
            ? forTimeActiveGroupContext
            : groupContext
    );

    const blockTimer = useAthleteBlockTimer(
        currentRunStep,
        isTimedBlock &&
            !isEmomBlock &&
            !isForTimeBlock &&
            blockWork.isRunning &&
            restFlow.phase === "doing" &&
            showStepActions
    );
    blockTimerRef.current = blockTimer.elapsedSeconds;

    const displayBlockTimer = useMemo(() => {
        if (
            isForTimeBlock &&
            blockWork.isRunning &&
            restFlow.phase === "doing"
        ) {
            return {
                displaySeconds: forTimeFlow.elapsedSeconds,
                elapsedSeconds: forTimeFlow.elapsedSeconds,
                totalSeconds: null,
                isExpired: false,
                isCountup: true,
            };
        }
        return emomPhase.mergeDisplayBlockTimer(blockTimer);
    }, [
        blockTimer,
        blockWork.isRunning,
        emomPhase,
        forTimeFlow.elapsedSeconds,
        isForTimeBlock,
        restFlow.phase,
    ]);

    const restFlowUi = useMemo(() => {
        let flow = emomPhase.enrichRestFlowUi(restFlowForUi);
        if (
            isForTimeBlock &&
            blockWork.isRunning &&
            !forTimeFlow.allRoundsComplete &&
            isTimedBlock &&
            showStepActions &&
            restFlow.phase === "doing"
        ) {
            flow = {
                ...flow,
                stickyPrimaryLabel: "Terminar",
                stickyPrimaryAction: forTimeFlow.finishBlock,
                stickyPrimaryDisabled: false,
                stickyPrimaryLoading: false,
            };
        }
        return flow;
    }, [
        blockWork.isRunning,
        emomPhase,
        forTimeFlow.allRoundsComplete,
        forTimeFlow.finishBlock,
        isForTimeBlock,
        isTimedBlock,
        restFlowForUi,
        restFlow.phase,
        showStepActions,
    ]);

    const startRestRef = useRef(beginLoggingRest);
    startRestRef.current = beginLoggingRest;

    useEffect(() => {
        if (isEmomBlock || isForTimeBlock) return;
        if (!isTimedBlock || !blockWork.isRunning) return;
        if (restFlow.phase !== "doing") return;
        if (blockTimer.isCountup || !blockTimer.isExpired) return;
        startRestRef.current();
    }, [
        blockTimer.isCountup,
        blockTimer.isExpired,
        blockWork.isRunning,
        isEmomBlock,
        isForTimeBlock,
        isTimedBlock,
        restFlow.phase,
    ]);

    // FOR TIME: «Terminar» marca allRoundsComplete → entra en logging_rest (descanso prescrito
    // post-bloque) sin esperar time cap ni splits por ronda.
    useEffect(() => {
        if (!isForTimeBlock || !forTimeFlow.allRoundsComplete) return;
        if (!blockWork.isRunning) return;
        if (restFlow.phase !== "doing") return;
        startRestRef.current();
    }, [
        blockWork.isRunning,
        forTimeFlow.allRoundsComplete,
        isForTimeBlock,
        restFlow.phase,
    ]);

    const forTimeTechniqueSlots: AthleteRunRoundSlot[] = useMemo(() => {
        if (currentRunStep?.forTimeRounds?.length) {
            return currentRunStep.forTimeRounds.flatMap((round) => round.slots);
        }
        return currentRunStep?.slots ?? [];
    }, [currentRunStep?.forTimeRounds, currentRunStep?.slots]);

    const forTimeReferenceLabel = useMemo(() => {
        const total = forTimeFlow.roundTotal;
        if (total <= 0) return null;
        return total === 1 ? "1 ronda (referencia)" : `${total} rondas (referencia)`;
    }, [forTimeFlow.roundTotal]);

    const { handleFinish, completing } = useAthleteRunFinish({
        sessionId,
        finishSession,
        onSessionFinished,
        onError,
    });

    const loadingFromNetwork = sessionData.isLoading;
    const waitingForCache = !isOnline && loadingFromNetwork && !cachedSnapshot;
    const isLoading = (loadingFromNetwork && !isUsingCache && isOnline) || waitingForCache;
    const timedBlockClockActive =
        showStepActions &&
        isTimedBlock &&
        blockWork.isRunning &&
        restFlow.phase === "doing" &&
        !(isForTimeBlock && forTimeFlow.allRoundsComplete) &&
        !(isEmomBlock && emomPhase.emomAllIntervalsComplete);

    const restWakeLockActive =
        showStepActions &&
        restFlow.hasRestTimer &&
        restFlow.remainingSeconds > 0 &&
        (restFlow.phase === "logging_rest" || restFlow.phase === "rest_overlay");

    useAthleteRunWakeLock(timedBlockClockActive || restWakeLockActive);

    return {
        session,
        isOnline,
        pendingCount,
        registrationSyncBlocked,
        syncRejected,
        canSendWithoutEffort,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
        runSteps,
        flatExercises,
        step,
        currentRunStep,
        isGroupRound,
        isTimedBlock,
        current,
        groupContext: displayGroupContext,
        slotLogs,
        updateSlotLog,
        roundRpe,
        setRoundRpe: handleRoundRpeChange,
        amrapRounds,
        setAmrapRounds,
        amrapPartialReps,
        updateAmrapPartialReps,
        amrapValidationVisible,
        resetAmrapValidation: () => setAmrapValidationVisible(false),
        emomAsPlanned,
        setEmomAsPlanned: emomPhase.handleEmomAsPlannedChange,
        emomAthleteNote,
        setEmomAthleteNote,
        convertAmrapPartialToFullRound,
        emomTemplateSlots: emomPhase.emomTemplateSlots,
        emomIntervalLabel: emomPhase.emomIntervalLabel,
        emomTechniqueSlots: emomPhase.emomTechniqueSlots,
        forTimeRoundLabel: forTimeReferenceLabel ?? forTimeFlow.roundLabel,
        forTimeTotalSeconds,
        onForTimeTotalSecondsChange: handleForTimeTotalSecondsChange,
        forTimeRoundTotal: forTimeFlow.roundTotal,
        forTimeTechniqueSlots,
        blockTimer: displayBlockTimer,
        blockWorkIsReady: blockWork.isReady,
        weight,
        reps,
        rpe,
        setWeight: handleWeightChange,
        setReps: handleRepsChange,
        setRpe: handleRpeChange,
        saving,
        saveError,
        completing,
        restFlow: restFlowUi,
        handleFinish,
        isLoading,
        loadError: sessionData.isError && isOnline && !isUsingCache,
        retryLoad: sessionData.retry,
        isLastStep,
        showStepActions,
        isCurrentStepSaved,
        prCelebration,
        runReference: effectiveRunReference,
        isRunReferenceLoading,
        timedRunReference,
        isTimedRunReferenceLoading,
        slotReferences,
        isSlotReferencesLoading,
        runProgress,
        progressPendingStepCount: runSteps.filter((runStep) => !isRunStepSavedForUi(runStep, runStep.stepKey, savedStepKeys, runProgress, touchedWeightStepKeysRef.current)).length,
        sessionName: session ? resolveAthleteSessionDisplayTitle(session) : "Entrenamiento",
        finishSession,
    };
}
