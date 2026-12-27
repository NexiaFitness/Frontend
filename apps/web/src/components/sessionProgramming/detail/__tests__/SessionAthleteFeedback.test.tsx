import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const query = vi.fn();
vi.mock("@nexia/shared/api/trainingSessionsApi", () => ({
    useGetSessionFeedbackQuery: (...args: unknown[]) => query(...args),
}));

import { SessionAthleteFeedback } from "../SessionAthleteFeedback";

describe("SessionAthleteFeedback", () => {
    beforeEach(() => query.mockReset());

    it("enseña el esfuerzo que dio el atleta y sus molestias", () => {
        query.mockReturnValue({
            currentData: { perceived_effort: 6, fatigue_level: null, pain_or_discomfort: "Rodilla", notes: null },
        });
        render(<SessionAthleteFeedback sessionId={5033} />);
        expect(screen.getByText("Valoración del atleta")).toBeInTheDocument();
        expect(screen.getByText("6 de 10")).toBeInTheDocument();
        expect(screen.queryByText("Fatiga")).not.toBeInTheDocument();
        expect(screen.getByText("Molestias: Rodilla")).toBeInTheDocument();
    });

    it("sin feedback no enseña nada", () => {
        query.mockReturnValue({ currentData: undefined });
        const { container } = render(<SessionAthleteFeedback sessionId={1} />);
        expect(container).toBeEmptyDOMElement();
    });
});
