import { describe, expect, it } from "vitest";

import { parseSupervisionHome, parseSupervisionQueue, parseSupervisionRoster } from "./orgSupervision";

const queueItem = {
    client_id: 4,
    nombre: "Ana",
    apellidos: "García",
    code: "NO_PRIMARY",
    severity: "urgent",
    since: null,
    trainer_id: null,
    trainer_nombre: null,
    trainer_apellidos: null,
    home_gym_id: null,
    home_gym_name: null,
};

describe("parseSupervisionHome", () => {
    it("acepta las cuatro cifras y una cola corta", () => {
        const home = parseSupervisionHome({
            attention_count: 1,
            without_trainer_count: 1,
            active_clients: 3,
            compliance_status: "insufficient",
            compliance_ratio: null,
            compliance_completed: 0,
            compliance_due: 0,
            satisfaction_average: null,
            satisfaction_count: 0,
            queue: [queueItem],
            queue_total: 1,
        });
        expect(home?.attention_count).toBe(1);
        expect(home?.compliance_ratio).toBeNull();
        expect(home?.queue[0]?.code).toBe("NO_PRIMARY");
    });

    it("rechaza un motivo que esta versión no pinta", () => {
        expect(parseSupervisionQueue([{ ...queueItem, code: "NO_ACTIVE_PLAN" }])).toBeNull();
    });
});

describe("parseSupervisionRoster", () => {
    it("conserva el cumplimiento sin datos y la valoración ausente", () => {
        const rows = parseSupervisionRoster([
            {
                client_id: 4,
                nombre: "Ana",
                apellidos: "García",
                is_active: true,
                trainer_id: null,
                trainer_nombre: null,
                trainer_apellidos: null,
                home_gym_id: null,
                home_gym_name: null,
                last_completed_on: null,
                next_session_on: null,
                adherence_status: "insufficient",
                adherence_ratio: null,
                adherence_completed: 0,
                adherence_due: 0,
                satisfaction_rating: null,
                satisfaction_on: null,
            },
        ]);
        expect(rows?.[0]?.adherence_status).toBe("insufficient");
        expect(rows?.[0]?.satisfaction_rating).toBeNull();
    });
});
