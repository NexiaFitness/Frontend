/**
 * SessionReviewMetrics.test.tsx — La revisión no inventa una carga que nadie ha fijado.
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DurationMetric, LoadMetric } from "../SessionReviewMetrics";

describe("LoadMetric", () => {
    it("sin carga fijada lo dice y no pinta el medidor", () => {
        render(<LoadMetric tone="volume" label="Volumen" planned={null} outcome={null} />);
        expect(screen.getByText("Sin fijar")).toBeInTheDocument();
        expect(screen.queryByText("5/10")).toBeNull();
    });

    it("con carga enseña el nivel", () => {
        const { container } = render(
            <LoadMetric tone="volume" label="Volumen" planned={8} outcome="Completado: 8 de 12 series" />,
        );
        expect(container).toHaveTextContent("8/10");
        expect(container).toHaveTextContent("Completado: 8 de 12 series");
    });

    it("sin empezar no habla de lo hecho", () => {
        const { container } = render(<DurationMetric planned={60} actual={null} />);
        expect(container).toHaveTextContent("Programado: 60 min");
        expect(container).not.toHaveTextContent("Hecho");
    });
});
