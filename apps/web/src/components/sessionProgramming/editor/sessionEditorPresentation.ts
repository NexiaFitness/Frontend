/**
 * sessionEditorPresentation.ts — Clases, textos y formatos de la parte alta de Crear / Editar sesión.
 *
 * Doc: DESIGN_PREMIUM.md. Mobile-first: 375, 768 y 1280.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { cn } from "@/lib/utils";
import { formatSessionBlockWeekLabel } from "@nexia/shared";
import { formatSetVolume } from "@nexia/shared/training/volumeDisplay";
import type { SessionDayExtraMuscle, SessionDayMuscleGoal } from "@nexia/shared/training/sessionDayGoals";
import type {
    SessionVolumeIntensityBlockReference,
    SessionVolumeIntensityPrefillSource,
} from "@nexia/shared/training/sessionVolumeIntensityPrefill";
import type { VolumeWeekAlert } from "@nexia/shared/training/weeklyVolumePanelModel";
import {
    formatWeekAlertLastDay,
    VOLUME_WEEK_ALERT_COMPLETE,
} from "@nexia/shared/training/weeklyVolumePanelPresentation";
import type { InjuryWithDetails } from "@nexia/shared/types/injuries";
import type { SessionDayRecommendations } from "@nexia/shared/types/sessionRecommendations";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
} from "@/components/ui/surface/platformPremiumPresentation";

export const SESSION_EDITOR_COPY = {
    create: "Nueva sesión",
    edit: "Editar sesión",
    outsidePlan: "Fuera del plan",
    standalone: "Sesión suelta",
    dataTitle: "Datos de la sesión",
    openData: "Editar",
    closeData: "Cerrar",
    name: "Nombre",
    namePlaceholder: "Ej: Fuerza — Tren superior A",
    date: "Fecha",
    type: "Tipo",
    duration: "Duración (min)",
    noTime: "Sin hora",
    injuries: "Lesiones activas",
    injuriesUnknown: "ver ficha del cliente",
    patterns: "Patrones",
    patternsEmpty: "No hay patrones definidos para este día en la estructura semanal.",
    muscles: "Músculos que trabaja",
    musclesUnit: "Series puestas / objetivo",
    musclesUnitFree: "Series puestas",
    musclesEmpty: "Aquí verás las series de cada músculo según añadas ejercicios.",
    loadingGoals: "Calculando las series del día…",
    goalsError: "No se han podido calcular las series del día",
    goalsErrorHint: "Lo que has montado sigue aquí.",
    retry: "Reintentar",
    support: "Apoyo",
    supportNote: "Cada serie de apoyo vale media: suma en la semana, no en las casillas.",
    extraWork: "También trabaja",
    over: "Por encima del objetivo",
    load: "Carga de la sesión",
    volume: "Volumen",
    intensity: "Intensidad",
    loadFromBlock: "La que marca el bloque",
    loadFromProfile: "Según el perfil del cliente",
    loadNotSaved: "Sugerencia: no se guarda hasta que la muevas",
    qualities: "Cualidades del bloque",
    qualitiesHint:
        "Prioridad de cada cualidad en esta fase. No es un reparto automático de series ni de ejercicios.",
    standaloneTitle: "Esta sesión no cuenta en el plan",
    moveToPlan: "Pasar al plan",
    noPlanTitle: "Sin plan en esta fecha",
    noPlanBody: "Puedes montar la sesión igualmente. No habrá patrones ni objetivos.",
    createPlan: "Crear plan",
    planError: "No se ha podido leer el plan de este enlace. Vuelve e inténtalo de nuevo.",
    clientPlanMismatch:
        "El plan de este enlace es de otro cliente. Vuelve a Planificación y crea la sesión desde su fase.",
    clientTitle: "Elige a quién es la sesión",
    clientHint: "Al elegirlo se carga lo que le toca ese día.",
    chooseClient: "Elegir cliente",
    changeClient: "Cambiar cliente",
    clientSearch: "Nombre, apellidos o correo",
    clientSearching: "Buscando...",
    clientNone: "No llevas clientes en esta empresa",
    clientNoMatch: "Nadie coincide con la búsqueda",
    clientMore: "Hay más clientes. Escribe un nombre para encontrarlos.",
} as const;

export function standalonePlanBody(planName: string, canMove: boolean): string {
    return canMove
        ? `Ese día está activo «${planName}». Pásala al plan para ver qué toca y que cuente.`
        : `Ese día está activo «${planName}», pero esta sesión se creó fuera.`;
}

/** Lo que dice la cabecera de una sesión sin plan. `undefined`: aún no se sabe si hay plan ese día. */
export function standaloneContextLine(activePlanName: string | null | undefined): string {
    if (activePlanName === undefined) return SESSION_EDITOR_COPY.standalone;
    return activePlanName === null ? SESSION_EDITOR_COPY.noPlanTitle : SESSION_EDITOR_COPY.outsidePlan;
}

/* Cabecera. Bajo lg, Volver va arriba; desde lg, a la derecha. */
export const SESSION_EDITOR_HEADER =
    "flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6";
export const SESSION_EDITOR_IDENTITY = "flex min-w-0 items-center gap-3 sm:gap-4";
export const SESSION_EDITOR_TITLE = cn(
    "break-words text-xl font-semibold leading-tight tracking-tight text-foreground sm:text-2xl",
);
export const SESSION_EDITOR_TITLE_NAME = "text-primary";
export const SESSION_EDITOR_CONTEXT = "mt-1 text-[13px] leading-snug text-muted-foreground";
export const SESSION_EDITOR_CHANGE_CLIENT = "-ml-3 mt-1 min-h-touch lg:min-h-0";

/* Tarjetas. */
export const SESSION_EDITOR_CARD = cn(NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP, "relative p-4 sm:p-5");
export const SESSION_EDITOR_LABEL = "text-xs font-medium text-muted-foreground";
/** Los campos de texto se ven como los de fecha, hora y tipo: todos se editan. */
export const SESSION_EDITOR_FIELD = "border-border bg-surface-2";

/* Datos: resumen plegado en móvil, dos filas en tableta y una en escritorio. */
export const SESSION_EDITOR_DATA_TOGGLE = cn(
    "flex min-h-touch w-full items-center justify-between gap-3 rounded-md text-left sm:hidden",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
);
export const SESSION_EDITOR_DATA_SUMMARY_NAME = "block break-words text-sm font-semibold text-foreground";
export const SESSION_EDITOR_DATA_SUMMARY_LINE = "mt-0.5 block text-xs text-muted-foreground";
export const SESSION_EDITOR_DATA_TOGGLE_LABEL = "shrink-0 text-sm font-medium text-primary";
export const SESSION_EDITOR_DATA_GRID = cn(
    "grid grid-cols-2 gap-x-3 gap-y-3",
    "sm:grid-cols-4 lg:grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))]",
    // En móvil todos los campos miden lo mismo que el selector de hora: 44 px.
    "max-sm:[&_input]:min-h-touch max-sm:[&_button[aria-haspopup]]:min-h-touch",
);
export const SESSION_EDITOR_DATA_GRID_OPEN = "mt-3 border-t border-border/60 pt-3 sm:mt-0 sm:border-0 sm:pt-0";
export const SESSION_EDITOR_DATA_GRID_CLOSED = "hidden sm:grid";
export const SESSION_EDITOR_NAME_CELL = "col-span-2 min-w-0 sm:col-span-4 lg:col-span-1";

/* Qué toca. */
export const SESSION_EDITOR_DAY_STACK = "space-y-4";
export const SESSION_EDITOR_DAY_HEADER = cn(
    "flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
);
export const SESSION_EDITOR_DAY_TITLE = "text-lg font-semibold leading-tight text-foreground";
export const SESSION_EDITOR_INJURIES = "flex items-start gap-1.5 text-[13px] leading-snug text-warning";
export const SESSION_EDITOR_ROW_HEADER = "mb-2 flex items-baseline justify-between gap-3";
/** Los márgenes negativos dejan 44 px de toque sin agrandar la fila. */
export const SESSION_EDITOR_ROW_ACTION = "-my-3 -mr-3 min-h-touch text-xs lg:-my-2 lg:min-h-0";
export const SESSION_EDITOR_ROW_COUNT = "font-semibold text-foreground";
export const SESSION_EDITOR_MUTED = "text-xs leading-relaxed text-muted-foreground";
export const SESSION_EDITOR_PATTERNS = "flex flex-wrap gap-2";
export const SESSION_EDITOR_MUSCLES = "grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4";
export const SESSION_EDITOR_LOADING = "flex items-center gap-2 py-2 text-xs text-muted-foreground";
export const SESSION_EDITOR_FOOT = cn(
    "grid grid-cols-1 gap-5 border-t border-border/60 pt-4 md:grid-cols-2 md:gap-0",
);
export const SESSION_EDITOR_FOOT_LOAD = "min-w-0 md:pr-6";
export const SESSION_EDITOR_FOOT_RING = cn(
    "flex min-w-0 items-center border-t border-border/60 pt-4",
    "md:border-l md:border-t-0 md:pl-6 md:pt-0",
);

/* Cliente sin elegir. */
export const SESSION_EDITOR_CLIENT_EMPTY =
    "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4";
export const SESSION_EDITOR_CLIENT_TITLE = "text-base font-semibold text-foreground";
export const SESSION_EDITOR_CLIENT_BUTTON = "min-h-touch w-full sm:w-auto lg:min-h-0";

function atNoon(ymd: string): Date {
    return new Date(`${ymd}T12:00:00`);
}

function dayAndMonth(ymd: string): string {
    return atNoon(ymd).toLocaleDateString("es-ES", { day: "numeric", month: "short" }).replace(".", "");
}

/** «martes 29» */
export function formatDayTitle(ymd: string): string {
    return atNoon(ymd).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(",", "");
}

/** «del 21 al 31 dic» o «del 28 nov al 11 dic» */
export function formatBlockSpan(start: string, end: string): string {
    const sameMonth = start.slice(0, 7) === end.slice(0, 7);
    return `del ${sameMonth ? atNoon(start).getDate() : dayAndMonth(start)} al ${dayAndMonth(end)}`;
}

/** «Plan · Bloque del 21 al 31 dic · Semana 2 de 2» */
export function buildEditorContextLine(
    planName: string | null,
    rec: SessionDayRecommendations | null,
    sessionDate: string,
): string {
    const start = rec?.period_block_start_date;
    const end = rec?.period_block_end_date;
    if (!start || !end) return planName ?? "";
    const block = `${rec.period_block_name || "Bloque"} ${formatBlockSpan(start, end)}`;
    const week = formatSessionBlockWeekLabel({
        blockStartISO: start,
        blockEndISO: end,
        sessionDateISO: sessionDate,
    });
    return [planName, block, week].filter(Boolean).join(" · ");
}

/** «29 dic · 10:30 · Fuerza · 60 min» */
export function buildDataSummary(date: string, time: string, type: string, duration: string): string {
    const parts = [date ? dayAndMonth(date) : null, time || SESSION_EDITOR_COPY.noTime, type];
    if (duration) parts.push(`${duration} min`);
    return parts.filter(Boolean).join(" · ");
}

function weekAlertText(alert: VolumeWeekAlert | null): string | null {
    if (!alert) return null;
    if (alert.kind === "complete") return VOLUME_WEEK_ALERT_COMPLETE;
    return formatWeekAlertLastDay(formatSetVolume(alert.remaining ?? 0));
}

export function muscleTileTexts(muscle: SessionDayMuscleGoal): {
    value: string;
    statusText: string;
    note: string | null;
} {
    const done = formatSetVolume(muscle.doneSets);
    const note = [muscle.isOver ? SESSION_EDITOR_COPY.over : null, weekAlertText(muscle.weekAlert)]
        .filter(Boolean)
        .join(" · ");
    if (muscle.targetSets == null) return { value: done, statusText: `${done} series`, note: note || null };
    const target = formatSetVolume(muscle.targetSets);
    return { value: `${done}/${target}`, statusText: `${done} de ${target} series`, note: note || null };
}

/** «Core 2 · Bíceps 1,5 · Semana completa» */
export function extraMusclesLine(
    extras: readonly SessionDayExtraMuscle[],
    kind: SessionDayExtraMuscle["kind"],
): string {
    return extras
        .filter((muscle) => muscle.kind === kind)
        .map((muscle) => {
            const alert = weekAlertText(muscle.weekAlert);
            const text = `${muscle.name} ${formatSetVolume(muscle.sets)}`;
            return alert ? `${text} (${alert.toLowerCase()})` : text;
        })
        .join(" · ");
}

/** «codo y rodilla». Null sin lesiones activas. */
export function injuriesText(injuries: readonly InjuryWithDetails[]): string | null {
    if (injuries.length === 0) return null;
    const joints = injuries.map((injury) => (injury.joint_name_es || injury.joint_name || "").toLowerCase());
    const names = [...new Set(joints.filter(Boolean))];
    if (names.length === 0) return SESSION_EDITOR_COPY.injuriesUnknown;
    const last = names.pop();
    return names.length > 0 ? `${names.join(", ")} y ${last}` : `${last}`;
}

/** «Usar la del bloque: 5 y 5» cuando la carga no es la que marca el bloque; si no, null. */
export function blockLoadAction(
    volume: number,
    intensity: number,
    reference: SessionVolumeIntensityBlockReference | null,
): string | null {
    if (!reference || (reference.volume === volume && reference.intensity === intensity)) return null;
    return `Usar la del bloque: ${reference.volume} y ${reference.intensity}`;
}

/** De dónde sale la carga. Si no es la del bloque lo dice blockLoadAction. */
export function sessionLoadNote(input: {
    volume: number;
    intensity: number;
    isSaved: boolean;
    isTouched: boolean;
    reference: SessionVolumeIntensityBlockReference | null;
    source: SessionVolumeIntensityPrefillSource;
}): string | null {
    if (!input.isSaved) return SESSION_EDITOR_COPY.loadNotSaved;
    if (input.reference) {
        return blockLoadAction(input.volume, input.intensity, input.reference)
            ? null
            : SESSION_EDITOR_COPY.loadFromBlock;
    }
    return !input.isTouched && input.source === "profile" ? SESSION_EDITOR_COPY.loadFromProfile : null;
}
