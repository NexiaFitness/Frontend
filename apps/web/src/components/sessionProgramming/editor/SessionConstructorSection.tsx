/**
 * SessionConstructorSection.tsx — Bloques de entrenamiento y constructor, iguales en Crear y Editar.
 *
 * Contexto: monta TrainingBlockSelector, SessionConstructor y el buscador de ejercicios.
 * Notas de mantenimiento: solo pinta; el estado viene de useSessionConstructorEditor.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import type { AxialScoreResponse } from "@nexia/shared/types/engineSafety";
import type { InjuryWithDetails } from "@nexia/shared/types/injuries";
import { ExercisePickerPanel } from "@/components/exercises/ExercisePickerPanel";
import { AxialLoadBar } from "@/components/sessionProgramming/AxialLoadBar";
import { ConstructorValidationProvider } from "@/components/sessionProgramming/constructor";
import { SessionConstructor } from "@/components/sessionProgramming/SessionConstructor";
import { TrainingBlockSelector } from "@/components/sessionProgramming/TrainingBlockSelector";
import type { SessionConstructorEditor } from "./sessionEditorTypes";

export interface SessionConstructorSectionProps {
    editor: SessionConstructorEditor;
    blockQualitySlugs: string[];
    axialScore: AxialScoreResponse | null;
    clientId: number | null;
    activeInjuries: InjuryWithDetails[];
}

export const SessionConstructorSection: React.FC<SessionConstructorSectionProps> = ({
    editor,
    blockQualitySlugs,
    axialScore,
    clientId,
    activeInjuries,
}) => {
    const { rows, blockTypes, validation, picker } = editor;
    const usedBlockTypeIds = [...new Set(rows.map((row) => row.blockTypeId).filter(Boolean))];
    return (
        <div className="space-y-5">
            <TrainingBlockSelector
                blockQualitySlugs={blockQualitySlugs}
                selectedBlockTypeIds={usedBlockTypeIds}
                onSelect={editor.addBlock}
            />
            <ConstructorValidationProvider
                issuesByKey={validation.issuesByKey}
                onClearField={validation.clearFieldError}
            >
                <SessionConstructor
                    rows={rows}
                    blockTypes={blockTypes}
                    onRowsChange={editor.editRows}
                    onAddExerciseRequest={picker.open}
                    titleAccessory={rows.length > 0 ? <AxialLoadBar axialScore={axialScore} /> : undefined}
                    activePickerRowId={picker.rowId}
                    exercisePickerPanel={
                        picker.isOpen ? (
                            <ExercisePickerPanel
                                mode="inline"
                                isOpen
                                onClose={picker.close}
                                onSelect={picker.select}
                                clientId={clientId ?? undefined}
                                activeInjuries={activeInjuries}
                            />
                        ) : null
                    }
                />
            </ConstructorValidationProvider>
        </div>
    );
};
