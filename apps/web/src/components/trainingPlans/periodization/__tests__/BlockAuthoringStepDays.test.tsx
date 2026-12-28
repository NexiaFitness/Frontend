/**
 * BlockAuthoringStepDays.test.tsx — Un día fuera del rango se puede quitar, no añadir.
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { render } from "@/test-utils/render";
import { BlockAuthoringStepDays } from "../BlockAuthoringStepDays";

describe("BlockAuthoringStepDays", () => {
    it("deja quitar un día activo que ya no cae en el bloque", async () => {
        const onToggleDay = vi.fn();
        render(
            <BlockAuthoringStepDays
                activeDays={[1, 3, 5]}
                onToggleDay={onToggleDay}
                startDate="2026-12-28"
                endDate="2026-12-31"
            />,
        );

        const friday = screen.getByRole("button", {
            name: "V: Este día no cae dentro del bloque.",
        });
        expect(friday).toBeEnabled();
        await userEvent.click(friday);
        expect(onToggleDay).toHaveBeenCalledWith(5);

        const saturday = screen.getByRole("button", {
            name: "S: Este día no cae dentro del bloque.",
        });
        expect(saturday).toBeDisabled();
        await userEvent.click(saturday);
        expect(onToggleDay).toHaveBeenCalledTimes(1);
    });
});
