/**
 * AthleteLoggingNumericField.tsx — Campo numérico atleta (teclado + ±, FE-4 P1-6).
 * Contexto: guiado y futuro registro al final; sin spinners nativos.
 * Notas de mantenimiento: objetivos táctiles mín. 44 px en botones ±.
 * @author Frontend Team
 * @since v8.3.0
 */

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    athleteWeightKgRangeError,
    clampWeightKg,
    parseDecimalInput,
    shouldCommitNumericDraftOnChange,
} from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import {
    ATHLETE_RUN_AMRAP_VALIDATION_MESSAGE,
    ATHLETE_RUN_FIELD_LABEL,
    ATHLETE_RUN_STEPPER_BTN,
    ATHLETE_RUN_STEPPER_ROW,
    ATHLETE_RUN_VALUE_PILL,
} from "@/components/athlete/execution/athleteRunPresentation";

export interface AthleteLoggingNumericFieldProps {
    label: string;
    value: number | null;
    onChange: (value: number) => void;
    placeholder?: string;
    /** Si true, blur con campo vacío no fuerza min (peso sin referencia). */
    allowEmpty?: boolean;
    onClearValue?: () => void;
    unit?: string;
    step?: number;
    min?: number;
    /** Límite API (solo peso): no trunca al teclear; aviso en campo y bloqueo de guardado. */
    max?: number;
    inputMode?: "decimal" | "numeric";
    allowDecimal?: boolean;
    className?: string;
}

const INPUT_CLASS =
    "h-12 min-h-[44px] w-full min-w-0 rounded-lg border border-border bg-background px-3 text-center text-xl font-semibold tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

function selectAllOnNextFrame(el: HTMLInputElement) {
    requestAnimationFrame(() => {
        try {
            el.setSelectionRange(0, el.value.length);
        } catch {
            try {
                el.select();
            } catch {
                /* Safari / readonly */
            }
        }
    });
}

export const AthleteLoggingNumericField: React.FC<AthleteLoggingNumericFieldProps> = ({
    label,
    value,
    onChange,
    unit,
    step = 1,
    min = 0,
    max,
    inputMode = "numeric",
    allowDecimal = false,
    className,
    placeholder = "—",
    allowEmpty = false,
    onClearValue,
}) => {
    const inputId = useId();
    const [draft, setDraft] = useState(value == null ? "" : String(value));
    const [focused, setFocused] = useState(false);
    const selectAllOnEnterRef = useRef(true);
    const numericValue = value ?? 0;

    useEffect(() => {
        if (!focused) {
            if (value == null) {
                setDraft("");
            } else {
                setDraft(allowDecimal ? String(value) : String(Math.round(value)));
            }
        }
    }, [allowDecimal, focused, value]);

    const rangeError = useMemo(() => {
        if (max == null) return null;
        let candidate: number | null | undefined = value;
        if (focused && draft.trim() !== "") {
            candidate = allowDecimal
                ? parseDecimalInput(draft)
                : Number.parseInt(draft, 10);
            if (candidate != null && Number.isNaN(candidate)) {
                candidate = value;
            }
        }
        return athleteWeightKgRangeError(candidate);
    }, [allowDecimal, draft, focused, max, value]);

    const commitDraft = useCallback(
        (raw: string) => {
            const parsed = allowDecimal ? parseDecimalInput(raw) : Number.parseInt(raw, 10);
            if (parsed == null || Number.isNaN(parsed)) {
                if (allowEmpty) {
                    onClearValue?.();
                    return;
                }
                onChange(min);
                return;
            }
            let next = allowDecimal ? clampWeightKg(parsed) : Math.round(parsed);
            if (next < min) next = min;
            onChange(next);
        },
        [allowDecimal, allowEmpty, min, onChange, onClearValue]
    );

    const adjust = (delta: number) => {
        let next = numericValue + delta;
        if (next < min) next = min;
        if (max != null && next > max) next = max;
        if (allowDecimal) next = clampWeightKg(next);
        else next = Math.round(next);
        onChange(next);
    };

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={inputId} className={ATHLETE_RUN_FIELD_LABEL}>
                    {label}
                </label>
                {unit ? (
                    <span className="text-xs text-muted-foreground/70">{unit}</span>
                ) : null}
            </div>
            <div className={ATHLETE_RUN_STEPPER_ROW}>
                <button
                    type="button"
                    className={cn(ATHLETE_RUN_STEPPER_BTN, "min-h-11 min-w-11")}
                    onClick={() => adjust(-step)}
                    disabled={numericValue <= min}
                    aria-label={`Reducir ${label.toLowerCase()}`}
                >
                    <Minus className="size-5" aria-hidden />
                </button>
                <input
                    id={inputId}
                    type="text"
                    inputMode={inputMode}
                    autoComplete="off"
                    enterKeyHint="done"
                    className={cn(
                        ATHLETE_RUN_VALUE_PILL,
                        INPUT_CLASS,
                        "flex-1",
                        rangeError && "border-destructive/80 focus-visible:ring-destructive/30"
                    )}
                    value={draft}
                    placeholder={placeholder}
                    aria-invalid={rangeError ? true : undefined}
                    aria-describedby={rangeError ? `${inputId}-error` : undefined}
                    onChange={(event) => {
                        const raw = event.target.value;
                        const normalized = allowDecimal
                            ? raw.replace(",", ".")
                            : raw.replace(/\D/g, "");
                        setDraft(normalized);
                        if (allowEmpty && normalized.trim() === "") {
                            onClearValue?.();
                            return;
                        }
                        if (shouldCommitNumericDraftOnChange(normalized, allowDecimal)) {
                            commitDraft(normalized);
                        }
                    }}
                    onFocus={(event) => {
                        setFocused(true);
                        if (selectAllOnEnterRef.current) {
                            selectAllOnNextFrame(event.currentTarget);
                            selectAllOnEnterRef.current = false;
                        }
                    }}
                    onBlur={() => {
                        setFocused(false);
                        selectAllOnEnterRef.current = true;
                        if (allowEmpty && draft.trim() === "") {
                            onClearValue?.();
                            return;
                        }
                        commitDraft(draft);
                    }}
                    aria-label={label}
                />
                <button
                    type="button"
                    className={cn(ATHLETE_RUN_STEPPER_BTN, "min-h-11 min-w-11")}
                    onClick={() => adjust(step)}
                    disabled={max != null && numericValue >= max}
                    aria-label={`Aumentar ${label.toLowerCase()}`}
                >
                    <Plus className="size-5" aria-hidden />
                </button>
            </div>
            {rangeError ? (
                <p id={`${inputId}-error`} className={ATHLETE_RUN_AMRAP_VALIDATION_MESSAGE} role="alert">
                    {rangeError}
                </p>
            ) : null}
        </div>
    );
};