/**
 * OrgAccessModal.test.tsx — Sin un centro elegido no se guarda el acceso.
 * Contexto: F1-P5b. El administrador no elige sedes.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { OrgAccessModal } from "../OrgAccessModal";

const roles = [
    { value: "trainer" as const, label: "Entrenador" },
    { value: "org_manager" as const, label: "Responsable de centro" },
    { value: "org_owner" as const, label: "Administrador" },
];

const gyms = [
    { id: 1, name: "Centro Sur" },
    { id: 2, name: "Centro Norte" },
];

describe("OrgAccessModal", () => {
    it("no guarda un responsable sin centro cuando no ve todos", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgAccessModal
                open
                personName="Leo Portal"
                initialRole="org_manager"
                initialAllGyms={false}
                initialGymIds={[]}
                sending={false}
                error={null}
                roles={roles}
                gyms={gyms}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(screen.getByText("Elige al menos un centro.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("un administrador no elige centros", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgAccessModal
                open
                personName="Leo Portal"
                initialRole="org_owner"
                initialAllGyms={true}
                initialGymIds={[]}
                sending={false}
                error={null}
                roles={roles}
                gyms={gyms}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        expect(screen.getByRole("heading", { name: "Editar acceso" })).toBeInTheDocument();
        expect(screen.queryByRole("switch", { name: "Todos los centros" })).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Guardar" }));
        expect(onSubmit).toHaveBeenCalledWith({ role: "org_owner", allGyms: true, gymIds: [] });
    });
});
