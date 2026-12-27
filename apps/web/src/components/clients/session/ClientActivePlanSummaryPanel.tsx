/**
 * Panel lateral de resumen del plan activo del cliente.
 *
 * Se renderiza en la columna 40% de ClientActivePlanScheduleLayout.
 * Muestra: plan (nombre, estado, objetivo, vigencia), contadores de sesiones,
 * bloque activo (si la fecha actual cae en un bloque), y citas agendadas del mes.
 *
 * @author Frontend Team
 * @since v8.3.0
 * Supera 400 líneas: resumen del plan, bloque activo y citas del mes en un panel.
 */

import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  Target,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import type { ActivePlanByClientOut } from "@nexia/shared/types/training";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";
import type { TrainingSession } from "@nexia/shared/types/trainingSessions";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import { scheduledSessionTimeRange } from "@/components/scheduling/scheduledSessionPresentation";
import { countPlanSessions } from "./clientPlanSessionCounters";
import { ClientPlanSessionCounterGrid } from "./ClientPlanSessionCounterGrid";
import { useGetPhysicalQualitiesQuery } from "@nexia/shared/api/catalogsApi";
import { getCatalogQualityColor } from "@nexia/shared/utils/physicalQualityColors";
import { GOAL_LABEL_ES, toneFromGoal } from "@/components/trainingPlans/goalLabels";
import { QualityShareBar } from "@/components/trainingPlans/periodization/QualityShareBar";
import { BLOCK_LEVEL_METER_VALUE_CLASS } from "@/components/trainingPlans/periodization/blockLevelMeterPresentation";
import { PERIOD_BLOCK_CARD_DURATION_BADGE_CLASS } from "@/components/trainingPlans/periodization/periodBlockCardPresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import {
  CLIENT_SESSIONS_ACTIVE_BLOCK_INNER,
  CLIENT_SESSIONS_ACTIVE_BLOCK_LOAD_LABEL,
  CLIENT_SESSIONS_ACTIVE_BLOCK_LOAD_ROW,
  CLIENT_SESSIONS_PANEL_SHELL,
} from "./clientSessionsTabPresentation";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDateShort(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function durationLabel(start: string, end: string): string {
  const ms =
    new Date(end.replace(/-/g, "/")).getTime() -
    new Date(start.replace(/-/g, "/")).getTime();
  const weeks = Math.ceil(ms / (1000 * 60 * 60 * 24 * 7));
  if (weeks < 4) return `${weeks} sem`;
  const months = Math.floor(weeks / 4);
  return `${months} ${months === 1 ? "mes" : "meses"}`;
}

function daysBetween(start: string, end: string): number {
  const [ys, ms, ds] = start.split("-").map(Number);
  const [ye, me, de] = end.split("-").map(Number);
  return (
    Math.round(
      (new Date(ye, me - 1, de).getTime() -
        new Date(ys, ms - 1, ds).getTime()) /
        86400000,
    ) + 1
  );
}

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  completed: "Completado",
  paused: "Pausado",
  cancelled: "Cancelado",
};

const STATUS_STYLES: Record<string, string> = {
  active: "bg-success/10 text-success border-success/30",
  completed: "bg-primary/10 text-primary border-primary/30",
  paused: "bg-warning/10 text-warning border-warning/30",
  cancelled: "bg-destructive/10 text-destructive border-destructive/30",
};

const SESSION_TYPE_LABELS: Record<string, string> = {
  training: "Entrenamiento",
  consultation: "Consulta",
  assessment: "Evaluación",
};

const SCHED_STATUS_LABELS: Record<string, string> = {
  scheduled: "Agendada",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
};

const SCHED_STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/30",
  confirmed: "bg-success/10 text-success border-success/30",
  completed: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-destructive/10 text-destructive border-destructive/30",
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface ClientActivePlanSummaryPanelProps {
  /** Cliente desde cuyo tab se abre el panel. */
  clientId: number;
  activePlan: ActivePlanByClientOut;
  periodBlocks: PlanPeriodBlock[];
  planSessions: TrainingSession[];
  scheduledSessions: ScheduledSession[];
  onScheduledSessionClick?: (s: ScheduledSession) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const ClientActivePlanSummaryPanel: React.FC<
  ClientActivePlanSummaryPanelProps
> = ({
  clientId,
  activePlan,
  periodBlocks,
  planSessions,
  scheduledSessions,
  onScheduledSessionClick,
}) => {
  const todayISO = useMemo(() => toLocalISO(new Date()), []);
  const location = useLocation();
  const { data: qualityCatalog = [] } = useGetPhysicalQualitiesQuery();

  const planningTabLink = useMemo(
    () => `/dashboard/clients/${clientId}?tab=planning&plan=${activePlan.id}`,
    [activePlan.id, clientId],
  );

  const activeBlock = useMemo(
    () =>
      periodBlocks.find(
        (b) => b.start_date <= todayISO && b.end_date >= todayISO,
      ) ?? null,
    [periodBlocks, todayISO],
  );

  const sessionCounters = useMemo(
    () => countPlanSessions(planSessions),
    [planSessions],
  );

  const goalLabel =
    GOAL_LABEL_ES[activePlan.display_goal] ??
    GOAL_LABEL_ES[activePlan.goal] ??
    activePlan.display_goal ??
    activePlan.goal ??
    null;
  const goalTone = toneFromGoal(activePlan.display_goal ?? activePlan.goal);

  return (
    <div className={CLIENT_SESSIONS_PANEL_SHELL}>
      <NexiaGlassAccentRim />
      <div className="relative z-[1] space-y-5">
      {/* ---- Plan header ---- */}
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Plan activo
            </p>
            <h4 className="text-sm font-bold text-foreground mt-0.5 truncate">
              {activePlan.display_name || activePlan.name}
            </h4>
          </div>
          <span
            className={`flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_STYLES[activePlan.status] ?? "bg-muted text-muted-foreground border-border"}`}
          >
            {STATUS_LABELS[activePlan.status] ?? activePlan.status}
          </span>
        </div>

        {goalLabel && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${goalTone}`}
          >
            <Target className="h-3 w-3 shrink-0" aria-hidden />
            {goalLabel}
          </span>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>
            {formatDateShort(activePlan.start_date)} –{" "}
            {formatDateShort(activePlan.end_date)}
          </span>
          <span className="text-muted-foreground/60">·</span>
          <span>{durationLabel(activePlan.start_date, activePlan.end_date)}</span>
        </div>
      </div>

      <div className="border-t border-border/40" />

      <ClientPlanSessionCounterGrid counters={sessionCounters} />

      <div className="border-t border-border/40" />

      {/* ---- Active block (if today falls in one) ---- */}
      {activeBlock ? (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Bloque activo
          </p>
          <div className={CLIENT_SESSIONS_ACTIVE_BLOCK_INNER}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold leading-snug text-foreground">
                {formatDateShort(activeBlock.start_date)} –{" "}
                {formatDateShort(activeBlock.end_date)}
              </span>
              <span className={PERIOD_BLOCK_CARD_DURATION_BADGE_CLASS}>
                {daysBetween(activeBlock.start_date, activeBlock.end_date)} días
              </span>
            </div>

            <div className={CLIENT_SESSIONS_ACTIVE_BLOCK_LOAD_ROW}>
              <div className="flex items-center gap-1.5">
                <span className={CLIENT_SESSIONS_ACTIVE_BLOCK_LOAD_LABEL}>
                  Vol
                </span>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    BLOCK_LEVEL_METER_VALUE_CLASS.volume,
                  )}
                >
                  {activeBlock.volume_level}/10
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={CLIENT_SESSIONS_ACTIVE_BLOCK_LOAD_LABEL}>
                  Int
                </span>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    BLOCK_LEVEL_METER_VALUE_CLASS.intensity,
                  )}
                >
                  {activeBlock.intensity_level}/10
                </span>
              </div>
            </div>

            {activeBlock.qualities.length > 0 ? (
              <div className="space-y-1.5 pt-0.5">
                {activeBlock.qualities.map((q) => {
                  const slug = q.physical_quality_slug ?? "unknown";
                  const name =
                    q.physical_quality_name ?? `#${q.physical_quality_id}`;
                  const color = getCatalogQualityColor(slug, qualityCatalog);
                  return (
                    <QualityShareBar
                      key={q.id}
                      name={name}
                      percentage={q.percentage}
                      colorHex={color.hex}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Bloque activo
          </p>
          <p className="text-xs text-muted-foreground italic">
            Hoy no está dentro de un bloque de periodización.
          </p>
        </div>
      )}

      <div className="border-t border-border/40" />

      {/* ---- Scheduled appointments ---- */}
      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Citas agendadas
        </p>
        {scheduledSessions.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">
            Sin citas agendadas este mes.
          </p>
        ) : (
          <ul className="space-y-2" role="list" aria-label="Citas agendadas">
            {[...scheduledSessions]
              .sort(
                (a, b) =>
                  a.scheduled_date.localeCompare(b.scheduled_date) ||
                  a.start_time.localeCompare(b.start_time),
              )
              .map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onScheduledSessionClick?.(s)}
                    className="w-full text-left rounded-md border border-border bg-transparent p-2.5 transition-colors hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-foreground">
                          <Calendar
                            className="inline-block h-3 w-3 -mt-0.5"
                            aria-hidden
                          />
                          {formatDateShort(s.scheduled_date)} ·{" "}
                          {scheduledSessionTimeRange(s.start_time, s.end_time)}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {SESSION_TYPE_LABELS[s.session_type] ??
                            s.session_type}
                        </p>
                      </div>
                      <span
                        className={`flex-shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded border ${SCHED_STATUS_STYLES[s.status] ?? "bg-muted text-muted-foreground border-border"}`}
                      >
                        {SCHED_STATUS_LABELS[s.status] ?? s.status}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>

      <div className="pt-1">
        <Link
          to={planningTabLink}
          replace
          state={location.state}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 hover:underline transition-colors"
        >
          Abrir planificación
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
      </div>
    </div>
  );
};
