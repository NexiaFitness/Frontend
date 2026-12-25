/**
 * adminPhysicalTestsPresentation.test.ts — Unidades cortas y tabla desde escritorio.
 */

import { describe, expect, it } from "vitest";
import {
    ADMIN_PT_CARD_LIST,
    ADMIN_PT_TABLE_SCROLL,
    formatPhysicalTestUnit,
} from "./adminPhysicalTestsPresentation";

describe("formatPhysicalTestUnit", () => {
    it("enseña m y s aunque el catálogo guarde metros o seg", () => {
        expect(formatPhysicalTestUnit("metros")).toBe("m");
        expect(formatPhysicalTestUnit("seg")).toBe("s");
        expect(formatPhysicalTestUnit("kg")).toBe("kg");
    });
});

describe("admin physical tests layout", () => {
    it("a 768 usa tarjetas con Editar; la tabla empieza en escritorio", () => {
        expect(ADMIN_PT_TABLE_SCROLL).toContain("xl:block");
        expect(ADMIN_PT_TABLE_SCROLL).not.toContain("md:block");
        expect(ADMIN_PT_CARD_LIST).toContain("xl:hidden");
        expect(ADMIN_PT_CARD_LIST).not.toContain("md:hidden");
    });
});
