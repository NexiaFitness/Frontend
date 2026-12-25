/**
 * clientHeaderModel.ts — Textos de identidad y preferencias de la cabecera de ficha.
 * Contexto: ClientHeader pinta; aquí se arma la línea meta y la rejilla de preferencias.
 * Bajo lg la meta es corta (edad, peso, altura); IMC y alta pasan a Preferencias para no perder el dato.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { Client } from "@nexia/shared/types/client";
import {
    TRAINING_DAY_LABELS,
    labelClientExperience,
    labelSessionDuration,
    labelTrainingGoal,
    type TrainingDayValue,
} from "@nexia/shared";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";
import {
    CLIENT_HEADER_ENROLLMENT_ACTIVE_PREFIX,
    CLIENT_HEADER_ENROLLMENT_DATE_PREFIX,
} from "./clientHeaderPresentation";

const EMPTY_PREF_VALUES = new Set([
    "",
    "—",
    "No definido",
    "No especificada",
    "No especificado",
]);

export function clientHeaderAge(client: Client): number | null {
    if (client.edad != null) return client.edad;
    if (!client.birthdate) return null;
    try {
        const birth = new Date(client.birthdate);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    } catch {
        return null;
    }
}

export function clientHeaderJoinedDate(fechaAlta: string): string {
    const date = new Date(fechaAlta);
    return date.toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export function clientHeaderEnrollmentPrefix(serviceStatus: ServiceStatus | undefined): string {
    return serviceStatus === "left" || serviceStatus === "paused"
        ? CLIENT_HEADER_ENROLLMENT_DATE_PREFIX
        : CLIENT_HEADER_ENROLLMENT_ACTIVE_PREFIX;
}

export function clientHeaderMetaLine(
    client: Client,
    serviceStatus: ServiceStatus | undefined,
    compact: boolean,
): string {
    const age = clientHeaderAge(client);
    const parts = [
        age != null && `${age} años`,
        client.peso != null && `${client.peso} kg`,
        client.altura != null && `${client.altura} cm`,
    ];
    if (!compact) {
        parts.push(
            client.imc != null && `IMC ${client.imc.toFixed(1)}`,
            `${clientHeaderEnrollmentPrefix(serviceStatus)} ${clientHeaderJoinedDate(client.fecha_alta)}`,
        );
    }
    return parts.filter(Boolean).join(" · ");
}

function formatTrainingDays(days?: string[] | null): string {
    if (!days || days.length === 0) return "—";
    return days.map((d) => TRAINING_DAY_LABELS[d as TrainingDayValue] ?? d).join(", ");
}

export function clientHeaderPreferences(
    client: Client,
    serviceStatus: ServiceStatus | undefined,
    compact: boolean,
): Array<{ label: string; value: string }> {
    const rows = [
        { label: "Objetivo", value: labelTrainingGoal(client.objetivo_entrenamiento) },
        { label: "Nivel de experiencia", value: labelClientExperience(client.experiencia) },
        { label: "Duración sesiones", value: labelSessionDuration(client.session_duration) },
        { label: "Días de entreno", value: formatTrainingDays(client.training_days) },
    ];
    if (compact) {
        if (client.imc != null) {
            rows.push({ label: "IMC", value: client.imc.toFixed(1) });
        }
        rows.push({
            label: clientHeaderEnrollmentPrefix(serviceStatus),
            value: clientHeaderJoinedDate(client.fecha_alta),
        });
    }
    return rows.filter((pref) => !EMPTY_PREF_VALUES.has(pref.value.trim()));
}

/** Resumen de la fila Preferencias en Resumen móvil: objetivo y días, si existen. */
export function clientHeaderPreferenceSummary(
    preferences: Array<{ label: string; value: string }>,
): string {
    const goal = preferences.find((pref) => pref.label === "Objetivo")?.value;
    const days = preferences.find((pref) => pref.label === "Días de entreno")?.value;
    return [goal, days].filter(Boolean).join(" · ");
}
