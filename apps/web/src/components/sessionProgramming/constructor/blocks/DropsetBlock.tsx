/**
 * DropsetBlock.tsx — Constructor card dropset (diseño Lovable, acento azul).
 * @spec docs/tipo-serie/02_comportamiento-y-render-por-tipo.md
 * @author Frontend Team
 * @since v5.3.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Timer } from "lucide-react";
import { InlineNumberInput } from "@/components/ui/forms/InlineNumberInput";
import type { ConstructorExercise, ConstructorRow } from "../../constructorTypes";
import type { TrainingBlockType } from "@nexia/shared/types/sessionProgramming";
import { Plus } from "lucide-react";
import {
    addDropsetDrop,
    MAX_DROPS_AFTER_MAIN,
    MIN_DROPSET_STEPS,
    normalizeDropsetRow,
    removeDropsetDrop,
    setDataToExerciseView,
    updateDropsetData,
} from "../utils/dropsetRow";
import { ConstructorCardHeader } from "../primitives/ConstructorCardHeader";
import { ConstructorGroupParamsBar } from "../primitives/ConstructorGroupParamsBar";
import { DropStepRow } from "../primitives/DropStepRow";
import { ValidatedExercisePickerField } from "../primitives/ValidatedExercisePickerField";
import { ExercisePickerField } from "../primitives/ExercisePickerField";
import { ConstructorFieldAnchor } from "../primitives/ConstructorFieldAnchor";
import { useConstructorFieldValidation } from "../primitives/useConstructorFieldValidation";
import { RepsTiempoField } from "../primitives/RepsTiempoField";
import { CaracterField } from "../primitives/CaracterField";
import { ExerciseNotesField } from "../primitives/ExerciseNotesField";
import { isFilledConstructorExercise } from "../utils/supersetRow";
import {
    CONSTRUCTOR_DROPSET_CARD_CLASS,
    CONSTRUCTOR_COLUMN_HEADER_CLASS,
    CONSTRUCTOR_FIELD_LABEL_CLASS,
    CONSTRUCTOR_FOOTER_HINT_CLASS,
} from "../primitives/constructorCardStyles";

const EXERCISE_GRID_CLASS =
    "grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_102px_102px] gap-2 items-center sm:justify-items-stretch [&>*:nth-child(2)]:sm:justify-self-center [&>*:nth-child(3)]:sm:justify-self-center";

const COLUMN_HEADER_GRID_CLASS =
    "sm:grid-cols-[44px_minmax(0,1fr)_102px_102px] [&>span:nth-child(3)]:justify-self-center [&>span:nth-child(4)]:justify-self-center";

export interface DropsetBlockProps {
    row: ConstructorRow;
    blockTypes: TrainingBlockType[];
    groupLabel: string;
    onUpdate: (rowId: string, updates: Partial<ConstructorRow>) => void;
    onAddExercise: (rowId: string, exerciseSlotId?: string) => void;
    onUpdateExercise: (
        rowId: string,
        exerciseId: string,
        updates: Partial<ConstructorExercise>
    ) => void;
    onDuplicate?: (rowId: string) => void;
    onRemove?: (rowId: string) => void;
}

export const DropsetBlock: React.FC<DropsetBlockProps> = ({
    row,
    blockTypes,
    groupLabel,
    onUpdate,
    onAddExercise,
    onUpdateExercise: _onUpdateExercise,
    onDuplicate,
    onRemove,
}) => {
    const [collapsed, setCollapsed] = React.useState(false);
    const normalized = normalizeDropsetRow(row);
    const setsValidation = useConstructorFieldValidation(normalized.id, "sets");
    const repsTipo = normalized.repsTipo ?? "reps";
    const exercise = normalized.exercises[0];
    const hasExercise = exercise && isFilledConstructorExercise(exercise);
    const setData = normalized.setData ?? [];

    const handleSetDataFieldChange = (
        setDataId: string,
        updates: Record<string, unknown>
    ) => {
        const nextRow = updateDropsetData(normalized, setDataId, updates);
        onUpdate(normalized.id, { setData: nextRow.setData });
    };

    const additionalDrops = Math.max(0, setData.length - 1);
    const canAddDrop = additionalDrops < MAX_DROPS_AFTER_MAIN;
    const canRemoveLast = setData.length > MIN_DROPSET_STEPS;

    const handleAddDrop = () => {
        const nextRow = addDropsetDrop(normalized);
        onUpdate(normalized.id, { setData: nextRow.setData });
    };

    const handleRemoveLastDrop = () => {
        if (!canRemoveLast) return;
        const nextRow = removeDropsetDrop(normalized);
        onUpdate(normalized.id, { setData: nextRow.setData });
    };

    const placeholderExercise: ConstructorExercise = {
        id: `ex-drop-${normalized.id}`,
        exerciseId: 0,
        exerciseName: "",
        plannedReps: null,
        plannedWeight: null,
        plannedAssistanceKg: null,
        plannedDuration: null,
        effortCharacter: null,
        effortValue: null,
        notes: null,
    };

    const baseExercise = exercise ?? placeholderExercise;

    return (
        <div className={CONSTRUCTOR_DROPSET_CARD_CLASS} data-constructor-row-id={normalized.id}>
            <ConstructorCardHeader
                blockTypeId={normalized.blockTypeId}
                blockTypes={blockTypes}
                setType={normalized.setType}
                onSetTypeChange={(setType) => onUpdate(normalized.id, { setType })}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((v) => !v)}
                onDuplicate={onDuplicate ? () => onDuplicate(normalized.id) : undefined}
                onRemove={onRemove ? () => onRemove(normalized.id) : undefined}
            />

            {!collapsed ? (
                <>
                    <ConstructorGroupParamsBar badgeLabel={groupLabel} variant="dropset">
                        <ConstructorFieldAnchor rowId={normalized.id} field="sets">
                            <div className="flex items-center gap-2">
                                <span className={CONSTRUCTOR_FIELD_LABEL_CLASS}>Rondas</span>
                                <InlineNumberInput
                                    size="xs"
                                    min={1}
                                    value={normalized.sets ?? ""}
                                    onChange={(e) => {
                                        setsValidation.clearOnEdit();
                                        onUpdate(normalized.id, {
                                            sets: e.target.value ? Number(e.target.value) : null,
                                        });
                                    }}
                                    className={cn(
                                        "w-12",
                                        setsValidation.error && "border-destructive/70"
                                    )}
                                    {...setsValidation.inputInvalidProps}
                                />
                            </div>
                        </ConstructorFieldAnchor>
                        <div className="flex items-center gap-2">
                            <Timer className="h-3.5 w-3.5 text-primary/70 shrink-0" aria-hidden />
                            <span className={CONSTRUCTOR_FIELD_LABEL_CLASS}>
                                Descanso tras secuencia
                            </span>
                            <InlineNumberInput
                                size="xs"
                                min={0}
                                aria-label="Descanso tras secuencia"
                                value={normalized.rest ?? ""}
                                onChange={(e) =>
                                    onUpdate(normalized.id, {
                                        rest: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                                className="w-12"
                            />
                            <span className="text-[10px] text-muted-foreground">seg</span>
                        </div>
                    </ConstructorGroupParamsBar>

                    <div
                        className={`${CONSTRUCTOR_COLUMN_HEADER_CLASS} ${COLUMN_HEADER_GRID_CLASS}`}
                    >
                        <span />
                        <span>Ejercicio</span>
                        <span className="text-center w-full">Reps / Tiempo</span>
                        <span className="text-center w-full">Carácter</span>
                    </div>

                    <div className="space-y-2 px-4 pb-3 pt-1">
                        {setData.map((entry, index) => {
                            const view = setDataToExerciseView(entry);
                            const syntheticExercise: ConstructorExercise = {
                                ...baseExercise,
                                ...view,
                            };
                            const isMain = index === 0;
                            return (
                                <DropStepRow
                                    key={entry.id}
                                    stepIndex={index}
                                    isLast={index === setData.length - 1}
                                >
                                    <div className={EXERCISE_GRID_CLASS}>
                                        {isMain ? (
                                            hasExercise ? (
                                                <ValidatedExercisePickerField
                                                    rowId={normalized.id}
                                                    exerciseSlotId={exercise.id}
                                                    exerciseName={exercise.exerciseName}
                                                    onPick={() =>
                                                        onAddExercise(normalized.id, exercise.id)
                                                    }
                                                    onClear={() =>
                                                        onUpdate(normalized.id, {
                                                            exercises: [],
                                                            setData: setData.map((s) => ({
                                                                ...s,
                                                                isManuallyEdited: false,
                                                            })),
                                                        })
                                                    }
                                                />
                                            ) : (
                                                <ValidatedExercisePickerField
                                                    rowId={normalized.id}
                                                    exerciseSlotId={baseExercise.id}
                                                    exerciseName=""
                                                    onPick={() => onAddExercise(normalized.id)}
                                                />
                                            )
                                        ) : hasExercise ? (
                                            <ExercisePickerField
                                                exerciseName={exercise.exerciseName}
                                                onPick={() => {}}
                                                readOnly
                                            />
                                        ) : (
                                            <span className="block h-8" aria-hidden />
                                        )}
                                        <RepsTiempoField
                                            exercise={syntheticExercise}
                                            rowRepsTipo={repsTipo}
                                            onRowRepsTipoChange={(mode) =>
                                                onUpdate(normalized.id, { repsTipo: mode })
                                            }
                                            onExerciseChange={(updates) =>
                                                handleSetDataFieldChange(entry.id, updates)
                                            }
                                        />
                                        <CaracterField
                                            exercise={syntheticExercise}
                                            onExerciseChange={(updates) =>
                                                handleSetDataFieldChange(entry.id, updates)
                                            }
                                        />
                                        {isMain && hasExercise ? (
                                            <ExerciseNotesField
                                                exerciseId={exercise.id}
                                                exerciseName={exercise.exerciseName}
                                                notes={exercise.notes}
                                                onNotesChange={(notes) =>
                                                    onUpdate(normalized.id, {
                                                        exercises: [
                                                            { ...exercise, notes },
                                                        ],
                                                    })
                                                }
                                            />
                                        ) : null}
                                    </div>
                                </DropStepRow>
                            );
                        })}

                        <div className="grid grid-cols-[44px_1fr] gap-3 pt-1">
                            <span />
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!canAddDrop}
                                    onClick={handleAddDrop}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-primary/40 px-3 text-[11px] font-medium text-primary transition-colors hover:border-primary/60 hover:bg-primary/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Plus className="h-3.5 w-3.5 shrink-0" />
                                    Añadir Drop ({additionalDrops}/{MAX_DROPS_AFTER_MAIN})
                                </button>
                                {canRemoveLast ? (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLastDrop}
                                        className="text-[11px] text-muted-foreground transition-colors hover:text-destructive"
                                    >
                                        Quitar último
                                    </button>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    <p className={CONSTRUCTOR_FOOTER_HINT_CLASS}>
                        Sin descanso entre drops · Mismo ejercicio, reduciendo reps/esfuerzo en
                        cada drop
                    </p>
                </>
            ) : null}
        </div>
    );
};
