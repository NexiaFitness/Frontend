/**
 * AthleteRunEffortPicker.tsx — Esfuerzo por escala en el run (B-23 paso 5).
 */

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import type { EffortCharacter } from "@nexia/shared/types/sessionProgramming";
import {
    resolveRunEffortPickerView,
    type RunEffortSurface,
} from "@nexia/shared/utils/athlete/athleteRunEffortFields";
import { ATHLETE_RATING_ANCHOR, ATHLETE_RATING_TRACK } from "@/components/athlete/feedback/athleteRatingPresentation";
import {
    ATHLETE_RUN_EFFORT_FOLD_BUTTON,
    ATHLETE_RUN_EFFORT_OPTIONAL,
    ATHLETE_RUN_EFFORT_QUESTION,
    ATHLETE_RUN_EFFORT_RIR_ROW,
    ATHLETE_RUN_EFFORT_RPE_GRID,
    ATHLETE_RUN_EFFORT_SEGMENT,
    ATHLETE_RUN_EFFORT_SEGMENT_FILLED,
    ATHLETE_RUN_EFFORT_SEGMENT_SELECTED,
} from "./athleteRunEffortPresentation";

const RIR_OPTIONS = [0, 1, 2, 3, 4, 5] as const;
const RPE_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export interface AthleteRunEffortPickerProps {
    prescribedCharacter: EffortCharacter | null;
    surface?: RunEffortSurface;
    value: number | null;
    onChange: (value: number | null) => void;
    hideHeader?: boolean;
}

function rirLabel(value: number): string {
    if (value === 0) return "0";
    if (value === 5) return "5+";
    return String(value);
}

function effortQuestion(scale: "rir" | "rpe", surface: RunEffortSurface): string {
    if (surface === "timed_block") {
        return scale === "rir"
            ? "¿Cuántas repeticiones te quedaban en el bloque?"
            : "¿Cómo de duro fue el bloque?";
    }
    return scale === "rir"
        ? "¿Cuántas repeticiones te quedaban?"
        : "¿Cómo de dura fue esta serie?";
}

export const AthleteRunEffortPicker: React.FC<AthleteRunEffortPickerProps> = ({
    prescribedCharacter,
    surface = "set",
    value,
    onChange,
    hideHeader = false,
}) => {
    const { scale, folded } = resolveRunEffortPickerView({
        prescribedCharacter,
        surface,
    });
    const [open, setOpen] = useState(!folded || value != null);

    if (folded && !open) {
        return (
            <button
                type="button"
                className={ATHLETE_RUN_EFFORT_FOLD_BUTTON}
                onClick={() => setOpen(true)}
            >
                Añadir esfuerzo
            </button>
        );
    }

    const question = effortQuestion(scale, surface);
    const options = scale === "rir" ? RIR_OPTIONS : RPE_OPTIONS;
    const gridClass = scale === "rir" ? ATHLETE_RUN_EFFORT_RIR_ROW : ATHLETE_RUN_EFFORT_RPE_GRID;

    return (
        <div className="space-y-2">
            {!hideHeader ? (
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                        <p className={ATHLETE_RUN_EFFORT_QUESTION}>{question}</p>
                        <p className={ATHLETE_RUN_EFFORT_OPTIONAL}>Opcional</p>
                    </div>
                </div>
            ) : null}

            <div
                className={ATHLETE_RATING_TRACK}
                role="radiogroup"
                aria-label={question}
            >
                <div className={gridClass}>
                    {options.map((step) => {
                        const isSelected = value === step;
                        const isFilled =
                            scale === "rpe" && value != null && step <= value;
                        return (
                            <button
                                key={step}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={
                                    scale === "rir" && step === 0
                                        ? "Ninguna más"
                                        : scale === "rir" && step === 5
                                          ? "5 o más"
                                          : String(step)
                                }
                                onClick={() => onChange(isSelected ? null : step)}
                                className={cn(
                                    ATHLETE_RUN_EFFORT_SEGMENT,
                                    !isSelected && isFilled && ATHLETE_RUN_EFFORT_SEGMENT_FILLED,
                                    isSelected && ATHLETE_RUN_EFFORT_SEGMENT_SELECTED
                                )}
                            >
                                {scale === "rir" ? rirLabel(step) : step}
                            </button>
                        );
                    })}
                </div>
            </div>

            {scale === "rir" ? (
                <div className={ATHLETE_RATING_ANCHOR}>
                    <span>Ninguna más</span>
                    <span>5 o más</span>
                </div>
            ) : (
                <div className={ATHLETE_RATING_ANCHOR}>
                    <span>Fácil</span>
                    <span>Máximo</span>
                </div>
            )}
        </div>
    );
};