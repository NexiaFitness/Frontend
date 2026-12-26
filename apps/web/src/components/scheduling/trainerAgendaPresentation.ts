/**
 * trainerAgendaPresentation.ts — Copy y clases de la agenda del entrenador.
 * Contexto: SchedulingPage, mes compacto, lista del día, próxima cita y disponibilidad.
 * Notas de mantenimiento: las Pages no inventan clases. El mes de escritorio es un mapa de altura fija;
 * caben dos chips y el resto del día se abre con «N más» o «N canceladas».
 * @author Frontend Team
 * @since 9.3.0
 */

import { cn } from "@/lib/utils";
import { NEXIA_PORTAL_GREETING_SUBTITLE } from "@/components/athlete/account/athleteSettingsPresentation";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    PLATFORM_PAGE_HEADER,
    PLATFORM_PAGE_SHELL,
    PLATFORM_PAGE_TITLE_H1,
    PLATFORM_PAGE_TITLE_WRAP,
    PLATFORM_SECTION_LABEL,
} from "@/components/ui/surface/platformPremiumPresentation";

export const TRAINER_AGENDA_PAGE = cn(PLATFORM_PAGE_SHELL, "relative space-y-5 pb-24 lg:space-y-6 lg:pb-12");

export const TRAINER_AGENDA_HEADER = PLATFORM_PAGE_HEADER;

export const TRAINER_AGENDA_TITLE_WRAP = PLATFORM_PAGE_TITLE_WRAP;

export const TRAINER_AGENDA_TITLE = PLATFORM_PAGE_TITLE_H1;

export const TRAINER_AGENDA_SUBTITLE = cn("mt-1", NEXIA_PORTAL_GREETING_SUBTITLE);

export const TRAINER_AGENDA_HEADER_CTA = "min-h-touch w-full sm:w-auto lg:min-h-0";

export const TRAINER_AGENDA_STACK = "space-y-5 lg:space-y-6";

export const TRAINER_AGENDA_DESKTOP_GRID = "grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)]";

export const TRAINER_AGENDA_SIDE = "space-y-5";

export const TRAINER_AGENDA_CARD = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative space-y-4 p-4 pt-5 sm:p-5 sm:pt-6",
);

export const TRAINER_AGENDA_MONTH_CARD = cn(TRAINER_AGENDA_CARD, "px-1 sm:px-5");

export const TRAINER_AGENDA_SECTION_LABEL = PLATFORM_SECTION_LABEL;

export const TRAINER_AGENDA_MONTH_NAV = "flex items-center justify-between gap-3";

export const TRAINER_AGENDA_MONTH_HEAD = "min-w-0 text-center";

export const TRAINER_AGENDA_MONTH_NAV_BTN = cn(
    "inline-flex size-11 shrink-0 items-center justify-center rounded-lg",
    "text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_MONTH_TITLE = "text-sm font-semibold capitalize text-foreground sm:text-base";

export const TRAINER_AGENDA_MONTH_META = "text-xs text-muted-foreground";

export const TRAINER_AGENDA_WEEKDAYS = "grid grid-cols-7 gap-0.5";

export const TRAINER_AGENDA_WEEKDAY =
    "py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground";

export const TRAINER_AGENDA_DAYS = "grid grid-cols-7 gap-0.5";

export const TRAINER_AGENDA_DAY = cn(
    "relative flex min-h-touch min-w-0 flex-col items-center justify-center rounded-lg text-sm font-medium",
    "text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_DAY_TODAY = "font-bold text-primary";

export const TRAINER_AGENDA_DAY_SELECTED = "bg-primary/15 text-primary ring-1 ring-inset ring-primary/50";

export const TRAINER_AGENDA_DAY_BUSY = "text-foreground";

export const TRAINER_AGENDA_DAY_DOT = "mt-0.5 size-1.5 rounded-full bg-primary";

export const TRAINER_AGENDA_DAY_DOT_CANCELLED = "mt-0.5 size-1.5 rounded-full bg-destructive/70";

export const TRAINER_AGENDA_DAY_BLANK = "min-h-touch";

export const TRAINER_AGENDA_DAY_HEADING = "text-base font-semibold text-foreground";

export const TRAINER_AGENDA_DAY_META = "text-sm text-muted-foreground";

export const TRAINER_AGENDA_LIST = "divide-y divide-border/70";

export const TRAINER_AGENDA_ROW = cn(
    "group flex min-h-touch w-full items-start gap-3 py-3 text-left",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_ROW_TIME = "w-[4.5rem] shrink-0";

export const TRAINER_AGENDA_ROW_HOUR = "block text-sm font-semibold tabular-nums text-foreground";

export const TRAINER_AGENDA_ROW_DAY = "text-xs text-muted-foreground";

export const TRAINER_AGENDA_ROW_BODY = "min-w-0 flex-1";

export const TRAINER_AGENDA_ROW_NAME = "block text-sm font-medium text-foreground";

export const TRAINER_AGENDA_ROW_META = "mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground";

export const TRAINER_AGENDA_STATUS_TAG = "rounded-full px-2 py-0.5 font-medium";

export const TRAINER_AGENDA_UPCOMING_DATE = "text-2xl font-bold tracking-tight text-foreground";

export const TRAINER_AGENDA_UPCOMING_TIME = "text-sm text-muted-foreground";

export const TRAINER_AGENDA_EMPTY_COPY = "text-sm text-muted-foreground";

export const TRAINER_AGENDA_SLOT = cn(
    "flex flex-col gap-3 rounded-lg border border-border/60 bg-surface/40 p-3",
    "sm:flex-row sm:items-center sm:justify-between",
);

export const TRAINER_AGENDA_SLOT_LIST = "space-y-3";

export const TRAINER_AGENDA_SLOT_DAY = "font-medium text-foreground";

export const TRAINER_AGENDA_SLOT_TIME = "ml-2 text-sm text-muted-foreground";

export const TRAINER_AGENDA_SLOT_DATE = "block text-xs text-muted-foreground";

export const TRAINER_AGENDA_SLOT_ACTIONS = "flex flex-wrap gap-2";

export const TRAINER_AGENDA_ERROR = "mt-3";

export const TRAINER_AGENDA_LOADING_STACK = "space-y-2";

export const TRAINER_AGENDA_SKELETON_LINE_WIDE = "w-40";

export const TRAINER_AGENDA_SKELETON_LINE_NARROW = "w-28";

export const TRAINER_AGENDA_SKELETON_DAY = "min-h-[8rem]";

export const TRAINER_AGENDA_SKELETON_MONTH = "min-h-[16rem]";

export const TRAINER_AGENDA_SKELETON_SIDE = "min-h-[10rem]";

export const TRAINER_AGENDA_UPCOMING_HEAD = "flex items-start justify-between gap-3";

export const TRAINER_AGENDA_UPCOMING_BUTTON = cn(TRAINER_AGENDA_CARD, "group w-full text-left");

export const TRAINER_AGENDA_FORM = "space-y-3 rounded-lg border border-border/60 bg-surface/40 p-3";

export const TRAINER_AGENDA_FORM_TIMES = "grid grid-cols-2 gap-2";

export const TRAINER_AGENDA_FORM_ACTIONS = "flex flex-wrap gap-2";

export const TRAINER_AGENDA_TOUCH = "min-h-touch lg:min-h-0";

export const TRAINER_AGENDA_WIDE = "min-h-touch w-full lg:min-h-0";

export const TRAINER_AGENDA_SHEET_FOOTER = "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end";

export const TRAINER_AGENDA_SHEET_FACTS = "divide-y divide-border/60";

export const TRAINER_AGENDA_SHEET_FACT = "flex items-baseline justify-between gap-4 py-3";

export const TRAINER_AGENDA_SHEET_LABEL = "text-sm text-muted-foreground";

export const TRAINER_AGENDA_SHEET_VALUE = "text-right text-sm font-medium text-foreground";

export const TRAINER_AGENDA_SHEET_LINK = "break-all text-right text-sm font-medium text-primary";

export const TRAINER_AGENDA_CALENDAR_SURFACE = "bg-transparent p-0 shadow-none";

export const TRAINER_AGENDA_SKELETON = "space-y-5";

export const TRAINER_AGENDA_ALERT = "space-y-3";

/** Altura fija: un día con 7 citas no puede estirar la semana. El detalle vive en el panel. */
export const TRAINER_AGENDA_DESKTOP_CELL = cn(
    "relative flex h-[8.25rem] min-w-0 flex-col gap-0.5 overflow-hidden bg-surface px-0.5 py-1.5",
    "transition-colors hover:bg-surface-2",
);

export const TRAINER_AGENDA_DESKTOP_CELL_SELECTED = "bg-primary/5 ring-1 ring-inset ring-primary/70";

export const TRAINER_AGENDA_DESKTOP_DAY = cn(
    "inline-flex size-7 shrink-0 items-center justify-center self-start rounded-full text-sm font-medium",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_DESKTOP_DAY_TODAY = "bg-primary font-bold text-primary-foreground";

export const TRAINER_AGENDA_DESKTOP_DAY_SELECTED = "font-semibold text-primary";

export const TRAINER_AGENDA_DESKTOP_DAY_BUSY = "text-foreground";

export const TRAINER_AGENDA_DESKTOP_DAY_IDLE = "text-muted-foreground";

export const TRAINER_AGENDA_DESKTOP_CHIPS = "flex min-h-0 min-w-0 flex-1 flex-col gap-0.5 overflow-visible px-0 py-0.5";

export const TRAINER_AGENDA_CHIP = cn(
    "block w-full min-w-0 rounded-md border px-1 py-0.5 text-left transition-colors",
    "hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_CHIP_HOUR = "block text-[11px] font-semibold tabular-nums leading-none";

export const TRAINER_AGENDA_CHIP_NAME = "mt-0.5 block truncate text-[11px] font-medium leading-none";

export const TRAINER_AGENDA_CHIP_CANCELLED = "opacity-80";

export const TRAINER_AGENDA_CHIP_MORE = cn(
    "flex min-h-[1.625rem] w-full min-w-0 items-center whitespace-nowrap rounded-md px-0 py-1 text-left text-[11px] font-medium leading-none text-primary",
    "hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const TRAINER_AGENDA_DESKTOP_CHIP_LIMIT = 2;

export const TRAINER_AGENDA_LEGEND = "mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground";

export const TRAINER_AGENDA_LEGEND_ITEM = "flex items-center gap-2";

export const TRAINER_AGENDA_LEGEND_SWATCH = "size-3 rounded-sm border";

export const TRAINER_AGENDA_COPY = {
    title: "Agenda",
    subtitle: "Tus citas, el día y tu disponibilidad",
    newAppointment: "Nueva cita",
    loading: "Cargando agenda",
    retry: "Reintentar",
    loadError: "No se ha podido leer la agenda.",
    profileError: "No se ha podido leer tu ficha de entrenador.",
    noProfile: "Para dar citas necesitas una ficha de entrenador en esta empresa.",
    upcoming: "Próxima cita",
    upcomingEmpty: "No tienes citas próximas",
    upcomingError: "No se ha podido leer tu próxima cita.",
    monthPrev: "Mes anterior",
    monthNext: "Mes siguiente",
    dayEmptyTitle: "Este día no tiene citas",
    dayEmptyBody: "Elige otro día o agenda una cita para esta fecha.",
    scheduleDay: "Agendar este día",
    availability: "Mi disponibilidad",
    availabilityEmpty: "Aún no has indicado a qué horas trabajas.",
    availabilityLoading: "Cargando tu disponibilidad...",
    addSlot: "Añadir horario",
    add: "Añadir",
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    remove: "Eliminar",
    close: "Cerrar",
    meetingLink: "Enlace",
    joinMeeting: "Abrir el enlace",
    repeats: "Se repite cada semana",
    day: "Día",
    from: "Desde",
    until: "Hasta",
    deleteSlotTitle: "Eliminar horario",
    deleteSlotBody: "Dejará de contar como hora disponible. Tus citas no cambian.",
    liveCount: (count: number) => (count === 1 ? "1 cita este mes" : `${count} citas este mes`),
    cancelledCount: (count: number) => (count === 1 ? "1 cancelada" : `${count} canceladas`),
    moreOnDay: (count: number) => (count === 1 ? "1 más" : `${count} más`),
    moreOnDayAria: (visible: string, dayLabel: string) => `${visible} el ${dayLabel}`,
    dayAppointments: (count: number) => (count === 1 ? "1 cita" : `${count} citas`),
} as const;

export const TRAINER_AGENDA_WEEKDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

export const TRAINER_AGENDA_MONTH_LABELS = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
] as const;

export function trainerAgendaMonthTitle(date: Date): string {
    return `${TRAINER_AGENDA_MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`;
}

export function trainerAgendaDayHeading(dayISO: string, todayISO: string): string {
    const date = new Date(`${dayISO}T00:00:00`);
    const label = date.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    return dayISO === todayISO ? `Hoy, ${label}` : label;
}

export function trainerAgendaDayLabel(dayISO: string): string {
    return new Date(`${dayISO}T00:00:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
}

export function trainerAgendaDayAria(dayISO: string, liveCount: number, cancelledCount = 0): string {
    const label = trainerAgendaDayLabel(dayISO);
    if (liveCount > 0 && cancelledCount > 0) {
        return `Ver el ${label}, ${TRAINER_AGENDA_COPY.dayAppointments(liveCount)}, ${TRAINER_AGENDA_COPY.cancelledCount(cancelledCount)}`;
    }
    if (liveCount > 0) return `Ver el ${label}, ${TRAINER_AGENDA_COPY.dayAppointments(liveCount)}`;
    if (cancelledCount > 0) return `Ver el ${label}, ${TRAINER_AGENDA_COPY.cancelledCount(cancelledCount)}`;
    return `Ver el ${label}`;
}

export function trainerAgendaMoreOnDayVisible(hiddenCount: number, hiddenLiveCount: number): string {
    if (hiddenLiveCount <= 0) return TRAINER_AGENDA_COPY.cancelledCount(hiddenCount);
    return TRAINER_AGENDA_COPY.moreOnDay(hiddenCount);
}

export function trainerAgendaMoreOnDayAria(dayISO: string, visible: string): string {
    return TRAINER_AGENDA_COPY.moreOnDayAria(visible, trainerAgendaDayLabel(dayISO));
}

/** La próxima cita se enseña cuando no es ya la del día elegido. */
export function trainerAgendaShowsUpcoming(upcomingDate: string | undefined, selectedDay: string): boolean {
    if (!upcomingDate) return true;
    return upcomingDate.slice(0, 10) !== selectedDay;
}

export function trainerAgendaMonthCells(year: number, month: number): (Date | null)[] {
    const firstDay = new Date(year, month, 1);
    let startWeekday = firstDay.getDay();
    if (startWeekday === 0) startWeekday = 7;
    const cells: (Date | null)[] = [];
    for (let i = 1; i < startWeekday; i++) cells.push(null);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
    return cells;
}
