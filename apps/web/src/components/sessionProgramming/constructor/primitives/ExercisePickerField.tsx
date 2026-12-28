/**
 * ExercisePickerField.tsx — Campo de ejercicio con punto de estado (Lovable).
 * @author Frontend Team
 * @since v5.3.0
 */

import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExercisePickerFieldProps {
    exerciseName: string;
    onPick: () => void;
    onClear?: () => void;
    /** Mismo aspecto que picker relleno pero sin interacción (filas DROP del dropset). */
    readOnly?: boolean;
    /** Borde destructivo cuando hay error de validación submit. */
    hasError?: boolean;
    className?: string;
}

export const ExercisePickerField: React.FC<ExercisePickerFieldProps> = ({
    exerciseName,
    onPick,
    onClear,
    readOnly = false,
    hasError = false,
    className,
}) => {
    const filled = exerciseName.trim().length > 0;
    const canClear = filled && Boolean(onClear) && !readOnly;

    const fieldClass = cn(
        "flex h-8 min-h-touch w-full min-w-0 items-center gap-2 rounded-md border bg-surface px-2.5 text-left text-xs lg:min-h-0",
        hasError && "border-destructive/70 text-foreground",
        !hasError &&
            (filled
                ? "border-success/35 text-foreground"
                : "border-border/60 text-muted-foreground"),
        !readOnly &&
            "transition-colors hover:border-primary/40 focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.12)]",
        readOnly && "cursor-default opacity-95",
        className
    );

    const identity = (
        <>
            {filled ? (
                <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                    aria-hidden
                />
            ) : (
                <Search className="h-3 w-3 shrink-0 opacity-60" aria-hidden />
            )}
            <span className="flex-1 truncate">{filled ? exerciseName : "Buscar ejercicio…"}</span>
        </>
    );

    if (readOnly) {
        return (
            <div className={fieldClass} aria-label={filled ? exerciseName : undefined}>
                {identity}
            </div>
        );
    }

    return (
        <div className="flex min-w-0 items-stretch gap-1">
            <button type="button" onClick={onPick} className={fieldClass}>
                {identity}
            </button>
            {canClear ? (
                <button
                    type="button"
                    onClick={onClear}
                    className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-md px-2 text-xs text-muted-foreground hover:text-destructive lg:min-h-0 lg:min-w-0"
                >
                    Quitar
                </button>
            ) : null}
        </div>
    );
};
