import { describe, expect, it } from "vitest";
import type { AthletePhysicalTestCard } from "@nexia/shared/utils/athlete/athleteProgressBodyRead";
import {
    athleteBodyMetricTiles,
    athletePhysicalTestDeltaCopy,
} from "../athleteProgressBodyPresentation";

function card(overrides: Partial<AthletePhysicalTestCard>): AthletePhysicalTestCard {
    return {
        testKey: "id:1",
        testName: "Cooper",
        unit: "m",
        latestValue: 2500,
        latestDateIso: "2026-12-01",
        lowerIsBetter: false,
        delta: null,
        improved: null,
        history: [],
        ...overrides,
    };
}

describe("athletePhysicalTestDeltaCopy", () => {
    it("primer resultado", () => {
        expect(athletePhysicalTestDeltaCopy(card({}))).toEqual({
            text: "Primer registro",
            tone: "muted",
        });
    });

    it("mejora en tono success, sin signo", () => {
        expect(athletePhysicalTestDeltaCopy(card({ delta: 150, improved: true }))).toEqual({
            text: "Mejoraste 150 m",
            tone: "success",
        });
    });

    it("bajar tiempo también es mejora y no muestra el menos", () => {
        expect(
            athletePhysicalTestDeltaCopy(card({ unit: "s", delta: -0.3, improved: true })).text,
        ).toBe("Mejoraste 0.3 s");
    });

    it("empeorar queda neutro, sin rojo", () => {
        expect(athletePhysicalTestDeltaCopy(card({ delta: -100, improved: false }))).toEqual({
            text: "-100 m vs. la vez anterior",
            tone: "muted",
        });
    });

    it("sin cambio", () => {
        expect(athletePhysicalTestDeltaCopy(card({ delta: 0 })).text).toBe(
            "Igual que la vez anterior",
        );
    });
});

describe("athleteBodyMetricTiles", () => {
    it("solo muestra las métricas con dato", () => {
        const tiles = athleteBodyMetricTiles({
            dateIso: "2026-12-01",
            weightKg: 58,
            imc: 22.1,
            bodyFatPercentage: null,
        });
        expect(tiles.map((t) => t.key)).toEqual(["weight", "imc"]);
    });

    it("el IMC sale con un decimal, como en el resto de la app", () => {
        const tiles = athleteBodyMetricTiles({
            dateIso: "2026-12-03",
            weightKg: 60,
            imc: 22.04,
            bodyFatPercentage: null,
        });
        expect(tiles.find((t) => t.key === "imc")?.value).toBe("22.0");
    });

    it("sin medición no hay tarjetas", () => {
        expect(athleteBodyMetricTiles(null)).toEqual([]);
    });
});
