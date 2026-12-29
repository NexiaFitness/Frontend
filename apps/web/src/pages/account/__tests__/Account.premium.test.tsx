/**
 * Account.premium.test.tsx — Mi cuenta de entrenador y admin en superficie premium.
 * Contexto: Account enruta trainer/admin a PlatformPremiumAccountPage.
 * Notas de mantenimiento: no cubre el portal atleta (AthleteAccountPage).
 * @author Frontend Team
 * @since 2026-12-29
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { clearReduxMocks, setAuthenticatedUser } from "@/test-utils/mocks";
import { validAdminUser, validTrainerUser } from "@/test-utils/fixtures/auth";
import { Account } from "@/pages/account/Account";
import { PLATFORM_ACCOUNT_COPY } from "@/pages/account/platformAccountPresentation";

describe("Account premium plataforma", () => {
    beforeEach(() => {
        clearReduxMocks();
        HTMLElement.prototype.scrollTo = () => {};
    });

    it("el entrenador ve cabecera, datos de perfil y ajustes", () => {
        setAuthenticatedUser(validTrainerUser);
        render(<Account />);

        expect(
            screen.getByRole("heading", { name: PLATFORM_ACCOUNT_COPY.title })
        ).toBeInTheDocument();
        expect(screen.getByText(PLATFORM_ACCOUNT_COPY.subtitle)).toBeInTheDocument();
        expect(screen.getAllByText(validTrainerUser.email)).toHaveLength(1);
        expect(
            screen.getByText(`${validTrainerUser.nombre} ${validTrainerUser.apellidos}`)
        ).toBeInTheDocument();
        expect(screen.queryByText("NOMBRE")).not.toBeInTheDocument();
        expect(screen.queryByText("APELLIDOS")).not.toBeInTheDocument();
        expect(screen.queryByText("CORREO ELECTRÓNICO")).not.toBeInTheDocument();
        expect(screen.queryByText(/Créditos/)).not.toBeInTheDocument();
        expect(screen.getByText(PLATFORM_ACCOUNT_COPY.roleTrainer)).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.changePassword) })
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: PLATFORM_ACCOUNT_COPY.deleteAccount })
        ).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^Guardar$/ })).not.toBeInTheDocument();
    });

    it("abre editar perfil en modal premium y Cancelar cierra", async () => {
        const user = userEvent.setup();
        setAuthenticatedUser(validTrainerUser);
        render(<Account />);

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        );

        expect(
            await screen.findByRole("heading", { name: PLATFORM_ACCOUNT_COPY.editTitle })
        ).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre/)).toHaveValue(validTrainerUser.nombre);

        await user.click(screen.getByRole("button", { name: PLATFORM_ACCOUNT_COPY.cancel }));

        expect(
            screen.queryByRole("heading", { name: PLATFORM_ACCOUNT_COPY.editTitle })
        ).not.toBeInTheDocument();
    });

    it("cancelar editar perfil descarta el borrador al reabrir", async () => {
        const user = userEvent.setup();
        setAuthenticatedUser(validTrainerUser);
        render(<Account />);

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        );
        const firstName = await screen.findByLabelText(/Nombre/);
        await user.clear(firstName);
        await user.type(firstName, "NombreDescartado");
        await user.click(screen.getByRole("button", { name: PLATFORM_ACCOUNT_COPY.cancel }));

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        );

        expect(await screen.findByLabelText(/Nombre/)).toHaveValue(validTrainerUser.nombre);
        expect(screen.getByText(`${validTrainerUser.nombre} ${validTrainerUser.apellidos}`)).toBeInTheDocument();
    });

    it("el admin también recupera el perfil guardado al cancelar", async () => {
        const user = userEvent.setup();
        setAuthenticatedUser(validAdminUser);
        render(<Account />);

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        );
        const firstName = await screen.findByLabelText(/Nombre/);
        await user.clear(firstName);
        await user.type(firstName, "AdminDescartado");
        await user.click(screen.getByRole("button", { name: PLATFORM_ACCOUNT_COPY.cancel }));

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.editProfile) })
        );

        expect(await screen.findByLabelText(/Nombre/)).toHaveValue(validAdminUser.nombre);
    });

    it("cancelar cambiar contraseña vacía los campos al reabrir", async () => {
        const user = userEvent.setup();
        setAuthenticatedUser(validTrainerUser);
        render(<Account />);

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.changePassword) })
        );
        await user.type(await screen.findByLabelText(/Contraseña actual/), "texto-descartado");
        await user.click(screen.getByRole("button", { name: PLATFORM_ACCOUNT_COPY.cancel }));

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.changePassword) })
        );

        expect(await screen.findByLabelText(/Contraseña actual/)).toHaveValue("");
    });

    it("pide confirmación antes de cerrar sesión", async () => {
        const user = userEvent.setup();
        setAuthenticatedUser(validTrainerUser);
        render(<Account />);

        await user.click(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.logout) })
        );

        expect(await screen.findByRole("heading", { name: "¿Cerrar sesión?" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Cancelar" }));

        expect(screen.queryByRole("heading", { name: "¿Cerrar sesión?" })).not.toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: new RegExp(PLATFORM_ACCOUNT_COPY.logout) })
        ).toBeInTheDocument();
    });

    it("el admin no ve eliminar cuenta", () => {
        setAuthenticatedUser(validAdminUser);
        render(<Account />);

        expect(screen.getByText(PLATFORM_ACCOUNT_COPY.roleAdmin)).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: PLATFORM_ACCOUNT_COPY.deleteAccount })
        ).not.toBeInTheDocument();
    });
});
