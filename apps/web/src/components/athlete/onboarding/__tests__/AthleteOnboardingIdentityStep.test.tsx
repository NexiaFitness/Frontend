/**
 * AthleteOnboardingIdentityStep — sexo y fecha usan los controles de la app.
 *
 * El select nativo y el input date pintan el menú del sistema y un icono
 * de calendario que no sigue el tema. Este test fija ese contrato.
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ClientFormData } from "@nexia/shared/types/client";
import { GENDER_ENUM } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { AthleteOnboardingIdentityStep } from "../AthleteOnboardingIdentityStep";

const formData: ClientFormData = {
    nombre: "",
    apellidos: "",
    mail: "",
};

describe("AthleteOnboardingIdentityStep", () => {
    it("usa el desplegable y el calendario de la app, no los controles nativos", () => {
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
        expect(document.querySelector('input[type="date"]')).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sexo" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Fecha de nacimiento" })).toBeInTheDocument();
    });

    it("deja el IMC en su propia fila, fuera de la rejilla de peso y altura", () => {
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        const grid = document.querySelector("[class*='auto-fit']");
        expect(grid).not.toBeNull();
        expect(grid?.textContent).not.toMatch(/Auto-calculado/);
        expect(screen.getByText("Auto-calculado")).toBeInTheDocument();
    });

    it("guarda el sexo elegido en el desplegable", async () => {
        const user = userEvent.setup();
        const updateField = vi.fn();
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={updateField}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Sexo" }));
        await user.click(screen.getByRole("option", { name: "Masculino" }));

        expect(updateField).toHaveBeenCalledWith("sexo", GENDER_ENUM.MASCULINO);
    });

    it("asocia las etiquetas de peso y altura con sus campos", () => {
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        expect(screen.getByLabelText(/Peso/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Altura/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Fecha de nacimiento/)).toBeInTheDocument();
        expect(screen.getByLabelText(/Sexo/)).toBeInTheDocument();
    });

    it("deja teclear un peso con decimal sin convertirlo en cero", async () => {
        const user = userEvent.setup();
        const updateField = vi.fn();
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={updateField}
            />,
        );

        const peso = screen.getByLabelText(/Peso/);
        await user.clear(peso);
        await user.type(peso, "75.5");

        expect(peso).toHaveValue(75.5);
        expect(updateField).toHaveBeenCalledWith("peso", 75.5);
    });

    it("pinta peso y altura con el control premium", () => {
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        expect(screen.getByLabelText(/Peso/).className).toContain("bg-surface-2/40");
        expect(screen.getByLabelText(/Altura/).className).toContain("bg-surface-2/40");
    });

    it("no deja avanzar el calendario más allá de hoy", async () => {
        const user = userEvent.setup();
        render(
            <AthleteOnboardingIdentityStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Fecha de nacimiento" }));

        expect(screen.getByRole("button", { name: "Mes siguiente" })).toBeDisabled();
    });
});
