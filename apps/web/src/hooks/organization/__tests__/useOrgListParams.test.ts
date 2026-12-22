/**
 * useOrgListParams.test.ts — El campo de búsqueda no pierde letras si la URL llega tarde.
 */

import { describe, expect, it } from "vitest";
import { shouldKeepSearchDraft } from "../useOrgListParams";

describe("shouldKeepSearchDraft", () => {
    it("un prefijo de lo último escrito llega tarde", () => {
        expect(shouldKeepSearchDraft("A", "Aina")).toBe(true);
        expect(shouldKeepSearchDraft("Ai", "Aina")).toBe(true);
    });

    it("la URL que ya es lo escrito, un atrás o un limpiado, se adopta", () => {
        expect(shouldKeepSearchDraft("Aina", "Aina")).toBe(false);
        expect(shouldKeepSearchDraft("Marina", "Aina")).toBe(false);
        expect(shouldKeepSearchDraft("", "Aina")).toBe(false);
        expect(shouldKeepSearchDraft("A", null)).toBe(false);
    });
});
