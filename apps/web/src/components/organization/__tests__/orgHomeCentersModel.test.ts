/**
 * orgHomeCentersModel.test.ts — Orden y recorte del bloque Tus centros.
 */

import { describe, expect, it } from "vitest";
import type { SupervisionCenterRow, SupervisionTrainer } from "@nexia/shared";
import {
    assignableCenterRows,
    pickHomeCenterCards,
    shouldShowHomeCentersBlock,
    sortCentersByAttention,
    trainerCountForGym,
} from "../orgHomeCentersModel";

function row(partial: Partial<SupervisionCenterRow> & { gym_id: number | null }): SupervisionCenterRow {
    return {
        gym_name: partial.gym_name ?? "Gym",
        active_clients: 0,
        attention_count: 0,
        without_trainer_count: 0,
        inactive_14d_count: 0,
        compliance_status: "insufficient",
        compliance_ratio: null,
        compliance_completed: 0,
        compliance_due: 0,
        satisfaction_average: null,
        satisfaction_count: 0,
        managers: [],
        ...partial,
    };
}

describe("orgHomeCentersModel", () => {
    it("excluye la fila sin centro asignado", () => {
        const rows = [row({ gym_id: 40, gym_name: "Norte" }), row({ gym_id: null, gym_name: null })];
        expect(assignableCenterRows(rows)).toHaveLength(1);
        expect(assignableCenterRows(rows)[0]?.gym_id).toBe(40);
    });

    it("ordena por atención descendente y nombre", () => {
        const sorted = sortCentersByAttention([
            row({ gym_id: 1, gym_name: "B", attention_count: 1 }),
            row({ gym_id: 2, gym_name: "A", attention_count: 3 }),
            row({ gym_id: 3, gym_name: "C", attention_count: 1 }),
        ]);
        expect(sorted.map((item) => item.gym_id)).toEqual([2, 1, 3]);
    });

    it("limita a seis y marca ver todos", () => {
        const rows = Array.from({ length: 8 }, (_, index) =>
            row({ gym_id: index + 1, gym_name: `G${index}`, attention_count: 8 - index }),
        );
        const { preview, totalAssignable, showSeeAll } = pickHomeCenterCards(rows);
        expect(preview).toHaveLength(6);
        expect(totalAssignable).toBe(8);
        expect(showSeeAll).toBe(true);
    });

    it("cuenta entrenadores por sede", () => {
        const trainers: SupervisionTrainer[] = [
            {
                trainer_id: 1,
                user_id: 1,
                nombre: "A",
                apellidos: "T",
                role: "trainer",
                access_all_gyms: false,
                gym_ids: [40],
                active_clients: 0,
                upcoming_sessions_7d: 0,
                clients_without_next_session: 0,
                last_trainer_response_at: null,
            },
            {
                trainer_id: 2,
                user_id: 2,
                nombre: "B",
                apellidos: "M",
                role: "org_manager",
                access_all_gyms: true,
                gym_ids: [],
                active_clients: 0,
                upcoming_sessions_7d: 0,
                clients_without_next_session: 0,
                last_trainer_response_at: null,
            },
        ];
        expect(trainerCountForGym(trainers, 40)).toBe(1);
        expect(trainerCountForGym(trainers, 47)).toBe(0);
    });

    it("solo muestra bloque en shell empresa con al menos dos sedes visibles", () => {
        expect(shouldShowHomeCentersBlock(2, false, true)).toBe(true);
        expect(shouldShowHomeCentersBlock(1, false, true)).toBe(false);
        expect(shouldShowHomeCentersBlock(2, true, true)).toBe(false);
        expect(shouldShowHomeCentersBlock(2, false, false)).toBe(false);
    });
});