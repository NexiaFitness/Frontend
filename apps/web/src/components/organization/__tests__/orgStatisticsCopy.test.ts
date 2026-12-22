/**
 * orgStatisticsCopy.test.ts — Tarjetas, movimiento y atención al cliente.
 * @author Frontend Team
 * @since 2026-12-15
 */

import { describe, expect, it } from "vitest";
import type { OrgPortfolio } from "@nexia/shared";
import {
    ORG_STAT_ACTIVE,
    ORG_STAT_RETENTION,
    careFigures,
    inactive14Label,
    portfolioKpiFigures,
    quietMovementLine,
} from "../orgStatisticsCopy";
import { ORG_WINDOW_COMPLIANCE, ORG_WINDOW_SATISFACTION } from "../orgWindowCopy";
import { clientChange, evolution, portfolio } from "./orgStatisticsFixtures";

function figure(label: string, row: OrgPortfolio = portfolio(), byTrainer = false) {
    return portfolioKpiFigures(row, evolution(), byTrainer).find((item) => item.label === label);
}

describe("portfolioKpiFigures", () => {
    it("los clientes dicen con cuántos empezó y por qué cambia", () => {
        const row = portfolio({
            active_at_end: 50,
            paused_at_end: 1,
            client_change: clientChange({ at_start: 48, net: 2, joined: 3, paused: 1 }),
        });
        expect(figure(ORG_STAT_ACTIVE, row)).toMatchObject({
            value: "50",
            meta: "48 al inicio del periodo · 1 en pausa",
            caption: "+2 · 3 altas, 1 en pausa",
        });
    });

    it("antes del registro no inventa el inicio y la retención dice a partir de qué día", () => {
        expect(figure(ORG_STAT_ACTIVE)).toMatchObject({ value: "48", meta: undefined, caption: undefined });
        expect(figure(ORG_STAT_RETENTION)).toMatchObject({
            value: "—",
            meta: "A partir del 18 ene 2027",
            caption: undefined,
        });
        expect(figure(ORG_STAT_RETENTION, portfolio(), true)).toMatchObject({
            meta: "A partir del 22 mar 2027",
            caption: "Con periodos de 3 meses o más",
        });
        expect(figure(ORG_STAT_RETENTION, portfolio({ range: "all" }))).toMatchObject({
            meta: "Aún no se puede calcular",
            caption: "Registramos altas y bajas desde el 21 dic",
        });
    });

    it("la retención cuenta a quién siguió y, con un entrenador, su propia regla", () => {
        const kept = portfolio({
            retention: { retained: 48, base: 48, status: "value", ratio: 1, delta_points: "no_previous_period" },
        });
        expect(figure(ORG_STAT_RETENTION, kept)).toMatchObject({
            value: "100 %",
            meta: "Siguen 48 de los 48 que había",
            caption: undefined,
        });
        const few = portfolio({
            history_since: "2026-06-01",
            retention: { retained: null, base: null, status: "insufficient", ratio: null, delta_points: "" },
        });
        expect(figure(ORG_STAT_RETENTION, few)?.caption).toContain("5 clientes");
        expect(figure(ORG_STAT_RETENTION, few, true)?.caption).toContain("8 clientes");
    });

    it("cumplimiento y satisfacción llevan su base y solo el límite fijo da color", () => {
        expect(figure(ORG_WINDOW_COMPLIANCE)).toMatchObject({
            value: "59 %",
            meta: "46 de 78 sesiones previstas",
            caption: undefined,
            tone: "warning",
        });
        expect(figure(ORG_WINDOW_SATISFACTION)).toMatchObject({
            value: "2,6",
            meta: "Sobre 5 · 14 valoraciones",
            tone: "warning",
        });
        const better = portfolioKpiFigures(portfolio(), evolution({ compliance_delta: "+3.0" }))[1];
        expect(better?.caption).toBe("+3,0 puntos frente al periodo anterior");
    });
});

describe("quietMovementLine", () => {
    it("una línea cuando nadie entra ni sale; nada cuando sí", () => {
        expect(quietMovementLine(portfolio())).toBe("Registramos altas y bajas desde el 21 dic");
        expect(quietMovementLine(portfolio({ client_change: clientChange() }))).toBe(
            "Nadie se ha dado de alta ni de baja",
        );
        expect(quietMovementLine(portfolio({ client_change: clientChange({ net: -1, paused: 1 }) }))).toBeNull();
        expect(
            quietMovementLine(portfolio({ months: [{ month: "2026-12", joined: 1, reactivated: 0, left: 0 }] })),
        ).toBeNull();
    });
});

describe("careFigures", () => {
    const value = (median: number) => ({ status: "value" as const, median, sample: 9 });

    it("explica la mediana en palabras y quita lo que no se puede calcular", () => {
        expect(careFigures(portfolio())).toEqual([]);
        expect(
            careFigures(
                portfolio({
                    first_session_median_days: value(5),
                    feedback_response_median_hours: value(6),
                    median_tenure_days: value(111),
                }),
            ),
        ).toEqual([
            { label: "Del alta a la primera sesión", value: "5 días", meta: "La mitad tarda 5 días o menos" },
            {
                label: "Tiempo en responder comentarios",
                value: "6 h",
                meta: "La mitad se responde en 6 h o menos",
            },
            { label: "Tiempo como cliente", value: "3,7 meses", meta: "La mitad lleva 3,7 meses o más" },
        ]);
    });

    it("si la mitad entrena el día del alta, lo dice así", () => {
        expect(careFigures(portfolio({ first_session_median_days: value(0) }))[0]).toEqual({
            label: "Del alta a la primera sesión",
            value: "Mismo día",
            meta: "La mitad entrena el día que se da de alta",
        });
    });

    it("escribe bien el singular", () => {
        expect(careFigures(portfolio({ first_session_median_days: value(1) }))[0]?.value).toBe("1 día");
        expect(careFigures(portfolio({ median_tenure_days: value(30.4) }))[0]?.value).toBe("1 mes");
        expect(inactive14Label(1)).toBe("1 cliente lleva 14 días sin entrenar");
        expect(inactive14Label(4)).toBe("4 clientes llevan 14 días sin entrenar");
    });
});
