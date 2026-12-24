/**
 * orgTrainerPresentation.ts — Cómo se ve y se nombra al entrenador en ficha, panel y ventanas.
 * Contexto: la empresa elige, cambia o quita a quien lleva un cliente desde tres sitios.
 * Notas de mantenimiento: organizationPortalPresentation.ts pasa de 400 líneas; lo nuevo del
 * entrenador va aquí. Los botones miden 44 px en todos los tamaños.
 * @author Frontend Team
 * @since 9.2.0
 */

import { actionTitle } from "@/components/clients/clientLeavePresentation";
import { cn } from "@/lib/utils";

export const ORG_TRAINER_LEGEND = "text-xs font-semibold uppercase tracking-[0.14em] text-primary";

export const ORG_TRAINER_INITIALS = cn(
    "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
    "bg-primary/15 text-sm font-semibold text-primary",
);

export const ORG_TRAINER_ACTION = "min-h-touch";

/** Con muchos entrenadores se desplaza la lista y no la ventana: las citas quedan a la vista. */
export const ORG_TRAINER_CHOICE_LIST =
    "-mx-1 -mb-1 flex max-h-[min(22rem,45dvh)] flex-col gap-2 overflow-y-auto overscroll-contain p-1 scrollbar-primary";

export const ORG_TRAINER_CHOICE = cn(
    "group relative flex min-h-[3.75rem] cursor-pointer items-center gap-3 rounded-xl border border-border/70 bg-surface/50 px-3.5 py-2",
    "motion-safe:transition-colors hover:border-primary/40",
    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/50",
);
export const ORG_TRAINER_CHOICE_ON = "border-primary bg-primary/10 hover:border-primary";
export const ORG_TRAINER_CHOICE_OFF = "cursor-not-allowed opacity-60 hover:border-border/70";
export const ORG_TRAINER_CHOICE_DOT =
    "size-[1.125rem] shrink-0 rounded-full border-2 border-muted-foreground/50 peer-checked:border-[5px] peer-checked:border-primary";

export const ORG_TRAINERS_READING = "Buscando entrenadores…";
export const ORG_TRAINERS_NOBODY =
    "No hay otro entrenador disponible. Invita a uno o dale acceso desde Equipo.";

export const ORG_TRAINER_NEW = "Nuevo entrenador";

export const ORG_RELEASE_ACTION = "Dejar sin entrenador";
export const ORG_RELEASE_FAILED = "No se pudo dejar sin entrenador.";

export function clientsGoToLabel(clients: number): string {
    return clients === 1 ? "Pasa a" : "Pasan a";
}

export function trainerInitials(name: string): string {
    const [first = "", second = ""] = name.trim().split(/\s+/);
    return `${first.charAt(0)}${second.charAt(0)}`.toLocaleUpperCase("es");
}

export function responsibleTitle(mode: "Asignar" | "Reasignar", clientName: string): string {
    return actionTitle(mode === "Asignar" ? "Asignar entrenador" : mode, clientName);
}

export function currentTrainerLabel(trainerName: string | null): string {
    return trainerName == null ? "Ahora no tiene entrenador" : `Entrenador actual: ${trainerName}`;
}

export function trainerLeadsLabel(clientFirstName: string): string {
    return `Lleva a ${clientFirstName} ahora`;
}

export function releaseTitle(clientName: string): string {
    return `Dejar a ${clientName} sin entrenador`;
}

export function releaseBody(trainerName: string): string {
    return `Deja de salir en la lista de ${trainerName}. Sigue en la empresa, pero nadie puede editar su plan hasta que le asignes a alguien.`;
}

export function releasedLabel(clientName: string): string {
    return `${clientName} se queda sin entrenador.`;
}
