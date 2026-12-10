/**
 * organizationPortalSidebarLayout.test.ts — Filas alineadas rail vs panel (B1).
 */

import { describe, expect, it } from "vitest";
import {
    ORG_SIDEBAR_DISCLOSURE_BUTTON,
    ORG_SIDEBAR_IDENTITY,
    ORG_SIDEBAR_NAV_LIST,
    ORG_SIDEBAR_PRIMARY_NAV_ORDER,
    ORG_SIDEBAR_ROW_HEIGHT,
    ORG_SIDEBAR_SECTION_SLOT,
    orgPortalNavLinkClass,
} from "../organizationPortalSidebarPresentation";

describe("organizationPortalSidebarLayout", () => {
    it("orden fijo de secciones primarias", () => {
        expect(ORG_SIDEBAR_PRIMARY_NAV_ORDER).toEqual(["home", "clients", "team"]);
    });

    it("misma altura mínima en identidad, enlaces y disclosure", () => {
        expect(ORG_SIDEBAR_IDENTITY).toContain(ORG_SIDEBAR_ROW_HEIGHT);
        expect(ORG_SIDEBAR_DISCLOSURE_BUTTON).toContain(ORG_SIDEBAR_ROW_HEIGHT);
        expect(orgPortalNavLinkClass(false, true, "sidebar")).toContain(ORG_SIDEBAR_ROW_HEIGHT);
        expect(orgPortalNavLinkClass(false, false, "sidebar")).toContain(ORG_SIDEBAR_ROW_HEIGHT);
    });

    it("hueco de etiqueta Empresa | Centro con altura fija en ambos estados", () => {
        expect(ORG_SIDEBAR_SECTION_SLOT).toContain("h-7");
        expect(ORG_SIDEBAR_SECTION_SLOT).toContain("shrink-0");
    });

    it("lista de nav sin gap vertical entre filas", () => {
        expect(ORG_SIDEBAR_NAV_LIST).toContain("gap-0");
    });
});