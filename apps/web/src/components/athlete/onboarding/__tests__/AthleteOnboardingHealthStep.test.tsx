/**
 * AthleteOnboardingHealthStep — teléfono y lesiones con controles premium.
 */

import { screen } from "@testing-library/react";
import type { ClientFormData } from "@nexia/shared/types/client";
import { render } from "@/test-utils/render";
import { AthleteOnboardingHealthStep } from "../AthleteOnboardingHealthStep";

const formData: ClientFormData = {
    nombre: "",
    apellidos: "",
    mail: "",
};

describe("AthleteOnboardingHealthStep", () => {
    it("asocia las etiquetas y usa el control premium", () => {
        render(
            <AthleteOnboardingHealthStep
                formData={formData}
                errors={{}}
                updateField={() => undefined}
            />,
        );

        const phone = screen.getByLabelText("Teléfono");
        const injuries = screen.getByLabelText("Lesiones o limitaciones relevantes");
        expect(phone.className).toContain("bg-surface-2/40");
        expect(injuries.className).toContain("bg-surface-2/40");
    });
});
