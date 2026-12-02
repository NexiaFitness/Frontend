/**
 * orgSession.spec.ts — Decisiones puras del atajo de org (A4, A5).
 */
import { describe, expect, it } from "vitest";
import {
    decideDeviceOrgSwitch,
    parseRememberedOrgId,
    readAccessTokenOrgClaims,
} from "./orgSession";

function tokenWithOrg(activeOrgId: number | null, orgRole: string | null): string {
    const json = JSON.stringify({ active_org_id: activeOrgId, org_role: orgRole });
    const payload = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    return `e30.${payload}.sig`;
}

describe("readAccessTokenOrgClaims", () => {
    it("lee la org que P1b mete en el access token", () => {
        expect(readAccessTokenOrgClaims(tokenWithOrg(7, "org_manager"))).toEqual({
            activeOrgId: 7,
            orgRole: "org_manager",
        });
    });

    it("un token que no es JWT no inventa org", () => {
        expect(readAccessTokenOrgClaims("access-token")).toEqual({
            activeOrgId: null,
            orgRole: null,
        });
    });
});

describe("parseRememberedOrgId", () => {
    it("acepta un id positivo y rechaza el resto", () => {
        expect(parseRememberedOrgId("12")).toBe(12);
        expect(parseRememberedOrgId(" 3 ")).toBe(3);
        expect(parseRememberedOrgId("0")).toBeNull();
        expect(parseRememberedOrgId("no")).toBeNull();
        expect(parseRememberedOrgId(null)).toBeNull();
    });
});

describe("decideDeviceOrgSwitch", () => {
    it("A4: con una sola org no pide el cambio", () => {
        expect(
            decideDeviceOrgSwitch({
                rememberedOrgId: 1,
                membershipOrgIds: [1],
                sessionOrgId: 1,
            })
        ).toBe("keep");
    });

    it("A5: la membresía que ya no existe se descarta", () => {
        expect(
            decideDeviceOrgSwitch({
                rememberedOrgId: 99,
                membershipOrgIds: [1, 4],
                sessionOrgId: 1,
            })
        ).toBe("drop");
    });

    it("con varias orgs y la membresía viva, cambia si no es la de esta sesión", () => {
        expect(
            decideDeviceOrgSwitch({
                rememberedOrgId: 4,
                membershipOrgIds: [1, 4],
                sessionOrgId: 1,
            })
        ).toBe("switch");
    });

    it("sin id guardado no hace nada", () => {
        expect(
            decideDeviceOrgSwitch({
                rememberedOrgId: null,
                membershipOrgIds: [1, 4],
                sessionOrgId: 1,
            })
        ).toBe("skip");
    });
});
