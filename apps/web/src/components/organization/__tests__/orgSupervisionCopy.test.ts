/**
 * orgSupervisionCopy.test.ts — Cifras y días del portal.
 * Contexto: F1-P5b. Menos de cuatro sesiones no es 0 %. La banda sigue a PD-DIR-01.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { describe, expect, it } from "vitest";
import type { SupervisionHome } from "@nexia/shared";
import { centerAttentionCell } from "../orgCentersPresentation";
import {
    adherenceLabel,
    formatSatisfactionTrend,
    homeFigures,
    homeTeamIdleCopy,
    orgHomeArrow,
    orgHomeCountArrow,
    relativeDayLabel,
} from "../orgSupervisionCopy";

const emptyHome: SupervisionHome = {
    attention_count: 0,
    without_trainer_count: 0,
    active_clients: 2,
    compliance_status: "insufficient",
    compliance_ratio: null,
    compliance_completed: 1,
    compliance_due: 2,
    satisfaction_average: null,
    satisfaction_count: 0,
    queue: [],
    queue_total: 0,
};

describe("centerAttentionCell", () => {
    it("dice el hecho que la fila sí conoce y el cero va en verde", () => {
        expect(centerAttentionCell({ attention_count: 0, without_trainer_count: 0 })).toEqual({
            value: "0",
            tone: "success",
        });
        expect(centerAttentionCell({ attention_count: 1, without_trainer_count: 1 })).toEqual({
            value: "1 sin entrenador",
            tone: "destructive",
        });
        expect(centerAttentionCell({ attention_count: 5, without_trainer_count: 1 })).toEqual({
            value: "5 · 1 sin entrenador",
            tone: "destructive",
        });
        expect(centerAttentionCell({ attention_count: 1, without_trainer_count: 0 })).toEqual({
            value: "1",
            tone: "warning",
        });
    });
});

describe("homeFigures", () => {
    it("pinta la atención con su tono y deja las otras cifras en primer plano", () => {
        const quiet = homeFigures(emptyHome, 1);
        expect(quiet[0]).toMatchObject({ value: "0", tone: "success", paintValue: true });
        expect(quiet[1]?.paintValue).toBeUndefined();
        expect(quiet[3]).toMatchObject({ value: "Sin datos", tone: "neutral" });
        expect(quiet[3]?.paintValue).toBeUndefined();

        const urgent = homeFigures({ ...emptyHome, attention_count: 2, without_trainer_count: 1 }, 1);
        expect(urgent[0]).toMatchObject({ value: "2", tone: "destructive", paintValue: true });
    });

    it("dice la verdad cuando hay equipo y nadie tiene clientes", () => {
        expect(homeTeamIdleCopy(true)).toBe("Nadie de este centro tiene clientes.");
        expect(homeTeamIdleCopy(false)).toBe("Nadie de la empresa tiene clientes.");
    });

    it("no pinta 0 % cuando todavía no hay cuatro sesiones", () => {
        const figures = homeFigures(emptyHome, 1);
        expect(figures[2]?.value).toBe("Sin datos");
        expect(figures.map((figure) => figure.label)).toEqual([
            "Requieren atención",
            "Clientes activos",
            "Cumplimiento 28 días",
            "Satisfacción 28 días",
        ]);
    });

    it("marca el cumplimiento por debajo de la mitad como urgente", () => {
        const figures = homeFigures(
            {
                ...emptyHome,
                compliance_status: "value",
                compliance_ratio: 0.25,
                compliance_completed: 1,
                compliance_due: 4,
            },
            1,
        );
        expect(figures[2]).toMatchObject({ value: "25 %", tone: "destructive" });
    });

    it("no dice que todos tienen entrenador cuando no hay clientes", () => {
        const figures = homeFigures({ ...emptyHome, active_clients: 0 }, 1);
        expect(figures[0]?.meta).toBeUndefined();
    });

    it("dice que todos tienen entrenador cuando hay clientes y ninguno está sin él", () => {
        const figures = homeFigures(emptyHome, 1);
        expect(figures[0]?.meta).toBe("Todos tienen entrenador");
    });

    it("oculta la media de satisfacción con menos de cuatro valoraciones", () => {
        const figures = homeFigures(
            { ...emptyHome, satisfaction_count: 3, satisfaction_trend: "" },
            1,
        );
        expect(figures[3]).toMatchObject({ value: "Sin datos", meta: undefined });
    });

    it("escribe Sin periodo anterior cuando el periodo actual ya vale y el anterior no", () => {
        const figures = homeFigures(
            {
                ...emptyHome,
                satisfaction_average: 4.2,
                satisfaction_count: 4,
                satisfaction_trend: "no_previous_period",
            },
            1,
        );
        expect(figures[3]).toMatchObject({ value: "4,2", meta: "Sin periodo anterior" });
    });

    it("escribe el cambio en puntos con coma", () => {
        expect(formatSatisfactionTrend("+1.0")).toBe("+1,0");
        expect(formatSatisfactionTrend("-0.5")).toBe("-0,5");
    });

    it("pinta flecha solo con un cambio distinto de cero", () => {
        const up = homeFigures(
            {
                ...emptyHome,
                satisfaction_average: 4.5,
                satisfaction_count: 5,
                satisfaction_trend: "+0.5",
                compliance_status: "value",
                compliance_ratio: 0.8,
                compliance_completed: 8,
                compliance_due: 10,
                compliance_trend: "+10.0",
                client_net: "+3",
                active_clients: 4,
            },
            1,
        );
        expect(up[0]?.trend).toBeUndefined();
        expect(up[1]?.trend).toEqual({ arrow: "up", label: "+3" });
        expect(up[2]?.trend).toEqual({ arrow: "up", label: "+10,0" });
        expect(up[3]?.trend).toEqual({ arrow: "up", label: "+0,5" });
        expect(up[3]?.meta).toBe("5 valoraciones");
        expect(orgHomeArrow("+0.0")).toBeUndefined();
        expect(orgHomeArrow("no_previous_period")).toBeUndefined();
        expect(orgHomeCountArrow("0")).toBeUndefined();
        expect(orgHomeCountArrow("no_previous_period")).toBeUndefined();
    });

    it("la frase del periodo anterior no lleva flecha", () => {
        const figures = homeFigures(
            {
                ...emptyHome,
                compliance_status: "value",
                compliance_ratio: 0.8,
                compliance_completed: 8,
                compliance_due: 10,
                compliance_trend: "no_previous_period",
            },
            1,
        );
        expect(figures[2]?.trend).toEqual({
            arrow: null,
            label: "Sin periodo anterior",
        });
        expect(figures[2]?.meta).toBe("8 de 10");
    });
});

describe("adherenceLabel", () => {
    it("escribe la fracción junto al porcentaje", () => {
        expect(adherenceLabel("attention", 2, 4, 0.5)).toBe("2 de 4 · 50 %");
    });
});

describe("relativeDayLabel", () => {
    const today = new Date(2026, 11, 3);

    it("cuenta el día de calendario y no la hora", () => {
        expect(relativeDayLabel("2026-12-01", today, "Sin sesión")).toBe("Hace 2 días");
        expect(relativeDayLabel("2026-12-04", today, "Sin programar")).toBe("Mañana");
        expect(relativeDayLabel(null, today, "Sin sesión")).toBe("Sin sesión");
    });
});
