/**
 * useBlockWeeksManageControls.ts — Días visibles, alta y baja en «Ver semanas».
 *
 * Contexto: el borrador de patrones no basta para enseñar un día vacío. Este hook
 * guarda qué días se ven en cada semana y deja el guardado al surface.
 */

import { useCallback, useEffect, useState } from "react";

import {
    businessTodayYmd,
    isBlockWeekFinished,
    propagateTemplateWeekEdit,
    resolveWeekStructureKindByOrdinal,
} from "@nexia/shared";
import type { TrainingDateInfo } from "@nexia/shared";
import type { WeeklyStructureWeekCreate } from "@nexia/shared/types/weeklyStructure";

import {
    addWeekFromTemplate,
    daysAvailableToAdd,
    dropDayFromWeek,
    initialWeekDays,
    keepVisibleWeeks,
    mergeDraftDaysIntoWeekDays,
    missingWeekOrdinals,
    type WeekDayMap,
} from "./blockWeekDays";

export function useBlockWeeksManageControls(args: {
    startDate: string;
    endDate: string;
    trainingDays: readonly string[] | null | undefined;
    draft: WeeklyStructureWeekCreate[];
    loaded: boolean;
    setDraft: (
        value:
            | WeeklyStructureWeekCreate[]
            | ((prev: WeeklyStructureWeekCreate[]) => WeeklyStructureWeekCreate[]),
    ) => void;
}) {
    const { startDate, endDate, trainingDays, draft, loaded, setDraft } = args;
    const [weekDays, setWeekDays] = useState<WeekDayMap>({});

    useEffect(() => {
        if (!loaded) {
            setWeekDays({});
            return;
        }
        setWeekDays((prev) =>
            Object.keys(prev).length > 0
                ? prev
                : initialWeekDays(startDate, endDate, trainingDays, draft),
        );
    }, [loaded, startDate, endDate, trainingDays, draft]);

    const handleDraftEdit = useCallback(
        (next: WeeklyStructureWeekCreate[]) => {
            setDraft((prev) => {
                const propagated = propagateTemplateWeekEdit(prev, next, 1, {
                    blockStartISO: startDate,
                    todayYmd: businessTodayYmd(),
                });
                const kept = keepVisibleWeeks(propagated, weekDays);
                setWeekDays((current) =>
                    mergeDraftDaysIntoWeekDays(
                        current,
                        kept,
                        startDate,
                        endDate,
                    ),
                );
                return kept;
            });
        },
        [setDraft, startDate, endDate, weekDays],
    );

    const handleAddDay = useCallback((weekOrdinal: number, dayOfWeek: number) => {
        setWeekDays((prev) => {
            const current = new Set(prev[weekOrdinal] ?? []);
            current.add(dayOfWeek);
            return {
                ...prev,
                [weekOrdinal]: [...current].sort((a, b) => a - b),
            };
        });
    }, []);

    const handleRemoveDay = useCallback(
        (weekOrdinal: number, dayOfWeek: number) => {
            const kinds = resolveWeekStructureKindByOrdinal(
                draft,
                startDate,
                businessTodayYmd(),
                1,
            );
            const nextWeekDays: WeekDayMap = { ...weekDays };
            const affected =
                weekOrdinal === 1
                    ? Object.keys(nextWeekDays).map(Number)
                    : [weekOrdinal];
            for (const ordinal of affected) {
                if (
                    ordinal !== weekOrdinal &&
                    kinds[ordinal] === "personalizada"
                ) {
                    continue;
                }
                nextWeekDays[ordinal] = (nextWeekDays[ordinal] ?? []).filter(
                    (day) => day !== dayOfWeek,
                );
            }
            setWeekDays(nextWeekDays);
            setDraft((prev) => {
                const dropped = dropDayFromWeek(prev, weekOrdinal, dayOfWeek);
                const next =
                    weekOrdinal === 1
                        ? propagateTemplateWeekEdit(prev, dropped, 1, {
                              blockStartISO: startDate,
                              todayYmd: businessTodayYmd(),
                          })
                        : dropped;
                return keepVisibleWeeks(next, nextWeekDays);
            });
        },
        [draft, setDraft, startDate, weekDays],
    );

    const handleDeleteWeek = useCallback(
        (weekOrdinal: number) => {
            if (weekOrdinal === 1) return;
            setDraft((prev) =>
                prev.filter((week) => week.week_ordinal !== weekOrdinal),
            );
            setWeekDays((prev) => {
                const next = { ...prev };
                delete next[weekOrdinal];
                return next;
            });
        },
        [setDraft],
    );

    const handleAddWeek = useCallback(
        (weekOrdinal: number) => {
            setDraft((prev) => addWeekFromTemplate(prev, weekOrdinal));
            setWeekDays((prev) => ({
                ...prev,
                [weekOrdinal]: [...(prev[1] ?? [])],
            }));
        },
        [setDraft],
    );

    const resetWeekDaysFromDraft = useCallback(
        (nextDraft: WeeklyStructureWeekCreate[]) => {
            setWeekDays(
                initialWeekDays(startDate, endDate, trainingDays, nextDraft),
            );
        },
        [startDate, endDate, trainingDays],
    );

    const addableDays = useCallback(
        (weekOrdinal: number): TrainingDateInfo[] =>
            daysAvailableToAdd(
                startDate,
                endDate,
                weekOrdinal,
                weekDays[weekOrdinal] ?? [],
            ),
        [startDate, endDate, weekDays],
    );

    const canDeleteWeek = useCallback(
        (weekOrdinal: number) =>
            weekOrdinal !== 1 &&
            !isBlockWeekFinished(startDate, weekOrdinal, businessTodayYmd()),
        [startDate],
    );

    return {
        weekDays,
        missingWeeks: missingWeekOrdinals(startDate, endDate, draft),
        handleDraftEdit,
        handleAddDay,
        handleRemoveDay,
        handleDeleteWeek,
        handleAddWeek,
        resetWeekDaysFromDraft,
        addableDays,
        canDeleteWeek,
    };
}
