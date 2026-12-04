import { describe, expect, it } from "vitest";
import {
    coversClientGym,
    parseResponsibleSaved,
    responsibleAction,
    responsibleChoices,
    RESPONSIBLE_ALREADY,
    RESPONSIBLE_OTHER_SITE,
} from "./responsibleSeat";

const leo = { trainerId: 8, label: "Leo Portal", accessAllGyms: false, gymIds: [] as number[] };
const nora = { trainerId: 9, label: "Nora Norte", accessAllGyms: false, gymIds: [3] };

describe("coversClientGym", () => {
    it("no filtra a un cliente sin sede", () => {
        expect(coversClientGym(leo, null, 2)).toBe(true);
    });

    it("un centro cubre a quien no tiene lista", () => {
        expect(coversClientGym(leo, 2, 2)).toBe(true);
        expect(coversClientGym(leo, 2, null)).toBe(false);
    });

    it("la lista manda cuando hay más de un centro", () => {
        expect(coversClientGym(nora, 3, null)).toBe(true);
        expect(coversClientGym(nora, 2, null)).toBe(false);
        expect(coversClientGym({ ...leo, accessAllGyms: true }, 2, null)).toBe(true);
    });
});

describe("responsibleChoices", () => {
    it("el actual no se puede volver a elegir y el de otra sede queda desactivado", () => {
        const choice = responsibleChoices([leo, nora], 2, 8, null);
        expect(responsibleAction(true)).toBe("Reasignar");
        expect(responsibleAction(false)).toBe("Asignar");
        expect(choice.unavailable.get(8)).toBe(RESPONSIBLE_ALREADY);
        expect(choice.unavailable.get(9)).toBe(RESPONSIBLE_OTHER_SITE);
        expect(choice.options.map((option) => option.label)).toEqual(["Leo Portal", "Nora Norte"]);
    });
});

describe("parseResponsibleSaved", () => {
    it("exige el texto de la API", () => {
        expect(parseResponsibleSaved({ detail: "Responsable asignado." })?.detail).toBe(
            "Responsable asignado.",
        );
        expect(parseResponsibleSaved({ detail: "" })).toBeNull();
        expect(parseResponsibleSaved(null)).toBeNull();
    });
});
