/**
 * sessionReviewCheck.test.ts — La revisión dice lo que falla una sola vez.
 */

import { describe, expect, it } from "vitest";

import {
    injuryReviewLines,
    sessionReviewFailures,
    sessionReviewOkLine,
} from "../sessionReviewCheck";

describe("sessionReviewFailures", () => {
    it("nombra el patrón que falta y no repite lo que ya va bien", () => {
        const failures = sessionReviewFailures({
            validation: {
                patterns: {
                    status: "misaligned",
                    expected: ["sentadilla", "empuje horizontal"],
                    actual: ["sentadilla"],
                    missing: ["empuje horizontal"],
                    extra: [],
                },
            } as never,
            rows: [],
            coherenceWarnings: [],
        });
        expect(failures).toEqual([
            "Falta un patrón de este día: empuje horizontal.",
        ]);
    });
});

describe("sessionReviewOkLine", () => {
    it("junta lo que no hay que revisar", () => {
        expect(
            sessionReviewOkLine({
                validation: {
                    patterns: { status: "aligned", expected: [], actual: [], missing: [], extra: [] },
                    axial_score: {
                        total_score: 9,
                        threshold: 41,
                        exceeds_threshold: false,
                    },
                } as never,
                safetyFlags: [],
            }),
        ).toBe("Sin avisos en los patrones, la carga axial (9 de 41) ni la seguridad.");
    });
});

describe("injuryReviewLines", () => {
    it("dice el ejercicio y el motivo", () => {
        expect(
            injuryReviewLines([
                {
                    is_safe: false,
                    blocking: false,
                    suggested_alternatives: [],
                    status: "unsafe",
                    exercise_name: "Press de banca",
                    reason: "Choca con la lesión de hombro.",
                },
            ]),
        ).toEqual(["Press de banca: Choca con la lesión de hombro."]);
    });
});
