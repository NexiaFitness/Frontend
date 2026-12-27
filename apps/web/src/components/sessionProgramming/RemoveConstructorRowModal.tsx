/**
 * RemoveConstructorRowModal.tsx — Confirma qué ejercicio se quita del constructor.
 * Contexto: «Eliminar ejercicio» del pie del bloque y la papelera de cada tarjeta.
 * Notas de mantenimiento: con varias filas en el bloque se elige cuál; con una, solo se confirma.
 * El padre lo monta al abrir y lo desmonta al cerrar: la elección no sobrevive a otra apertura.
 * @author Frontend Team
 * @since v10.3.0
 */

import React, { useState } from "react";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import type { ConstructorRow } from "./constructorTypes";
import {
    REMOVE_ROW_COPY,
    REMOVE_ROW_OPTION_CLASS,
    REMOVE_ROW_OPTIONS_CLASS,
    constructorRowLabel,
} from "./sessionConstructorPresentation";

export interface RemoveConstructorRowModalProps {
    /** Filas entre las que se elige. Nunca vacío. */
    rows: ConstructorRow[];
    onConfirm: (rowId: string) => void;
    onClose: () => void;
}

export const RemoveConstructorRowModal: React.FC<RemoveConstructorRowModalProps> = ({
    rows,
    onConfirm,
    onClose,
}) => {
    const isChoice = rows.length > 1;
    const [chosenId, setChosenId] = useState<string | null>(isChoice ? null : (rows[0]?.id ?? null));

    return (
        <NexiaPremiumConfirmModal
            isOpen
            onClose={onClose}
            onConfirm={() => {
                if (chosenId != null) onConfirm(chosenId);
            }}
            title={isChoice ? REMOVE_ROW_COPY.chooseTitle : REMOVE_ROW_COPY.confirmTitle}
            description={
                isChoice
                    ? REMOVE_ROW_COPY.chooseDescription
                    : REMOVE_ROW_COPY.confirmDescription(constructorRowLabel(rows[0], 0))
            }
            bodyContent={
                isChoice ? (
                    <fieldset className={REMOVE_ROW_OPTIONS_CLASS}>
                        <legend className="sr-only">{REMOVE_ROW_COPY.chooseTitle}</legend>
                        {rows.map((row, index) => (
                            <label key={row.id} className={REMOVE_ROW_OPTION_CLASS}>
                                <input
                                    type="radio"
                                    name="constructor-row-to-remove"
                                    value={row.id}
                                    checked={chosenId === row.id}
                                    onChange={() => setChosenId(row.id)}
                                    className="h-4 w-4 shrink-0 accent-primary"
                                />
                                <span className="min-w-0 break-words">
                                    {constructorRowLabel(row, index)}
                                </span>
                            </label>
                        ))}
                    </fieldset>
                ) : undefined
            }
            confirmLabel={REMOVE_ROW_COPY.confirmLabel}
            confirmDisabled={chosenId == null}
        />
    );
};
