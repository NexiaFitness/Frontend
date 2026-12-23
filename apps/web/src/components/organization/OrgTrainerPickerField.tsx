/**
 * OrgTrainerPickerField.tsx — Elegir al entrenador que se queda con un cliente, dentro de un modal.
 * Contexto: el mismo campo en asignar, reasignar, quitar del equipo y dejar de entrenar.
 * Notas de mantenimiento: primero salen los que se pueden elegir; los demás, con su motivo. La
 * lista no apila otro modal en móvil (`insideModal`).
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useMemo } from "react";
import { availableOptionsFirst, type SearchOption } from "@nexia/shared/utils/text/searchText";
import { NexiaSearchPicker } from "@/components/ui/forms";
import {
    ORG_PORTAL_META,
    ORG_RESPONSIBLE_CHANGE,
    ORG_RESPONSIBLE_CHOSEN,
    ORG_RESPONSIBLE_EMPTY,
    ORG_RESPONSIBLE_PICK,
    ORG_RESPONSIBLE_SEARCH,
} from "./organizationPortalPresentation";

interface OrgTrainerPickerFieldProps {
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    /** El elegido. */
    trainerName: string | null;
    /** Qué falta por hacer mientras no hay nadie elegido. */
    prompt: string;
    /** Se intentó guardar sin elegir. */
    missing: boolean;
    disabled: boolean;
    onChoose: (trainerId: number) => void;
}

export const OrgTrainerPickerField: React.FC<OrgTrainerPickerFieldProps> = ({
    options,
    unavailable,
    trainerName,
    prompt,
    missing,
    disabled,
    onChoose,
}) => {
    const ordered = useMemo(() => availableOptionsFirst(options, unavailable), [options, unavailable]);
    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-foreground">{ORG_RESPONSIBLE_CHOSEN}</p>
            {trainerName != null ? (
                <p className="text-sm text-foreground">{trainerName}</p>
            ) : (
                <p
                    className={missing ? "text-sm text-destructive" : ORG_PORTAL_META}
                    role={missing ? "alert" : undefined}
                >
                    {prompt}
                </p>
            )}
            <NexiaSearchPicker
                insideModal
                title={ORG_RESPONSIBLE_PICK}
                options={ordered}
                unavailable={unavailable}
                onSelect={onChoose}
                searchPlaceholder={ORG_RESPONSIBLE_SEARCH}
                emptyText={ORG_RESPONSIBLE_EMPTY}
                triggerLabel={trainerName == null ? ORG_RESPONSIBLE_PICK : ORG_RESPONSIBLE_CHANGE}
                triggerClassName="-ml-3 min-h-touch self-start sm:min-h-0"
                disabled={disabled}
            />
        </div>
    );
};
