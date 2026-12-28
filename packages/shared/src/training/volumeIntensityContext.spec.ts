import { describe, expect, it } from "vitest";
import type { TrainingPlanRecommendationsResponse } from "../types/trainingRecommendations";
import { buildVolumeIntensityContext, formatClientVolumeCapacitySetsLabel } from "./volumeIntensityContext";

describe("buildVolumeIntensityContext", () => {
    it("lee la semana del servidor y no la recalcula", () => {
        const recs = {
            status: "complete",
            recommendations: {
                volume: { level: "Medium", max_sets: 13, weekly_sets_by_level: [1, 3, 4, 5, 7, 8, 9, 10, 12, 13] },
            },
        } as unknown as TrainingPlanRecommendationsResponse;
        const weekAt = (level: number) => buildVolumeIntensityContext(recs, level, 5).result;
        expect([weekAt(1).weekly_target_sets, weekAt(5).weekly_target_sets, weekAt(10).weekly_target_sets]).toEqual([1, 7, 13]);
        expect(weekAt(5).weekly_target_label).toBe("7 series por músculo a la semana");
    });
});

describe("formatClientVolumeCapacitySetsLabel (A6)", () => {
    it("con rango global uniforme muestra solo el máximo", () => {
        expect(
            formatClientVolumeCapacitySetsLabel({
                minSets: 8,
                maxSets: 16,
                variesByMuscleGroup: false,
            })
        ).toBe("16 series por músculo a la semana");
    });

    it("sin mínimo (solo techo) también muestra el máximo", () => {
        expect(
            formatClientVolumeCapacitySetsLabel({
                minSets: null,
                maxSets: 16,
                variesByMuscleGroup: false,
            })
        ).toBe("16 series por músculo a la semana");
    });

    it("si el máximo varía por grupo deja el rango", () => {
        expect(
            formatClientVolumeCapacitySetsLabel({
                minSets: 8,
                maxSets: 16,
                variesByMuscleGroup: true,
            })
        ).toBe("8–16 series por músculo a la semana");
    });

    it("si varía por grupo pero min y max coinciden, solo el máximo", () => {
        expect(
            formatClientVolumeCapacitySetsLabel({
                minSets: 16,
                maxSets: 16,
                variesByMuscleGroup: true,
            })
        ).toBe("16 series por músculo a la semana");
    });
});
