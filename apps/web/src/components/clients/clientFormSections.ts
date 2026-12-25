/**
 * clientFormSections.ts — Qué error pertenece a cada bloque del formulario de cliente.
 * Contexto: al guardar en móvil se abren las secciones plegadas que tienen fallo.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { ClientFormErrors } from "@nexia/shared/types/client";

export type ClientFormSectionId = "personal" | "metrics" | "training" | "health";

const PERSONAL_KEYS: (keyof ClientFormErrors)[] = [
    "nombre",
    "apellidos",
    "mail",
    "confirmEmail",
    "telefono",
    "sexo",
    "edad",
    "birthdate",
    "id_passport",
];

const TRAINING_KEYS: (keyof ClientFormErrors)[] = [
    "objetivo_entrenamiento",
    "fecha_definicion_objetivo",
    "descripcion_objetivos",
    "experiencia",
    "frecuencia_semanal",
    "objective",
    "session_duration",
    "exact_training_frequency",
    "training_days",
];

const HEALTH_KEYS: (keyof ClientFormErrors)[] = [
    "lesiones_relevantes",
    "observaciones",
    "notes_1",
    "notes_2",
    "notes_3",
];

function countKeys(errors: ClientFormErrors, keys: (keyof ClientFormErrors)[]): number {
    return keys.filter((key) => Boolean(errors[key])).length;
}

export function clientFormSectionErrorCount(
    errors: ClientFormErrors,
    section: ClientFormSectionId,
): number {
    if (section === "personal") return countKeys(errors, PERSONAL_KEYS);
    if (section === "training") return countKeys(errors, TRAINING_KEYS);
    if (section === "health") return countKeys(errors, HEALTH_KEYS);
    const known = new Set([...PERSONAL_KEYS, ...TRAINING_KEYS, ...HEALTH_KEYS]);
    return (Object.keys(errors) as (keyof ClientFormErrors)[]).filter(
        (key) => !known.has(key) && Boolean(errors[key]),
    ).length;
}
