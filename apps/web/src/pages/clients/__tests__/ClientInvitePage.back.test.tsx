/**
 * ClientInvitePage — Volver oficial de plataforma.
 */

import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { ClientInvitePage } from "../ClientInvitePage";
import {
    clearRouterMocks,
    setAuthenticatedUser,
} from "@/test-utils/mocks";
import { validTrainerUser } from "@/test-utils/fixtures/auth";

describe("ClientInvitePage back control", () => {
    beforeEach(() => {
        clearRouterMocks();
        setAuthenticatedUser(validTrainerUser);
    });

    it("uses the official Volver control", () => {
        render(<ClientInvitePage />);
        const back = screen.getByRole("button", { name: /^volver$/i });
        expect(back).toBeInTheDocument();
        expect(back.className).toMatch(/min-h-touch/);
        expect(screen.queryByRole("button", { name: /volver a clientes/i })).not.toBeInTheDocument();
    });
});
