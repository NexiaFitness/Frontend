import { describe, expect, it } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";

import {
    coachingOfferOnHome,
    coachingOfferOnTeam,
    coachingStopOnTeam,
    companyPortalIsHome,
    contextEntryPath,
    orderContextOrganizations,
    membershipListTrustsActiveOrg,
    resolveOrgPortalAccess,
    resolveTrainerHomeEntry,
    showsCompanyPortalChrome,
    showsContextSelector,
} from "../orgPortalAccess";

function org(overrides: Partial<OrganizationWithRoleOut> = {}): OrganizationWithRoleOut {
    return {
        id: 14,
        name: "Nexia Box",
        slug: "nexia-box",
        description: null,
        logo_url: null,
        is_personal: false,
        subscription_tier: "free",
        subscription_expires_at: null,
        max_trainers: 5,
        max_clients: 50,
        billing_email: null,
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        org_role: "org_owner",
        coaches_clients: false,
        coaching_offer_dismissed: false,
        has_own_clients: false,
        access_all_gyms: true,
        sole_active_gym_id: null,
        ...overrides,
    };
}

const ready = {
    activeOrgId: 14,
    settings: false,
    organizations: [org()],
    organizationsError: false,
} as const;

describe("resolveOrgPortalAccess", () => {
    it("un entrenador de la empresa no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "trainer" })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("un atleta no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "client" })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("sin rol de org no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: null })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("el dueño de Mi espacio vuelve al dashboard del entrenador", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: [org({ is_personal: true })],
            }),
        ).toEqual({ kind: "redirect", to: "/dashboard" });
    });

    it("el dueño de una empresa entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_owner" })).toEqual({ kind: "allow" });
    });

    it("el gerente entra a clientes y no a ajustes", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_manager" })).toEqual({ kind: "allow" });
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_manager", settings: true })).toEqual({
            kind: "redirect",
            to: "/dashboard/org",
        });
    });

    it("el dueño entra a ajustes", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_owner", settings: true })).toEqual({ kind: "allow" });
    });

    it("la casa del dueño de una empresa es el portal", () => {
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org()],
            }),
        ).toBe(true);
    });

    it("Mi espacio y el entrenador de la empresa se quedan en su panel", () => {
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org({ is_personal: true })],
            }),
        ).toBe(false);
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "trainer",
                activeOrgId: 14,
                organizations: [org()],
            }),
        ).toBe(false);
    });

    it("espera a la lista antes de decidir si la org es una empresa", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: undefined,
            }),
        ).toEqual({ kind: "loading" });
    });

    it("el selector es de la cuenta profesional y la empresa nueva abre Inicio", () => {
        expect(showsContextSelector("trainer")).toBe(true);
        expect(showsContextSelector("athlete")).toBe(false);
        expect(showsContextSelector("admin")).toBe(false);
        const personal = org({ id: 2, is_personal: true, name: "Ada", org_role: "org_owner" });
        const company = org({ id: 14, org_role: "org_owner" });
        const trainerSeat = org({ id: 15, org_role: "trainer" });
        expect(orderContextOrganizations([company, personal]).map((item) => item.id)).toEqual([2, 14]);
        expect(contextEntryPath(personal)).toBe("/dashboard");
        expect(contextEntryPath(company)).toBe("/dashboard/org");
        expect(contextEntryPath({ ...company, org_role: "org_manager" })).toBe("/dashboard/org");
        expect(contextEntryPath(trainerSeat)).toBe("/dashboard");
    });

    it("un fallo de la lista no se disfraza de dashboard de entrenador", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: undefined,
                organizationsError: true,
            }),
        ).toEqual({ kind: "error" });
    });
});

describe("resolveTrainerHomeEntry", () => {
    it("sin empresa ni Mi espacio es una frase", () => {
        expect(
            resolveTrainerHomeEntry({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [],
            }),
        ).toBe("sentence");
    });

    it("Mi espacio se entra aunque la empresa activa ya no esté", () => {
        expect(
            resolveTrainerHomeEntry({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org({ id: 2, is_personal: true })],
            }),
        ).toBe("personal");
    });

    it("la empresa activa sigue siendo el portal", () => {
        expect(
            resolveTrainerHomeEntry({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org()],
            }),
        ).toBe("portal");
    });
});

describe("membershipListTrustsActiveOrg", () => {
    const settled = { isFetching: false, isError: false, startedTimeStamp: 20, activeSince: 10 };

    it("la org activa en la lista vale aunque la petición sea anterior", () => {
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 96,
                organizations: [{ id: 96 }, { id: 50 }],
                startedTimeStamp: 5,
            }),
        ).toBe(true);
    });

    it("una lista anterior que no trae la org activa no manda a Mi espacio", () => {
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 96,
                organizations: [{ id: 50 }],
                startedTimeStamp: 5,
            }),
        ).toBe(false);
    });

    it("una petición posterior que ya no trae la org confirma que no está", () => {
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 14,
                organizations: [{ id: 2 }],
            }),
        ).toBe(true);
    });

    it("mientras llega la lista, o si la petición falla, no se confirma la ausencia", () => {
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 96,
                organizations: [{ id: 50 }],
                isFetching: true,
            }),
        ).toBe(false);
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 96,
                organizations: [{ id: 50 }],
                isError: true,
            }),
        ).toBe(false);
        expect(
            membershipListTrustsActiveOrg({
                ...settled,
                activeOrgId: 96,
                organizations: undefined,
            }),
        ).toBe(false);
    });
});

describe("showsCompanyPortalChrome", () => {
    it("el entrenador de una empresa no hereda el raíl aunque la lista siga en caché", () => {
        expect(
            showsCompanyPortalChrome({
                managesCompany: false,
                activeOrgIsPersonal: false,
                listPendingOnCompanyRoute: false,
            }),
        ).toBe(false);
    });

    it("dueño o responsable ven el raíl de la empresa, y Mi espacio no", () => {
        expect(
            showsCompanyPortalChrome({
                managesCompany: true,
                activeOrgIsPersonal: false,
                listPendingOnCompanyRoute: false,
            }),
        ).toBe(true);
        expect(
            showsCompanyPortalChrome({
                managesCompany: true,
                activeOrgIsPersonal: true,
                listPendingOnCompanyRoute: false,
            }),
        ).toBe(false);
    });

    it("mientras la lista llega en la ruta de empresa, el raíl no parpadea", () => {
        expect(
            showsCompanyPortalChrome({
                managesCompany: true,
                activeOrgIsPersonal: null,
                listPendingOnCompanyRoute: true,
            }),
        ).toBe(true);
    });
});

describe("coachingOffer", () => {
    const lead = { orgRole: "org_owner" as const, coachesClients: false, offerDismissed: false, activeClients: 0 };

    it("el inicio vacío la ofrece y Equipo también", () => {
        expect(coachingOfferOnHome(lead)).toBe(true);
        expect(coachingOfferOnTeam(lead)).toBe(true);
    });

    it("dejarla pasar la quita de Inicio y la deja en Equipo", () => {
        const dismissed = { ...lead, offerDismissed: true };
        expect(coachingOfferOnHome(dismissed)).toBe(false);
        expect(coachingOfferOnTeam(dismissed)).toBe(true);
    });

    it("con clientes no sale en Inicio, y al activarla no sale en ningún sitio", () => {
        expect(coachingOfferOnHome({ ...lead, activeClients: 2 })).toBe(false);
        expect(coachingOfferOnTeam({ ...lead, coachesClients: true })).toBe(false);
        expect(coachingOfferOnHome({ ...lead, coachesClients: true })).toBe(false);
    });

    it("un entrenador de la empresa no la ve", () => {
        expect(coachingOfferOnTeam({ orgRole: "trainer", coachesClients: false })).toBe(false);
    });

    it("apagar solo lo ve quien ya entrena y dirige", () => {
        expect(coachingStopOnTeam({ orgRole: "org_owner", coachesClients: true })).toBe(true);
        expect(coachingStopOnTeam({ orgRole: "org_manager", coachesClients: true })).toBe(true);
        expect(coachingStopOnTeam({ orgRole: "org_owner", coachesClients: false })).toBe(false);
        expect(coachingStopOnTeam({ orgRole: "trainer", coachesClients: true })).toBe(false);
    });
});
