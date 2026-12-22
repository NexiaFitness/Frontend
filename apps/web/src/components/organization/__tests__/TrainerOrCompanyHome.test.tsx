/**
 * TrainerOrCompanyHome.test.tsx — Quien no tiene empresa ve una frase.
 * Contexto: F1-ALCANCE, paso 7. La lista de /me llega vacía. Mi espacio
 * no enseña esa frase: entra ahí.
 * Notas de mantenimiento: el cambio de org se sustituye. La frase es la de
 * organizationPortalPresentation.
 * @author Frontend Team
 * @since 2026-12-05
 */

import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { validTrainerUser } from "@/test-utils/fixtures/auth/users";
import { clearReduxMocks, setAuthenticatedUser, setMockAuthState } from "@/test-utils/mocks/reactReduxMocks";
import { ORG_NO_COMPANY } from "../organizationPortalPresentation";
import { TrainerOrCompanyHome } from "../TrainerOrCompanyHome";

const orgQuery = vi.hoisted(() => ({
    current: {
        data: undefined as OrganizationWithRoleOut[] | undefined,
        isError: false,
        isFetching: false,
        /** Una lista ya recibida lleva su hora: sin ella el hook no la da por buena. */
        startedTimeStamp: 1,
        error: undefined as unknown,
        refetch: () => undefined,
    },
}));

vi.mock("@nexia/shared", async () => {
    const actual = await vi.importActual<typeof import("@nexia/shared")>("@nexia/shared");
    return {
        ...actual,
        useGetMyOrganizationsQuery: () => orgQuery.current,
        useSwitchOrganizationMutation: () => [vi.fn(() => ({ unwrap: () => new Promise(() => undefined) })), { reset: () => undefined }],
    };
});

function personal(): OrganizationWithRoleOut {
    return {
        id: 2,
        name: "Mi espacio",
        slug: "mi-espacio",
        description: null,
        logo_url: null,
        is_personal: true,
        subscription_tier: "free",
        subscription_expires_at: null,
        max_trainers: 1,
        max_clients: 1,
        billing_email: null,
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        org_role: "org_owner",
        coaches_clients: true,
        coaching_offer_dismissed: false,
        has_own_clients: false,
        access_all_gyms: true,
        sole_active_gym_id: null,
    };
}

describe("TrainerOrCompanyHome", () => {
    afterEach(() => {
        orgQuery.current.data = undefined;
        clearReduxMocks();
    });

    it("sin empresa ni Mi espacio enseña la frase", () => {
        orgQuery.current.data = [];
        setAuthenticatedUser(validTrainerUser);
        setMockAuthState({ orgRole: "org_owner", activeOrgId: 14 });
        render(<TrainerOrCompanyHome />);
        expect(screen.getByText(ORG_NO_COMPANY)).toBeInTheDocument();
    });

    it("Mi espacio no enseña la frase", () => {
        orgQuery.current.data = [personal()];
        setAuthenticatedUser(validTrainerUser);
        setMockAuthState({ orgRole: "org_owner", activeOrgId: 14 });
        render(<TrainerOrCompanyHome />);
        expect(screen.queryByText(ORG_NO_COMPANY)).not.toBeInTheDocument();
    });
});
