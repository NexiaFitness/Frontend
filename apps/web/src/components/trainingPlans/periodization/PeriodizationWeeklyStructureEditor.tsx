/**
 * PeriodizationWeeklyStructureEditor.tsx — Acordeón semana × día para estructura semanal.
 *
 * Usado en el constructor inline (columna derecha) y dentro del modal legacy.
 * Sin estado de draft propio: `value` + `onChange` controlados por el padre.
 *
 * Spec: docs/specs/estructura-semanal/02_SPEC_TECNICO_MODAL.md
 *
 * Notas de mantenimiento: más de 400 líneas porque el constructor y «Ver semanas»
 * comparten el mismo acordeón; el alta y la baja de días viven en props opcionales.
 */

import React, { useCallback, useMemo, useState } from "react";

import { getTrainingDatesInRange, type TrainingDateInfo, type WeekStructureKind } from "@nexia/shared";
import type { MovementPattern } from "@nexia/shared/types/exercise";
import type {
    WeeklyStructureDayPatternInput,
    WeeklyStructureWeekCreate,
} from "@nexia/shared/types/weeklyStructure";

import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";

import { DayCell } from "./DayCell";
import { WeekAccordionHeader } from "./WeekAccordionHeader";
import { WeekAddDayBar } from "./WeekAddDayBar";
import { blockDatesByWeek } from "./blockWeekDays";
import {
    countConfiguredTrainableDays,
    formatBlockWeekRange,
    formatRangeShort,
    parsePickerDayId,
    toPickerDayId,
} from "./periodizationWeeklyStructureUtils";
import {
    WEEK_ACCORDION_COLLAPSED_CLASS,
    WEEK_ACCORDION_DAY_CELL_CLASS,
    WEEK_ACCORDION_DAYS_INSET_CLASS,
    WEEK_ACCORDION_EXPANDED_CLASS,
    WEEK_ACCORDION_HEADER_DIVIDER_LINE,
    WEEK_ACCORDION_HEADER_DIVIDER_WRAP,
} from "./phaseConstructorPresentation";

export type WeeklyStructureEditorMode = "template" | "all";

export interface PeriodizationWeeklyStructureEditorProps {
    startDate: string;
    endDate: string;
    trainingDays?: readonly string[] | null;
    patternsCatalog: MovementPattern[];
    patternsLoading?: boolean;
    patternsError?: boolean;
    value: WeeklyStructureWeekCreate[];
    onChange: (draft: WeeklyStructureWeekCreate[]) => void;
    /** Oculta cabecera de rango (p. ej. cuando el modal ya muestra título). */
    showRangeHeader?: boolean;
    /** Scroll acotado para columna constructor (altura fija). */
    compact?: boolean;
    /** Ocupa el alto disponible del panel (scroll interno). */
    fillContainer?: boolean;
    className?: string;
    weekKindByOrdinal?: Record<number, WeekStructureKind>;
    /** template = solo semana 1 (semana tipo); all = todas las semanas. */
    mode?: WeeklyStructureEditorMode;
    onRestoreWeek?: (weekOrdinal: number) => void;
    /** «Ver semanas»: días por semana, alta, baja y borrado. El constructor no los usa. */
    weekDaysByOrdinal?: Record<number, number[]>;
    weeksFromDraft?: boolean;
    onAddDay?: (weekOrdinal: number, dayOfWeek: number) => void;
    onRemoveDay?: (weekOrdinal: number, dayOfWeek: number) => void;
    onDeleteWeek?: (weekOrdinal: number) => void;
    canDeleteWeek?: (weekOrdinal: number) => boolean;
    addableDays?: (weekOrdinal: number) => TrainingDateInfo[];
}

export const PeriodizationWeeklyStructureEditor: React.FC<
    PeriodizationWeeklyStructureEditorProps
> = ({
    startDate,
    endDate,
    trainingDays,
    patternsCatalog,
    patternsLoading,
    patternsError,
    value,
    onChange,
    showRangeHeader = true,
    compact = false,
    fillContainer = false,
    className,
    weekKindByOrdinal,
    mode = "all",
    onRestoreWeek,
    weekDaysByOrdinal,
    weeksFromDraft = false,
    onAddDay,
    onRemoveDay,
    onDeleteWeek,
    canDeleteWeek,
    addableDays,
}) => {
    const [activePickerDayId, setActivePickerDayId] = useState<string | null>(
        null,
    );
    /** Constructor: picker inline bajo el día; scroll del panel como cualidades. */
    const inlinePicker = fillContainer;

    const trainingDates = useMemo(() => {
        if (!weekDaysByOrdinal) {
            return getTrainingDatesInRange(startDate, endDate, trainingDays);
        }
        const allowed = new Map(
            Object.entries(weekDaysByOrdinal).map(([ordinal, days]) => [
                Number(ordinal),
                new Set(days),
            ]),
        );
        const dates: TrainingDateInfo[] = [];
        for (const [ordinal, days] of blockDatesByWeek(startDate, endDate)) {
            const keep = allowed.get(ordinal);
            if (!keep) continue;
            for (const day of days) {
                if (keep.has(day.dayOfWeek)) dates.push(day);
            }
        }
        return dates;
    }, [startDate, endDate, trainingDays, weekDaysByOrdinal]);

    const groupedByWeek = useMemo(() => {
        const map = new Map<number, TrainingDateInfo[]>();
        for (const d of trainingDates) {
            if (!map.has(d.weekOrdinal)) map.set(d.weekOrdinal, []);
            map.get(d.weekOrdinal)!.push(d);
        }
        const present = new Set(value.map((week) => week.week_ordinal));
        const ordered: { weekOrdinal: number; days: TrainingDateInfo[] }[] = [];
        const sortedWeeks = weeksFromDraft
            ? [...present].sort((a, b) => a - b)
            : Array.from(map.keys()).sort((a, b) => a - b);
        for (const w of sortedWeeks) {
            if (mode === "template" && w !== 1) continue;
            const days = (map.get(w) ?? []).sort(
                (a, b) => a.dayOfWeek - b.dayOfWeek,
            );
            if (!weeksFromDraft && days.length === 0) continue;
            ordered.push({ weekOrdinal: w, days });
        }
        return ordered;
    }, [trainingDates, mode, weeksFromDraft, value]);

    const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

    React.useEffect(() => {
        if (groupedByWeek.length === 0) {
            if (expandedWeek !== null) setExpandedWeek(null);
            return;
        }
        const stillExists = groupedByWeek.some(
            (w) => w.weekOrdinal === expandedWeek,
        );
        if (!stillExists || expandedWeek == null) {
            setExpandedWeek(groupedByWeek[0].weekOrdinal);
        }
    }, [groupedByWeek, expandedWeek]);

    const handleOpenPicker = useCallback((pickerDayId: string) => {
        setActivePickerDayId((prev) => {
            if (prev === pickerDayId) return null;
            const parsed = parsePickerDayId(pickerDayId);
            if (parsed) setExpandedWeek(parsed.weekOrdinal);
            return pickerDayId;
        });
    }, []);

    const handleClosePicker = useCallback(() => {
        setActivePickerDayId(null);
    }, []);

    const getDayPatterns = useCallback(
        (weekOrdinal: number, dayOfWeek: number): WeeklyStructureDayPatternInput[] => {
            const week = value.find((w) => w.week_ordinal === weekOrdinal);
            if (!week) return [];
            const day = week.days.find((d) => d.day_of_week === dayOfWeek);
            return day?.patterns ?? [];
        },
        [value],
    );

    const togglePattern = useCallback(
        (weekOrdinal: number, dayOfWeek: number, patternId: number) => {
            const next = value.map((w) => ({
                ...w,
                days: w.days.map((d) => ({ ...d, patterns: [...d.patterns] })),
            }));
            let week = next.find((w) => w.week_ordinal === weekOrdinal);
            if (!week) {
                week = { week_ordinal: weekOrdinal, label: null, days: [] };
                next.push(week);
            }
            let day = week.days.find((d) => d.day_of_week === dayOfWeek);
            if (!day) {
                day = { day_of_week: dayOfWeek, patterns: [] };
                week.days.push(day);
            }
            const exists = day.patterns.some((p) => p.movement_pattern_id === patternId);
            if (exists) {
                day.patterns = day.patterns.filter(
                    (p) => p.movement_pattern_id !== patternId,
                );
            } else {
                day.patterns = [
                    ...day.patterns,
                    { movement_pattern_id: patternId, sub_pattern: null },
                ];
            }
            const cleaned = next
                .map((w) => ({
                    ...w,
                    days: w.days
                        .map((d) => ({
                            ...d,
                            patterns: d.patterns.filter((p) => p.movement_pattern_id),
                        }))
                        .filter((d) => d.patterns.length > 0),
                }))
                .filter((w) => w.days.length > 0);
            onChange(cleaned);
        },
        [value, onChange],
    );

    const { totalTrainable, withPatterns } = useMemo(
        () =>
            countConfiguredTrainableDays(
                startDate,
                endDate,
                trainingDays,
                value,
            ),
        [startDate, endDate, trainingDays, value],
    );

    const weekStats = useCallback(
        (weekOrdinal: number, weekDays: TrainingDateInfo[]) => {
            const total = weekDays.length;
            const week = value.find((w) => w.week_ordinal === weekOrdinal);
            const trainable = new Set(weekDays.map((day) => day.dayOfWeek));
            const configured = week
                ? week.days.filter(
                      (d) => d.patterns.length > 0 && trainable.has(d.day_of_week),
                  ).length
                : 0;
            return { configured, total };
        },
        [value],
    );

    const emptyContent = (() => {
        if (!weekDaysByOrdinal && !trainingDays?.length) {
            return (
                <div className="rounded-md border border-dashed border-border bg-muted/20 p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        El cliente no tiene días de entreno configurados.
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-1">
                        Defínelos en el perfil del cliente para asignar patrones por día.
                    </p>
                </div>
            );
        }
        if (!weekDaysByOrdinal && totalTrainable === 0) {
            return (
                <div className="rounded-md border border-dashed border-border bg-muted/20 p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        El rango seleccionado no contiene días de entreno del cliente.
                    </p>
                </div>
            );
        }
        return null;
    })();

    return (
        <div
            className={cn(
                "space-y-3 min-w-0 w-full",
                fillContainer && "flex flex-col min-h-0 flex-1 overflow-hidden",
                className,
            )}
        >
            {showRangeHeader && (
                <p className="text-center text-sm font-semibold text-primary">
                    {mode === "template"
                        ? "Semana tipo (Semana 1)"
                        : formatRangeShort(startDate, endDate)}
                </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-muted-foreground border-b border-border pb-2 min-w-0">
                <span className="min-w-0">
                    {groupedByWeek.length}{" "}
                    {groupedByWeek.length === 1 ? "semana" : "semanas"}
                    {" · "}
                    {totalTrainable}{" "}
                    {totalTrainable === 1 ? "día entrenable" : "días entrenables"}
                </span>
                <span className="tabular-nums shrink-0">
                    {withPatterns} / {totalTrainable} configurados
                </span>
            </div>

            <div
                className={cn(
                    "min-w-0",
                    fillContainer &&
                        "flex-1 min-h-0 overflow-y-auto scrollbar-primary",
                    compact &&
                        !fillContainer &&
                        "max-h-[min(50vh,28rem)] overflow-y-auto scrollbar-primary",
                )}
            >
                {emptyContent}
                {!emptyContent && (
                    <div className="space-y-2">
                        {groupedByWeek.map((weekGroup) => {
                            const isExpanded =
                                expandedWeek === weekGroup.weekOrdinal;
                            const { configured, total } = weekStats(
                                weekGroup.weekOrdinal,
                                weekGroup.days,
                            );
                            const weekRange = formatBlockWeekRange(
                                startDate,
                                weekGroup.weekOrdinal,
                                endDate,
                            );
                            const weekKind = weekKindByOrdinal?.[weekGroup.weekOrdinal];
                            return (
                                <div
                                    key={weekGroup.weekOrdinal}
                                    className={cn(
                                        isExpanded
                                            ? WEEK_ACCORDION_EXPANDED_CLASS
                                            : WEEK_ACCORDION_COLLAPSED_CLASS,
                                    )}
                                >
                                    {isExpanded && <NexiaGlassAccentRim />}
                                    <WeekAccordionHeader
                                        weekOrdinal={weekGroup.weekOrdinal}
                                        weekRange={weekRange}
                                        configured={configured}
                                        total={total}
                                        isExpanded={isExpanded}
                                        weekKind={weekKind}
                                        showRestore={
                                            mode === "all" &&
                                            weekKind === "personalizada" &&
                                            onRestoreWeek != null
                                        }
                                        onToggle={() =>
                                            setExpandedWeek(
                                                isExpanded
                                                    ? null
                                                    : weekGroup.weekOrdinal,
                                            )
                                        }
                                        onRestore={
                                            onRestoreWeek
                                                ? () =>
                                                      onRestoreWeek(
                                                          weekGroup.weekOrdinal,
                                                      )
                                                : undefined
                                        }
                                        onDelete={
                                            onDeleteWeek &&
                                            canDeleteWeek?.(weekGroup.weekOrdinal)
                                                ? () =>
                                                      onDeleteWeek(
                                                          weekGroup.weekOrdinal,
                                                      )
                                                : undefined
                                        }
                                    />
                                    {isExpanded && (
                                        <>
                                            <div
                                                className={
                                                    WEEK_ACCORDION_HEADER_DIVIDER_WRAP
                                                }
                                                aria-hidden
                                            >
                                                <div
                                                    className={
                                                        WEEK_ACCORDION_HEADER_DIVIDER_LINE
                                                    }
                                                />
                                            </div>
                                            <div
                                                className={
                                                    WEEK_ACCORDION_DAYS_INSET_CLASS
                                                }
                                            >
                                            {weekGroup.days.map((dayInfo) => {
                                                const pickerDayId =
                                                    toPickerDayId(
                                                        weekGroup.weekOrdinal,
                                                        dayInfo.dayOfWeek,
                                                    );
                                                const isPickerOpen =
                                                    activePickerDayId ===
                                                    pickerDayId;
                                                return (
                                                    <DayCell
                                                        key={pickerDayId}
                                                        className={
                                                            WEEK_ACCORDION_DAY_CELL_CLASS
                                                        }
                                                        layout="row"
                                                        pickerPlacement={
                                                            inlinePicker
                                                                ? "inline"
                                                                : "portal"
                                                        }
                                                        weekOrdinal={
                                                            weekGroup.weekOrdinal
                                                        }
                                                        dayOfWeek={
                                                            dayInfo.dayOfWeek
                                                        }
                                                        dateISO={
                                                            dayInfo.dateISO
                                                        }
                                                        dayName={
                                                            dayInfo.dayName
                                                        }
                                                        assignedPatterns={getDayPatterns(
                                                            weekGroup.weekOrdinal,
                                                            dayInfo.dayOfWeek,
                                                        )}
                                                        catalog={
                                                            patternsCatalog
                                                        }
                                                        catalogLoading={
                                                            patternsLoading
                                                        }
                                                        catalogError={
                                                            patternsError
                                                        }
                                                        isPopoverOpen={
                                                            isPickerOpen
                                                        }
                                                        onOpenPopover={() =>
                                                            handleOpenPicker(
                                                                pickerDayId,
                                                            )
                                                        }
                                                        onClosePopover={
                                                            handleClosePicker
                                                        }
                                                        onToggle={(
                                                            patternId,
                                                        ) =>
                                                            togglePattern(
                                                                weekGroup.weekOrdinal,
                                                                dayInfo.dayOfWeek,
                                                                patternId,
                                                            )
                                                        }
                                                        onRemoveDay={
                                                            onRemoveDay
                                                                ? () =>
                                                                      onRemoveDay(
                                                                          weekGroup.weekOrdinal,
                                                                          dayInfo.dayOfWeek,
                                                                      )
                                                                : undefined
                                                        }
                                                    />
                                                );
                                            })}
                                            {onAddDay && addableDays ? (
                                                <WeekAddDayBar
                                                    days={addableDays(
                                                        weekGroup.weekOrdinal,
                                                    )}
                                                    onAdd={(dayOfWeek) =>
                                                        onAddDay(
                                                            weekGroup.weekOrdinal,
                                                            dayOfWeek,
                                                        )
                                                    }
                                                />
                                            ) : null}
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
