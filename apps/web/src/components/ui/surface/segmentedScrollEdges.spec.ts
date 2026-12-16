/**
 * segmentedScrollEdges.spec.ts — Bordes recortados y máscara de la barra segmentada.
 */

import { describe, expect, it } from "vitest";
import { segmentedScrollEdges } from "./segmentedScrollEdges";
import { nexiaSegmentedScrollMaskClass } from "./platformPremiumPresentation";

describe("segmentedScrollEdges", () => {
    it("no recorta si el contenido cabe", () => {
        expect(segmentedScrollEdges(0, 320, 320)).toEqual({ start: false, end: false });
        expect(segmentedScrollEdges(0, 320, 321)).toEqual({ start: false, end: false });
    });

    it("al inicio solo recorta el final", () => {
        expect(segmentedScrollEdges(0, 200, 480)).toEqual({ start: false, end: true });
    });

    it("al final solo recorta el inicio", () => {
        expect(segmentedScrollEdges(280, 200, 480)).toEqual({ start: true, end: false });
    });

    it("en el medio recorta los dos lados", () => {
        expect(segmentedScrollEdges(80, 200, 480)).toEqual({ start: true, end: true });
    });
});

describe("nexiaSegmentedScrollMaskClass", () => {
    it("en reposo no pone máscara", () => {
        expect(nexiaSegmentedScrollMaskClass({ start: false, end: false })).toBe("");
    });

    it("al inicio el degradado empieza opaco", () => {
        const mask = nexiaSegmentedScrollMaskClass({ start: false, end: true });
        expect(mask).toContain("to_right,black,black_calc(100%-12px),transparent");
        expect(mask).not.toContain("transparent,black_12px");
    });

    it("al final desvanece el inicio y deja el extremo opaco", () => {
        const mask = nexiaSegmentedScrollMaskClass({ start: true, end: false });
        expect(mask).toContain("to_right,transparent,black_12px,black)");
        expect(mask).not.toContain("calc(100%-12px)");
    });

    it("en el medio desvanece los dos bordes", () => {
        expect(nexiaSegmentedScrollMaskClass({ start: true, end: true })).toContain(
            "transparent,black_12px,black_calc(100%-12px),transparent",
        );
    });
});
