/**
 * clientTransfer.ts — Quién cambia de entrenador cuando un cliente cambia de centro.
 * Contexto: quien ya cubre el centro nuevo conserva a su cliente. Los demás necesitan otro
 * entrenador en el mismo paso. Quien no tenía, sigue sin tener.
 * Notas de mantenimiento: es la regla de TrainerFit (client_placement.py); el servidor la repite.
 * @author Frontend Team
 * @since 9.1.0
 */

import { coversClientGym, type ResponsibleSeat } from "./responsibleSeat";

export interface TransferPerson {
    clientId: number;
    name: string;
    gymId: number | null;
    trainerId: number | null;
    trainerName: string | null;
}

export interface TransferPlan {
    /** Ya están en el centro elegido. No se mueven. */
    already: TransferPerson[];
    /** Su entrenador no cubre el centro o ya no entrena aquí. */
    needTrainer: TransferPerson[];
    /** Conservan a su entrenador. */
    keep: TransferPerson[];
    /** No tenían y siguen sin tener. */
    alone: TransferPerson[];
    /** Quién puede llevar a los que se quedan sin entrenador. */
    trainers: ResponsibleSeat[];
}

export function planTransfer(
    people: readonly TransferPerson[],
    seats: readonly ResponsibleSeat[],
    gymId: number,
    soleGymId: number | null,
    /** Al reactivar no hay «ya está»: aunque el centro sea el suyo, se guarda. */
    keepsHome = false,
): TransferPlan {
    const plan: TransferPlan = {
        already: [],
        needTrainer: [],
        keep: [],
        alone: [],
        trainers: seats.filter((seat) => coversClientGym(seat, gymId, soleGymId)),
    };
    const able = new Set(plan.trainers.map((seat) => seat.trainerId));
    for (const person of people) {
        if (!keepsHome && person.gymId === gymId) plan.already.push(person);
        else if (person.trainerId == null) plan.alone.push(person);
        else if (able.has(person.trainerId)) plan.keep.push(person);
        else plan.needTrainer.push(person);
    }
    return plan;
}
