import { describe, expect, it } from "vitest";
import type { OrgGymSummary } from "@nexia/shared";
import {
    orgGymArchiveBlockedBody,
    orgGymArchiveModalMode,
    showOrgGymArchiveAction,
} from "../orgGymArchivePresentation";

function gym(partial: Partial<OrgGymSummary> & Pick<OrgGymSummary, "id" | "name">): OrgGymSummary {
    return {
        address: null,
        client_count: 0,
        is_default: false,
        ...partial,
    };
}

describe("showOrgGymArchiveAction", () => {
    it("oculta con una sola sede activa", () => {
        expect(showOrgGymArchiveAction(gym({ id: 1, name: "A" }), 1)).toBe(false);
    });

    it("oculta la sede por defecto", () => {
        expect(
            showOrgGymArchiveAction(gym({ id: 1, name: "A", is_default: true }), 2),
        ).toBe(false);
    });

    it("muestra con varias sedes y clientes", () => {
        expect(
            showOrgGymArchiveAction(gym({ id: 2, name: "Sur", client_count: 3 }), 2),
        ).toBe(true);
    });
});

describe("orgGymArchiveModalMode", () => {
    it("bloquea si hay clientes", () => {
        expect(orgGymArchiveModalMode(gym({ id: 1, name: "N", client_count: 1 }))).toBe("blocked");
    });

    it("confirma si la lista está vacía", () => {
        expect(orgGymArchiveModalMode(gym({ id: 1, name: "N" }))).toBe("confirm");
    });
});

describe("orgGymArchiveBlockedBody", () => {
    it("singular y plural", () => {
        expect(orgGymArchiveBlockedBody(1)).toBe("Tiene 1 cliente. Para archivarlo, pásalo antes a otro centro.");
        expect(orgGymArchiveBlockedBody(2)).toContain("Tiene 2 clientes.");
    });
});