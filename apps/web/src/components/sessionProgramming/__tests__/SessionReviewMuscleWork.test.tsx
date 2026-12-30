/**
 * SessionReviewMuscleWork.test.tsx — Lo hecho de lo previsto, por músculo.
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@/test-utils/render";
import { SessionReviewMuscleWork } from "../SessionReviewMuscleWork";

const chest = { muscle_group_id: 1, name_es: "Pectoral", planned_sets: 3, performed_sets: 2 };
const triceps = { muscle_group_id: 2, name_es: "Tríceps", planned_sets: 1.5, performed_sets: 1 };

describe("SessionReviewMuscleWork", () => {
    it("enseña las hechas de las previstas con coma decimal", () => {
        render(<SessionReviewMuscleWork muscles={[chest, triceps]} unknownBlocks={[]} />);
        expect(screen.getByText("2 de 3")).toBeInTheDocument();
        expect(screen.getByText("1 de 1,5")).toBeInTheDocument();
        expect(screen.getByRole("progressbar", { name: "Pectoral: 2 de 3" })).toHaveAttribute(
            "aria-valuenow",
            "67",
        );
        expect(screen.queryByText(/Sin contar/)).not.toBeInTheDocument();
    });

    it("más rondas de las previstas llenan la barra sin pasarse", () => {
        render(
            <SessionReviewMuscleWork muscles={[{ ...chest, performed_sets: 5 }]} unknownBlocks={[]} />,
        );
        expect(screen.getByRole("progressbar", { name: "Pectoral: 5 de 3" })).toHaveAttribute(
            "aria-valuenow",
            "100",
        );
    });

    it("un músculo hecho sin estar previsto lo dice", () => {
        render(
            <SessionReviewMuscleWork
                muscles={[{ ...chest, planned_sets: 0, performed_sets: 1 }]}
                unknownBlocks={[]}
            />,
        );
        expect(screen.getByText("1, sin prever")).toBeInTheDocument();
    });

    it("un bloque sin cifra se nombra una vez y no se suma", () => {
        render(<SessionReviewMuscleWork muscles={[chest]} unknownBlocks={["emom", "emom"]} />);
        expect(
            screen.getByText("Sin contar las series de EMOM: no se registró cuántas se hicieron."),
        ).toBeInTheDocument();
    });
});
