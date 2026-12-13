import { describe, expect, it } from "vitest";
import { parseClientService, parseLeftClients, splitServiceRoster } from "./clientRelationship";

describe("parseClientService", () => {
    it("keeps the four fields the screen needs", () => {
        expect(
            parseClientService({
                service_status: "left",
                can_leave: false,
                can_reactivate: true,
                is_personal: false,
            }),
        ).toEqual({
            service_status: "left",
            can_leave: false,
            can_reactivate: true,
            is_personal: false,
        });
    });

    it("rejects a status the screen does not know", () => {
        expect(
            parseClientService({
                service_status: "paused",
                can_leave: true,
                can_reactivate: false,
                is_personal: true,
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
        ]);
        expect(split.inService.map((row) => row.id)).toEqual([1, 3]);
        expect(split.left.map((row) => row.id)).toEqual([2]);
    });
});

describe("parseLeftClients", () => {
    it("rejects a row without the leave it would undo", () => {
        expect(parseLeftClients([{ client_id: 1, nombre: "Ana", apellidos: "Costa" }])).toBeNull();
    });
});
