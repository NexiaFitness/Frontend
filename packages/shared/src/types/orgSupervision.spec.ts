import { describe, expect, it } from "vitest";

import {
    parseSupervisionCenters,
    parseSupervisionHome,
    parseSupervisionQueue,
    parseSupervisionRoster,
    parseSupervisionTrainers,
} from "./orgSupervision";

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
    it("lee paused_clients cuando viene en la respuesta", () => {
        const home = parseSupervisionHome({
            attention_count: 0,
            without_trainer_count: 0,
            active_clients: 4,
            paused_clients: 2,
            compliance_status: "insufficient",
            compliance_ratio: null,
            compliance_completed: 0,
            compliance_due: 0,
            satisfaction_average: null,
            satisfaction_count: 0,
            queue: [],
            queue_total: 0,
        });
        expect(home?.paused_clients).toBe(2);
    });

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
        expect(home?.paused_clients).toBe(0);
        expect(home?.compliance_ratio).toBeNull();
        expect(home?.queue[0]?.code).toBe("NO_PRIMARY");
        expect(home?.queue[0]?.adherence_completed).toBeNull();
        expect(home?.queue[0]?.adherence_due).toBeNull();
        expect(home?.queue[0]?.open_rating).toBeNull();
        expect(home?.scope_staff_count).toBeUndefined();
        expect(home?.compliance_trend).toBe("");
        expect(home?.client_net).toBe("");
        expect(
            parseSupervisionHome({
                attention_count: 0,
                without_trainer_count: 0,
                active_clients: 0,
                compliance_status: "insufficient",
                compliance_ratio: null,
                compliance_completed: 0,
                compliance_due: 0,
                satisfaction_average: null,
                satisfaction_count: 0,
                queue: [],
                queue_total: 0,
                scope_staff_count: 2,
            })?.scope_staff_count,
        ).toBe(2);
        expect(
            parseSupervisionHome({
                attention_count: 0,
                without_trainer_count: 0,
                active_clients: 0,
                compliance_status: "insufficient",
                compliance_ratio: null,
                compliance_completed: 0,
                compliance_due: 0,
                satisfaction_average: null,
                satisfaction_count: 0,
                queue: [],
                queue_total: 0,
                scope_staff_count: "dos",
            }),
        ).toBeNull();
        expect(
            parseSupervisionHome({
                attention_count: 0,
                without_trainer_count: 0,
                active_clients: 0,
                compliance_status: "insufficient",
                compliance_ratio: null,
                compliance_completed: 0,
                compliance_due: 0,
                satisfaction_average: null,
                satisfaction_count: 0,
                queue: [],
                queue_total: 0,
                client_net: 3,
            }),
        ).toBeNull();
        expect(
            parseSupervisionHome({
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
                scope_active_clients: "dos",
            }),
        ).toBeNull();
    });

    it("guarda la fracción y la nota cuando vienen, y rechaza un par a medias", () => {
        const withFact = parseSupervisionQueue([
            {
                ...queueItem,
                code: "LOW_ADHERENCE",
                severity: "attention",
                adherence_completed: 3,
                adherence_due: 8,
                open_rating: null,
            },
        ]);
        expect(withFact?.[0]?.adherence_completed).toBe(3);
        expect(withFact?.[0]?.adherence_due).toBe(8);

        const rating = parseSupervisionQueue([
            { ...queueItem, code: "LOW_RATING", severity: "attention", open_rating: 2 },
        ]);
        expect(rating?.[0]?.open_rating).toBe(2);

        expect(
            parseSupervisionQueue([{ ...queueItem, adherence_completed: 3 }]),
        ).toBeNull();
        expect(parseSupervisionQueue([{ ...queueItem, open_rating: 4 }])).toBeNull();
    });

    it("rechaza un motivo que esta versión no pinta", () => {
        expect(parseSupervisionQueue([{ ...queueItem, code: "NO_ACTIVE_PLAN" }])).toBeNull();
    });
});

describe("parseSupervisionRoster", () => {
    const rosterRow = {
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
    };

    it("conserva el cumplimiento sin datos y la valoración ausente", () => {
        const roster = parseSupervisionRoster([rosterRow]);
        expect(roster?.unreadable).toBe(0);
        expect(roster?.rows[0]?.adherence_status).toBe("insufficient");
        expect(roster?.rows[0]?.satisfaction_rating).toBeNull();
        expect(roster?.rows[0]?.service_status).toBe("active");
    });

    it("lee las cuatro bandas de cumplimiento", () => {
        const roster = parseSupervisionRoster(
            (["ok", "attention", "urgent"] as const).map((band, index) => ({
                ...rosterRow,
                client_id: index + 10,
                adherence_status: band,
                adherence_ratio: 0.5,
                adherence_completed: 4,
                adherence_due: 8,
            })),
        );
        expect(roster?.rows.map((row) => row.adherence_status)).toEqual(["ok", "attention", "urgent"]);
    });

    it("aparta y cuenta la fila que no cuadra sin vaciar la lista", () => {
        const roster = parseSupervisionRoster([
            rosterRow,
            { ...rosterRow, client_id: 5, adherence_status: "value" },
            { ...rosterRow, client_id: 6 },
        ]);
        expect(roster?.rows.map((row) => row.client_id)).toEqual([4, 6]);
        expect(roster?.unreadable).toBe(1);
    });

    it("cae si no se lee ninguna fila o la respuesta no es una lista", () => {
        expect(parseSupervisionRoster([{ ...rosterRow, adherence_status: "value" }])).toBeNull();
        expect(parseSupervisionRoster({ rows: [] })).toBeNull();
        expect(parseSupervisionRoster([])).toEqual({ rows: [], unreadable: 0 });
    });

    it("rechaza un estado de servicio desconocido y conserva la baja y la pausa", () => {
        const left = parseSupervisionRoster([{ ...rosterRow, service_status: "left" }]);
        expect(left?.rows[0]?.service_status).toBe("left");
        const paused = parseSupervisionRoster([{ ...rosterRow, service_status: "paused" }]);
        expect(paused?.rows[0]?.service_status).toBe("paused");
        expect(parseSupervisionRoster([{ ...rosterRow, service_status: "frozen" }])).toBeNull();
    });
});

describe("parseSupervisionTrainers", () => {
    it("guarda la cuenta y los centros del puesto", () => {
        expect(
            parseSupervisionTrainers([
                {
                    trainer_id: 8,
                    user_id: 80,
                    nombre: "Leo",
                    apellidos: "Portal",
                    role: "trainer",
                    access_all_gyms: false,
                    gym_ids: [4, 5],
                    active_clients: 0,
                    upcoming_sessions_7d: 0,
                    clients_without_next_session: 0,
                    last_trainer_response_at: null,
                },
            ]),
        ).toEqual([
            {
                trainer_id: 8,
                user_id: 80,
                nombre: "Leo",
                apellidos: "Portal",
                role: "trainer",
                access_all_gyms: false,
                gym_ids: [4, 5],
                active_clients: 0,
                upcoming_sessions_7d: 0,
                clients_without_next_session: 0,
                last_trainer_response_at: null,
            },
        ]);
    });

    it("acepta un puesto sin ficha cuando hay user_id", () => {
        const parsed = parseSupervisionTrainers([
            {
                trainer_id: null,
                user_id: 15,
                nombre: "Marta",
                apellidos: "Sol",
                role: "org_manager",
                access_all_gyms: false,
                gym_ids: [3],
                active_clients: 0,
                upcoming_sessions_7d: 0,
                clients_without_next_session: 0,
                last_trainer_response_at: null,
            },
        ]);
        expect(parsed?.[0]?.trainer_id).toBeNull();
        expect(parsed?.[0]?.user_id).toBe(15);
    });

    it("rechaza un puesto sin ficha y sin user_id", () => {
        expect(
            parseSupervisionTrainers([
                {
                    trainer_id: null,
                    user_id: null,
                    nombre: "Marta",
                    apellidos: "Sol",
                    role: "org_manager",
                    access_all_gyms: false,
                    gym_ids: [],
                    active_clients: 0,
                    upcoming_sessions_7d: 0,
                    clients_without_next_session: 0,
                    last_trainer_response_at: null,
                },
            ]),
        ).toBeNull();
    });

    it("rechaza el equipo si falta el acceso a los centros", () => {
        expect(
            parseSupervisionTrainers([
                {
                    trainer_id: 8,
                    user_id: 80,
                    nombre: "Leo",
                    apellidos: "Portal",
                    role: "trainer",
                    active_clients: 0,
                    upcoming_sessions_7d: 0,
                    clients_without_next_session: 0,
                    last_trainer_response_at: null,
                },
            ]),
        ).toBeNull();
    });
});

describe("parseSupervisionCenters", () => {
    const metrics = {
        active_clients: 10,
        attention_count: 1,
        without_trainer_count: 0,
        inactive_14d_count: 2,
    };
    const rowPayload = {
        ...metrics,
        gym_id: 40,
        gym_name: "Norte",
        managers: [],
    };

    it("payload mínimo parsea OK", () => {
        const parsed = parseSupervisionCenters({ rows: [rowPayload], totals: metrics });
        expect(parsed?.rows[0]?.gym_id).toBe(40);
        expect(parsed?.totals.active_clients).toBe(10);
    });

    it("ignora campos legacy de 28d", () => {
        const parsed = parseSupervisionCenters({
            rows: [
                {
                    ...rowPayload,
                    compliance_ratio: 0.8,
                    satisfaction_average: 4.5,
                },
            ],
            totals: {
                ...metrics,
                compliance_status: "value",
            },
        });
        expect(parsed?.rows[0]).not.toHaveProperty("compliance_ratio");
        expect(parsed?.rows[0]).not.toHaveProperty("satisfaction_average");
    });

    it("sin inactive_14d_count en una fila devuelve null", () => {
        expect(
            parseSupervisionCenters({
                rows: [
                    {
                        gym_id: 1,
                        gym_name: "X",
                        managers: [],
                        active_clients: 1,
                        attention_count: 0,
                        without_trainer_count: 0,
                    },
                ],
                totals: metrics,
            }),
        ).toBeNull();
    });
});
