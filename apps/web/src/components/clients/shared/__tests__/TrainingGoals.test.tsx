/**
 * TrainingGoals — objetivo y fecha usan los controles de la app.
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ClientFormData } from "@nexia/shared/types/client";
import { TRAINING_GOAL_ENUM } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { TrainingGoals } from "../TrainingGoals";

const formData: ClientFormData = {
    nombre: "",
    apellidos: "",
    mail: "",
};

describe("TrainingGoals", () => {
    it("usa el desplegable y el calendario de la app, no los controles nativos", () => {
        render(
            <TrainingGoals
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        expect(document.querySelector("select")).not.toBeInTheDocument();
        expect(document.querySelector('input[type="date"]')).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Objetivo" })).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Fecha de definición del objetivo" }),
        ).toBeInTheDocument();
    });

    it("guarda el objetivo elegido en el desplegable", async () => {
        const user = userEvent.setup();
        const updateField = vi.fn();
        render(
            <TrainingGoals
                formData={formData}
                errors={{}}
                updateField={updateField}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Objetivo" }));
        await user.click(screen.getByRole("option", { name: "Hipertrofia muscular" }));

        expect(updateField).toHaveBeenCalledWith(
            "objetivo_entrenamiento",
            TRAINING_GOAL_ENUM.HIPERTROFIA,
        );
    });
});
