/**
 * orgSupervisionList.ts — Filtro y orden de clientes y de equipo.
 * Contexto: F1-P5b. La API devuelve el listado entero y la página lo parte.
 * Quien requiere atención va delante cuando el usuario no ha elegido columna.
 * Notas de mantenimiento: «sin entrenador» mira el responsable, no el motivo.
 * «En pausa» mira el estado de servicio: quien está en pausa no entra en la cola.
 * @author Frontend Team
 * @since 2026-12-03
 */

import type { SupervisionQueueItem, SupervisionRosterRow, SupervisionTrainer, TransferPerson } from "@nexia/shared";
import type { OrgSort } from "./orgPortalRoster";
import { personLabel } from "./orgSupervisionCopy";

export type OrgClientView = "todos" | "atencion" | "sin-entrenador" | "en-pausa" | "sin-entrenar-14d";

const REASON_RANK: Record<string, number> = {
    NO_PRIMARY: 5,
    NO_UPCOMING_SESSIONS: 4,
    LOW_ADHERENCE: 3,
    FEEDBACK_UNREVIEWED: 2,
    LOW_RATING: 1,
};

export function queueByClient(queue: SupervisionQueueItem[]): Map<number, SupervisionQueueItem> {
    return new Map(queue.map((item) => [item.client_id, item]));
}

export function filterRoster(
    rows: SupervisionRosterRow[],
    queue: Map<number, SupervisionQueueItem>,
    query: string,
    view: OrgClientView,
    trainerId: string,
    gymId = "",
): SupervisionRosterRow[] {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
        if (view === "atencion" && !queue.has(row.client_id)) return false;
        if (view === "sin-entrenador" && row.trainer_id != null) return false;
        if (view === "en-pausa" && row.service_status !== "paused") return false;
        if (view === "sin-entrenar-14d" && !row.inactive_14d) return false;
        if (trainerId.length > 0 && String(row.trainer_id ?? "") !== trainerId) return false;
        if (gymId.length > 0 && String(row.home_gym_id ?? "") !== gymId) return false;
        if (needle.length === 0) return true;
        return `${row.nombre} ${row.apellidos}`.toLowerCase().includes(needle);
    });
}

export function orderRoster(
    rows: SupervisionRosterRow[],
    queue: Map<number, SupervisionQueueItem>,
    sort: OrgSort | null,
    read: (row: SupervisionRosterRow, columnId: string) => string | number,
): SupervisionRosterRow[] {
    if (sort != null) {
        const direction = sort.direction === "asc" ? 1 : -1;
        return [...rows].sort((left, right) => {
            const a = read(left, sort.columnId);
            const b = read(right, sort.columnId);
            if (typeof a === "number" && typeof b === "number") return (a - b) * direction;
            return String(a).localeCompare(String(b), "es") * direction;
        });
    }
    return [...rows].sort((left, right) => {
        const leftItem = queue.get(left.client_id);
        const rightItem = queue.get(right.client_id);
        const leftRank = leftItem == null ? 2 : leftItem.severity === "urgent" ? 0 : 1;
        const rightRank = rightItem == null ? 2 : rightItem.severity === "urgent" ? 0 : 1;
        if (leftRank !== rightRank) return leftRank - rightRank;
        const leftReason = leftItem == null ? 0 : REASON_RANK[leftItem.code] ?? 0;
        const rightReason = rightItem == null ? 0 : REASON_RANK[rightItem.code] ?? 0;
        if (leftReason !== rightReason) return rightReason - leftReason;
        return `${left.apellidos} ${left.nombre}`.localeCompare(`${right.apellidos} ${right.nombre}`, "es");
    });
}

export function filterTrainers(
    trainers: readonly SupervisionTrainer[],
    query: string,
): readonly SupervisionTrainer[] {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) return trainers;
    return trainers.filter((trainer) => `${trainer.nombre} ${trainer.apellidos}`.toLowerCase().includes(needle));
}

export function orderTrainersForHome(trainers: SupervisionTrainer[]): SupervisionTrainer[] {
    return [...trainers].sort((left, right) => {
        if (left.clients_without_next_session !== right.clients_without_next_session) {
            return right.clients_without_next_session - left.clients_without_next_session;
        }
        return `${left.apellidos} ${left.nombre}`.localeCompare(`${right.apellidos} ${right.nombre}`, "es");
    });
}

export function filterTeam(
    trainers: readonly SupervisionTrainer[],
    query: string,
    role: string,
    gymId: string,
): SupervisionTrainer[] {
    return filterTrainers(trainers, query).filter((trainer) => {
        if (role.length > 0 && trainer.role !== role) return false;
        if (gymId.length === 0) return true;
        const id = Number(gymId);
        return trainer.access_all_gyms || trainer.gym_ids.includes(id);
    });
}

/** Who does not coach arrives with no trainer id, so no screen can pick them. */
export function assignableTrainers(
    trainers: readonly SupervisionTrainer[],
): Array<SupervisionTrainer & { trainer_id: number }> {
    return trainers.filter(
        (trainer): trainer is SupervisionTrainer & { trainer_id: number } => trainer.trainer_id != null,
    );
}

/** Lo que el cambio de centro necesita saber de una fila. */
export function transferPersonOf(row: SupervisionRosterRow): TransferPerson {
    return {
        clientId: row.client_id,
        name: personLabel(row.nombre, row.apellidos),
        gymId: row.home_gym_id,
        trainerId: row.trainer_id,
        trainerName:
            row.trainer_id == null ? null : personLabel(row.trainer_nombre ?? "", row.trainer_apellidos ?? ""),
    };
}

export function teamRowKey(trainer: Pick<SupervisionTrainer, "user_id" | "trainer_id">): string {
    if (trainer.user_id != null) return `user-${trainer.user_id}`;
    if (trainer.trainer_id != null) return `trainer-${trainer.trainer_id}`;
    return "sin-id";
}

export function trainerOptions(rows: SupervisionRosterRow[]): { value: string; label: string }[] {
    const seen = new Map<number, string>();
    for (const row of rows) {
        if (row.trainer_id == null || seen.has(row.trainer_id)) continue;
        seen.set(row.trainer_id, `${row.trainer_nombre ?? ""} ${row.trainer_apellidos ?? ""}`.trim());
    }
    return [...seen.entries()]
        .sort((left, right) => left[1].localeCompare(right[1], "es"))
        .map(([id, label]) => ({ value: String(id), label }));
}

export function readClientView(value: string | null): OrgClientView {
    if (
        value === "atencion" ||
        value === "sin-entrenador" ||
        value === "en-pausa" ||
        value === "sin-entrenar-14d"
    ) {
        return value;
    }
    return "todos";
}
