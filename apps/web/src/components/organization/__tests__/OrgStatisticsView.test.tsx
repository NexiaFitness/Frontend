/**
 * OrgStatisticsView.test.tsx — Lo que la página dice y adónde lleva.
 * Contexto: aviso de ayer, clientes al inicio, enlace de 14 días y rangos con historia.
 * Notas de mantenimiento: la ventana acaba ayer en Madrid, así que el reloj va fijo.
 * @author Frontend Team
 * @since 2026-12-22
 */

import type { ComponentProps } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrgStatisticsView } from "../OrgStatisticsView";
import { clientChange, compareTable, evolution, portfolio } from "./orgStatisticsFixtures";

vi.mock("@/hooks/organization/useOrgPortalPageHeader", () => ({
    useOrgPortalPageHeader: (title: string) => ({ eyebrow: "Empresa", title, subtitle: undefined }),
}));

vi.mock("../OrgCenterAccessDeniedAlert", () => ({ OrgCenterAccessDeniedAlert: () => null }));

type ViewProps = ComponentProps<typeof OrgStatisticsView>;

function show(patch: Partial<ViewProps> = {}) {
    const props: ViewProps = {
        row: evolution(),
        portfolio: portfolio(),
        status: "ready",
        portfolioStatus: "ready",
        datesReady: true,
        error: undefined,
        portfolioError: undefined,
        onRetry: () => undefined,
        companyWide: true,
        range: "28d",
        start: "",
        end: "",
        max: "2026-12-21",
        onRange: () => undefined,
        onStart: () => undefined,
        onEnd: () => undefined,
        compare: compareTable(),
        compareStatus: "ready",
        compareError: undefined,
        onCompareRetry: () => undefined,
        compareTrainers: compareTable({ subject: "trainers", rows: [], clients_without_trainer: 0 }),
        compareTrainersStatus: "ready",
        compareTrainersError: undefined,
        onCompareTrainersRetry: () => undefined,
        trainers: [{ value: "3", label: "Alba Norte" }],
        onTrainerChange: () => undefined,
        ...patch,
    };
    return render(
        <MemoryRouter>
            <OrgStatisticsView {...props} />
        </MemoryRouter>,
    );
}

describe("OrgStatisticsView", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-22T10:00:00Z"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("no avisa de que ayer puede cambiar cuando ayer ya está cerrado", () => {
        show({ row: evolution({ live: true, closed: true }) });
        expect(screen.queryByText(/ayer/i)).not.toBeInTheDocument();
    });

    it("avisa cuando ayer sigue abierto, y no de un periodo que acabó antes", () => {
        const { unmount } = show({ row: evolution({ closed: false }) });
        expect(screen.getByText("Los datos de ayer aún pueden cambiar.")).toBeInTheDocument();
        unmount();
        show({ row: evolution({ closed: false, end: "2026-12-10" }) });
        expect(screen.queryByText(/ayer/i)).not.toBeInTheDocument();
    });

    it("al empezar dice los clientes que había, no los que se cuentan de otra forma", () => {
        show({
            portfolio: portfolio({
                active_at_start: 40,
                client_change: clientChange({ at_start: 48, at_end: 50, net: 2, joined: 2 }),
                active_at_end: 50,
            }),
        });
        expect(screen.getByText(/48 al inicio del periodo/)).toBeInTheDocument();
        expect(screen.queryByText(/40 al/)).not.toBeInTheDocument();
    });

    it("el enlace de 14 días conserva el entrenador elegido", () => {
        show({ trainerId: "3" });
        expect(screen.getByRole("link", { name: /14 días/ })).toHaveAttribute(
            "href",
            "/dashboard/org/clients?vista=sin-entrenar-14d&entrenador=3",
        );
    });

    it("con un día de historia no ofrece «Desde el principio»", () => {
        const { unmount } = show();
        expect(screen.queryByRole("tab", { name: /Todo|Desde el principio/ })).not.toBeInTheDocument();
        unmount();
        show({ portfolio: portfolio({ history_since: "2026-11-24" }) });
        expect(screen.getByRole("tab", { name: "Desde el principio" })).toBeInTheDocument();
    });

    it("sin las dos fechas elegidas dice qué falta", () => {
        show({ range: "custom", datesReady: false, row: undefined, portfolio: undefined });
        expect(screen.getByText("Elige las dos fechas para ver los datos.")).toBeInTheDocument();
    });

    it("sin semanas en ningún centro lo dice una vez", () => {
        show();
        const weeks = screen.getByRole("region", { name: "Cumplimiento semana a semana" });
        expect(within(weeks).getAllByText("Ninguna semana llega a 4 sesiones previstas.")).toHaveLength(1);
        expect(within(weeks).queryByText("Centro Norte")).not.toBeInTheDocument();
    });

    it("con filtro, cada tabla dice qué enseña entero", () => {
        const { unmount } = show({ trainerId: "3", scopeTrainerName: "Alba Norte" });
        const trainers = screen.getByRole("region", { name: "Entrenadores" });
        expect(trainers).toHaveTextContent("Todos los entrenadores, sin aplicar el filtro");
        expect(trainers).not.toHaveTextContent("Todos los centros");
        unmount();
        show({ companyWide: false, gymId: 40, compare: undefined, trainerId: "3", scopeTrainerName: "Alba Norte" });
        expect(screen.getByText("Todos los entrenadores, sin aplicar el filtro")).toBeInTheDocument();
    });

    it("en un centro, lo pendiente de hoy es el Inicio de ese centro", () => {
        show({ companyWide: false, gymId: 40, compare: undefined });
        expect(screen.getByRole("link", { name: /pendiente de hoy|cola de hoy/ })).toHaveAttribute(
            "href",
            "/dashboard/org/centros/40",
        );
    });

    it("limpiar quita centro y entrenador en un solo paso", async () => {
        const user = userEvent.setup();
        const onClear = vi.fn();
        show({
            showCenterFilter: true,
            gyms: [{ id: 40, name: "Centro Norte" }],
            centerId: "40",
            trainerId: "3",
            onCenterChange: () => undefined,
            onClear,
        });
        await user.click(screen.getByRole("button", { name: "Filtros · 2" }));
        await user.click(screen.getByRole("button", { name: "Limpiar filtros" }));
        expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("la semana en curso sin datos no se pinta como una caída", () => {
        const week = (start: string, end: string, value: number | null) => ({
            start,
            end,
            value,
            completed: value == null ? 0 : 8,
            due: value == null ? 1 : 10,
            count: null,
        });
        show({
            companyWide: false,
            row: evolution({
                service_weeks: [
                    week("2026-12-07", "2026-12-13", 0.8),
                    week("2026-12-14", "2026-12-20", 0.8),
                    week("2026-12-21", "2026-12-21", null),
                ],
            }),
        });
        const weeks = screen.getAllByRole("listitem").map((item) => item.textContent ?? "");
        expect(weeks.filter((text) => text.includes("80 %"))).toHaveLength(2);
        expect(weeks.some((text) => text.includes("sin datos"))).toBe(false);
    });
});
