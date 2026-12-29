/**
 * movementPatternDisplay.ts — Nombre de un patrón de movimiento, como se enseña.
 * Contexto: el catálogo guarda unos nombres en minúscula («sentadilla») y otros en mayúscula
 * («Extensión de rodilla (aislada)»). En pantalla todos empiezan por mayúscula.
 * Notas de mantenimiento: no leer `name_es` a mano en un componente. El dato guardado no cambia.
 * @author Frontend Team
 * @since 14.1.0
 */

import { sentenceCaseLabel } from "../utils/text/searchText";

export interface MovementPatternNameRef {
    name_es?: string | null;
    name_en?: string | null;
    sub_pattern?: string | null;
}

/** «Sentadilla», o «Sentadilla — goblet» si lleva subpatrón. */
export function movementPatternName(pattern: MovementPatternNameRef): string {
    const name = sentenceCaseLabel(pattern.name_es?.trim() || pattern.name_en || "");
    return pattern.sub_pattern ? `${name} — ${pattern.sub_pattern}` : name;
}

/** Varios nombres sueltos, como los manda la validación: «Sentadilla, Extensión de rodilla (aislada)». */
export function movementPatternNames(names: readonly string[], separator = ", "): string {
    return names.map(sentenceCaseLabel).join(separator);
}
