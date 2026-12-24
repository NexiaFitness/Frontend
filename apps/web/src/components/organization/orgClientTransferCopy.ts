/**
 * orgClientTransferCopy.ts — Textos del cambio de centro.
 * Contexto: con un cliente se habla de él; con varios, de grupos con su número y sus nombres.
 * Notas de mantenimiento: los textos de las citas que pasan están en appointmentHandoverCopy.ts.
 * @author Frontend Team
 * @since 9.1.0
 */

import type { TransferPerson, TransferPlan } from "@nexia/shared";
import { actionTitle } from "@/components/clients/clientLeavePresentation";

export const ORG_TRANSFER_TITLE = "Cambiar de centro";
export const ORG_TRANSFER_GYM = "Nuevo centro";
export const ORG_TRANSFER_GYM_PICK = "Elige centro";
export const ORG_TRANSFER_TRAINER = "Nuevo entrenador";
export const ORG_TRANSFER_TRAINER_PICK = "Elige entrenador";
export const ORG_TRANSFER_UNCHANGED = "Sus planes y sesiones no cambian.";
export const ORG_TRANSFER_FAILED = "No se pudo cambiar de centro.";
export const ORG_TRANSFER_SEATS_FAILED = "No se pudieron leer los entrenadores. Cierra y vuelve a abrir.";
export const ORG_TRANSFER_LOADING = "Buscando quién trabaja en ese centro";
export const ORG_PICK_CANCEL = "Cancelar";

export const ORG_REACTIVATE_FAILED = "No se pudo volver a dar de alta.";
export const ORG_REACTIVATE_CHOOSE = "Su centro o su entrenador ya no están disponibles. Elige dónde vuelve.";
export const ORG_REACTIVATE_ASK =
    "Su centro o su entrenador ya no están disponibles. Pide a un encargado que lo vuelva a dar de alta.";

const PREVIOUS_TRAINER = "Su entrenador anterior";
const NAMES_SHOWN = 3;
const joiner = new Intl.ListFormat("es", { style: "long", type: "conjunction" });

export interface TransferGroup {
    title: string;
    lines: string[];
}

/** Hasta cuatro nombres enteros: «y 1 más» ocupa lo mismo que el nombre. */
export function namesLabel(names: readonly string[]): string {
    if (names.length <= NAMES_SHOWN + 1) return joiner.format(names);
    return joiner.format([...names.slice(0, NAMES_SHOWN), `${names.length - NAMES_SHOWN} más`]);
}

function namesOf(people: readonly TransferPerson[]): string {
    return namesLabel(people.map((person) => person.name));
}

export function transferTitle(action: string, people: readonly TransferPerson[]): string {
    return actionTitle(action, people.length === 1 ? people[0].name : `${people.length} clientes`);
}

/** Nada si salen de centros distintos o el suyo ya no existe. */
export function originLabel(originName: string | null, comesBack: boolean): string | undefined {
    if (originName == null) return undefined;
    return `${comesBack ? "Centro anterior" : "Centro actual"}: ${originName}`;
}

function whyLabel(people: readonly TransferPerson[], gymName: string): string {
    const trainers = [...new Set(people.map((person) => person.trainerName ?? PREVIOUS_TRAINER))];
    return `${namesLabel(trainers)} no ${trainers.length === 1 ? "trabaja" : "trabajan"} en ${gymName}.`;
}

export function needTrainerGroup(plan: TransferPlan, gymName: string): TransferGroup | null {
    const people = plan.needTrainer;
    if (people.length === 0) return null;
    const why = whyLabel(people, gymName);
    const alone = people.length + plan.keep.length + plan.alone.length + plan.already.length === 1;
    if (alone) return { title: "Necesita otro entrenador", lines: [why] };
    return { title: `Necesitan otro entrenador (${people.length})`, lines: [`${namesOf(people)}. ${why}`] };
}

export function sameGroup(plan: TransferPlan, gymName: string): TransferGroup | null {
    const count = plan.keep.length + plan.alone.length + plan.already.length;
    if (count === 0) return null;
    if (count === 1 && plan.needTrainer.length === 0) {
        const [kept] = plan.keep;
        if (kept != null) return { title: "Entrenador", lines: [`Sigue con ${kept.trainerName ?? "el mismo"}.`] };
        if (plan.alone.length === 1) return { title: "Entrenador", lines: ["Sigue sin entrenador."] };
    }
    const lines: string[] = [];
    if (plan.keep.length > 0) lines.push(`${namesOf(plan.keep)}, con su entrenador.`);
    if (plan.alone.length > 0) lines.push(`${namesOf(plan.alone)}, sin entrenador.`);
    if (plan.already.length > 0) lines.push(`${namesOf(plan.already)}, ya en ${gymName}.`);
    return { title: `Siguen igual (${count})`, lines };
}

export function nobodyWorksThere(gymName: string): string {
    return `Ningún entrenador trabaja en ${gymName}. Elige otro centro o da acceso a uno desde Equipo.`;
}

/** `onlyName`: si se movía a una sola persona, se la nombra. */
export function movedLabel(count: number, gymName: string, onlyName: string | null): string {
    if (onlyName != null) return `${onlyName} ahora está en ${gymName}.`;
    return count === 1 ? `1 cliente ahora en ${gymName}.` : `${count} clientes ahora en ${gymName}.`;
}

export function reactivatedLabel(name: string): string {
    return `${name} vuelve a estar de alta.`;
}

export function pickedLabel(count: number): string {
    if (count === 0) return "Elige a quién cambiar de centro";
    return count === 1 ? "1 elegido" : `${count} elegidos`;
}

export function pickAllLabel(count: number): string {
    return `Elegir los ${count}`;
}

export function moveAllLabel(count: number): string {
    return count === 1 ? ORG_TRANSFER_TITLE : `Cambiar de centro a los ${count}`;
}
