import { describe, expect, it } from "vitest";

import {
    parseOrgClients,
    parseOrgDashboardMetrics,
    parseOrgGym,
    parseOrgGyms,
    parseOrgTrainerActivity,
} from "./orgPortal";

describe("parseOrgDashboardMetrics", () => {
    it("acepta las cinco cifras que devuelve el dashboard", () => {
        expect(
            parseOrgDashboardMetrics({
                org_id: 14,
                total_trainers: 2,
                total_clients: 9,
                total_training_plans: 4,
                total_standalone_sessions: 1,
                total_training_sessions: 12,
            }),
        ).toEqual({
            org_id: 14,
            total_trainers: 2,
            total_clients: 9,
            total_training_plans: 4,
            total_standalone_sessions: 1,
            total_training_sessions: 12,
        });
    });

    it("rechaza un cuerpo al que le falta una cifra", () => {
        expect(parseOrgDashboardMetrics({ org_id: 14, total_trainers: 1 })).toBeNull();
    });
});

describe("parseOrgClients", () => {
    it("conserva el centro nulo y el correo ausente", () => {
        expect(
            parseOrgClients([
                { id: 3, nombre: "Ana", apellidos: "García", mail: null, home_gym_id: null },
            ]),
        ).toEqual([{ id: 3, nombre: "Ana", apellidos: "García", mail: "", home_gym_id: null }]);
    });

    it("rechaza la lista si una fila no trae id", () => {
        expect(parseOrgClients([{ nombre: "Ana", apellidos: "García" }])).toBeNull();
    });
});

describe("parseOrgTrainerActivity", () => {
    it("acepta nombre nulo como texto vacío", () => {
        expect(
            parseOrgTrainerActivity([
                {
                    trainer_id: 8,
                    user_id: 5,
                    nombre: null,
                    apellidos: "López",
                    client_count: 0,
                    training_plan_count: 0,
                    standalone_session_count: 0,
                },
            ]),
        ).toEqual([
            {
                trainer_id: 8,
                user_id: 5,
                nombre: "",
                apellidos: "López",
                client_count: 0,
                training_plan_count: 0,
                standalone_session_count: 0,
            },
        ]);
    });
});

describe("parseOrgGyms", () => {
    it("se queda con id, nombre y dirección", () => {
        expect(
            parseOrgGyms([
                {
                    id: 2,
                    name: "Centro",
                    address: null,
                    organization_id: 14,
                    is_default: true,
                    is_online: false,
                    created_at: "2026-01-01T00:00:00Z",
                    updated_at: "2026-01-01T00:00:00Z",
                    is_active: true,
                    user_id: null,
                },
            ]),
        ).toEqual([{ id: 2, name: "Centro", address: null, client_count: 0, is_default: true }]);
    });

    it("lee el número de clientes activos de la sede", () => {
        expect(parseOrgGym({ id: 2, name: "Centro", address: null, client_count: 4 })).toEqual({
            id: 2,
            name: "Centro",
            address: null,
            client_count: 4,
            is_default: false,
        });
    });

    it("rechaza un centro sin nombre de texto o con un conteo imposible", () => {
        expect(parseOrgGym({ id: 2, name: 4, address: null })).toBeNull();
        expect(parseOrgGym({ id: 2, name: "Centro", address: null, client_count: -1 })).toBeNull();
    });
});
