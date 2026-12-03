/**
 * OrgInviteTeamModal.test.tsx — El alta de un puesto no sale con el correo vacío.
 * Contexto: F1-P5b. El 409 se enseña con el texto de la API. Con dos centros
 * hay que elegir uno si el puesto no es administrador.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { OrgInviteTeamModal } from "../OrgInviteTeamModal";

const roles = [
    { value: "trainer" as const, label: "Entrenador" },
    { value: "org_owner" as const, label: "Administrador" },
];

describe("OrgInviteTeamModal", () => {
    it("no envía si el correo no es válido", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgInviteTeamModal
                open
                sending={false}
                error={null}
                link={null}
                roles={roles}
                gyms={[]}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        await user.click(screen.getByRole("button", { name: "Enviar invitación" }));
        expect(screen.getByText("El correo no es válido.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("con dos centros no envía un entrenador sin sede", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(
            <OrgInviteTeamModal
                open
                sending={false}
                error={null}
                link={null}
                roles={roles}
                gyms={[
                    { id: 1, name: "Centro norte" },
                    { id: 2, name: "Centro sur" },
                ]}
                onClose={vi.fn()}
                onSubmit={onSubmit}
            />,
        );
        await user.type(screen.getByLabelText(/Correo/), "leo@nexia.dev");
        await user.click(screen.getByRole("button", { name: "Enviar invitación" }));
        expect(screen.getByText("Elige al menos un centro.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("enseña el texto de la API", () => {
        render(
            <OrgInviteTeamModal
                open
                sending={false}
                error="Ya hay una invitación pendiente para este correo."
                link={null}
                roles={roles}
                gyms={[]}
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );
        expect(screen.getByText("Ya hay una invitación pendiente para este correo.")).toBeInTheDocument();
    });

    it("enseña el enlace de desarrollo", () => {
        render(
            <OrgInviteTeamModal
                open
                sending={false}
                error={null}
                link="http://localhost:5173/invitation/organizacion?token=abc"
                roles={roles}
                gyms={[]}
                onClose={vi.fn()}
                onSubmit={vi.fn()}
            />,
        );
        expect(screen.getByRole("link", { name: /invitation\/organizacion/ })).toBeInTheDocument();
    });
});
