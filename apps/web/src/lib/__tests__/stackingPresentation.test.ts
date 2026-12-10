/**
 * stackingPresentation.test.ts — Sidebar por encima de iconos de búsqueda (z-10 en main).
 */

import { describe, expect, it } from "vitest";
import { Z_DASHBOARD_SIDEBAR, Z_DASHBOARD_SIDEBAR_FLYOUT } from "../stackingPresentation";
import { NEXIA_FORM_CONTROL_SEARCH_ICON } from "@/components/ui/forms/formControlPresentation";

describe("stackingPresentation", () => {
    it("sidebar dashboard queda por encima de la lupa del SearchBar", () => {
        expect(Z_DASHBOARD_SIDEBAR).toBe("z-sidebar");
        expect(NEXIA_FORM_CONTROL_SEARCH_ICON).toContain("z-10");
    });

    it("flyout Centros usa capa dropdown", () => {
        expect(Z_DASHBOARD_SIDEBAR_FLYOUT).toBe("z-dropdown");
    });
});