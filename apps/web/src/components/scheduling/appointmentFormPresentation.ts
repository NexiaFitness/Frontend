/**
 * appointmentFormPresentation.ts — Clases y textos del formulario de cita.
 * Contexto: Nueva y Editar cita comparten formulario. Aprobado por Nelson el 23-12-2026.
 * Notas de mantenimiento: las tarjetas no recortan (`overflow-visible`) y la que tiene el foco sube,
 * para que la lista de horas no quede cortada ni debajo de la siguiente. El pie solo lleva botones
 * (05_ACTION_HIERARCHY §5): el resumen va en su tarjeta, y solo en escritorio.
 * @author Frontend Team
 * @since 9.2.0
 */

import { cn } from "@/lib/utils";
import { PLATFORM_DASHBOARD_FOOTER_ROW, PLATFORM_FORM_SECTION_TITLE } from "@/components/ui/forms/platformFormPresentation";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    PLATFORM_LOADING_ROW,
    PLATFORM_PAGE_WITH_FIXED_FOOTER,
} from "@/components/ui/surface/platformPremiumPresentation";
import {
    SCHEDULED_SESSION_TYPE,
    SESSION_LOCATION,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type AppointmentDraft,
} from "@nexia/shared/types/scheduling";
import { scheduledSessionDay } from "./scheduledSessionPresentation";

export const APPOINTMENT_PAGE = PLATFORM_PAGE_WITH_FIXED_FOOTER;
export const APPOINTMENT_LAYOUT = "grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-5";
export const APPOINTMENT_SECTIONS = "grid min-w-0 gap-4 lg:gap-5";
export const APPOINTMENT_CARD = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "min-w-0 space-y-4 overflow-visible p-4 focus-within:z-10 sm:p-5",
);
export const APPOINTMENT_SUMMARY = cn(APPOINTMENT_CARD, "hidden lg:sticky lg:top-4 lg:block");
export const APPOINTMENT_CARD_TITLE = PLATFORM_FORM_SECTION_TITLE;
export const APPOINTMENT_LOADING = PLATFORM_LOADING_ROW;
export const APPOINTMENT_LOADING_CARD = "min-h-[12rem] w-full";
export const APPOINTMENT_FOOTER = PLATFORM_DASHBOARD_FOOTER_ROW;

export const APPOINTMENT_CLIENT_ROW = "flex flex-wrap items-center gap-3";
export const APPOINTMENT_CLIENT_TEXT = "min-w-0 flex-1";
export const APPOINTMENT_CLIENT_NAME = "break-words text-base font-semibold text-foreground";
export const APPOINTMENT_CLIENT_EMPTY = cn(
    "flex flex-col gap-3 rounded-lg border border-dashed border-primary/30 bg-primary/5 p-3",
    "sm:flex-row sm:items-center",
);
export const APPOINTMENT_CLIENT_EMPTY_MARK = cn(
    "flex size-10 shrink-0 items-center justify-center rounded-full",
    "bg-primary/15 text-sm font-bold text-primary",
);
export const APPOINTMENT_CLIENT_PLACEHOLDER = cn(
    "flex size-9 shrink-0 items-center justify-center rounded-full",
    "bg-muted text-xs font-bold text-muted-foreground",
);
export const APPOINTMENT_TOUCH_BUTTON = "min-h-touch sm:min-h-0";
export const APPOINTMENT_WIDE_BUTTON = "min-h-touch w-full sm:min-h-0 sm:w-auto";

export const APPOINTMENT_MUTED = "text-sm text-muted-foreground";
export const APPOINTMENT_ERROR = "text-sm text-destructive";
export const APPOINTMENT_FREE = "text-sm font-medium text-success";
export const APPOINTMENT_TAKEN = "text-sm font-medium text-warning";
export const APPOINTMENT_GROUP = "space-y-1.5";
export const APPOINTMENT_GRID_2 = "grid gap-4 sm:grid-cols-2";
export const APPOINTMENT_DURATIONS = "grid grid-cols-5 gap-2 sm:max-w-md";
export const APPOINTMENT_HOURS = "grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-8";
export const APPOINTMENT_OTHER = "max-w-xs";
/** Los controles miden 36 px; en el móvil se tocan a 44. */
export const APPOINTMENT_TOUCH_CONTROL = "[&_button]:min-h-touch sm:[&_button]:min-h-0";
export const APPOINTMENT_TIME_PICKER = cn(APPOINTMENT_OTHER, APPOINTMENT_TOUCH_CONTROL);
export const APPOINTMENT_TOUCH_INPUT = "min-h-touch sm:min-h-0";

export const APPOINTMENT_STATUS_NOTES = "space-y-1";
export const APPOINTMENT_STATUS_ROW = "flex flex-wrap items-center gap-2";
export const APPOINTMENT_STATUS_TAG = "rounded-full px-2.5 py-0.5 text-xs font-medium";
export const APPOINTMENT_STATUS_ACTIONS = "flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center";

export const APPOINTMENT_SUMMARY_HOUR = "text-xl font-bold tabular-nums text-foreground";

export function appointmentChoiceClass(isChosen: boolean): string {
    return cn(
        "min-h-touch min-w-0 px-1 tabular-nums sm:min-h-0",
        isChosen
            ? "border-primary/60 bg-primary/15 text-primary hover:bg-primary/20 hover:text-primary"
            : "border-border/80 bg-surface/60 text-foreground hover:border-primary/30 hover:bg-primary/10 hover:text-primary",
    );
}

export const APPOINTMENT_DURATION_CHOICES = [30, 45, 60, 90] as const;

interface Option {
    value: string;
    label: string;
}

/** Lo guardado con un valor que ya no se ofrece se enseña igual: abrir la cita no lo borra. */
function withSaved(options: Option[], saved: string, label: (value: string) => string): Option[] {
    return saved && !options.some(({ value }) => value === saved) ? [...options, { value: saved, label: label(saved) }] : options;
}

export function appointmentTypeOptions(saved: string): Option[] {
    const options = Object.values(SCHEDULED_SESSION_TYPE).map((value) => ({
        value,
        label: scheduledSessionTypeLabel(value),
    }));
    return withSaved(options, saved, scheduledSessionTypeLabel);
}

export function appointmentLocationOptions(saved: string | null): Option[] {
    const options = Object.values(SESSION_LOCATION).map((value) => ({ value, label: sessionLocationLabel(value) }));
    return [{ value: "", label: "Sin indicar" }, ...withSaved(options, saved ?? "", sessionLocationLabel)];
}

/** «miércoles, 20 de enero». */
export function appointmentDay(date: string): string {
    return scheduledSessionDay({ scheduled_date: date }, { weekday: "long", day: "numeric", month: "long" });
}

export function appointmentFreeText({ date, startTime }: AppointmentDraft, endTime: string | null): string {
    return `${APPOINTMENT_COPY.free} el ${appointmentDay(date)}, de ${startTime} a ${endTime}.`;
}

export function appointmentNotYetText({ date, startTime }: AppointmentDraft): string {
    return `Podrás completarla cuando llegue su hora: ${appointmentDay(date)}, a las ${startTime}.`;
}

export const APPOINTMENT_COPY = {
    created: "Cita creada.",
    saved: "Cita guardada.",
    alsoSaved: "También se han guardado tus cambios.",
    savesChanges: "Al cambiar el estado se guarda también lo que has cambiado.",
    cancelAsk: "Deja libre su hora en la agenda. Podrás volver a agendarla desde aquí.",
    cancelKeeps: "Lo que has cambiado no se guarda, pero sigue en la pantalla.",
    doneAhead: "Está completada y esa hora aún no ha llegado. Elige otra o vuelve a dejarla agendada.",
    who: "Con quién",
    when: "Cuándo",
    details: "Detalles",
    status: "Estado",
    summary: "Resumen",
    chooseClient: "Elegir cliente",
    changeClient: "Cambiar",
    clientEmptyTitle: "Elige a quién es la cita",
    clientEmptyHint: "Sin cliente no se puede crear.",
    clientMissing: "Elige un cliente.",
    noClient: "Sin cliente",
    clientSearch: "Nombre, apellidos o correo",
    clientSearching: "Buscando...",
    clientNone: "No llevas clientes en esta empresa",
    clientNoMatch: "Nadie coincide con la búsqueda",
    clientMore: "Hay más clientes. Escribe un nombre para encontrarlos.",
    clientFixed: "El cliente de una cita no se cambia.",
    hoursLoading: "Buscando tus horas libres...",
    otherAgenda: "Es la agenda de otro entrenador. Al guardar se comprueba si tiene la hora libre.",
    takenAction: "Esa hora está ocupada. Elige otra para poder agendarla.",
    checking: "Comprobando si estás libre...",
    free: "Estás libre",
    taken: "Esa hora está ocupada",
    checkFailed: "No se ha podido comprobar si estás libre.",
    noHour: "Sin hora",
    noProfile: "Para dar citas necesitas una ficha de entrenador en esta empresa.",
    notFound: "No encontramos esta cita.",
} as const;
