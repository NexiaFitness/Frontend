/**
 * orgSupervisionCopy.test.ts — Cifras y días del portal.
 * Contexto: F1-P5b. Menos de cuatro sesiones no es 0 %. La banda sigue a PD-DIR-01.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { describe, expect, it } from "vitest";
import type { SupervisionHome } from "@nexia/shared";
import {
    centerAttentionCountCell,
    centerInactive14dCell,
    centerWithoutTrainerCell,
} from "../orgCentersPresentation";
import {
    adherenceLabel,
    formatSatisfactionTrend,
    homeFigures,
    homeTeamIdleCopy,
    orgHomeArrow,
    orgHomeCountArrow,
    orgHomeSentence,
    relativeDayLabel,
} from "../orgSupervisionCopy";

const emptyHome: SupervisionHome = {
    attention_count: 0,
    without_trainer_count: 0,
    inactive_14d_count: 0,
    active_clients: 2,
    paused_clients: 0,
    compliance_status: "insufficient",
    compliance_ratio: null,
    compliance_completed: 1,
    compliance_due: 2,
    satisfaction_average: null,
    satisfaction_count: 0,
    queue: [],
    queue_total: 0,
};

describe("centros directorio §3.6", () => {
    it("columnas operativas separadas", () => {
        expect(centerAttentionCountCell({ attention_count: 0, without_trainer_count: 0 })).toEqual({
            value: "0",
            tone: "success",
        });
        expect(centerAttentionCountCell({ attention_count: 3, without_trainer_count: 1 })).toEqual({
            value: "3",
            tone: "destructive",
        });
        expect(centerWithoutTrainerCell({ without_trainer_count: 2, attention_count: 0 })).toEqual({
            value: "2",
            tone: "warning",
        });
        expect(centerInactive14dCell({ inactive_14d_count: 4 })).toEqual({
            value: "4",
            tone: "attention",
        });
    });
});

describe("homeFigures", () => {
    it("pinta la atención con su tono y deja las otras cifras en primer plano", () => {
        const quiet = homeFigures(emptyHome, 1);
        expect(quiet[0]).toMatchObject({ value: "0", tone: "success", paintValue: true });
        expect(quiet[1]?.paintValue).toBeUndefined();
        expect(quiet).toHaveLength(2);
        expect(quiet.every((figure) => figure.caption == null)).toBe(true);
        expect(quiet.every((figure) => figure.trend == null)).toBe(true);

        const urgent = homeFigures({ ...emptyHome, attention_count: 2, without_trainer_count: 1 }, 1);
        expect(urgent[0]).toMatchObject({ value: "2", tone: "destructive", paintValue: true });
    });

    it("dice la verdad cuando hay equipo y nadie tiene clientes", () => {
        expect(homeTeamIdleCopy(true)).toBe("Nadie de este centro tiene clientes.");
        expect(homeTeamIdleCopy(false)).toBe("Nadie de la empresa tiene clientes.");
    });

    it("muestra en pausa en la meta de activos sin mezclar el conteo", () => {
        const figures = homeFigures({ ...emptyHome, active_clients: 6, paused_clients: 2 }, 3);
        expect(figures[1]).toMatchObject({ value: "6", meta: "3 centros · 2 en pausa" });
    });

    it("deja la ventana fuera de las cifras en vivo", () => {
        const figures = homeFigures(emptyHome, 1);
        expect(figures.map((figure) => figure.label)).toEqual([
            "Requieren atención",
            "Clientes activos",
        ]);
    });

    it("no dice que todos tienen entrenador cuando no hay clientes", () => {
        const figures = homeFigures({ ...emptyHome, active_clients: 0 }, 1);
        expect(figures[0]?.meta).toBeUndefined();
    });

    it("dice que todos tienen entrenador cuando hay clientes y ninguno está sin él", () => {
        const figures = homeFigures(emptyHome, 1);
        expect(figures[0]?.meta).toBe("Todos tienen entrenador");
    });

    it("deja la satisfacción fuera de las tarjetas de Inicio", () => {
        const figures = homeFigures(
            { ...emptyHome, satisfaction_count: 3, satisfaction_trend: "" },
            1,
        );
        expect(figures.map((figure) => figure.label)).not.toContain("Satisfacción 28 días");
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
        expect(up[1]?.trend).toBeUndefined();
        expect(up[1]?.caption).toBeUndefined();
        expect(up).toHaveLength(2);
        expect(orgHomeArrow("+0.0")).toBeUndefined();
        expect(orgHomeArrow("no_previous_period")).toBeUndefined();
        expect(orgHomeCountArrow("0")).toBeUndefined();
        expect(orgHomeCountArrow("no_previous_period")).toBeUndefined();
    });

    it("la frase del periodo anterior no lleva flecha", () => {
        expect(orgHomeSentence("no_previous_period")).toEqual({
            arrow: null,
            label: "Sin periodo anterior",
        });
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
