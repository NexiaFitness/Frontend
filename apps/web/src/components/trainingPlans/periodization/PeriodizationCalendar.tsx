/**
 * PeriodizationCalendar.tsx — Calendario de periodización con selección de rango
 *
 * Migrado a BaseMonthCalendar. Renderiza celdas con estados:
 * - Planificado (bg-primary/15 + dot)
 * - En selección (bg-primary/30 + rounded corners)
 * - Hoy (ring)
 *
 * @author Frontend Team
 * @since v8.0.0
 * @updated v8.2.0 - Migrado a BaseMonthCalendar
 * Supera 400 líneas: celdas, leyenda y modo descanso viven en el mismo calendario.
 */

import React, { useMemo, useCallback, useState } from "react";
import { Dumbbell } from "lucide-react";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";
import { isDateInRange, countPlannedDays, toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import {
  isoLocalDateToTrainingDayValue,
  parseHabitualTrainingDaySet,
} from "@nexia/shared/utils/clientTrainingDays";
import { formatClientCalendarDaySessionCountAria } from "@nexia/shared/training/clientSessionsOnDate";
import { BaseMonthCalendar, type CalendarDayInfo } from "@/components/ui/calendar/BaseMonthCalendar";
import { Button } from "@/components/ui/buttons";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import type { PeriodBlockFormState } from "./usePeriodBlockForm";
import {
  PLANNING_CALENDAR_SHELL_CLASS,
  PLANNING_CALENDAR_WRAP_CLASS,
} from "./planningShellPresentation";

interface Props {
  currentMonth: Date;
  onMonthChange: (d: Date) => void;
  blocks: PlanPeriodBlock[];
  /** Vigencia del plan (fechas del training plan): se pinta en el calendario aunque aún no haya bloques. */
  planStartDate?: string | null;
  planEndDate?: string | null;
  sessionDates?: Set<string>;
  exceptionDates?: Set<string>;
  /**
   * Días con patrón en la estructura semanal (previstos). El punto primary solo
   * se pinta aquí — no en todos los días del rango del bloque (O2: sin materializar).
   */
  structurePendingDates?: Set<string>;
  formState: PeriodBlockFormState;
  onDayClick: (dateStr: string) => void;
  onDayRightClick?: (dateStr: string) => void;
  /** Con `formState.phase === "idle"`, resalta un único día (p. ej. fecha de sesión en creación). */
  sessionPickerDate?: string | null;
  /**
   * Días de la semana habituales de entreno del cliente (`Client.training_days`, inglés).
   * Si hay valores válidos, las celdas en vigencia del plan con ese weekday muestran icono y la leyenda incluye “Día de entreno”.
   */
  habitualTrainingDays?: readonly string[] | null;
  /** Tab Sesiones (Bloque D): conteo training+standalone por día para hint D-QA9-b. */
  clientTrainingSessionCounts?: ReadonlyMap<string, number>;
  /** G9 — resaltar días de la fase enfocada (phase idle). */
  focusedBlockId?: number | null;
}

function parseLocal(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const EMPTY_SET = new Set<string>();

export const PeriodizationCalendar: React.FC<Props> = ({
  currentMonth,
  onMonthChange,
  blocks,
  planStartDate,
  planEndDate,
  sessionDates = EMPTY_SET,
  exceptionDates = EMPTY_SET,
  structurePendingDates = EMPTY_SET,
  formState,
  onDayClick,
  onDayRightClick,
  sessionPickerDate = null,
  habitualTrainingDays = null,
  clientTrainingSessionCounts,
  focusedBlockId = null,
}) => {
  const showClientSessionHints = clientTrainingSessionCounts != null;
  const isLg = useIsLgViewport();
  const [restMarkMode, setRestMarkMode] = useState(false);
  const restByTap = Boolean(onDayRightClick) && !isLg && restMarkMode;
  const habitualDaySet = useMemo(
    () => parseHabitualTrainingDaySet(habitualTrainingDays ?? undefined),
    [habitualTrainingDays]
  );
  const showHabitualLegend = habitualDaySet.size > 0;

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthStart = useMemo(() => new Date(year, month, 1), [year, month]);
  const monthEnd = useMemo(() => new Date(year, month, daysInMonth), [year, month, daysInMonth]);

  const planned = useMemo(() => countPlannedDays(blocks, monthStart, monthEnd), [blocks, monthStart, monthEnd]);

  const planWindowSet = useMemo(() => {
    if (!planStartDate || !planEndDate) return EMPTY_SET;
    const s = new Set<string>();
    const ps = parseLocal(planStartDate);
    const pe = parseLocal(planEndDate);
    const start = ps > monthStart ? ps : new Date(monthStart);
    const end = pe < monthEnd ? pe : new Date(monthEnd);
    if (start > end) return s;
    const cur = new Date(start);
    while (cur <= end) {
      s.add(toLocalISO(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return s;
  }, [planStartDate, planEndDate, monthStart, monthEnd]);

  const plannedSet = useMemo(() => {
    const s = new Set<string>();
    for (const b of blocks) {
      const bs = parseLocal(b.start_date);
      const be = parseLocal(b.end_date);
      const start = bs > monthStart ? bs : new Date(monthStart);
      const end = be < monthEnd ? be : new Date(monthEnd);
      const cur = new Date(start);
      while (cur <= end) {
        s.add(toLocalISO(cur));
        cur.setDate(cur.getDate() + 1);
      }
    }
    return s;
  }, [blocks, monthStart, monthEnd]);

  const focusedBlock = useMemo(
    () =>
      focusedBlockId != null
        ? blocks.find((block) => block.id === focusedBlockId)
        : undefined,
    [blocks, focusedBlockId],
  );

  const focusedDaySet = useMemo(() => {
    if (!focusedBlock || formState.phase !== "idle") {
      return EMPTY_SET;
    }
    const s = new Set<string>();
    const bs = parseLocal(focusedBlock.start_date);
    const be = parseLocal(focusedBlock.end_date);
    const start = bs > monthStart ? bs : new Date(monthStart);
    const end = be < monthEnd ? be : new Date(monthEnd);
    const cur = new Date(start);
    while (cur <= end) {
      s.add(toLocalISO(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return s;
  }, [focusedBlock, formState.phase, monthStart, monthEnd]);

  const isInSelection = useCallback(
    (dateStr: string): boolean => {
      if (!formState.startDate) return false;
      if (formState.phase === "rangeStart") return dateStr === formState.startDate;
      if (formState.endDate) return isDateInRange(dateStr, formState.startDate, formState.endDate);
      return false;
    },
    [formState]
  );

  const isSelectionStart = useCallback(
    (dateStr: string) =>
      formState.startDate === dateStr && (formState.phase === "rangeStart" || formState.phase === "rangeComplete"),
    [formState]
  );

  const isSelectionEnd = useCallback(
    (dateStr: string) => formState.endDate === dateStr && formState.phase === "rangeComplete",
    [formState]
  );

  const renderCell = useCallback(
    (dayInfo: CalendarDayInfo) => {
      const { dateISO, dayOfMonth, isToday } = dayInfo;
      const inBlock = plannedSet.has(dateISO);
      const inFocusedPhase =
        focusedDaySet.has(dateISO) && formState.phase === "idle";
      const inPlanVigencia = planWindowSet.has(dateISO);
      const hasSession = sessionDates.has(dateISO);
      const isException = exceptionDates.has(dateISO);
      const isStructurePending =
        structurePendingDates.has(dateISO) && !hasSession && !isException;
      const trainingCount =
        clientTrainingSessionCounts?.get(dateISO) ?? (hasSession ? 1 : 0);
      const weekday = isoLocalDateToTrainingDayValue(dateISO);
      const isHabitualTrainingWeekday =
        weekday !== null && habitualDaySet.has(weekday);
      const showHabitualInBlockIcon =
        inPlanVigencia && !isException && isHabitualTrainingWeekday;
      const sessionPickHighlight =
        Boolean(sessionPickerDate) &&
        sessionPickerDate === dateISO &&
        formState.phase === "idle";
      const rangeInSel = isInSelection(dateISO);
      const inSel = rangeInSel || sessionPickHighlight;
      const isStart = sessionPickHighlight || isSelectionStart(dateISO);
      const isEnd = sessionPickHighlight || isSelectionEnd(dateISO);
      const isSingleDay = isStart && isEnd;

      const outsidePlan = planStartDate && planEndDate && !inPlanVigencia;
      let bgClass = "bg-surface";
      let textClass = outsidePlan ? "text-muted-foreground/50" : "text-foreground";
      let roundClass = "";

      if (isException && !inSel) {
        bgClass = "bg-destructive/10";
        textClass = "text-muted-foreground line-through";
      } else if (inSel) {
        bgClass = "bg-primary/30";
        textClass = "text-foreground";
        if (isSingleDay) {
          roundClass = "rounded-l-md rounded-r-md";
        } else if (isStart) {
          roundClass = "rounded-l-md";
        } else if (isEnd) {
          roundClass = "rounded-r-md";
        }
      } else if (inFocusedPhase) {
        bgClass = "bg-primary/25";
        textClass = "text-primary font-semibold";
      } else if (inBlock) {
        bgClass = "bg-primary/15";
        textClass = "text-primary";
      } else if (inPlanVigencia) {
        bgClass = "bg-primary/10";
        textClass = "text-foreground";
      }

      const ringTodayClass = isToday ? "ring-1 ring-primary ring-inset" : "";
      const ringFocusedClass =
        inFocusedPhase && !inSel ? "ring-1 ring-primary/50 ring-inset" : "";

      return (
        <button
          type="button"
          onClick={() => {
            if (restByTap && onDayRightClick) {
              onDayRightClick(dateISO);
              return;
            }
            onDayClick(dateISO);
          }}
          onContextMenu={(e) => {
            if (onDayRightClick) {
              e.preventDefault();
              onDayRightClick(dateISO);
            }
          }}
          className={`relative aspect-[4/3] min-h-11 flex flex-col items-center justify-center text-xs font-medium transition-all hover:bg-surface-2 ${bgClass} ${textClass} ${roundClass} ${ringTodayClass} ${ringFocusedClass}`}
          aria-label={`${dayOfMonth}${isException ? " (descanso)" : ""}${showHabitualInBlockIcon ? ", día habitual de entreno" : ""}${trainingCount >= 1 ? `, ${formatClientCalendarDaySessionCountAria(trainingCount)}` : ""}`}
          aria-pressed={inSel}
        >
          <span className="z-10">{dayOfMonth}</span>
          {showHabitualInBlockIcon && (
            <Dumbbell
              className="pointer-events-none absolute bottom-1 right-1 h-3 w-3 shrink-0 text-primary z-[11]"
              aria-hidden
            />
          )}
          {isStructurePending && !inSel && (
            <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />
          )}
          {hasSession && !isException && (
            <span className="absolute bottom-1 h-1 w-1 rounded-full bg-success" />
          )}
          {showClientSessionHints && trainingCount >= 2 && !isException && (
            <span
              className="pointer-events-none absolute top-0.5 right-0.5 min-w-[14px] rounded bg-success/20 px-0.5 text-center text-[9px] font-semibold leading-tight text-success"
              aria-hidden
            >
              {trainingCount}
            </span>
          )}
          {isException && (
            <span className="absolute bottom-1 h-1 w-1 rounded-full bg-destructive" />
          )}
        </button>
      );
    },
    [
      plannedSet,
      planWindowSet,
      planStartDate,
      planEndDate,
      sessionDates,
      exceptionDates,
      structurePendingDates,
      isInSelection,
      isSelectionStart,
      isSelectionEnd,
      onDayClick,
      onDayRightClick,
      restByTap,
      formState.phase,
      sessionPickerDate,
      habitualDaySet,
      clientTrainingSessionCounts,
      showClientSessionHints,
      focusedDaySet,
    ]
  );

  const planDaysInMonth = planWindowSet.size;

  const subtitle = useMemo(() => {
    if (planStartDate && planEndDate) {
      return (
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{planDaysInMonth}</span> de{" "}
          <span className="font-semibold text-foreground">{daysInMonth}</span> días en vigencia del plan
          {planned > 0 && (
            <span className="text-muted-foreground/90">
              {" "}
              · <span className="font-semibold text-foreground">{planned}</span> con bloque de periodización
            </span>
          )}
        </p>
      );
    }
    return (
      <p className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{planned}</span> de{" "}
        <span className="font-semibold text-foreground">{daysInMonth}</span> días planificados
      </p>
    );
  }, [planDaysInMonth, daysInMonth, planned, planStartDate, planEndDate]);

  const footer = useMemo(
    () => (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-border/30">
        {planStartDate && planEndDate && (
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary/10 ring-1 ring-primary/20" />
            <span className="text-[10px] text-muted-foreground">Vigencia del plan</span>
          </div>
        )}
        {showHabitualLegend && (
          <div className="flex items-center gap-1.5">
            <Dumbbell className="h-3 w-3 text-primary shrink-0" aria-hidden />
            <span className="text-[10px] text-muted-foreground">Día de entreno</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary/15 ring-1 ring-primary/30" />
          <span className="text-[10px] text-muted-foreground">Bloque de periodización</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-[10px] text-muted-foreground">Día previsto (estructura)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-success" />
          <span className="text-[10px] text-muted-foreground">Con sesión</span>
        </div>
        {showClientSessionHints && (
          <div className="flex items-center gap-1.5">
            <span className="min-w-[14px] rounded bg-success/20 px-0.5 text-center text-[9px] font-semibold text-success">
              2
            </span>
            <span className="text-[10px] text-muted-foreground">Varias sesiones el mismo día</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary/30" />
          <span className="text-[10px] text-muted-foreground">Selección</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-destructive/30 ring-1 ring-destructive/50" />
          <span className="text-[10px] text-muted-foreground">Descanso</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-surface ring-1 ring-primary" />
          <span className="text-[10px] text-muted-foreground">Hoy</span>
        </div>
        {onDayRightClick && isLg && (
          <span className="text-[10px] text-muted-foreground/60 italic ml-auto">
            Clic derecho para marcar descanso
          </span>
        )}
        {onDayRightClick && !isLg && restMarkMode && (
          <span className="text-[10px] text-muted-foreground/60 italic ml-auto">
            Toca un día para marcar o quitar el descanso
          </span>
        )}
      </div>
    ),
    [onDayRightClick, planStartDate, planEndDate, showHabitualLegend, showClientSessionHints, isLg, restMarkMode]
  );

  return (
    <div
      className={PLANNING_CALENDAR_WRAP_CLASS}
      tabIndex={-1}
      data-testid="periodization-calendar-focus-root"
    >
      <NexiaGlassAccentRim />
      {onDayRightClick && !isLg ? (
        <div className="mb-2 flex justify-end">
          <Button
            type="button"
            size="sm"
            variant={restMarkMode ? "primary" : "outline"}
            className="min-h-touch"
            aria-pressed={restMarkMode}
            onClick={() => setRestMarkMode((on) => !on)}
          >
            {restMarkMode ? "Listo" : "Marcar descanso"}
          </Button>
        </div>
      ) : null}
      <BaseMonthCalendar
        currentMonth={currentMonth}
        onMonthChange={onMonthChange}
        renderCell={renderCell}
        subtitle={subtitle}
        footer={footer}
        compactCells
        className={PLANNING_CALENDAR_SHELL_CLASS}
      />
    </div>
  );
};
