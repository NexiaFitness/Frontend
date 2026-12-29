/**
 * SessionReviewPlanTable.test.tsx — Hecho no dice «Sin dato» mientras carga el resumen.
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@/test-utils/render";

import { SessionReviewPlanTable } from "../SessionReviewPlanTable";

const session = {
    session_date: "2026-12-28",
    session_type: "strength",
    status: "planned",
    planned_duration: 60,
    actual_duration: null,
    planned_intensity: 5,
    planned_volume: 5,
};

describe("SessionReviewPlanTable", () => {
    it("mientras carga el resumen no enseña Sin dato en volumen ni intensidad", () => {
        render(
            <SessionReviewPlanTable
                session={session}
                outcome={null}
                outcomePending
                qualitiesLine={null}
            />,
        );
        expect(screen.getAllByText("Cargando lo hecho…")).toHaveLength(2);
        expect(screen.getByText("Sin dato")).toBeInTheDocument();
    });

    it("si el resumen falla no finge que el atleta no dejó dato", () => {
        render(
            <SessionReviewPlanTable
                session={session}
                outcome={null}
                outcomeFailed
                qualitiesLine={null}
            />,
        );
        expect(screen.getAllByText("No se pudo cargar lo hecho")).toHaveLength(2);
    });

    it("con el resumen, lo hecho se lee como el dibujo", () => {
        render(
            <SessionReviewPlanTable
                session={session}
                outcome={{ completed: "1 de 3 series", effort: "Esfuerzo 10 de 10" }}
                qualitiesLine={null}
            />,
        );
        expect(screen.getByText("1 de 3 series")).toBeInTheDocument();
        expect(screen.getByText("Esfuerzo 10 de 10")).toBeInTheDocument();
        expect(screen.getByText("Sin dato")).toBeInTheDocument();
    });

    it("Hecha el solo sale si la sesión está completada", () => {
        const { rerender } = render(
            <SessionReviewPlanTable
                session={{
                    ...session,
                    performed_on: "2026-12-27",
                    status: "planned",
                }}
                outcome={{ completed: "1 de 3 series", effort: "Esfuerzo 10 de 10" }}
                qualitiesLine={null}
            />,
        );
        expect(screen.queryByText(/Hecha el/)).not.toBeInTheDocument();

        rerender(
            <SessionReviewPlanTable
                session={{
                    ...session,
                    performed_on: "2026-12-27",
                    status: "completed",
                }}
                outcome={{ completed: "1 de 3 series", effort: "Esfuerzo 10 de 10" }}
                qualitiesLine={null}
            />,
        );
        expect(screen.getByText(/Hecha el 27 dic 2026/)).toBeInTheDocument();
    });
});
