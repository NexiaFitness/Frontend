import { describe, expect, it } from "vitest";
import { parseClientService, parseLeftClients, splitServiceRoster } from "./clientRelationship";

describe("parseClientService", () => {
    it("keeps the fields the screen needs", () => {
        expect(
            parseClientService({
                service_status: "paused",
                can_leave: true,
                can_reactivate: false,
                can_pause: false,
                can_resume: true,
                is_personal: false,
                placement: "choose",
                home_gym_id: 58,
                previous_trainer_id: 56,
            }),
        ).toEqual({
            service_status: "paused",
            can_leave: true,
            can_reactivate: false,
            can_pause: false,
            can_resume: true,
            is_personal: false,
            placement: "choose",
            home_gym_id: 58,
            previous_trainer_id: 56,
        });
    });

    it("reads a server that does not send the placement as nothing to choose", () => {
        const service = parseClientService({
            service_status: "active",
            can_leave: true,
            can_reactivate: false,
            can_pause: true,
            can_resume: false,
            is_personal: false,
        });
        expect(service).toMatchObject({ placement: "none", home_gym_id: null, previous_trainer_id: null });
    });

    it("rejects a status the screen does not know", () => {
        expect(
            parseClientService({
                service_status: "frozen",
                can_leave: true,
                can_reactivate: false,
                can_pause: false,
                can_resume: false,
                is_personal: true,
            }),
        ).toBeNull();
    });

    it("rejects a response without the pause permissions", () => {
        expect(
            parseClientService({
                service_status: "active",
                can_leave: true,
                can_reactivate: false,
                is_personal: false,
            }),
        ).toBeNull();
    });
});

describe("splitServiceRoster", () => {
    it("keeps a mistaken leave out of the in-service total", () => {
        const split = splitServiceRoster([
            { id: 1, is_active: true, service_status: "active" as const },
            { id: 2, is_active: true, service_status: "left" as const },
            { id: 3, is_active: true },
            { id: 4, is_active: false, service_status: "left" as const },
            { id: 5, is_active: true, service_status: "paused" as const },
        ]);
        expect(split.inService.map((row) => row.id)).toEqual([1, 3, 5]);
        expect(split.left.map((row) => row.id)).toEqual([2]);
    });
});

describe("parseLeftClients", () => {
    it("rejects a row without the leave it would undo", () => {
        expect(parseLeftClients([{ client_id: 1, nombre: "Ana", apellidos: "Costa" }])).toBeNull();
    });
});
