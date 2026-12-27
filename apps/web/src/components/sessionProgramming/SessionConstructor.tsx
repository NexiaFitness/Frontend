/**
 * SessionConstructor.tsx — Lista de bloques-card del Constructor de Sesión.
 * Contexto: orquesta constructores por setType; estado en ConstructorRow[].
 * Notas de mantenimiento: superset usa SupersetBlock dedicado; resto LegacyRowBlock en shell.
 * @spec docs/tipo-serie/06_arquitectura-constructores-por-tipo.md
 * @author Frontend Team
 * @since v5.3.0
 * @updated v6.5.0 — Panel de ejercicios inline contextual (flex al lado de la card activa)
 */

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { SET_TYPE, setTypeGroupBadge } from "@nexia/shared/types/sessionProgramming";
import {
    groupConstructorRowsByBlockInstance,
    resolveBlockInstanceId,
} from "@nexia/shared/sessionProgramming/constructorBlockInstance";
import type { TrainingBlockType } from "@nexia/shared/types/sessionProgramming";
import { RemoveConstructorRowModal } from "./RemoveConstructorRowModal";
import { SessionPanelShell } from "./SessionPanelShell";
import {
    ConstructorBlockShell,
    SupersetBlock,
    SingleSetBlock,
    DropsetBlock,
    GiantSetBlock,
    ForTimeBlock,
    EmomBlock,
    AmrapBlock,
    resolveConstructorBlockComponent,
    supersetGroupLabels,
    dropsetGroupLabels,
    giantSetGroupLabels,
    forTimeGroupLabels,
    emomGroupLabels,
    amrapGroupLabels,
} from "./constructor";
import { useSessionConstructorActions } from "./hooks/useSessionConstructorActions";
import type { ConstructorRow } from "./constructorTypes";
import {
    SESSION_CONSTRUCTOR_EMPTY,
    SESSION_CONSTRUCTOR_TITLE,
    isEmptyConstructorRow,
} from "./sessionConstructorPresentation";

export interface SessionConstructorProps {
    rows: ConstructorRow[];
    blockTypes: TrainingBlockType[];
    onRowsChange: (action: React.SetStateAction<ConstructorRow[]>) => void;
    onAddExerciseRequest: (rowId: string, exerciseSlotId?: string) => void;
    titleAccessory?: React.ReactNode;
    activePickerRowId?: string | null;
    exercisePickerPanel?: React.ReactNode;
}

export const SessionConstructor: React.FC<SessionConstructorProps> = ({
    rows,
    blockTypes,
    onRowsChange,
    onAddExerciseRequest,
    titleAccessory,
    activePickerRowId,
    exercisePickerPanel,
}) => {
    const {
        handleUpdateRow,
        handleRemoveRow,
        handleRemoveExercise,
        handleUpdateExercise,
        handleAddRow,
        handleDuplicateRow,
    } = useSessionConstructorActions(onRowsChange);

    const rowGroups = React.useMemo(
        () => groupConstructorRowsByBlockInstance(rows.filter((r) => r.blockTypeId)),
        [rows],
    );

    const supersetLabels = React.useMemo(() => supersetGroupLabels(rows), [rows]);
    const dropsetLabels = React.useMemo(() => dropsetGroupLabels(rows), [rows]);
    const giantSetLabels = React.useMemo(() => giantSetGroupLabels(rows), [rows]);
    const forTimeLabels = React.useMemo(() => forTimeGroupLabels(rows), [rows]);
    const emomLabels = React.useMemo(() => emomGroupLabels(rows), [rows]);
    const amrapLabels = React.useMemo(() => amrapGroupLabels(rows), [rows]);
    const hasRows = rows.length > 0;

    /** Filas del diálogo de borrado; null = cerrado. */
    const [removeCandidates, setRemoveCandidates] = React.useState<ConstructorRow[] | null>(null);

    const requestRemove = (candidates: ConstructorRow[]) => {
        if (candidates.length === 1 && isEmptyConstructorRow(candidates[0])) {
            handleRemoveRow(candidates[0].id);
            return;
        }
        setRemoveCandidates(candidates);
    };

    const requestRemoveRow = (rowId: string) => {
        requestRemove(rows.filter((row) => row.id === rowId));
    };

    const renderBlockGroupActions = (blockRows: ConstructorRow[]) => {
        const head = blockRows[0];
        if (!head) return null;
        return (
            <div className="flex items-center justify-between px-1 pt-1">
                <button
                    type="button"
                    onClick={() =>
                        handleAddRow({
                            blockTypeId: head.blockTypeId,
                            blockInstanceId: resolveBlockInstanceId(head),
                            setType: head.setType,
                        })
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-primary/80 lg:min-h-0 transition-colors hover:bg-primary/10 hover:text-primary"
                >
                    <Plus className="h-3 w-3" aria-hidden />
                    Añadir ejercicio
                </button>
                <button
                    type="button"
                    onClick={() => requestRemove(blockRows)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-destructive/75 lg:min-h-0 transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                    <Trash2 className="h-3 w-3" aria-hidden />
                    Eliminar ejercicio
                </button>
            </div>
        );
    };

    const renderBlockRow = (
        row: ConstructorRow,
        index: number,
        indexInBlockInstance: number,
    ): React.ReactNode => {
        const setTypeSelectorVisible = indexInBlockInstance === 0;

        if (row.setType === SET_TYPE.SUPERSET) {
            return (
                <SupersetBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={supersetLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.SUPERSET, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        if (row.setType === SET_TYPE.SINGLE_SET) {
            return (
                <SingleSetBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                    setTypeSelectorVisible={setTypeSelectorVisible}
                />
            );
        }

        if (row.setType === SET_TYPE.DROPSET) {
            return (
                <DropsetBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={dropsetLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.DROPSET, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        if (row.setType === SET_TYPE.GIANT_SET) {
            return (
                <GiantSetBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={giantSetLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.GIANT_SET, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        if (row.setType === SET_TYPE.FOR_TIME) {
            return (
                <ForTimeBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={forTimeLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.FOR_TIME, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        if (row.setType === SET_TYPE.EMOM) {
            return (
                <EmomBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={emomLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.EMOM, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        if (row.setType === SET_TYPE.AMRAP) {
            return (
                <AmrapBlock
                    key={row.id}
                    row={row}
                    blockTypes={blockTypes}
                    groupLabel={amrapLabels.get(row.id) ?? setTypeGroupBadge(SET_TYPE.AMRAP, 0)}
                    onUpdate={handleUpdateRow}
                    onAddExercise={onAddExerciseRequest}
                    onUpdateExercise={handleUpdateExercise}
                    onDuplicate={handleDuplicateRow}
                    onRemove={requestRemoveRow}
                />
            );
        }

        const BlockComponent = resolveConstructorBlockComponent(row.setType);
        if (!BlockComponent) return null;

        return (
            <ConstructorBlockShell
                key={row.id}
                blockTypeId={row.blockTypeId}
                blockTypes={blockTypes}
                setType={row.setType}
                onSetTypeChange={(setType) => handleUpdateRow(row.id, { setType })}
                setTypeSelectorVisible={setTypeSelectorVisible}
                onDuplicate={() => handleDuplicateRow(row.id)}
                onRemove={() => requestRemoveRow(row.id)}
            >
                <BlockComponent
                    row={row}
                    blockTypes={blockTypes}
                    onUpdate={handleUpdateRow}
                    onRemove={requestRemoveRow}
                    onAddExercise={onAddExerciseRequest}
                    onRemoveExercise={handleRemoveExercise}
                    onUpdateExercise={handleUpdateExercise}
                    showColumnHeader={index === 0}
                />
            </ConstructorBlockShell>
        );
    };

    return (
        <SessionPanelShell
            title={SESSION_CONSTRUCTOR_TITLE}
            headerAccessory={titleAccessory}
            bodyClassName={!hasRows ? "p-0" : undefined}
        >
            {!hasRows ? (
                <div className="p-12 text-center text-sm text-muted-foreground">
                    {SESSION_CONSTRUCTOR_EMPTY}
                </div>
            ) : (
                <div className="space-y-6">
                    {rowGroups.map(({ blockInstanceId, rows: blockRows }) => {
                        const activeIndex = activePickerRowId
                            ? blockRows.findIndex((r) => r.id === activePickerRowId)
                            : -1;
                        const hasActivePicker = activeIndex !== -1 && exercisePickerPanel;

                        return (
                            <div key={blockInstanceId} className="space-y-4">
                                {hasActivePicker ? (
                                    <>
                                        {blockRows
                                            .slice(0, activeIndex)
                                            .map((row, index) =>
                                                renderBlockRow(row, index, index)
                                            )}
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                                            <div className="flex min-w-0 flex-1 flex-col gap-4">
                                                <div className="space-y-4">
                                                    {blockRows
                                                        .slice(activeIndex)
                                                        .map((row, index) =>
                                                            renderBlockRow(
                                                                row,
                                                                activeIndex + index,
                                                                activeIndex + index
                                                            )
                                                        )}
                                                </div>
                                                {renderBlockGroupActions(blockRows)}
                                            </div>
                                            {exercisePickerPanel}
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="space-y-4">
                                            {blockRows.map((row, index) =>
                                                renderBlockRow(row, index, index)
                                            )}
                                        </div>
                                        {renderBlockGroupActions(blockRows)}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
            {removeCandidates ? (
                <RemoveConstructorRowModal
                    rows={removeCandidates}
                    onClose={() => setRemoveCandidates(null)}
                    onConfirm={(rowId) => {
                        handleRemoveRow(rowId);
                        setRemoveCandidates(null);
                    }}
                />
            ) : null}
        </SessionPanelShell>
    );
};
