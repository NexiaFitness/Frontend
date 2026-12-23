/**
 * OrgClientTrainerCard.tsx — Quién lleva a este cliente, y cambiarlo. Lo primero de la ficha.
 * Contexto: sin entrenador, dice qué pasa con sus citas y ofrece asignar.
 * Notas de mantenimiento: es la única acción principal de la ficha. En tableta los botones van en
 * la misma línea; en escritorio la tarjeta es la columna derecha.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    ORG_RELEASE_ACTION,
    ORG_TRAINER_ACTION,
    ORG_TRAINER_INITIALS,
    ORG_TRAINER_LEGEND,
    trainerInitials,
    trainerLeadsLabel,
} from "./orgTrainerPresentation";
import {
    ORG_COLUMN_TRAINER,
    ORG_NO_TRAINER,
    ORG_PORTAL_META,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";

export interface OrgClientTrainerCardProps {
    clientFirstName: string;
    /** Nulo: no tiene. */
    trainerName: string | null;
    /** Qué pasa mientras no tiene. */
    withoutTrainer?: string;
    assignLabel: "Asignar" | "Reasignar";
    onAssign: () => void;
    onRelease: () => void;
    disabled: boolean;
}

export const OrgClientTrainerCard: React.FC<OrgClientTrainerCardProps> = ({
    clientFirstName,
    trainerName,
    withoutTrainer,
    assignLabel,
    onAssign,
    onRelease,
    disabled,
}) => (
    <section
        className={cn(ORG_PORTAL_SECTION, "gap-4 md:max-lg:flex-row md:max-lg:items-center md:max-lg:justify-between")}
        aria-labelledby="org-client-trainer"
    >
        <NexiaGlassAccentRim />
        <div className="flex min-w-0 flex-col gap-3">
            <h2 id="org-client-trainer" className={ORG_TRAINER_LEGEND}>
                {ORG_COLUMN_TRAINER}
            </h2>
            <div className="flex min-w-0 items-center gap-3">
                {trainerName != null ? (
                    <span className={ORG_TRAINER_INITIALS} aria-hidden>
                        {trainerInitials(trainerName)}
                    </span>
                ) : null}
                <div className="min-w-0">
                    <p className="break-words font-semibold text-foreground">{trainerName ?? ORG_NO_TRAINER}</p>
                    <p className={ORG_PORTAL_META}>
                        {trainerName != null ? trainerLeadsLabel(clientFirstName) : withoutTrainer}
                    </p>
                </div>
            </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1 md:max-lg:flex-row-reverse md:max-lg:gap-2">
            <Button type="button" className={ORG_TRAINER_ACTION} onClick={onAssign} disabled={disabled}>
                {assignLabel}
            </Button>
            {trainerName != null ? (
                <Button
                    type="button"
                    variant="ghost-primary"
                    className={ORG_TRAINER_ACTION}
                    onClick={onRelease}
                    disabled={disabled}
                >
                    {ORG_RELEASE_ACTION}
                </Button>
            ) : null}
        </div>
    </section>
);
