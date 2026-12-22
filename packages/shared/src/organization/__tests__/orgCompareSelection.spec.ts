import { describe, expect, it } from "vitest";
import {
    canCompareSelection,
    parseCompareSelection,
    serializeCompareSelection,
    toggleCompareSelection,
} from "../orgCompareSelection";

const available = [1, 2, 3, 4, 5];

describe("compare selection", () => {
    it("va y vuelve por la URL", () => {
        expect(serializeCompareSelection([3, 1])).toBe("3-1");
        expect(parseCompareSelection("3-1", available)).toEqual([3, 1]);
        expect(parseCompareSelection(null, available)).toEqual([]);
    });

    it("ignora lo repetido, lo que no es un id, lo que ya no está y lo que pasa de cuatro", () => {
        expect(parseCompareSelection("1-1-x-9-2", available)).toEqual([1, 2]);
        expect(parseCompareSelection("1-2-3-4-5", available)).toEqual([1, 2, 3, 4]);
    });

    it("hacen falta de dos a cuatro", () => {
        expect(canCompareSelection([1])).toBe(false);
        expect(canCompareSelection([1, 2])).toBe(true);
        expect(canCompareSelection([1, 2, 3, 4, 5])).toBe(false);
        expect(toggleCompareSelection([1, 2], 1)).toEqual([2]);
        expect(toggleCompareSelection([1, 2, 3, 4], 5)).toEqual([1, 2, 3, 4]);
    });
});
