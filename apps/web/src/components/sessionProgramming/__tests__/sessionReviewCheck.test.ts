/**
 * sessionReviewCheck.test.ts — La revisión dice lo que falla una sola vez.
 */

import { describe, expect, it } from "vitest";

import {
    injuryReviewLines,
    sessionReviewFailures,
    sessionReviewOkLine,
    sessionReviewWeekNote,
} from "../sessionReviewCheck";

describe("sessionReviewFailures", () => {
    it("nombra en plural si faltan dos patrones", () => {
        const failures = sessionReviewFailures({
            validation: {
                patterns: {
                    status: "misaligned",
                    expected: ["sentadilla", "tracción horizontal"],
                    actual: [],
                    missing: ["sentadilla", "tracción horizontal"],
                    extra: [],
                },
            } as never,
            rows: [],
            coherenceWarnings: [],
        });
        expect(failures).toEqual([
            "Faltan patrones de este día: Sentadilla, Tracción horizontal.",
        ]);
    });

    it("nombra el desvío que manda el servidor, con mayúscula", () => {
        const failures = sessionReviewFailures({
            validation: null,
            rows: [],
            coherenceWarnings: [],
            planDeviationReasons: [
                "la intensidad se aleja 5 puntos (previsto 5, hecho 10)",
            ],
        });
        expect(failures).toEqual([
            "La intensidad se aleja 5 puntos (previsto 5, hecho 10).",
        ]);
    });

    it("no confunde el desvío de lo hecho con el de coherencia del día", () => {
        const failures = sessionReviewFailures({
            validation: null,
            rows: [],
            coherenceWarnings: [
                {
                    message:
                        "La intensidad de la sesión (5) se aleja 2 puntos de la planificada del día (7)",
                },
            ],
            planDeviationReasons: [
                "la intensidad se aleja 5 puntos (previsto 5, hecho 10)",
            ],
        });
        expect(failures).toEqual([
            "La intensidad se aleja 5 puntos (previsto 5, hecho 10).",
            "La intensidad de la sesión (5) se aleja 2 puntos de la planificada del día (7)",
        ]);
    });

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
            "Falta un patrón de este día: Empuje horizontal.",
        ]);
    });

    it("si el día no tiene patrones, no dice que la sesión va alineada", () => {
        const failures = sessionReviewFailures({
            validation: {
                patterns: {
                    status: "aligned",
                    expected: [],
                    actual: ["empuje horizontal"],
                    missing: [],
                    extra: ["empuje horizontal"],
                },
            } as never,
            rows: [],
            coherenceWarnings: [],
        });
        expect(failures).toEqual([
            "Este día no tiene patrones en la semana, y la sesión trabaja Empuje horizontal.",
        ]);
        expect(
            sessionReviewOkLine({
                validation: {
                    patterns: {
                        status: "aligned",
                        expected: [],
                        actual: ["empuje horizontal"],
                        missing: [],
                        extra: ["empuje horizontal"],
                    },
                    axial_score: {
                        total_score: 0,
                        threshold: 41,
                        exceeds_threshold: false,
                    },
                } as never,
                safetyFlags: [],
                safetyKnown: true,
            }),
        ).toBe("Sin avisos en la carga axial (0 de 41) ni la seguridad.");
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
                safetyKnown: true,
            }),
        ).toBe("Sin avisos en los patrones, la carga axial (9 de 41) ni la seguridad.");
    });

    it("sin la seguridad comprobada no dice que no hay avisos", () => {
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
                safetyKnown: false,
            }),
        ).toBe("Sin avisos en los patrones ni la carga axial (9 de 41).");
    });
});

describe("sessionReviewWeekNote", () => {
    it("dice que la semana pasa de lo habitual, sin tratarlo como fallo", () => {
        expect(
            sessionReviewWeekNote([
                {
                    muscleGroupId: 1,
                    nameEs: "Pectorales",
                    accumulated: 0,
                    draftSets: 0,
                    targetToday: 3,
                    todayCovered: null,
                    listedToday: true,
                    targetCenter: 12,
                    status: "pending",
                    weekShortfall: 0,
                    weekTotal: 24,
                    aboveUsualMax: 18,
                    dataScope: "session_draft",
                },
            ]),
        ).toBe(
            "Con esta sesión, Pectorales llega a 24 series esta semana. Para su nivel, lo habitual es hasta 18.",
        );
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
