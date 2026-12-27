import { describe, expect, it } from "vitest";
import { formatWeekShortfall } from "./weekShortfall";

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
            "Esta semana no vuelven a entrenarse y se quedan cortos: Pectorales (5 de 9 series), " +
                "Cuádriceps (8 de 9 series) e Isquiotibiales (0 de 9 series).",
        );
    });

    it("calla si no falta nada o la sesión está vacía", () => {
        expect(formatWeekShortfall([row("Pectorales", 0)])).toBeNull();
        expect(formatWeekShortfall([row("Pectorales", 9, 0)])).toBeNull();
    });
});
