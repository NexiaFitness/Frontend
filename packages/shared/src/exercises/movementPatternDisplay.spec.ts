import { describe, expect, it } from "vitest";

import { movementPatternName, movementPatternNames } from "./movementPatternDisplay";

describe("movementPatternName", () => {
    it.each([
        [{ name_es: "sentadilla", name_en: "squat" }, "Sentadilla"],
        [{ name_es: "Extensión de rodilla (aislada)" }, "Extensión de rodilla (aislada)"],
        [{ name_es: "anti extensión" }, "Anti extensión"],
        [{ name_es: "  ", name_en: "squat" }, "Squat"],
        [{ name_es: "sentadilla", sub_pattern: "goblet" }, "Sentadilla — goblet"],
        [{ name_es: null, name_en: null }, ""],
    ])("%j → «%s»", (pattern, expected) => {
        expect(movementPatternName(pattern)).toBe(expected);
    });
});

describe("movementPatternNames", () => {
    it("pone la misma mayúscula a toda la lista", () => {
        expect(movementPatternNames(["sentadilla", "Flexión de codo (aislada)"])).toBe(
            "Sentadilla, Flexión de codo (aislada)",
        );
    });
});
