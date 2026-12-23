import { describe, expect, it } from "vitest";
import {
    COACHING_STOP_SELF,
    REMOVAL_SELF,
    memberCanBeRemoved,
    parseMemberRemovalPreview,
    removalDestinationReason,
} from "./memberRemoval";
import { RESPONSIBLE_OTHER_SITE } from "./responsibleSeat";

const leo = { trainerId: 8, label: "Leo Portal", accessAllGyms: false, gymIds: [2] };
const nora = { trainerId: 9, label: "Nora Norte", accessAllGyms: false, gymIds: [3] };

const lead = {
    userId: 3,
    role: "org_manager",
    accessAllGyms: false,
    gymIds: [2],
};

describe("memberCanBeRemoved", () => {
    const trainer = {
        userId: 8,
        role: "trainer" as const,
        accessAllGyms: false,
        gymIds: [2],
    };

    it("no se pinta en la fila propia, ni en un administrador, ni fuera de las sedes", () => {
        expect(memberCanBeRemoved(lead, { ...trainer, userId: 3 }, null)).toBe(false);
        expect(memberCanBeRemoved(lead, { ...trainer, role: "org_owner" }, null)).toBe(false);
        expect(memberCanBeRemoved(lead, { ...trainer, gymIds: [9] }, null)).toBe(false);
        expect(memberCanBeRemoved(lead, { ...trainer, accessAllGyms: true, gymIds: [] }, null)).toBe(false);
        expect(memberCanBeRemoved(lead, trainer, null)).toBe(true);
    });

    it("una sede única cubre la lista vacía, y varias no", () => {
        const empty = { ...trainer, gymIds: [] as number[] };
        expect(memberCanBeRemoved(lead, empty, 2)).toBe(true);
        expect(memberCanBeRemoved(lead, empty, null)).toBe(false);
    });

    it("el administrador quita a otros, no a sí mismo", () => {
        const owner = { ...lead, role: "org_owner", accessAllGyms: true };
        expect(memberCanBeRemoved(owner, trainer, null)).toBe(true);
        expect(memberCanBeRemoved(owner, { ...trainer, userId: 3 }, null)).toBe(false);
    });
});

describe("removalDestinationReason", () => {
    it("quien se quita no puede ser el destino", () => {
        expect(removalDestinationReason(leo, [2], null, 8)).toBe(REMOVAL_SELF);
        expect(removalDestinationReason(leo, [2], null, 8, COACHING_STOP_SELF)).toBe(COACHING_STOP_SELF);
    });

    it("tiene que cubrir la sede de cada cliente", () => {
        expect(removalDestinationReason(nora, [2, 3], null, 8)).toBe(RESPONSIBLE_OTHER_SITE);
        expect(removalDestinationReason(leo, [2], null, 1)).toBeNull();
        expect(removalDestinationReason(nora, [null], null, 1)).toBeNull();
    });
});

describe("parseMemberRemovalPreview", () => {
    it("lee el conteo, las sedes y el aviso", () => {
        expect(
            parseMemberRemovalPreview({
                client_count: 2,
                client_ids: [4, 5],
                home_gym_ids: [3, null],
                gyms_without_center_lead: ["Norte"],
            }),
        ).toEqual({
            clientCount: 2,
            clientIds: [4, 5],
            homeGymIds: [3, null],
            gymsWithoutCenterLead: ["Norte"],
        });
    });

    it("rechaza una respuesta a medias", () => {
        expect(parseMemberRemovalPreview({ client_count: 1 })).toBeNull();
    });
});
