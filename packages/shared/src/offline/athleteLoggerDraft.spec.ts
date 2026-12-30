/**
 * athleteLoggerDraft.spec.ts — Clave por usuario y contenido restaurable del borrador.
 */

import { describe, expect, it } from "vitest";
import {
    athleteLoggerDraftBelongsToUser,
    athleteLoggerDraftHasContent,
    athleteLoggerDraftId,
} from "./athleteLoggerDraft";
import type { AthleteLoggerDraft } from "./athleteSessionTypes";

function draft(partial: Partial<AthleteLoggerDraft> = {}): AthleteLoggerDraft {
    return {
        id: "1:9:step",
        userId: 1,
        sessionId: 9,
        stepKey: "step",
        updatedAt: 1,
        ...partial,
    };
}

describe("athleteLoggerDraft", () => {
    it("la clave separa usuario, sesión y paso", () => {
        expect(athleteLoggerDraftId(1, 9, "step")).toBe("1:9:step");
        expect(athleteLoggerDraftId(1, 9, "step")).not.toBe(athleteLoggerDraftId(2, 9, "step"));
    });

    it("otro usuario no es dueño del borrador", () => {
        expect(athleteLoggerDraftBelongsToUser(draft(), 1)).toBe(true);
        expect(athleteLoggerDraftBelongsToUser(draft(), 2)).toBe(false);
    });

    it("un borrador vacío no tiene contenido", () => {
        expect(athleteLoggerDraftHasContent(draft())).toBe(false);
    });

    it("reps tocadas, nota o cierre de bloque sí cuentan", () => {
        expect(athleteLoggerDraftHasContent(draft({ single: { reps: 14 } }))).toBe(true);
        expect(athleteLoggerDraftHasContent(draft({ notes: { "3": "agarre cerrado" } }))).toBe(
            true
        );
        expect(athleteLoggerDraftHasContent(draft({ timedClose: true }))).toBe(true);
    });
});
