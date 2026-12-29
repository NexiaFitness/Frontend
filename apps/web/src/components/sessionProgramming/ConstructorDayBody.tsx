/**
 * ConstructorDayBody.tsx — Las series del día en la revisión: una barra por músculo que hoy se pide
 * o se trabaja, con las mismas filas y cifras que las casillas del constructor (D-RS-5).
 *
 * Notas de mantenimiento: informa, no juzga. La barra se llena y es verde al llegar; ni quedarse
 * corto ni pasarse cambia el color. El estado y los textos vienen de @nexia/shared.
 */

import React from "react";
import type { MissingDayPatternOut, WeeklyVolumePanelRowModel } from "@nexia/shared";
import {
    formatSetVolume,
    formatVolumeRatio,
    volumeBarWidthPct,
    VOLUME_DAY_MISSING_LABEL,
    VOLUME_DAY_SUPPORT_LABEL,
} from "@nexia/shared";
import { movementPatternName } from "@nexia/shared/exercises/movementPatternDisplay";
import { orderDayMuscles } from "@nexia/shared/training/sessionDayGoals";
import { formatWeekAboveUsual, formatWeekShortfall } from "@nexia/shared/training/weekPhrases";
import { PatternBadge } from "@/components/trainingPlans/periodization/PatternBadge";
import { NexiaProgressBar } from "@/components/ui/progress";

const NAME_CLASS = "min-w-0 break-words text-xs font-semibold text-foreground";
const VALUE_CLASS = "shrink-0 text-right text-xs font-semibold tabular-nums text-foreground";
const PHRASE_CLASS = "text-xs leading-relaxed text-muted-foreground";

export const ConstructorDayBody: React.FC<{
    rows: WeeklyVolumePanelRowModel[];
    missingPatterns: MissingDayPatternOut[];
    hideZero?: boolean;
    /** En la revisión el faltante de la semana ya está en «Qué revisar». */
    hideWeekPhrases?: boolean;
}> = ({ rows, missingPatterns, hideZero = false, hideWeekPhrases = false }) => {
    const main = orderDayMuscles(rows.filter((row) => {
        const worked = (row.directSets ?? 0) > 0 || row.draftSets > 0;
        if (hideZero) return worked;
        return (
            row.listedToday ||
            row.targetToday != null ||
            row.todayCovered != null ||
            worked
        );
    }));
    const supportLine = rows
        .filter((row) => !main.includes(row) && row.draftSets > 0)
        .map((row) => `${row.nameEs} ${formatSetVolume(row.draftSets)}`)
        .join(" · ");
    const phrases = hideWeekPhrases
        ? []
        : [formatWeekShortfall(rows), formatWeekAboveUsual(rows)].filter(Boolean);

    return (
        <div className="space-y-3">
            {main.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {main.map((row) => {
                        const name = row.nameEs || `Grupo ${row.muscleGroupId}`;
                        const ratio = formatVolumeRatio(row);
                        return (
                            <div key={row.muscleGroupId} className="min-w-0 space-y-1.5">
                                <div className="flex items-baseline justify-between gap-3">
                                    <span className={NAME_CLASS}>{name}</span>
                                    <span className={VALUE_CLASS}>{ratio}</span>
                                </div>
                                <NexiaProgressBar
                                    value={volumeBarWidthPct(row)}
                                    tone={row.status === "reached" ? "success" : "primary"}
                                    aria-label={`${name}: ${ratio}`}
                                />
                            </div>
                        );
                    })}
                </div>
            ) : null}
            {phrases.map((phrase) => (
                <p key={phrase} className={PHRASE_CLASS}>
                    {phrase}
                </p>
            ))}
            {supportLine ? (
                <p className={PHRASE_CLASS}>
                    {VOLUME_DAY_SUPPORT_LABEL} · {supportLine}
                </p>
            ) : null}
            {missingPatterns.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">{VOLUME_DAY_MISSING_LABEL}</span>
                    {missingPatterns.map((pattern) => (
                        <PatternBadge
                            key={pattern.movement_pattern_id}
                            name={movementPatternName(pattern)}
                            uiBucket={pattern.ui_bucket}
                            size="sm"
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
};
