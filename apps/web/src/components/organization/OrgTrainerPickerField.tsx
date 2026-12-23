/**
 * OrgTrainerPickerField.tsx — Elegir al entrenador que se queda con un cliente, dentro de una ventana.
 * Contexto: el mismo campo en asignar, reasignar, quitar del equipo y dejar de entrenar. Los
 * entrenadores están a la vista: no hay que abrir otra lista.
 * Notas de mantenimiento: primero salen los que se pueden elegir; los demás, con su motivo. El
 * buscador aparece cuando la lista ya no se abarca de un vistazo.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useId, useMemo, useState } from "react";
import { availableOptionsFirst, filterSearchOptions, type SearchOption } from "@nexia/shared/utils/text/searchText";
import { Input } from "@/components/ui/forms";
import { cn } from "@/lib/utils";
import {
    ORG_TRAINER_CHOICE,
    ORG_TRAINER_CHOICE_DOT,
    ORG_TRAINER_CHOICE_LIST,
    ORG_TRAINER_CHOICE_OFF,
    ORG_TRAINER_CHOICE_ON,
    ORG_TRAINER_INITIALS,
    ORG_TRAINER_LEGEND,
    ORG_TRAINERS_NOBODY,
    ORG_TRAINERS_READING,
    trainerInitials,
} from "./orgTrainerPresentation";
import { ORG_PORTAL_META, ORG_RESPONSIBLE_EMPTY, ORG_RESPONSIBLE_SEARCH } from "./organizationPortalPresentation";

/** A partir de aquí la lista se busca. */
const SEARCH_FROM = 7;

interface OrgTrainerPickerFieldProps {
    legend: string;
    options: readonly SearchOption<number>[];
    unavailable: ReadonlyMap<number, string>;
    /** El elegido. */
    trainerId: number | null;
    /** Qué falta por hacer mientras no hay nadie elegido. */
    prompt: string;
    disabled: boolean;
    /** La lista aún se está leyendo. */
    reading?: boolean;
    onChoose: (trainerId: number) => void;
}

export const OrgTrainerPickerField: React.FC<OrgTrainerPickerFieldProps> = ({
    legend,
    options,
    unavailable,
    trainerId,
    prompt,
    disabled,
    reading = false,
    onChoose,
}) => {
    const group = useId();
    const [query, setQuery] = useState("");
    const ordered = useMemo(() => availableOptionsFirst(options, unavailable), [options, unavailable]);
    const shown = useMemo(() => filterSearchOptions(ordered, query, unavailable), [ordered, query, unavailable]);

    const someone = options.some((option) => !unavailable.has(option.value));
    const hint = reading ? ORG_TRAINERS_READING : someone ? prompt : ORG_TRAINERS_NOBODY;

    return (
        <fieldset className="flex min-w-0 flex-col gap-2" disabled={disabled}>
            <legend className={ORG_TRAINER_LEGEND}>{legend}</legend>
            {/* Al elegir se oculta, pero guarda su sitio: la lista no salta bajo el dedo. */}
            <p className={cn(ORG_PORTAL_META, trainerId != null && "invisible")} role={reading ? "status" : undefined}>
                {hint}
            </p>
            {options.length >= SEARCH_FROM ? (
                <Input
                    type="search"
                    variant="premium"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={ORG_RESPONSIBLE_SEARCH}
                    aria-label={ORG_RESPONSIBLE_SEARCH}
                />
            ) : null}
            {options.length === 0 ? null : shown.length === 0 ? (
                <p className={ORG_PORTAL_META} role="status">
                    {ORG_RESPONSIBLE_EMPTY}
                </p>
            ) : (
                <div className={ORG_TRAINER_CHOICE_LIST}>
                    {shown.map((option) => {
                        const chosen = option.value === trainerId;
                        const blocked = option.disabledReason != null;
                        return (
                            <label
                                key={option.value}
                                className={cn(
                                    ORG_TRAINER_CHOICE,
                                    chosen && ORG_TRAINER_CHOICE_ON,
                                    blocked && ORG_TRAINER_CHOICE_OFF,
                                )}
                            >
                                <input
                                    type="radio"
                                    className="peer sr-only"
                                    name={group}
                                    checked={chosen}
                                    disabled={blocked}
                                    onChange={() => onChoose(option.value)}
                                />
                                <span className={ORG_TRAINER_INITIALS} aria-hidden>
                                    {trainerInitials(option.label)}
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block break-words text-sm font-medium text-foreground">
                                        {option.label}
                                    </span>
                                    {option.disabledReason != null ? (
                                        <span className="block text-xs text-muted-foreground">
                                            {option.disabledReason}
                                        </span>
                                    ) : null}
                                </span>
                                <span className={ORG_TRAINER_CHOICE_DOT} aria-hidden />
                            </label>
                        );
                    })}
                </div>
            )}
        </fieldset>
    );
};
