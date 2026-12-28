/**
 * AthleteLoggingNumericField.test.tsx — Vacío no se convierte en el mínimo.
 * Contexto: R11 del run; borrar repeticiones debe dejar el campo vacío.
 * Notas de mantenimiento: allowEmpty dispara onClearValue; sin allowEmpty el blur sigue forzando min.
 */

import { useState } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { ATHLETE_MAX_WEIGHT_KG } from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import { AthleteLoggingNumericField } from "../AthleteLoggingNumericField";

function RepsField({ allowEmpty }: { allowEmpty: boolean }) {
    const [reps, setReps] = useState(10);
    return (
        <AthleteLoggingNumericField
            label="Repeticiones"
            value={allowEmpty && reps <= 0 ? null : reps}
            onChange={setReps}
            onClearValue={() => setReps(0)}
            allowEmpty={allowEmpty}
            min={1}
        />
    );
}

describe("AthleteLoggingNumericField", () => {
    it("con allowEmpty, borrar el valor no lo sustituye por el mínimo", async () => {
        const user = userEvent.setup();
        render(<RepsField allowEmpty />);

        const input = screen.getByLabelText("Repeticiones");
        await user.click(input);
        await user.clear(input);
        await user.tab();

        expect(input).toHaveValue("");
    });

    it("sin allowEmpty, el blur vacío vuelve al mínimo", async () => {
        const user = userEvent.setup();
        render(<RepsField allowEmpty={false} />);

        const input = screen.getByLabelText("Repeticiones");
        await user.click(input);
        await user.clear(input);
        await user.tab();

        expect(input).toHaveValue("1");
    });

    it("al enfocar y teclear sustituye el valor (no concatena 25→26 en 2526)", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <AthleteLoggingNumericField
                label="Peso"
                value={25}
                onChange={onChange}
                allowDecimal
                inputMode="decimal"
                max={ATHLETE_MAX_WEIGHT_KG}
            />
        );

        const input = screen.getByLabelText("Peso");
        await user.click(input);
        await user.keyboard("26");

        expect(onChange).toHaveBeenLastCalledWith(26);
        expect(onChange).not.toHaveBeenCalledWith(2526);
    });

    it("respeta el máximo de peso al confirmar el borrador", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <AthleteLoggingNumericField
                label="Peso"
                value={40}
                onChange={onChange}
                allowDecimal
                inputMode="decimal"
                max={ATHLETE_MAX_WEIGHT_KG}
            />
        );

        const input = screen.getByLabelText("Peso");
        await user.click(input);
        await user.keyboard("1500");
        await user.tab();

        expect(onChange).toHaveBeenLastCalledWith(ATHLETE_MAX_WEIGHT_KG);
    });
});
