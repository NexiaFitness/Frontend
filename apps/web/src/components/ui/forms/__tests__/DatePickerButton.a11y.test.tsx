/**
 * DatePickerButton.a11y.test.tsx — El disparador anuncia la fecha visible.
 * Contexto: el nombre accesible no puede quedarse en «Seleccionar fecha» si ya hay día.
 */

import { fireEvent, screen } from "@testing-library/react";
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

    it("los días fuera del límite se distinguen, y el elegido también", () => {
        render(
            <DatePickerButton label="Hasta" value="2026-12-15" max="2026-12-21" onChange={() => undefined} />
        );
        fireEvent.click(screen.getByRole("button", { name: /Hasta/ }));
        const cell = (name: RegExp) => screen.getByRole("button", { name }).closest("td");
        expect(cell(/23 de diciembre/)).toHaveClass("opacity-40");
        expect(cell(/20 de diciembre/)).not.toHaveClass("opacity-40");
        expect(cell(/15 de diciembre/)?.className).toContain("bg-primary");
    });
});
