/**
 * joinEs.ts — Une una lista en español: «A», «A y B», «A, B y C».
 * Contexto: única forma de escribir una enumeración en la interfaz; no se concatena « y » a mano.
 * Notas de mantenimiento: «y» pasa a «e» ante el sonido /i/ («e Hipertrofia»), no ante diptongo
 * («y hielo», «y iones»).
 * @author Frontend Team
 * @since 14.1.0
 */

const STARTS_WITH_I_SOUND = /^h?[ií](?![aeoáéó])/i;

export function joinEs(items: readonly string[]): string {
    if (items.length < 2) return items.join("");
    const last = items[items.length - 1];
    const and = STARTS_WITH_I_SOUND.test(last) ? "e" : "y";
    return `${items.slice(0, -1).join(", ")} ${and} ${last}`;
}
