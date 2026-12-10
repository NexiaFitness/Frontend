/**
 * useOrgPortalNavModel.test.ts — Reglas aria-current empresa vs centro.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { describe, expect, it } from "vitest";
import {
    isOrgCenterLinkActive,
    isOrgCompanyLinkActive,
} from "../useOrgPortalNavModel";

describe("org portal nav path rules", () => {
    it("marca empresa solo fuera de rutas centros", () => {
        expect(isOrgCompanyLinkActive("/dashboard/org/clients", "/dashboard/org/clients")).toBe(true);
        expect(
            isOrgCompanyLinkActive("/dashboard/org/centros/47/clients", "/dashboard/org/clients"),
        ).toBe(false);
    });

    it("marca centro en su ámbito", () => {
        expect(
            isOrgCenterLinkActive("/dashboard/org/centros/47/clients", "/dashboard/org/centros/47/clients"),
        ).toBe(true);
        expect(
            isOrgCenterLinkActive("/dashboard/org/clients", "/dashboard/org/centros/47/clients"),
        ).toBe(false);
    });
});