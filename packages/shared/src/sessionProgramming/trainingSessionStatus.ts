/**
 * trainingSessionStatus.ts — Estado de una sesión tal como lo lee el entrenador.
 *
 * Contexto: una sesión puede seguir «planned» en la base y tener ya series del
 * atleta. Decir «Planificada» y no dejar editarla se contradice: es «Empezada».
 * La señal es la misma que cierra la edición (isSessionPrescriptionLocked).
 * Única fuente de estos nombres en toda la app del entrenador.
 *
 * @author Frontend Team
 * @since v10.4.2
 */

import { isSessionPrescriptionLocked, type SessionPrescriptionLockInput } from "./sessionPrescriptionLock";

export type TrainingSessionDisplayStatus =
    | "planned"
    | "started"
    | "completed"
    | "skipped"
    | "modified"
    | "cancelled"
    | "archived";

const LABELS: Record<TrainingSessionDisplayStatus, string> = {
    planned: "Planificada",
    started: "Empezada",
    completed: "Completada",
    skipped: "Saltada",
    modified: "Modificada",
    cancelled: "Cancelada",
    archived: "Archivada",
};

const CLOSED: ReadonlySet<string> = new Set(["completed", "skipped", "cancelled", "archived"]);

export function resolveTrainingSessionStatus(
    session: SessionPrescriptionLockInput,
): TrainingSessionDisplayStatus {
    const raw = (session.status ?? "").trim().toLowerCase();
    if (raw === "finished") return "completed";
    if (CLOSED.has(raw)) return raw as TrainingSessionDisplayStatus;
    if (isSessionPrescriptionLocked(session)) return "started";
    return raw === "modified" ? "modified" : "planned";
}

export function trainingSessionStatusLabel(session: SessionPrescriptionLockInput): string {
    return LABELS[resolveTrainingSessionStatus(session)];
}
