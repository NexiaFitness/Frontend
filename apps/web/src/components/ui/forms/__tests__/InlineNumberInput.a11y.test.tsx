/**
 * InlineNumberInput.a11y.test.tsx — El campo numérico expone id y name.
 * Contexto: Chrome marca inputs del constructor sin id ni name.
 */

import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { InlineNumberInput } from "../InlineNumberInput";

describe("InlineNumberInput a11y", () => {
    it("asigna id y name cuando el padre no los pasa", () => {
        render(<InlineNumberInput aria-label="Series" value="3" onChange={() => undefined} />);

        const input = screen.getByLabelText("Series");
        expect(input).toHaveAttribute("id");
        expect(input.getAttribute("id")).toBeTruthy();
        expect(input).toHaveAttribute("name");
        expect(input.getAttribute("name")).toBeTruthy();
    });
});
