/**
 * DatePickerButton.a11y.test.tsx — El disparador anuncia la fecha visible.
 * Contexto: el nombre accesible no puede quedarse en «Seleccionar fecha» si ya hay día.
 */

import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { DatePickerButton } from "../DatePickerButton";

describe("DatePickerButton a11y", () => {
    it("incluye la fecha visible en el nombre accesible", () => {
        render(
            <DatePickerButton
                id="create-session-date"
                label="Seleccionar fecha"
                value="2026-12-21"
                onChange={() => undefined}
            />
        );

        const trigger = screen.getByRole("button", { name: /Seleccionar fecha: 21 dic 2026/ });
        expect(trigger).toHaveAttribute("id", "create-session-date");
        expect(trigger).toHaveTextContent("21 dic 2026");
    });
});
