/**
 * OrgContextMenu.test.tsx — El selector se ve con un contexto y abre el alta.
 * Contexto: F1-P5b. El formulario pide un nombre y no pregunta si entrena.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { OrgContextMenu } from "../OrgContextMenu";

function org(overrides: Partial<OrganizationWithRoleOut> = {}): OrganizationWithRoleOut {
    return {
        id: 14,
        name: "QA Centro Portal",
        slug: "qa-centro-portal",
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

const idle = {
    switching: false,
    creating: false,
    switchError: null,
    createError: null,
    listError: null,
    onEnter: vi.fn().mockResolvedValue(true),
    onCreate: vi.fn().mockResolvedValue(true),
    onPrepareCreate: vi.fn(),
};

describe("OrgContextMenu", () => {
    it("con un solo contexto enseña ese contexto y Crear empresa", async () => {
        const user = userEvent.setup();
        render(
            <OrgContextMenu
                {...idle}
                compact={false}
                organizations={[org()]}
                activeOrgId={14}
            />,
        );
        await user.click(screen.getByRole("button", { name: "QA Centro Portal · Administrador" }));
        expect(screen.getByRole("menuitem", { name: "QA Centro Portal · Administrador" })).toBeInTheDocument();
        expect(screen.getByRole("menuitem", { name: "Crear empresa" })).toBeInTheDocument();
        expect(screen.queryByText(/También entreno/)).not.toBeInTheDocument();
    });

    it("Mi espacio va antes que la empresa", async () => {
        const user = userEvent.setup();
        render(
            <OrgContextMenu
                {...idle}
                compact={false}
                activeOrgId={2}
                organizations={[
                    org(),
                    org({ id: 2, name: "Ada", is_personal: true }),
                ]}
            />,
        );
        await user.click(screen.getByRole("button", { name: "Mi espacio" }));
        const items = screen.getAllByRole("menuitem").map((item) => item.textContent);
        expect(items).toEqual(["Mi espacio", "QA Centro Portal · Administrador", "Crear empresa"]);
    });

    it("el alta no sale sin nombre y no pregunta si entrena", async () => {
        const user = userEvent.setup();
        const onCreate = vi.fn();
        render(
            <OrgContextMenu
                {...idle}
                compact={false}
                organizations={[org()]}
                activeOrgId={14}
                onCreate={onCreate}
            />,
        );
        await user.click(screen.getByRole("button", { name: "QA Centro Portal · Administrador" }));
        await user.click(screen.getByRole("menuitem", { name: "Crear empresa" }));
        expect(screen.queryByText(/También entreno/)).not.toBeInTheDocument();
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Crear empresa" }));
        expect(screen.getByText("Escribe el nombre de la empresa.")).toBeInTheDocument();
        expect(onCreate).not.toHaveBeenCalled();
    });
});
