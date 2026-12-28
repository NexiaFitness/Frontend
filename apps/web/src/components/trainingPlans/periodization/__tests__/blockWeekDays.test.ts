/**
 * blockWeekDays.test.ts — Días y semanas que «Ver semanas» puede añadir o quitar.
 */

import { describe, expect, it } from "vitest";

import {
    addWeekFromTemplate,
    daysAvailableToAdd,
    dropDayFromWeek,
    initialWeekDays,
    keepVisibleWeeks,
    missingWeekOrdinals,
} from "../blockWeekDays";
import { formatBlockWeekRange } from "../periodizationWeeklyStructureUtils";

describe("formatBlockWeekRange", () => {
    it("recorta la semana al fin del bloque", () => {
        expect(formatBlockWeekRange("2026-12-21", 2, "2026-12-31")).toBe(
            "28 dic – 31 dic",
        );
    });
});

describe("initialWeekDays", () => {
    it("junta los días habituales con los que ya tiene la semana", () => {
        const days = initialWeekDays(
            "2026-09-21",
            "2026-09-27",
            ["Monday"],
            [
                {
                    week_ordinal: 1,
                    label: null,
                    days: [
                        {
                            day_of_week: 2,
                            patterns: [{ movement_pattern_id: 1, sub_pattern: null }],
                        },
                    ],
                },
            ],
        );
        expect(days[1]).toEqual([1, 2]);
    });
});

describe("daysAvailableToAdd", () => {
    it("ofrece solo los días del bloque que aún no están", () => {
        const open = daysAvailableToAdd("2026-12-21", "2026-12-31", 2, [1, 3]);
        expect(open.map((day) => day.dayOfWeek)).toEqual([2, 4]);
    });
});

describe("missingWeekOrdinals", () => {
    it("nombra la semana del bloque que ya no está en el borrador", () => {
        expect(
            missingWeekOrdinals("2026-12-21", "2026-12-31", [
                { week_ordinal: 1, label: null, days: [] },
            ]),
        ).toEqual([2]);
    });
});

describe("dropDayFromWeek", () => {
    it("quita el día solo de esa semana", () => {
        const next = dropDayFromWeek(
            [
                {
                    week_ordinal: 1,
                    label: null,
                    days: [
                        { day_of_week: 1, patterns: [] },
                        { day_of_week: 3, patterns: [] },
                    ],
                },
            ],
            1,
            3,
        );
        expect(next[0]?.days.map((day) => day.day_of_week)).toEqual([1]);
    });
});

describe("keepVisibleWeeks", () => {
    it("conserva una semana cuyos días aún no tienen patrones", () => {
        const kept = keepVisibleWeeks(
            [{ week_ordinal: 1, label: null, days: [] }],
            { 1: [1], 2: [3] },
        );
        expect(kept.map((week) => week.week_ordinal)).toEqual([1, 2]);
    });
});

describe("addWeekFromTemplate", () => {
    it("copia la semana 1 al ordinal que faltaba", () => {
        const next = addWeekFromTemplate(
            [
                {
                    week_ordinal: 1,
                    label: null,
                    days: [
                        {
                            day_of_week: 1,
                            patterns: [
                                { movement_pattern_id: 4, sub_pattern: null },
                            ],
                        },
                    ],
                },
            ],
            2,
        );
        expect(next[1]?.week_ordinal).toBe(2);
        expect(next[1]?.days[0]?.patterns[0]?.movement_pattern_id).toBe(4);
    });
});
