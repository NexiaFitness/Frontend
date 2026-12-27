/**
 * useSessionConstructorEditor.ts — Filas del constructor, buscador de ejercicios y validación.
 *
 * Contexto: lo comparten CreateSession y EditSession; antes cada página tenía su copia.
 * Notas de mantenimiento: `loadRows` es para lo que llega del servidor y no marca cambios;
 * `editRows` es para lo que toca el entrenador y avisa a la página con `onUserEdit`.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { useCallback, useMemo, useState } from "react";
import { exerciseDisplayName } from "@nexia/shared";
import { useGetTrainingBlockTypesQuery } from "@nexia/shared/api/sessionProgrammingApi";
import type { ExercisePickerOut } from "@nexia/shared/hooks/exercises";
import type { ConstructorRow } from "@/components/sessionProgramming/constructorTypes";
import {
    applyExercisePickerSelection,
    createSingleSetConstructorRow,
    formatConstructorValidationToast,
} from "@/components/sessionProgramming/constructor";
import type { SessionConstructorEditor } from "@/components/sessionProgramming/editor/sessionEditorTypes";
import { useToast } from "@/components/ui/feedback";
import { useConstructorValidation } from "@/hooks/useConstructorValidation";
import { usePreserveDashboardScrollOnConstructorPicker } from "@/hooks/usePreserveDashboardScrollOnConstructorPicker";
import { useScrollToConstructorValidationIssue } from "@/hooks/useScrollToConstructorValidationIssue";
import { aggregateConstructorRowsForSessionLoadDraft } from "./aggregateConstructorForSessionLoadDraft";
import { validateConstructorBeforePersist } from "./validateConstructorBeforePersist";

interface PickerTarget {
    rowId: string;
    slotId: string | null;
}

export function useSessionConstructorEditor(onUserEdit: () => void): SessionConstructorEditor {
    const { showWarning } = useToast();
    const [rows, setRows] = useState<ConstructorRow[]>([]);
    const [target, setTarget] = useState<PickerTarget | null>(null);
    const validation = useConstructorValidation();
    const scrollToIssue = useScrollToConstructorValidationIssue();
    const { data: blockTypes = [] } = useGetTrainingBlockTypesQuery({ skip: 0, limit: 100 });
    const { captureBeforePickerChange } = usePreserveDashboardScrollOnConstructorPicker(
        target != null,
        target?.rowId ?? null,
    );

    const editRows = useCallback(
        (action: React.SetStateAction<ConstructorRow[]>) => {
            onUserEdit();
            setRows(action);
        },
        [onUserEdit],
    );

    const openPicker = useCallback(
        (rowId: string, exerciseSlotId?: string) => {
            captureBeforePickerChange(rowId);
            setTarget({ rowId, slotId: exerciseSlotId ?? null });
        },
        [captureBeforePickerChange],
    );
    const closePicker = useCallback(() => setTarget(null), []);

    const selectExercise = (exercise: ExercisePickerOut) => {
        if (!target) return;
        editRows((prev) =>
            applyExercisePickerSelection(
                prev,
                target.rowId,
                { id: exercise.id, name: exerciseDisplayName(exercise) },
                target.slotId,
            ),
        );
        closePicker();
    };

    const addBlock = (blockTypeId: number | null) => {
        if (!blockTypeId || !blockTypes.some((type) => type.id === blockTypeId)) return;
        editRows((prev) => [...prev, createSingleSetConstructorRow(blockTypeId)]);
    };

    const checkRows = (): boolean => {
        if (rows.length === 0) return true;
        const result = validation.validate(rows);
        if (!result.valid) {
            showWarning(formatConstructorValidationToast(result.issues), 6000);
            scrollToIssue(result.issues);
            return false;
        }
        const guard = validateConstructorBeforePersist(rows);
        if (!guard.ok) {
            showWarning(guard.message, 8000);
            return false;
        }
        return true;
    };

    const draftExercises = useMemo(() => aggregateConstructorRowsForSessionLoadDraft(rows), [rows]);

    return {
        rows,
        loadRows: setRows,
        editRows,
        addBlock,
        blockTypes,
        validation,
        checkRows,
        draftExercises,
        picker: {
            isOpen: target != null,
            rowId: target?.rowId ?? null,
            open: openPicker,
            close: closePicker,
            select: selectExercise,
        },
    };
}
