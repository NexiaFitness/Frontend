/**
 * SessionReviewMuscleWork.tsx — Series hechas de las previstas, por músculo.
 *
 * Contexto: revisión de una sesión con registros. Las dos cifras vienen del servidor
 * (principal 1, apoyo 0,5); aquí no se cuenta nada.
 * Notas de mantenimiento: informa, no juzga. Verde al llegar a lo previsto; quedarse
 * corto no cambia el color. Un bloque sin cifra fiable se dice y no se suma.
 *
 * @author Frontend Team
 * @since 2026-12-30
 */

import React from "react";
import { formatSetVolume } from "@nexia/shared";
import { SET_TYPE_LABELS, type SetType } from "@nexia/shared/types/sessionProgramming";
import type { SessionMuscleWork } from "@nexia/shared/types/trainerSetExecutions";
import { joinEs } from "@nexia/shared/utils/text/joinEs";
import { NexiaProgressBar } from "@/components/ui/progress";

const HINT_CLASS = "text-xs leading-relaxed text-muted-foreground";

function muscleWorkRatio(row: SessionMuscleWork): string {
    const performed = formatSetVolume(row.performed_sets);
    return row.planned_sets > 0
        ? `${performed} de ${formatSetVolume(row.planned_sets)}`
        : `${performed}, sin prever`;
}

function muscleWorkPct(row: SessionMuscleWork): number {
    if (row.planned_sets <= 0) return row.performed_sets > 0 ? 100 : 0;
    return (row.performed_sets / row.planned_sets) * 100;
}

export interface SessionReviewMuscleWorkProps {
    muscles: SessionMuscleWork[];
    unknownBlocks: string[];
}

export const SessionReviewMuscleWork: React.FC<SessionReviewMuscleWorkProps> = ({
    muscles,
    unknownBlocks,
}) => {
    const unknownNames = joinEs([
        ...new Set(unknownBlocks.map((mode) => SET_TYPE_LABELS[mode as SetType] ?? mode)),
    ]);

    return (
        <div className="space-y-3">
            {muscles.length > 0 ? (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {muscles.map((row) => {
                        const ratio = muscleWorkRatio(row);
                        const pct = muscleWorkPct(row);
                        return (
                            <li key={row.muscle_group_id} className="min-w-0 space-y-1.5">
                                <div className="flex items-baseline justify-between gap-3">
                                    <span className="min-w-0 break-words text-xs font-semibold text-foreground">
                                        {row.name_es}
                                    </span>
                                    <span className="shrink-0 text-right text-xs font-semibold tabular-nums text-foreground">
                                        {ratio}
                                    </span>
                                </div>
                                <NexiaProgressBar
                                    value={pct}
                                    tone={pct >= 100 ? "success" : "primary"}
                                    aria-label={`${row.name_es}: ${ratio}`}
                                />
                            </li>
                        );
                    })}
                </ul>
            ) : null}
            {unknownNames ? (
                <p className={HINT_CLASS}>
                    Sin contar las series de {unknownNames}: no se registró cuántas se hicieron.
                </p>
            ) : null}
            {muscles.length > 0 ? (
                <p className={HINT_CLASS}>
                    Hechas de las previstas. Como músculo de apoyo, cada serie cuenta media.
                </p>
            ) : null}
        </div>
    );
};
