/**
 * SingleSetBlock.tsx — Constructor card single_set (diseño Lovable).
 * @spec docs/tipo-serie/08_single-set-card-borrador.md
 * @author Frontend Team
 * @since v5.3.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { InlineNumberInput } from "@/components/ui/forms/InlineNumberInput";
import type { ConstructorExercise, ConstructorRow } from "../../constructorTypes";
import { SET_TYPE_LABELS, type TrainingBlockType } from "@nexia/shared/types/sessionProgramming";
import {
    normalizeSingleSetRow,
    setDataToExerciseView,
    updateSingleSetData,
} from "../utils/singleSetRow";
import { ConstructorCardHeader } from "../primitives/ConstructorCardHeader";
import { ConstructorGroupParamsBar } from "../primitives/ConstructorGroupParamsBar";
import { GroupedExerciseRow } from "../primitives/GroupedExerciseRow";
import { ValidatedExercisePickerField } from "../primitives/ValidatedExercisePickerField";
import { ConstructorFieldAnchor } from "../primitives/ConstructorFieldAnchor";
import { useConstructorFieldValidation } from "../primitives/useConstructorFieldValidation";
import { RepsTiempoField } from "../primitives/RepsTiempoField";
import { CaracterField } from "../primitives/CaracterField";
import { ExerciseNotesField } from "../primitives/ExerciseNotesField";
import { isFilledConstructorExercise } from "../utils/supersetRow";
import {
    CONSTRUCTOR_CARD_CLASS,
    CONSTRUCTOR_COLUMN_HEADER_CLASS,
    CONSTRUCTOR_FIELD_LABEL_CLASS,
} from "../primitives/constructorCardStyles";

const EXERCISE_GRID_CLASS =
    "grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_102px_102px_72px] gap-2 items-center sm:justify-items-stretch [&>*:nth-child(2)]:sm:justify-self-center [&>*:nth-child(3)]:sm:justify-self-center [&>*:nth-child(4)]:sm:justify-self-center";

const COLUMN_HEADER_GRID_CLASS =
    "sm:grid-cols-[40px_minmax(0,1fr)_102px_102px_72px] [&>span:nth-child(3)]:justify-self-center [&>span:nth-child(4)]:justify-self-center [&>span:nth-child(5)]:justify-self-center";

export interface SingleSetBlockProps {
    row: ConstructorRow;
    blockTypes: TrainingBlockType[];
    onUpdate: (rowId: string, updates: Partial<ConstructorRow>) => void;
    onAddExercise: (rowId: string, exerciseSlotId?: string) => void;
    onUpdateExercise: (
        rowId: string,
        exerciseId: string,
        updates: Partial<ConstructorExercise>
    ) => void;
    onDuplicate?: (rowId: string) => void;
    onRemove?: (rowId: string) => void;
    /** Primera fila de la instancia: selector de tipo de serie; el resto solo lectura. */
    setTypeSelectorVisible?: boolean;
}

export const SingleSetBlock: React.FC<SingleSetBlockProps> = ({
    row,
    blockTypes,
    onUpdate,
    onAddExercise,
    onUpdateExercise: _onUpdateExercise,
    onDuplicate,
    onRemove,
    setTypeSelectorVisible = true,
}) => {
    const [collapsed, setCollapsed] = React.useState(false);
    const normalized = normalizeSingleSetRow(row);
    const setsValidation = useConstructorFieldValidation(normalized.id, "sets");
    const repsTipo = normalized.repsTipo ?? "reps";
    const exercise = normalized.exercises[0];
    const hasExercise = exercise && isFilledConstructorExercise(exercise);
    const setData = normalized.setData ?? [];

    const handleSetDataFieldChange = (
        setDataId: string,
        field: "reps" | "caracter" | "rest",
        updates: Record<string, unknown>
    ) => {
        const patch: Parameters<typeof updateSingleSetData>[2] = {};
        if (field === "reps" || field === "caracter") {
            Object.assign(patch, updates);
        } else if (field === "rest") {
            patch.rest = updates.rest as number | null;
        }
        const nextRow = updateSingleSetData(normalized, setDataId, patch);
        onUpdate(normalized.id, { setData: nextRow.setData, sets: nextRow.sets });
    };

    const placeholderExercise: ConstructorExercise = {
        id: `ex-single-${normalized.id}`,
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
        <div className={CONSTRUCTOR_CARD_CLASS} data-constructor-row-id={normalized.id}>
            <ConstructorCardHeader
                blockTypeId={normalized.blockTypeId}
                blockTypes={blockTypes}
                setType={normalized.setType}
                onSetTypeChange={(setType) => onUpdate(normalized.id, { setType })}
                setTypeSelectorVisible={setTypeSelectorVisible}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((v) => !v)}
                onDuplicate={onDuplicate ? () => onDuplicate(normalized.id) : undefined}
                onRemove={onRemove ? () => onRemove(normalized.id) : undefined}
            />

            {!collapsed ? (
                <>
                    <ConstructorGroupParamsBar badgeLabel={SET_TYPE_LABELS.single_set}>
                        <ConstructorFieldAnchor rowId={normalized.id} field="sets">
                            <div className="flex items-center gap-2">
                                <span className={CONSTRUCTOR_FIELD_LABEL_CLASS}>Series</span>
                                <InlineNumberInput
                                    size="xs"
                                    min={1}
                                    aria-label="Series"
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
                    </ConstructorGroupParamsBar>

                    <div
                        className={`${CONSTRUCTOR_COLUMN_HEADER_CLASS} ${COLUMN_HEADER_GRID_CLASS}`}
                    >
                        <span />
                        <span>Ejercicio</span>
                        <span className="text-center w-full">Reps / Tiempo</span>
                        <span className="text-center w-full">Carácter</span>
                        <span className="text-center w-full">Descanso</span>
                    </div>

                    <div className="space-y-2 px-4 pb-3 pt-1">
                        {setData.map((entry, index) => {
                            const view = setDataToExerciseView(entry);
                            const syntheticExercise: ConstructorExercise = {
                                ...baseExercise,
                                ...view,
                            };
                            return (
                                <GroupedExerciseRow
                                    key={entry.id}
                                    slotLabel={`S${index + 1}`}
                                    isLast={index === setData.length - 1}
                                >
                                    <div className={EXERCISE_GRID_CLASS}>
                                        {index === 0 ? (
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
                                                handleSetDataFieldChange(
                                                    entry.id,
                                                    "reps",
                                                    updates
                                                )
                                            }
                                        />
                                        <CaracterField
                                            exercise={syntheticExercise}
                                            onExerciseChange={(updates) =>
                                                handleSetDataFieldChange(
                                                    entry.id,
                                                    "caracter",
                                                    updates
                                                )
                                            }
                                        />
                                        <div className="flex h-8 items-center justify-center gap-1">
                                            <InlineNumberInput
                                                size="xs"
                                                min={0}
                                                aria-label="Descanso"
                                                value={entry.rest ?? ""}
                                                onChange={(e) =>
                                                    handleSetDataFieldChange(entry.id, "rest", {
                                                        rest: e.target.value
                                                            ? Number(e.target.value)
                                                            : null,
                                                    })
                                                }
                                                className="w-12"
                                            />
                                            <span className="text-[10px] text-muted-foreground">
                                                seg
                                            </span>
                                        </div>
                                        {index === 0 && hasExercise ? (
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
                                </GroupedExerciseRow>
                            );
                        })}
                    </div>
                </>
            ) : null}
        </div>
    );
};
