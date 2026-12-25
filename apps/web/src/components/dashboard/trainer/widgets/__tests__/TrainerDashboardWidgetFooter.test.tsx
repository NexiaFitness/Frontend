/**
 * TrainerDashboardWidgetFooter.test.tsx — El pie de card navega o despliega.
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { TrainerDashboardWidgetFooter } from "../TrainerDashboardWidgetFooter";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";

describe("TrainerDashboardWidgetFooter", () => {
    it("pinta las salidas de Hoy y dispara cada acción", async () => {
        const user = userEvent.setup();
        const onSessions = vi.fn();
        const onAgenda = vi.fn();

        render(
            <TrainerDashboardWidgetFooter
                items={[
                    {
                        id: "sessions",
                        label: TRAINER_DASHBOARD_COPY.viewSessions,
                        onClick: onSessions,
                    },
                    {
                        id: "agenda",
                        label: TRAINER_DASHBOARD_COPY.viewAgenda,
                        onClick: onAgenda,
                    },
                ]}
            />,
        );

        await user.click(screen.getByRole("button", { name: TRAINER_DASHBOARD_COPY.viewSessions }));
        await user.click(screen.getByRole("button", { name: TRAINER_DASHBOARD_COPY.viewAgenda }));

        expect(onSessions).toHaveBeenCalledTimes(1);
        expect(onAgenda).toHaveBeenCalledTimes(1);
    });

    it("marca el desplegable con aria-expanded", () => {
        render(
            <TrainerDashboardWidgetFooter
                items={[
                    {
                        id: "more",
                        label: TRAINER_DASHBOARD_COPY.viewMoreActivity,
                        onClick: vi.fn(),
                        kind: "expand",
                    },
                ]}
            />,
        );

        expect(
            screen.getByRole("button", { name: TRAINER_DASHBOARD_COPY.viewMoreActivity }),
        ).toHaveAttribute("aria-expanded", "false");
    });
});
