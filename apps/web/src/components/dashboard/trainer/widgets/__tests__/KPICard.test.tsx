/**
 * KPICard.test.tsx — La tendencia vacía no dibuja flecha. Un texto no es un cero.
 */

import { ClipboardCheck } from "lucide-react";
import { screen } from "@testing-library/react";
import { render } from "@/test-utils/render";
import { KPICard } from "../KPICard";
import {
    TRAINER_DASHBOARD_COPY,
    trainerDashboardAdherenceValue,
    trainerDashboardSatisfactionValue,
    trainerDashboardTrendLabel,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";

const base = {
    value: "40%",
    label: "Adherencia al Plan",
    description: TRAINER_DASHBOARD_COPY.window28,
    icon: ClipboardCheck,
};

describe("KPICard trend", () => {
    it("oculta la flecha cuando no hay tendencia", () => {
        render(<KPICard {...base} trend="" />);

        expect(screen.getByText(TRAINER_DASHBOARD_COPY.window28)).toBeInTheDocument();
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

    it("pinta la subida cuando la diferencia son puntos", () => {
        const label = trainerDashboardTrendLabel("+12.5");
        render(<KPICard {...base} trend={label} />);

        const text = screen.getByText("+12,5");
        expect(text.parentElement?.querySelector("svg")).not.toBeNull();
        expect(screen.queryByText("+12.5%")).not.toBeInTheDocument();
    });

    it("pinta la bajada con coma decimal y sin flecha de subida", () => {
        const label = trainerDashboardTrendLabel("-3.5");
        render(<KPICard {...base} trend={label} />);

        const text = screen.getByText("-3,5");
        expect(text.className).toContain("text-destructive");
        expect(text.textContent).not.toContain("%");
    });

    it("la cifra no parte palabras y baja a text-xl bajo sm", () => {
        render(<KPICard {...base} value="No programada" trend="" />);

        const value = screen.getByText("No programada");
        expect(value.className).toContain("break-normal");
        expect(value.className).toContain("max-sm:text-xl");
        expect(value.className).not.toContain("break-words");
    });

    it("no publica un cero cuando el periodo no llega al mínimo", () => {
        expect(trainerDashboardAdherenceValue(0, "insufficient")).toBe(
            TRAINER_DASHBOARD_COPY.noPeriodData,
        );
        expect(trainerDashboardSatisfactionValue(4.1, false)).toBe(
            TRAINER_DASHBOARD_COPY.noPeriodData,
        );
        expect(trainerDashboardAdherenceValue(75, "value")).toBe("75,0\u00A0%");
        expect(trainerDashboardSatisfactionValue(4.1, true)).toBe("4,1/5");
    });
});
