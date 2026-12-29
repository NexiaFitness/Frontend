/**
 * useAthleteRunLoggerFieldHandlers.ts — Cambios de peso, reps y RPE del logger guiado.
 * Contexto: extraído de useAthleteSessionRun; marca campo tocado y el paso para persistir.
 * Notas de mantenimiento: no cambiar el orden marca → persist → autofill; el run depende de esas refs.
 * @author Frontend Team
 * @since v8.5.0
 */

import { useCallback, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import { resolveSeriesWeightAutofillKey } from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import type { AthleteRunStep } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import { clampForTimeTotalSeconds } from "@nexia/shared/utils/athlete/forTimeResult";
import type { RunLoggerTouchField } from "@nexia/shared/utils/athlete/runLoggerHydrationPolicy";
import type { AthleteFlatExercise } from "@nexia/shared/offline/athleteSessionTypes";

export interface UseAthleteRunLoggerFieldHandlersOptions {
    current: AthleteFlatExercise | undefined;
    currentRunStep: AthleteRunStep | undefined;
    currentStepKey: string | null;
    setWeight: Dispatch<SetStateAction<number | null>>;
    setReps: Dispatch<SetStateAction<number>>;
    setRpe: Dispatch<SetStateAction<number | null>>;
    setRoundRpe: Dispatch<SetStateAction<number | null>>;
    markSingleField: (stepKey: string, field: RunLoggerTouchField) => void;
    markRoundRpe: (runStepKey: string) => void;
    touchedWeightStepKeysRef: MutableRefObject<Set<string>>;
    seriesAutofillWeightRef: MutableRefObject<Map<string, number>>;
    touchRunStepForPersist: (step: AthleteRunStep | undefined) => void;
    setForTimeTotalSeconds: Dispatch<SetStateAction<number>>;
    forTimeDataRef: MutableRefObject<{ totalSeconds: number }>;
}

export function useAthleteRunLoggerFieldHandlers({
    current,
    currentRunStep,
    currentStepKey,
    setWeight,
    setReps,
    setRpe,
    setRoundRpe,
    markSingleField,
    markRoundRpe,
    touchedWeightStepKeysRef,
    seriesAutofillWeightRef,
    touchRunStepForPersist,
    setForTimeTotalSeconds,
    forTimeDataRef,
}: UseAthleteRunLoggerFieldHandlersOptions) {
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
                    value,
                );
            }
        },
        [
            current,
            currentRunStep,
            markSingleField,
            seriesAutofillWeightRef,
            setWeight,
            touchRunStepForPersist,
            touchedWeightStepKeysRef,
        ],
    );

    const handleRepsChange = useCallback(
        (value: number) => {
            setReps(value);
            if (current) markSingleField(current.stepKey, "reps");
            touchRunStepForPersist(currentRunStep ?? undefined);
            if (current) touchedWeightStepKeysRef.current.add(current.stepKey);
        },
        [
            current,
            currentRunStep,
            markSingleField,
            setReps,
            touchRunStepForPersist,
            touchedWeightStepKeysRef,
        ],
    );

    const handleRpeChange = useCallback(
        (value: number | null) => {
            setRpe(value);
            if (current) markSingleField(current.stepKey, "rpe");
            touchRunStepForPersist(currentRunStep ?? undefined);
            if (current) touchedWeightStepKeysRef.current.add(current.stepKey);
        },
        [
            current,
            currentRunStep,
            markSingleField,
            setRpe,
            touchRunStepForPersist,
            touchedWeightStepKeysRef,
        ],
    );

    const handleRoundRpeChange = useCallback(
        (value: number | null) => {
            setRoundRpe(value);
            if (currentStepKey) markRoundRpe(currentStepKey);
            touchRunStepForPersist(currentRunStep ?? undefined);
        },
        [
            currentStepKey,
            currentRunStep,
            markRoundRpe,
            setRoundRpe,
            touchRunStepForPersist,
        ],
    );

    const handleForTimeTotalSecondsChange = useCallback(
        (seconds: number) => {
            const clamped = clampForTimeTotalSeconds(seconds);
            setForTimeTotalSeconds(clamped);
            forTimeDataRef.current.totalSeconds = clamped;
            touchRunStepForPersist(currentRunStep ?? undefined);
        },
        [
            currentRunStep,
            forTimeDataRef,
            setForTimeTotalSeconds,
            touchRunStepForPersist,
        ],
    );

    return {
        handleWeightChange,
        handleRepsChange,
        handleRpeChange,
        handleRoundRpeChange,
        handleForTimeTotalSecondsChange,
    };
}
