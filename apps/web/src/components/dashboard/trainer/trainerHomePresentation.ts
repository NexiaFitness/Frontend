/**
 * trainerHomePresentation.ts — Rejilla, tarjetas y filas del Inicio del entrenador.
 *
 * Contexto: compone los tokens de trainerDashboardPresentation, que también usa la lista de
 * clientes. Aquí vive lo que solo es del Inicio.
 * Notas de mantenimiento: cada tarjeta mide lo que su contenido. La única elástica es Actividad
 * (TRAINER_HOME_CARD_ELASTIC): llena el alto que deja la columna de al lado y desplaza el resto
 * dentro. No volver a igualar alturas con `h-full`: una tarjeta vacía crecía con su vecina.
 * Doc: DESIGN_PREMIUM.md · design/platform/07_DISPOSITIVOS_ESCRITORIO_TABLET_MOVIL.md
 * @author Frontend Team
 * @since 2026-12-26
 */

import { cn } from "@/lib/utils";
import {
    KPI_CARD_ICON_WRAP,
    KPI_CARD_LABEL,
    KPI_CARD_SHELL_HOVER,
    KPI_CARD_TEXT_STACK,
    KPI_CARD_VALUE,
} from "@/components/ui/cards/kpiCardPresentation";
import {
    TRAINER_DASHBOARD_WIDGET,
    TRAINER_DASHBOARD_WIDGET_TITLE,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";
import type { FatigueAlertSeverity, FatigueAlertType } from "@nexia/shared/types/training";
import type { SessionKind, SessionOut } from "@nexia/shared/types/sessions";
import type { TrainerTodayPhase } from "@nexia/shared/utils/trainerTodayTimeline";

export const TRAINER_HOME_COPY = {
    alertsClearTitle: "Todo en orden",
    alertsClearBody: "Ningún cliente requiere atención ahora.",
    alertsError: "No se pudieron cargar las alertas.",
    showAll: "Ver todas",
    showLess: "Ver menos",
    sessions: "Sesiones",
    agenda: "Agenda",
    now: "Ahora",
    noTime: "Sin hora",
    current: "En curso",
    overdue: "Sin cerrar",
    nothingPending: "No queda nada pendiente hoy.",
    todayError: "No se pudo cargar el día.",
    sessionsError: "No se pudieron cargar las sesiones de entrenamiento.",
    appointmentsError: "No se pudieron cargar las citas.",
    checkInsError: "No se pudieron cargar los check-ins.",
    clientsError: "No se pudieron cargar tus clientes.",
    noAdherence: "Sin datos",
    noPlan: "Sin plan activo",
    activityError: "No se pudo cargar la actividad.",
    retry: "Reintentar",
} as const;

/** Un solo orden en todos los tamaños: cifras, atención y el día. */
export const TRAINER_HOME = "flex flex-col gap-5 lg:gap-6";

export const TRAINER_HOME_COLUMNS = cn(
    "flex flex-col gap-5",
    "md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-stretch",
    "lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-6",
);

export const TRAINER_HOME_COLUMN = "flex min-w-0 flex-col gap-5 lg:gap-6";

export const TRAINER_HOME_KPI_GRID = cn(
    "grid grid-cols-2 items-stretch gap-2.5",
    "md:grid-cols-4 md:gap-3",
    "lg:gap-5",
);

/**
 * KPI compacto bajo lg: las cifras van primero y no pueden sacar el día de la primera pantalla.
 * Desde lg vuelve la tarjeta común. Variante propia: KPI_CARD_* la comparten otros portales.
 */
export const TRAINER_HOME_KPI_COMPACT = {
    shell: cn(KPI_CARD_SHELL_HOVER, "px-3 py-3 lg:px-4 lg:py-6"),
    stack: cn(KPI_CARD_TEXT_STACK, "gap-0.5 sm:pr-0 lg:gap-2 lg:pr-14"),
    label: cn(
        KPI_CARD_LABEL,
        "min-h-0 text-xs normal-case tracking-normal",
        "lg:min-h-[2.125rem] lg:text-[11px] lg:uppercase lg:tracking-[0.14em] xl:min-h-0",
    ),
    value: cn(KPI_CARD_VALUE, "text-xl lg:text-2xl xl:text-3xl"),
    icon: cn(KPI_CARD_ICON_WRAP, "max-lg:hidden"),
    description: "text-xs lg:text-sm",
    /** «Sin periodo anterior» no es un dato: bajo lg no se pinta. */
    trendText: "max-lg:hidden",
} as const;

export const TRAINER_HOME_CARD = cn(
    TRAINER_DASHBOARD_WIDGET,
    "flex flex-col px-4 pb-3 pt-2.5 sm:px-5 sm:pb-3 sm:pt-2.5",
);

/** Llena el hueco de su columna, sin pasar nunca de lo que mide su contenido. */
export const TRAINER_HOME_CARD_ELASTIC = "md:max-h-max md:min-h-[22rem] md:shrink md:grow md:basis-0";

/** Con menos filas, el mínimo de la tarjeta elástica sería más alto que su contenido. */
export const TRAINER_HOME_ELASTIC_MIN_ROWS = 7;

export const TRAINER_HOME_CARD_HEADER = "flex min-h-touch shrink-0 items-center justify-between gap-3";

export const TRAINER_HOME_CARD_HEADING = "flex min-w-0 items-center gap-2.5";

export const TRAINER_HOME_CARD_TITLE = TRAINER_DASHBOARD_WIDGET_TITLE;

export const TRAINER_HOME_CARD_ACTIONS = "flex shrink-0 items-center gap-4";

export const TRAINER_HOME_FOCUS = cn(
    "rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

/** Salida de una tarjeta: arriba a la derecha, cyan sin marco, 44 px de toque. */
export const TRAINER_HOME_LINK = cn(
    "inline-flex min-h-touch items-center whitespace-nowrap text-sm font-medium text-primary",
    "transition-colors hover:text-primary/80",
    TRAINER_HOME_FOCUS,
);

export const TRAINER_HOME_COUNT = {
    primary: "bg-primary/15 text-primary",
    destructive: "bg-destructive/15 text-destructive",
} as const;

export const TRAINER_HOME_COUNT_BASE =
    "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums";

export const TRAINER_HOME_LIST = "flex flex-col";

export const TRAINER_HOME_LIST_SCROLL = cn(
    "md:-mr-2.5 md:min-h-0 md:overflow-y-auto md:pr-2.5",
    "md:[scrollbar-color:hsl(var(--border))_transparent] md:[scrollbar-width:thin]",
);

export const TRAINER_HOME_LIST_ENTRY = "border-t border-border/60";

export const TRAINER_HOME_ROW = cn(
    "group flex w-full min-h-touch items-center gap-3 py-2.5 text-left",
    TRAINER_HOME_FOCUS,
);

export const TRAINER_HOME_ROW_BODY = "min-w-0 flex-1 space-y-0.5";

export const TRAINER_HOME_ROW_NAME =
    "break-words text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-primary";

export const TRAINER_HOME_ROW_META = "text-xs leading-snug text-muted-foreground";

export const TRAINER_HOME_NOTE = "border-t border-border/60 py-4 text-sm text-muted-foreground";

export const TRAINER_HOME_NOTE_ROW = cn(
    TRAINER_HOME_NOTE,
    "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5",
);

export const TRAINER_HOME_SKELETON_ROW = "my-2 h-10 animate-pulse rounded-lg bg-muted/30";

/* Requiere atención */

/** Sin alertas es una línea, y bajo lg no ocupa sitio. */
export const TRAINER_HOME_ALERTS_CLEAR = cn(
    TRAINER_DASHBOARD_WIDGET,
    "hidden min-h-14 flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 sm:px-5 sm:py-3 lg:flex",
);

export const TRAINER_HOME_ALERTS_LOADING = cn(
    TRAINER_DASHBOARD_WIDGET,
    "hidden h-14 animate-pulse lg:block",
);

/** Alertas visibles de entrada: la franja crece a lo ancho, no a lo alto. */
export const TRAINER_HOME_ALERTS_PREVIEW = 3;

const ALERT_GRID_COLUMNS: Record<number, string> = {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
};

export function trainerHomeAlertGrid(count: number): string {
    return cn("grid grid-cols-1 gap-3 pb-2", ALERT_GRID_COLUMNS[count] ?? "md:grid-cols-3");
}

const ALERT_ITEM = cn(
    "flex h-full w-full min-w-0 min-h-[4rem] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left",
    "transition-colors motion-safe:active:scale-[0.995]",
    TRAINER_HOME_FOCUS,
    "rounded-xl",
);

const ALERT_URGENT = "border-destructive/35 bg-destructive/10 hover:border-destructive/60";
const ALERT_WARNING = "border-warning/30 bg-warning/[0.06] hover:border-warning/55";
const ALERT_INFO = "border-border/70 bg-background/30 hover:border-primary/35";

interface SeverityLook {
    label: string;
    item: string;
    text: string;
}

export const TRAINER_HOME_SEVERITY: Record<FatigueAlertSeverity, SeverityLook> = {
    critical: { label: "Crítica", item: cn(ALERT_ITEM, ALERT_URGENT), text: "font-semibold text-destructive" },
    high: { label: "Alta", item: cn(ALERT_ITEM, ALERT_WARNING), text: "font-semibold text-warning" },
    medium: { label: "Media", item: cn(ALERT_ITEM, ALERT_WARNING), text: "font-semibold text-warning" },
    low: { label: "Baja", item: cn(ALERT_ITEM, ALERT_INFO), text: "font-semibold text-primary" },
};

export const TRAINER_HOME_ALERT_TYPE: Record<FatigueAlertType, string> = {
    overtraining: "Sobreentrenamiento",
    recovery_needed: "Recuperación necesaria",
    session_adjustment: "Ajuste de sesión",
    attendance: "Asistencia",
    plan_deviation: "Desviación del plan",
};

/* Hoy */

export const TRAINER_HOME_DONE_TOGGLE = cn(
    "flex w-full min-h-touch items-center gap-2.5 border-t border-border/60 text-left text-sm text-muted-foreground",
    "transition-colors hover:text-foreground",
    TRAINER_HOME_FOCUS,
);

export const TRAINER_HOME_NOW = "flex items-center gap-2.5 py-1 text-xs font-semibold tabular-nums text-primary";

export const TRAINER_HOME_NOW_LINE = cn(
    "h-px flex-1 bg-gradient-to-r from-primary to-transparent",
    "shadow-[0_0_12px_1px] shadow-primary/30",
);

const FOCUS_ENTRY = "my-1 border-t-0 [&+li]:border-t-0";
const FOCUS_ROW = cn(
    "-mx-2.5 w-[calc(100%+1.25rem)] rounded-xl border border-primary/30 bg-primary/[0.08] px-2.5",
    "hover:border-primary/50",
);

interface PhaseLook {
    entry: string;
    row: string;
    time: string;
}

const PLAIN_PHASE: PhaseLook = { entry: TRAINER_HOME_LIST_ENTRY, row: TRAINER_HOME_ROW, time: "text-foreground" };
const FOCUS_PHASE: PhaseLook = {
    entry: FOCUS_ENTRY,
    row: cn(TRAINER_HOME_ROW, FOCUS_ROW),
    time: "text-primary",
};
const QUIET_PHASE: PhaseLook = { ...PLAIN_PHASE, time: "text-muted-foreground" };

/** Con una cita en curso, la siguiente solo lleva la hora en cyan: una fila destacada cada vez. */
export const TRAINER_HOME_NEXT_WHILE_BUSY: PhaseLook = { ...PLAIN_PHASE, time: "text-primary" };

export const TRAINER_HOME_PHASE: Record<TrainerTodayPhase | "done", PhaseLook> = {
    current: FOCUS_PHASE,
    next: FOCUS_PHASE,
    later: PLAIN_PHASE,
    overdue: QUIET_PHASE,
    untimed: QUIET_PHASE,
    done: QUIET_PHASE,
};

export const TRAINER_HOME_TIME = "w-12 shrink-0 text-[15px] font-semibold tabular-nums leading-tight";

export const TRAINER_HOME_TIME_NONE = "text-xs font-medium";

export type TrainerHomeTone = "primary" | "success" | "neutral";

/** Sesión de entrenamiento. El nombre del estado de una cita sale de scheduledSessionPresentation. */
const TRAINING_STATUS_LABEL: Record<string, string> = {
    planned: "Planificada",
    completed: "Completada",
    skipped: "Saltada",
    modified: "Modificada",
};

export function trainerHomeTrainingStatusLabel(status: string): string {
    return TRAINING_STATUS_LABEL[status] ?? status;
}

const STATUS_TONE: Record<string, TrainerHomeTone> = {
    scheduled: "primary",
    confirmed: "success",
};

export function trainerHomeStatusTone(status: string): TrainerHomeTone {
    return STATUS_TONE[status] ?? "neutral";
}

export const TRAINER_HOME_SESSION_KIND: Record<SessionKind, string> = {
    training: "Programa",
    standalone: "Fuera del plan",
};

/**
 * Programa solo si la sesión cuelga de un plan. Sin plan, TrainingSession y standalone
 * se leen igual: Fuera del plan. Si el listado aún no trae training_plan_id, no se
 * etiqueta todo como suelto.
 */
export function trainerHomeSessionKindLabel(
    session: Pick<SessionOut, "session_kind" | "session_type" | "training_plan_id">,
): string {
    if (session.session_kind === "standalone" || session.training_plan_id === null) {
        return TRAINER_HOME_SESSION_KIND.standalone;
    }
    return TRAINER_HOME_SESSION_KIND[session.session_kind] ?? session.session_type;
}

export const TRAINER_HOME_STATUS_TAG: Record<TrainerHomeTone, string> = {
    primary: "bg-primary/15 text-primary",
    success: "bg-success/15 text-success",
    neutral: "bg-muted text-muted-foreground",
};

/** Desde lg el estado va a la derecha. Por debajo se lee en la línea de datos y no parte el nombre. */
export const TRAINER_HOME_STATUS_TAG_BASE =
    "hidden shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold leading-none lg:inline-flex";

export const TRAINER_HOME_STATUS_TEXT: Record<TrainerHomeTone, string> = {
    primary: "font-semibold text-primary lg:hidden",
    success: "font-semibold text-success lg:hidden",
    neutral: "font-semibold text-foreground/80 lg:hidden",
};

/* Mis clientes */

export const TRAINER_HOME_ADHERENCE = "flex w-12 shrink-0 flex-col gap-1.5 sm:w-16 lg:w-28";

export const TRAINER_HOME_ADHERENCE_VALUE = "text-right text-[13px] font-semibold leading-none tabular-nums";

export const TRAINER_HOME_ADHERENCE_NONE = "shrink-0 text-xs text-muted-foreground";

/* Actividad reciente */

/** Bajo md la lista se abre por partes. Desde md se desplaza dentro de la tarjeta. */
export const TRAINER_HOME_ACTIVITY_PREVIEW = 3;
export const TRAINER_HOME_ACTIVITY_EXPANDED = 10;

const ACTIVITY_TONE: Record<string, string> = {
    session_completed: "text-success",
    goal_achieved: "text-warning",
    feedback_submitted: "text-warning",
    wellbeing_checkin: "text-primary",
};

export function trainerHomeActivityTone(type: string): string {
    return cn("shrink-0", ACTIVITY_TONE[type] ?? "text-muted-foreground");
}

export const TRAINER_HOME_ACTIVITY_TEXT = "min-w-0 flex-1 text-[13px] leading-snug text-foreground/80";

export const TRAINER_HOME_ACTIVITY_ACTOR =
    "font-medium text-foreground transition-colors group-hover:text-primary";

export const TRAINER_HOME_ACTIVITY_TIME = "shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground";

export const TRAINER_HOME_ACTIVITY_MORE = cn(
    "flex w-full min-h-touch items-center border-t border-border/60 text-left text-sm font-medium text-primary",
    TRAINER_HOME_FOCUS,
);

/** Facturación compacta: acerca la línea al título mientras no hay cobros. */
export const TRAINER_HOME_BILLING_CARD = "gap-0";
export const TRAINER_HOME_BILLING_EMPTY = "-mt-1.5 pb-1.5 text-sm text-muted-foreground";

