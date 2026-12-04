import { describe, expect, it } from "vitest";
import {
    COACHING_STOP_SELF,
    REMOVAL_SELF,
    parseMemberRemovalPreview,
    removalDestinationReason,
} from "./memberRemoval";
import { RESPONSIBLE_OTHER_SITE } from "./responsibleSeat";

const leo = { trainerId: 8, label: "Leo Portal", accessAllGyms: false, gymIds: [2] };
const nora = { trainerId: 9, label: "Nora Norte", accessAllGyms: false, gymIds: [3] };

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
                home_gym_ids: [3, null],
                gyms_without_center_lead: ["Norte"],
            }),
        ).toEqual({
            clientCount: 2,
            homeGymIds: [3, null],
            gymsWithoutCenterLead: ["Norte"],
        });
    });

    it("rechaza una respuesta a medias", () => {
        expect(parseMemberRemovalPreview({ client_count: 1 })).toBeNull();
    });
});
