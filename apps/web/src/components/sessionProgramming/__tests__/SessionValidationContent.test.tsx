/**
 * SessionValidationContent.test.tsx — Test mínimo de presentación pura
 *
 * @author Frontend Team
 * @since v6.5.0 — Fase A review page
 */

import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { SessionValidationContent } from "../SessionValidationContent";
import type { SessionValidationOut } from "@nexia/shared/types/sessionValidation";

const basePayload: SessionValidationOut = {
    training_session_id: 99,
    period_block_id: 1,
    overall_status: "aligned",
    version: "v1",
    disclaimers: [],
    patterns: {
        status: "aligned",
        expected: ["empuje"],
        actual: ["empuje"],
        missing: [],
        extra: [],
    },
    volume: {
        muscle_groups: [
            {
                muscle_group_id: 1,
                name_es: "Pecho",
                weekly_target: 12,
                daily_expected: 4,
                actual_sets: 4,
            },
        ],
    },
    qualities: null,
    intensity: null,
    axial_score: {
        total_score: 40,
        threshold: 100,
        exceeds_threshold: false,
        exercises_count: 1,
        exercises_breakdown: [{ exercise_id: 10, exercise_name: "Press banca", axial_load: "moderada", score: 40, verifiable: true }], unverifiable_count: 0,
    },
    safety_summary: {
        total_checks: 2,
        blocking_count: 0,
        warning_count: 2,
        safe_count: 0, unverifiable_count: 0,
        details: [
            { is_safe: false, status: "unsafe", blocking: false, reason: "Contraindicación rodilla", suggested_alternatives: [] },
            { is_safe: false, status: "unsafe", blocking: false, reason: "Precaución hombro", suggested_alternatives: [] },
        ],
    },
};

describe("SessionValidationContent", () => {
    it("muestra spinner durante carga", () => {
        render(<SessionValidationContent data={null} isLoading error={null} />);
        expect(screen.getByRole("status", { name: /cargando/i })).toBeInTheDocument();
    });

    it("renderiza secciones cuando hay datos", () => {
        render(<SessionValidationContent data={basePayload} isLoading={false} error={null} />);
        expect(screen.getByText("Patrones de movimiento")).toBeInTheDocument();
        expect(screen.getByText("Volumen")).toBeInTheDocument();
        expect(screen.getByText("Carga axial")).toBeInTheDocument();
        expect(screen.getByText("Seguridad")).toBeInTheDocument();
    });

    it("la revisión enseña las filas del constructor, no las de la validación", () => {
        const { container } = render(
            <SessionValidationContent
                data={basePayload}
                isLoading={false}
                error={null}
                layout="review"
                muscleVolumeRows={[
                    {
                        muscleGroupId: 1,
                        nameEs: "Pectorales",
                        accumulated: 0,
                        directSets: 0,
                        indirectSets: 0,
                        draftSets: 0,
                        targetToday: null,
                        todayCovered: "week_complete",
                        listedToday: false,
                        targetCenter: null,
                        status: "reached",
                        weekShortfall: 0,
                        weekTotal: 9,
                        aboveUsualMax: null,
                        dataScope: "session_draft",
                    },
                ]}
                dayLabel="lun 28"
            />,
        );
        expect(screen.getByText("Hoy · lun 28")).toBeInTheDocument();
        expect(screen.getByText("Semana completa")).toBeInTheDocument();
        expect(screen.queryByText("4/4")).not.toBeInTheDocument();
        expect(container.textContent).not.toMatch(/desalineado|desviación|déficit|exceso|%/i);
    });

    it("un músculo de hoy sin número sale en la revisión con las series puestas", () => {
        render(
            <SessionValidationContent
                data={basePayload}
                isLoading={false}
                error={null}
                layout="review"
                muscleVolumeRows={[
                    {
                        muscleGroupId: 8,
                        nameEs: "Zona media / Core",
                        accumulated: 0,
                        directSets: 0,
                        indirectSets: 0,
                        draftSets: 0,
                        targetToday: null,
                        todayCovered: null,
                        listedToday: true,
                        targetCenter: null,
                        status: "no_target",
                        weekShortfall: 0,
                        weekTotal: 0,
                        aboveUsualMax: null,
                        dataScope: "session_draft",
                    },
                ]}
                dayLabel="sáb 13"
            />,
        );
        expect(screen.getByText("Zona media / Core")).toBeInTheDocument();
        expect(screen.getByText("0 series")).toBeInTheDocument();
        expect(screen.queryByText("También trabaja")).not.toBeInTheDocument();
    });

    it("mientras carga el borrador no pinta las cifras de la validación", () => {
        render(
            <SessionValidationContent
                data={basePayload}
                isLoading={false}
                error={null}
                layout="review"
                muscleVolumeRows={[]}
                muscleVolumeLoading
                dayLabel="lun 28"
            />,
        );
        expect(screen.getByText("Calculando las series del día…")).toBeInTheDocument();
        expect(screen.queryByText("4/4")).not.toBeInTheDocument();
    });

    it("si falla el borrador no sustituye las filas por las de la validación", () => {
        render(
            <SessionValidationContent
                data={basePayload}
                isLoading={false}
                error={null}
                layout="review"
                muscleVolumeRows={[]}
                muscleVolumeError
                dayLabel="lun 28"
            />,
        );
        expect(screen.getByText("No se han podido calcular las series del día")).toBeInTheDocument();
        expect(screen.queryByText("4/4")).not.toBeInTheDocument();
    });

    it("al expandir carga axial y seguridad enseña el umbral y los avisos", async () => {
        const user = userEvent.setup();
        render(<SessionValidationContent data={basePayload} isLoading={false} error={null} />);
        await user.click(screen.getByRole("button", { name: /^Carga axial/i }));
        expect(await screen.findByText("Dentro del umbral")).toBeInTheDocument();
        expect(screen.getByText("40 / 100")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Seguridad/i }));
        expect(screen.getByText("Contraindicación rodilla")).toBeInTheDocument();
    });

    it("not_applicable muestra panel neutro, no alerta de error", () => {
        render(
            <SessionValidationContent
                data={{
                    ...basePayload,
                    period_block_id: null,
                    overall_status: "not_applicable",
                    block_resolution_reason: "no_block_for_date",
                    patterns: null,
                    volume: null,
                }}
                isLoading={false}
                error={null}
                layout="review"
            />
        );
        expect(screen.getByText("Fuera de un bloque de fase")).toBeInTheDocument();
        expect(screen.getByText("Seguridad")).toBeInTheDocument();
        expect(screen.getByText("Contraindicación rodilla")).toBeInTheDocument();
        expect(screen.queryByText(/Session does not belong/i)).not.toBeInTheDocument();
    });
});
