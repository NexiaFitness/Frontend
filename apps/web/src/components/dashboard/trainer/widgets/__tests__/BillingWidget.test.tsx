/**
 * BillingWidget.test.tsx — El dashboard no enseña cobros inventados.
 */

import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { BillingWidget } from "../BillingWidget";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";

describe("BillingWidget", () => {
    it("muestra el estado vacío y no un importe", () => {
        render(<BillingWidget />);

        expect(screen.getByRole("heading", { name: TRAINER_DASHBOARD_COPY.billingTitle })).toBeInTheDocument();
        expect(screen.getByText(TRAINER_DASHBOARD_COPY.billingEmpty)).toBeInTheDocument();
        expect(screen.queryByText(/este año/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/€/)).not.toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
});
