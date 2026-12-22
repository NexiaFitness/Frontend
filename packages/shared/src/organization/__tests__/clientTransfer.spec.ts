/**
 * clientTransfer.spec.ts — Reparto de clientes al cambiar de centro.
 */

import { describe, expect, it } from "vitest";
import { planTransfer, type TransferPerson } from "../clientTransfer";
import type { ResponsibleSeat } from "../responsibleSeat";

const NORTH = 1;
const SOUTH = 2;

function seat(trainerId: number, gymIds: number[], accessAllGyms = false): ResponsibleSeat {
    return { trainerId, label: `T${trainerId}`, accessAllGyms, gymIds };
}

function person(clientId: number, trainerId: number | null, gymId = SOUTH): TransferPerson {
    return { clientId, name: `C${clientId}`, gymId, trainerId, trainerName: null };
}

const SEATS = [seat(10, [NORTH]), seat(20, [SOUTH]), seat(30, [NORTH, SOUTH]), seat(40, [], true)];

describe("planTransfer", () => {
    it("solo cambia de entrenador quien no está cubierto en el centro nuevo", () => {
        const plan = planTransfer(
            [person(1, 20), person(2, 30), person(3, 40), person(4, null), person(5, 10, NORTH)],
            SEATS,
            NORTH,
            null,
        );
        expect(plan.needTrainer.map((p) => p.clientId)).toEqual([1]);
        expect(plan.keep.map((p) => p.clientId)).toEqual([2, 3]);
        expect(plan.alone.map((p) => p.clientId)).toEqual([4]);
        expect(plan.already.map((p) => p.clientId)).toEqual([5]);
        expect(plan.trainers.map((s) => s.trainerId)).toEqual([10, 30, 40]);
    });

    it("quien ya no entrena aquí no conserva al cliente", () => {
        expect(planTransfer([person(1, 99)], SEATS, NORTH, null).needTrainer).toHaveLength(1);
    });

    it("al reactivar, su propio centro también se guarda", () => {
        const plan = planTransfer([person(1, 99)], SEATS, SOUTH, null, true);
        expect(plan.already).toHaveLength(0);
        expect(plan.needTrainer).toHaveLength(1);
    });

    it("con un solo centro, quien no tiene lista también lo cubre", () => {
        expect(planTransfer([person(1, 50)], [seat(50, [])], NORTH, NORTH).keep).toHaveLength(1);
        expect(planTransfer([person(1, 50)], [seat(50, [])], NORTH, null).trainers).toHaveLength(0);
    });
});
