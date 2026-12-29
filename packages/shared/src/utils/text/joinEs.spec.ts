import { describe, expect, it } from "vitest";

import { joinEs } from "./joinEs";

describe("joinEs", () => {
    it.each([
        [[], ""],
        [["Fuerza máxima"], "Fuerza máxima"],
        [["Fuerza máxima", "Potencia"], "Fuerza máxima y Potencia"],
        [["Fuerza máxima", "Hipertrofia"], "Fuerza máxima e Hipertrofia"],
        [["Dorsales", "Glúteo mayor", "Isquiotibiales"], "Dorsales, Glúteo mayor e Isquiotibiales"],
        [["agua", "hielo"], "agua y hielo"],
    ])("%j → «%s»", (items, expected) => {
        expect(joinEs(items)).toBe(expected);
    });
});
