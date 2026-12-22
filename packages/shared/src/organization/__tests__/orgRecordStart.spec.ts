/**
 * orgRecordStart.spec.ts — La fecha sale del registro y del periodo, no de un texto fijo.
 */

import { describe, expect, it } from "vitest";
import { isStillAhead, recordCoversFrom, trainerRetentionFrom, withoutRunningWeek } from "../orgRecordStart";

const SINCE = "2026-12-21";

describe("recordCoversFrom", () => {
    it.each([
        ["28d", "2027-01-18"],
        ["3m", "2027-03-22"],
        ["6m", "2027-06-22"],
        ["1y", "2027-12-22"],
    ] as const)("%s empieza a contar el %s", (range, day) => {
        expect(recordCoversFrom(range, SINCE)).toBe(day);
    });

    it("un mes corto no adelanta la fecha", () => {
        // Con final el 28 feb empieza el 28 nov, antes del registro. Con final el 1 mar, el 1 dic.
        expect(recordCoversFrom("3m", "2026-11-30")).toBe("2027-03-02");
    });

    it.each(["all", "custom"] as const)("%s no tiene fecha", (range) => {
        expect(recordCoversFrom(range, SINCE)).toBeNull();
    });

    it("sin registro no hay fecha", () => {
        expect(recordCoversFrom("28d", null)).toBeNull();
    });
});

describe("trainerRetentionFrom", () => {
    it("con 28 días cuenta el mínimo de tres meses", () => {
        expect(trainerRetentionFrom("28d", SINCE)).toBe("2027-03-22");
        expect(trainerRetentionFrom("6m", SINCE)).toBe("2027-06-22");
    });
});

describe("isStillAhead", () => {
    it("deja de decirse el mismo día en que ya se puede leer", () => {
        expect(isStillAhead("2027-01-18", "2027-01-16")).toBe(true);
        expect(isStillAhead("2027-01-18", "2027-01-17")).toBe(false);
        expect(isStillAhead(null, "2027-01-17")).toBe(false);
    });
});

describe("withoutRunningWeek", () => {
    const week = (start: string, end: string, value: number | null) => ({ start, end, value });
    const has = (item: { value: number | null }) => item.value != null;
    const closed = week("2026-12-14", "2026-12-20", 30);

    it("quita la semana en curso mientras no tiene datos", () => {
        expect(withoutRunningWeek([closed, week("2026-12-21", "2026-12-21", null)], has)).toEqual([closed]);
    });

    it("la deja en cuanto tiene datos", () => {
        const weeks = [closed, week("2026-12-21", "2026-12-23", 80)];
        expect(withoutRunningWeek(weeks, has)).toEqual(weeks);
    });

    it("una semana cerrada sin datos sigue siendo un hueco", () => {
        const weeks = [week("2026-12-07", "2026-12-13", 90), week("2026-12-14", "2026-12-20", null)];
        expect(withoutRunningWeek(weeks, has)).toEqual(weeks);
        expect(withoutRunningWeek([], has)).toEqual([]);
    });
});
