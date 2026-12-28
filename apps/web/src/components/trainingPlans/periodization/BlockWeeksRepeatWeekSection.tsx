/**
 * BlockWeeksRepeatWeekSection.tsx — Repetir una semana del bloque.
 *
 * Contexto: «Ver semanas» tiene un solo editor. Repetir copia estructura y
 * sesiones a otras semanas; el segundo editor de patrones ya no se monta aquí.
 */

import React, { useState } from "react";

import { useGetWeeklyStructureQuery } from "@nexia/shared/api/weeklyStructureApi";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";
import type { WeeklyStructureWeek } from "@nexia/shared/types/weeklyStructure";

import { Button } from "@/components/ui/buttons";

import { RepeatWeekModal } from "./RepeatWeekModal";

export interface BlockWeeksRepeatWeekSectionProps {
    planId: number;
    block: PlanPeriodBlock;
}

export const BlockWeeksRepeatWeekSection: React.FC<
    BlockWeeksRepeatWeekSectionProps
> = ({ planId, block }) => {
    const { data } = useGetWeeklyStructureQuery({ planId, blockId: block.id });
    const [weekToRepeat, setWeekToRepeat] = useState<WeeklyStructureWeek | null>(
        null,
    );
    const weeks = data?.weeks ?? [];

    if (weeks.length < 2) return null;

    return (
        <section
            className="mt-6 space-y-2"
            aria-label="Repetir semana y sesiones"
            data-testid="weekly-structure-repeat"
        >
            <p className="text-xs text-muted-foreground">
                Repetir copia los días y las sesiones de esa semana a otras del bloque.
            </p>
            <div className="flex flex-wrap gap-2">
                {weeks.map((week) => (
                    <Button
                        key={week.id}
                        type="button"
                        variant="ghost-primary"
                        size="sm"
                        onClick={() => setWeekToRepeat(week)}
                    >
                        Repetir semana {week.week_ordinal}
                    </Button>
                ))}
            </div>
            {weekToRepeat ? (
                <RepeatWeekModal
                    planId={planId}
                    blockId={block.id}
                    blockStartDate={block.start_date}
                    week={weekToRepeat}
                    weeks={weeks}
                    onClose={() => setWeekToRepeat(null)}
                />
            ) : null}
        </section>
    );
};
