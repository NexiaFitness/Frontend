/**
 * responsibleSeat.ts — Quién puede ser el responsable de un cliente.
 * Contexto: F1-P4. La sede del cliente manda. Con un solo centro, quien
 * no tiene lista también cubre ese centro. Sin sede, no se filtra.
 * Notas de mantenimiento: la misma regla está en covers_client_gym.
 * @author Frontend Team
 * @since 2026-12-04
 */

export interface ResponsibleSeat {
    trainerId: number;
    label: string;
    accessAllGyms: boolean;
    gymIds: readonly number[];
}

export const RESPONSIBLE_ALREADY = "Ya es el responsable.";
export const RESPONSIBLE_OTHER_SITE = "No tiene acceso a la sede de este cliente.";

export function coversClientGym(
    seat: Pick<ResponsibleSeat, "accessAllGyms" | "gymIds">,
    homeGymId: number | null,
    soleGymId: number | null,
): boolean {
    if (homeGymId == null || seat.accessAllGyms) return true;
    if (seat.gymIds.includes(homeGymId)) return true;
    return soleGymId != null && homeGymId === soleGymId && seat.gymIds.length === 0;
}

export function responsibleAction(hasTrainer: boolean): "Asignar" | "Reasignar" {
    return hasTrainer ? "Reasignar" : "Asignar";
}

export function responsibleChoices(
    seats: readonly ResponsibleSeat[],
    homeGymId: number | null,
    currentTrainerId: number | null,
    soleGymId: number | null,
): { options: { value: number; label: string }[]; unavailable: Map<number, string> } {
    const unavailable = new Map<number, string>();
    const options = seats.map((seat) => {
        if (seat.trainerId === currentTrainerId) {
            unavailable.set(seat.trainerId, RESPONSIBLE_ALREADY);
        } else if (!coversClientGym(seat, homeGymId, soleGymId)) {
            unavailable.set(seat.trainerId, RESPONSIBLE_OTHER_SITE);
        }
        return { value: seat.trainerId, label: seat.label };
    });
    return { options, unavailable };
}

export function parseResponsibleSaved(data: unknown): { detail: string } | null {
    if (typeof data !== "object" || data === null || !("detail" in data)) return null;
    const detail = (data as { detail: unknown }).detail;
    if (typeof detail !== "string" || detail.length === 0) return null;
    return { detail };
}
