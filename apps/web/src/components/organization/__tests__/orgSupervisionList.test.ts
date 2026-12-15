/**
 * orgSupervisionList.test.ts — Quien no entrena no se puede elegir.
 * Contexto: corte 1. Equipo publica trainer_id nulo aunque exista ficha.
 * Notas de mantenimiento: el filtro de Clientes sale del roster, no de Equipo.
 * @author Frontend Team
 * @since 2026-12-15
 */

import { describe, expect, it } from "vitest";
import type { SupervisionRosterRow, SupervisionTrainer } from "@nexia/shared";
import { assignableTrainers, trainerOptions } from "../orgSupervisionList";

const nuria: SupervisionTrainer = {
    trainer_id: null,
    user_id: 69,
    nombre: "Nuria",
    apellidos: "Centro",
    role: "org_owner",
    access_all_gyms: true,
    gym_ids: [],
    active_clients: 0,
    upcoming_sessions_7d: 0,
    clients_without_next_session: 0,
    last_trainer_response_at: null,
};

const marta: SupervisionTrainer = {
    trainer_id: null,
    user_id: 71,
    nombre: "Marta",
    apellidos: "Sol",
    role: "org_manager",
    access_all_gyms: false,
    gym_ids: [40],
    active_clients: 0,
    upcoming_sessions_7d: 0,
    clients_without_next_session: 0,
    last_trainer_response_at: null,
};

const ana: SupervisionTrainer = {
    trainer_id: 7,
    user_id: 70,
    nombre: "Ana",
    apellidos: "Con",
    role: "trainer",
    access_all_gyms: false,
    gym_ids: [40],
    active_clients: 1,
    upcoming_sessions_7d: 0,
    clients_without_next_session: 0,
    last_trainer_response_at: null,
};

const clientOfAna: SupervisionRosterRow = {
    client_id: 1,
    nombre: "Leo",
    apellidos: "Atleta",
    is_active: true,
    trainer_id: 7,
    trainer_nombre: "Ana",
    trainer_apellidos: "Con",
    home_gym_id: 40,
    home_gym_name: "Centro Norte",
    last_completed_on: null,
    next_session_on: null,
    adherence_status: "insufficient",
    adherence_ratio: null,
    adherence_completed: 0,
    adherence_due: 0,
    satisfaction_rating: null,
    satisfaction_on: null,
};

describe("quien no entrena", () => {
    it("no sale en la asignación ni en el filtro de entrenador de Clientes", () => {
        const choices = assignableTrainers([nuria, marta, ana]).map((trainer) => trainer.user_id);
        expect(choices).toEqual([70]);

        const filter = trainerOptions([clientOfAna]).map((option) => option.label);
        expect(filter).toEqual(["Ana Con"]);
    });
});
