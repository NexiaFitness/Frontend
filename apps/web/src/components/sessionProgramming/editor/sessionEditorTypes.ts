/**
 * sessionEditorTypes.ts — Contratos entre las páginas Crear / Editar sesión y sus piezas comunes.
 *
 * Contexto: los hooks viven en pages/sessionProgramming y las piezas aquí; ambos importan de este
 * archivo para que ningún componente dependa de una página.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import type { SetStateAction } from "react";
import type { ExercisePickerOut } from "@nexia/shared/hooks/exercises";
import type { SessionLoadDraftExerciseIn } from "@nexia/shared/types/sessionLoad";
import type { TrainingBlockType } from "@nexia/shared/types/sessionProgramming";
import type { ConstructorRow } from "@/components/sessionProgramming/constructorTypes";
import type { useConstructorValidation } from "@/hooks/useConstructorValidation";

export interface SessionEditorForm {
    sessionName: string;
    /** YYYY-MM-DD */
    sessionDate: string;
    /** HH:MM, o vacío si no tiene hora. */
    sessionTime: string;
    sessionType: string;
    plannedDuration: string;
    plannedVolume: string;
    plannedIntensity: string;
    notes: string;
}

export interface SessionConstructorEditor {
    rows: ConstructorRow[];
    /** Carga desde el servidor: no cuenta como cambio del entrenador. */
    loadRows: (action: SetStateAction<ConstructorRow[]>) => void;
    /** Cambio del entrenador. */
    editRows: (action: SetStateAction<ConstructorRow[]>) => void;
    addBlock: (blockTypeId: number | null) => void;
    blockTypes: TrainingBlockType[];
    validation: ReturnType<typeof useConstructorValidation>;
    /** Valida el constructor; si falla, avisa y lleva al primer error. */
    checkRows: () => boolean;
    draftExercises: SessionLoadDraftExerciseIn[];
    picker: {
        isOpen: boolean;
        rowId: string | null;
        open: (rowId: string, exerciseSlotId?: string) => void;
        close: () => void;
        select: (exercise: ExercisePickerOut) => void;
    };
}
