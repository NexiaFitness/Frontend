import { describe, expect, it } from "vitest";

import {
    MAX_PERIOD_BLOCK_QUALITIES,
    getQualitiesSumStatusMessage,
    getQualitiesSumStatusParts,
    evenQualitySplit,
    validateCanAddQuality,
    validateQualitiesStepAdvance,
} from "../periodBlockQualitiesValidation";

describe("validateCanAddQuality", () => {
    it("permite añadir si hay menos del máximo", () => {
        expect(validateCanAddQuality(MAX_PERIOD_BLOCK_QUALITIES - 1).ok).toBe(
            true,
        );
    });

    it("bloquea al llegar al máximo", () => {
        const r = validateCanAddQuality(MAX_PERIOD_BLOCK_QUALITIES);
        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/hasta 4 cualidades/i);
    });
});

describe("validateQualitiesStepAdvance", () => {
    it("rechaza más del máximo de cualidades", () => {
        const r = validateQualitiesStepAdvance({
            qualitiesCount: MAX_PERIOD_BLOCK_QUALITIES + 1,
            qualitiesSum: 100,
        });
        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/no puede tener más de 4/i);
    });
    it("rechaza sin cualidades", () => {
        const r = validateQualitiesStepAdvance({
            qualitiesCount: 0,
            qualitiesSum: 0,
        });
        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/al menos una cualidad/i);
    });

    it("rechaza suma mayor que 100", () => {
        const r = validateQualitiesStepAdvance({
            qualitiesCount: 2,
            qualitiesSum: 110,
        });
        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/no puede superar el 100/i);
    });

    it("rechaza suma menor que 100", () => {
        const r = validateQualitiesStepAdvance({
            qualitiesCount: 1,
            qualitiesSum: 50,
        });
        expect(r.ok).toBe(false);
        expect(r.message).toMatch(/exactamente 100/i);
    });

    it("acepta suma 100 sin conflictos", () => {
        const r = validateQualitiesStepAdvance({
            qualitiesCount: 2,
            qualitiesSum: 100,
        });
        expect(r.ok).toBe(true);
    });
});

describe("getQualitiesSumStatusMessage", () => {
    it("devuelve null cuando la suma es 100", () => {
        expect(getQualitiesSumStatusMessage(100)).toBeNull();
    });

    it("avisa cuando la suma supera 100", () => {
        expect(getQualitiesSumStatusMessage(135)).toMatch(/135/);
    });

    it("avisa cuando la suma es menor que 100", () => {
        expect(getQualitiesSumStatusMessage(85)).toMatch(/exactamente 100/i);
    });
});

describe("evenQualitySplit", () => {
    it("deja el 100 % al añadir la tercera cualidad", () => {
        const split = evenQualitySplit([
            { physical_quality_id: 1, percentage: 50 },
            { physical_quality_id: 2, percentage: 50 },
            { physical_quality_id: 3, percentage: 0 },
        ]);
        expect(split.map((row) => row.percentage)).toEqual([34, 33, 33]);
        expect(split.reduce((sum, row) => sum + row.percentage, 0)).toBe(100);
    });
});

describe("getQualitiesSumStatusParts", () => {
    it("separa el total actual para resaltarlo en UI", () => {
        expect(getQualitiesSumStatusParts(150)).toEqual({
            prefix: "La suma no puede superar el 100 %. Ahora tienes ",
            sumLabel: "150 %.",
        });
    });
});
