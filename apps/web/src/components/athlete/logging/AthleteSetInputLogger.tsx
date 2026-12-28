/**
 * AthleteSetInputLogger.tsx — Inputs serie (peso/reps/tiempo) compartidos FE-4.
 * Contexto: respeta inputMode del slot (P1-2) y paso ± configurable (P1-6).
 * Repeticiones y tiempo admiten vacío; 0 deja Guardar deshabilitado (R11).
 * @author Frontend Team
 * @since v8.3.0
 */

import React, { useMemo } from "react";
import type { AthleteRunInputMode } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import type { EffortCharacter } from "@nexia/shared/types/sessionProgramming";
import { parsePrescribedEffortFromPlannedLabel } from "@nexia/shared/utils/athlete/athleteRunPrescribedEffort";
import {
    ATHLETE_MAX_WEIGHT_KG,
    resolveWeightIncrementStepKg,
} from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import { AthleteRunEffortPicker } from "@/components/athlete/execution/AthleteRunEffortPicker";
import { AthleteLoggingNumericField } from "./AthleteLoggingNumericField";

export interface AthleteSetInputLoggerProps {
    inputMode?: AthleteRunInputMode;
    weight: number | null;
    reps: number;
    durationSeconds?: number;
    onWeightChange: (value: number | null) => void;
    onRepsChange: (value: number) => void;
    onDurationSecondsChange?: (value: number) => void;
    plannedWeight?: number | null;
    referenceWeightKg?: number | null;
    /** Pauta del ejercicio o slot; sin pauta el esfuerzo queda plegado. */
    plannedLabel?: string;
    prescribedEffortCharacter?: EffortCharacter | null;
    /** Si viene del guardado (legacy), puede ser RPE aunque la pauta sea RIR. */
    pickerEffortCharacter?: EffortCharacter | null;
    showRpe?: boolean;
    rpe?: number | null;
    onRpeChange?: (value: number | null) => void;
}

export const AthleteSetInputLogger: React.FC<AthleteSetInputLoggerProps> = ({
    inputMode = "weight_reps",
    weight,
    reps,
    durationSeconds = reps,
    onWeightChange,
    onRepsChange,
    onDurationSecondsChange,
    plannedWeight,
    referenceWeightKg,
    plannedLabel = "",
    prescribedEffortCharacter,
    pickerEffortCharacter,
    showRpe = true,
    rpe = null,
    onRpeChange,
}) => {
    const weightStep = useMemo(
        () =>
            resolveWeightIncrementStepKg({
                currentKg: weight ?? 0,
                plannedKg: plannedWeight,
                referenceKg: referenceWeightKg,
            }),
        [plannedWeight, referenceWeightKg, weight]
    );

    const effortCharacter = useMemo(() => {
        if (pickerEffortCharacter !== undefined) {
            return pickerEffortCharacter;
        }
        if (prescribedEffortCharacter !== undefined) {
            return prescribedEffortCharacter;
        }
        return parsePrescribedEffortFromPlannedLabel(plannedLabel).character;
    }, [plannedLabel, pickerEffortCharacter, prescribedEffortCharacter]);

    const effortPicker =
        showRpe && onRpeChange ? (
            <AthleteRunEffortPicker
                prescribedCharacter={effortCharacter}
                value={rpe}
                onChange={onRpeChange}
            />
        ) : null;

    if (inputMode === "duration") {
        return (
            <div className="space-y-5">
                <AthleteLoggingNumericField
                    label="Tiempo"
                    unit="s"
                    value={durationSeconds > 0 ? durationSeconds : null}
                    onChange={(value) =>
                        onDurationSecondsChange?.(value) ?? onRepsChange(value)
                    }
                    onClearValue={() =>
                        onDurationSecondsChange?.(0) ?? onRepsChange(0)
                    }
                    allowEmpty
                    step={5}
                    min={1}
                    inputMode="numeric"
                />
                {effortPicker}
            </div>
        );
    }

    if (inputMode === "reps_only") {
        return (
            <div className="space-y-5">
                <AthleteLoggingNumericField
                    label="Repeticiones"
                    value={reps > 0 ? reps : null}
                    onChange={onRepsChange}
                    onClearValue={() => onRepsChange(0)}
                    allowEmpty
                    step={1}
                    min={1}
                    inputMode="numeric"
                />
                {effortPicker}
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <AthleteLoggingNumericField
                label="Peso"
                unit="kg"
                value={weight}
                onChange={(value) => onWeightChange(value)}
                onClearValue={() => onWeightChange(null)}
                allowEmpty
                step={weightStep}
                min={0}
                max={ATHLETE_MAX_WEIGHT_KG}
                inputMode="decimal"
                allowDecimal
            />
            <AthleteLoggingNumericField
                label="Repeticiones"
                value={reps > 0 ? reps : null}
                onChange={onRepsChange}
                onClearValue={() => onRepsChange(0)}
                allowEmpty
                step={1}
                min={1}
                inputMode="numeric"
            />
            {effortPicker}
        </div>
    );
};

/** Alias legacy — execution/* re-exporta este componente. */
export const AthleteSetLogger = AthleteSetInputLogger;