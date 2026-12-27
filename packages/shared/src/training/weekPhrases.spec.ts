import { describe, expect, it } from "vitest";
import { formatWeekAboveUsual, formatWeekShortfall } from "./weekPhrases";

const row = (nameEs: string, weekShortfall: number, draftSets = 3) => ({
    muscleGroupId: 1,
    nameEs,
    draftSets,
    targetCenter: 9,
    weekShortfall,
});

describe("formatWeekShortfall", () => {
    it("un músculo: dice en qué se queda la semana", () => {
        expect(formatWeekShortfall([row("Isquiotibiales", 2.5), row("Dorsales", 0)])).toBe(
            "Isquiotibiales no vuelve a entrenarse esta semana y se queda en 6,5 de 9 series.",
        );
    });

    it("varios músculos: una sola frase", () => {
        expect(formatWeekShortfall([row("Pectorales", 4), row("Cuádriceps", 1), row("Isquiotibiales", 9, 0)])).toBe(
            "Esta semana no vuelven a entrenarse: Pectorales se queda en 5 de 9 series, " +
                "Cuádriceps en 8 de 9 e Isquiotibiales en 0 de 9.",
        );
    });

    it("calla si no falta nada o la sesión está vacía", () => {
        expect(formatWeekShortfall([row("Pectorales", 0)])).toBeNull();
        expect(formatWeekShortfall([row("Pectorales", 9, 0)])).toBeNull();
    });
});

describe("formatWeekAboveUsual", () => {
    const week = (nameEs: string, weekTotal: number, aboveUsualMax: number | null) => ({
        muscleGroupId: 1,
        nameEs,
        weekTotal,
        aboveUsualMax,
    });

    it("dice a cuánto llega la semana y qué es lo habitual, sin juzgar", () => {
        expect(formatWeekAboveUsual([week("Pectorales", 24, 18), week("Dorsales", 12, null)])).toBe(
            "Con esta sesión, Pectorales llega a 24 series esta semana. Para su nivel, lo habitual es hasta 18.",
        );
    });

    it("varios músculos: la misma frase", () => {
        expect(formatWeekAboveUsual([week("Pectorales", 24, 18), week("Isquiotibiales", 20.5, 18)])).toBe(
            "Con esta sesión, Pectorales llega a 24 series e Isquiotibiales a 20,5 esta semana. " +
                "Para su nivel, lo habitual es hasta 18.",
        );
    });

    it("calla si nadie pasa de lo habitual", () => {
        expect(formatWeekAboveUsual([week("Pectorales", 18, null)])).toBeNull();
    });
});
