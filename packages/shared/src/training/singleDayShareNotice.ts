/**
 * singleDayShareNotice.ts — Frase del resumen del bloque cuando un músculo solo sale un día.
 *
 * Contexto: el servidor dice qué semana y qué músculos (POST day-share-warnings). Aquí solo
 * se escribe. No bloquea guardar.
 *
 * @author Frontend Team
 * @since 14.0.0
 */

import { joinEs } from "../utils/text/joinEs";

export interface SingleDayShareMuscle {
    name_es: string;
    sets: number;
}

export interface SingleDayShareWeek {
    week_ordinal: number;
    muscles: SingleDayShareMuscle[];
}

function namesOf(muscles: readonly SingleDayShareMuscle[]): string {
    if (muscles.length <= 3) return joinEs(muscles.map((muscle) => muscle.name_es));
    const shown = muscles.slice(0, 3).map((muscle) => muscle.name_es);
    const rest = muscles.length - 3;
    return `${shown.join(", ")} y ${rest} músculos más`;
}

function sentence(muscles: readonly SingleDayShareMuscle[]): string {
    const names = namesOf(muscles);
    const sets = muscles[0]?.sets ?? 0;
    const sameSets = muscles.every((muscle) => muscle.sets === sets);
    if (muscles.length === 1) {
        return `${names} solo sale un día. Serían ${sets} series en una sesión. Puedes repartirlas en otro día.`;
    }
    if (sameSets) {
        return `${names} solo salen un día. Serían ${sets} series de cada uno en una sesión. Puedes repartirlas en otro día.`;
    }
    const parts = muscles.map((muscle) => `${muscle.name_es} ${muscle.sets}`);
    return `${names} solo salen un día. Serían ${joinEs(parts)} series en una sesión. Puedes repartirlas en otro día.`;
}

function sameMuscles(left: readonly SingleDayShareMuscle[], right: readonly SingleDayShareMuscle[]): boolean {
    if (left.length !== right.length) return false;
    return left.every(
        (muscle, index) =>
            muscle.name_es === right[index].name_es && muscle.sets === right[index].sets,
    );
}

/**
 * Una frase si el aviso es igual en todas las semanas del bloque.
 * Si no pasa en todas, o no es el mismo, dice de qué semana habla.
 */
export function formatSingleDayShareNotice(
    weeks: readonly SingleDayShareWeek[],
    weekCount: number,
): string | null {
    const warned = weeks.filter((week) => week.muscles.length > 0);
    if (warned.length === 0) return null;
    const [first, ...rest] = warned;
    const sameInEveryWeek =
        warned.length === weekCount &&
        rest.every((week) => sameMuscles(week.muscles, first.muscles));
    if (sameInEveryWeek) return sentence(first.muscles);
    return warned
        .map((week) => `En la semana ${week.week_ordinal}: ${sentence(week.muscles)}`)
        .join(" ");
}
