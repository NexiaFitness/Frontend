/**
 * KPICard.test.tsx — La tendencia vacía no dibuja flecha. Un texto no es un cero.
 */

import { ClipboardCheck } from "lucide-react";
import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { KPICard } from "../KPICard";
import {
    TRAINER_DASHBOARD_COPY,
    trainerDashboardTrendLabel,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";

const base = {
    value: "40%",
    label: "Adherencia al Plan",
    description: "planificado vs ejecutado",
    icon: ClipboardCheck,
};

describe("KPICard trend", () => {
    it("oculta la flecha cuando no hay tendencia", () => {
        render(<KPICard {...base} trend="" />);

        expect(screen.getByText("planificado vs ejecutado")).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_DASHBOARD_COPY.noPreviousPeriod)).not.toBeInTheDocument();
        expect(document.querySelector(".lucide-minus")).toBeNull();
    });

    it("muestra el periodo anterior como texto, sin flecha de menos", () => {
        const label = trainerDashboardTrendLabel("no_previous_period");
        render(<KPICard {...base} trend={label} />);

        const text = screen.getByText(TRAINER_DASHBOARD_COPY.noPreviousPeriod);
        expect(text).toBeInTheDocument();
        expect(text.parentElement?.querySelector("svg")).toBeNull();
        expect(screen.queryByText("no_previous_period")).not.toBeInTheDocument();
    });

    it("pinta la subida cuando el porcentaje es un número", () => {
        render(<KPICard {...base} trend="+12.5%" />);

        const text = screen.getByText("+12.5%");
        expect(text.parentElement?.querySelector("svg")).not.toBeNull();
    });
});
