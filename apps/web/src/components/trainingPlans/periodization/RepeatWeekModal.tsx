/**
 * RepeatWeekModal.tsx — Copia una semana (estructura y sesiones) a otras semanas del bloque.
 *
 * Contexto: la abre WeeklyStructureEditor. Solo ofrece semanas del bloque que no han terminado
 * (D-REP-6). Si alguna ya tiene sesiones, el API responde 409 y aquí se pide confirmación.
 * Notas de mantenimiento: con `force` el API borra todas las sesiones sin empezar de la semana
 * destino, no solo las del mismo día. El aviso tiene que decirlo; no suavizarlo.
 *
 * @author Frontend Team
 * @since 10.6.0
 */

import React, { useState } from "react";
import {
    businessTodayYmd,
    formatCalendarWeekRange,
    formatWeeksSkippedToast,
    getMutationErrorMessage,
    isBlockWeekFinished,
} from "@nexia/shared";
import { useRepeatWeeklyStructureWeekMutation } from "@nexia/shared/api/weeklyStructureApi";
import type { WeeklyStructureWeek } from "@nexia/shared/types/weeklyStructure";
import { Button } from "@/components/ui/buttons";
import { Alert, useToast } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import {
    buildWeekRepeatedToast,
    REPEAT_WEEK_ACTIONS,
    REPEAT_WEEK_COPY,
    REPEAT_WEEK_OPTIONS,
    repeatWeekOptionClass,
} from "./repeatWeekPresentation";

export interface RepeatWeekModalProps {
    planId: number;
    blockId: number;
    /** Lunes de referencia de las semanas; sin él no se puede saber cuáles han terminado. */
    blockStartDate: string | null;
    week: WeeklyStructureWeek;
    /** Todas las semanas del bloque. */
    weeks: readonly WeeklyStructureWeek[];
    onClose: () => void;
}

export const RepeatWeekModal: React.FC<RepeatWeekModalProps> = ({
    planId,
    blockId,
    blockStartDate,
    week,
    weeks,
    onClose,
}) => {
    const { showSuccess, showError } = useToast();
    const [repeatWeek, { isLoading }] = useRepeatWeeklyStructureWeekMutation();
    const [selected, setSelected] = useState<number[]>([]);
    const [mustConfirm, setMustConfirm] = useState(false);

    const today = businessTodayYmd();
    const targets = weeks
        .map((item) => item.week_ordinal)
        .filter((ordinal) => ordinal !== week.week_ordinal)
        .filter((ordinal) => !blockStartDate || !isBlockWeekFinished(blockStartDate, ordinal, today));

    const toggle = (ordinal: number) => {
        setMustConfirm(false);
        setSelected((prev) =>
            prev.includes(ordinal) ? prev.filter((item) => item !== ordinal) : [...prev, ordinal],
        );
    };

    const submit = async () => {
        try {
            const result = await repeatWeek({
                planId,
                blockId,
                weekOrdinal: week.week_ordinal,
                body: { target_week_ordinals: selected, force: mustConfirm },
            }).unwrap();
            const skippedWeeks = formatWeeksSkippedToast(result.weeks_skipped);
            showSuccess([buildWeekRepeatedToast(result), skippedWeeks].filter(Boolean).join(" "));
            onClose();
        } catch (err: unknown) {
            if (!mustConfirm && (err as { status?: unknown }).status === 409) {
                setMustConfirm(true);
                return;
            }
            showError(getMutationErrorMessage(err));
        }
    };

    return (
        <NexiaPremiumModal
            isOpen
            onClose={onClose}
            title={REPEAT_WEEK_COPY.title(week.label || `semana ${week.week_ordinal}`)}
            description={REPEAT_WEEK_COPY.description}
            maxWidth="md"
        >
            <div className="space-y-4">
                {targets.length === 0 ? (
                    <Alert variant="info" description={REPEAT_WEEK_COPY.noTargets} />
                ) : (
                    <fieldset className="space-y-2">
                        <legend className="text-sm font-medium text-foreground">
                            {REPEAT_WEEK_COPY.targets}
                        </legend>
                        <div className={REPEAT_WEEK_OPTIONS}>
                            {targets.map((ordinal) => {
                                const isSelected = selected.includes(ordinal);
                                return (
                                    <label key={ordinal} className={repeatWeekOptionClass(isSelected)}>
                                        <input
                                            type="checkbox"
                                            className="sr-only"
                                            checked={isSelected}
                                            onChange={() => toggle(ordinal)}
                                        />
                                        <span className="font-semibold">Semana {ordinal}</span>
                                        {blockStartDate ? (
                                            <span>{formatCalendarWeekRange(ordinal, blockStartDate)}</span>
                                        ) : null}
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                {mustConfirm ? (
                    <Alert
                        variant="warning"
                        title={REPEAT_WEEK_COPY.conflictTitle}
                        description={REPEAT_WEEK_COPY.conflictBody}
                    />
                ) : null}

                <div className={REPEAT_WEEK_ACTIONS}>
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={() => void submit()}
                        isLoading={isLoading}
                        disabled={isLoading || selected.length === 0}
                    >
                        {mustConfirm ? REPEAT_WEEK_COPY.replace : REPEAT_WEEK_COPY.submit}
                    </Button>
                </div>
            </div>
        </NexiaPremiumModal>
    );
};
