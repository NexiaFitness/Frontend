/**
 * useOrgStatistics.test.tsx — Qué pide cada página de Estadísticas.
 * Contexto: la página de un centro pedía la tabla sin decir de qué centro.
 * Notas de mantenimiento: se mira lo que se pide a la API, no lo que responde.
 * @author Frontend Team
 * @since 2026-12-22
 */

import type { ReactNode } from "react";
import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOrgStatistics } from "../useOrgStatistics";

// El setup común sustituye el router; aquí el filtro se lee de la URL.
vi.mock("react-router-dom", () => vi.importActual<typeof import("react-router-dom")>("react-router-dom"));

interface CompareCall {
    gymId?: number;
    compareSubject?: string;
}

const calls = vi.hoisted(() => ({ compare: [] as { arg: unknown; skip: boolean }[] }));
const route = vi.hoisted(() => ({ gymId: null as number | null }));

vi.mock("@nexia/shared", async () => {
    const actual = await vi.importActual<typeof import("@nexia/shared")>("@nexia/shared");
    const idle = { data: undefined, isLoading: true, error: undefined, refetch: () => undefined };
    return {
        ...actual,
        useGetOrgSupervisionRosterQuery: () => idle,
        useGetOrgSupervisionEvolutionQuery: () => idle,
        useGetOrgSupervisionPortfolioQuery: () => idle,
        useGetOrgSupervisionCompareQuery: (arg: unknown, options: { skip: boolean }) => {
            calls.compare.push({ arg, skip: options.skip });
            return idle;
        },
    };
});

vi.mock("../useOrgCompany", async () => {
    const actual = await vi.importActual<typeof import("../useOrgCompany")>("../useOrgCompany");
    return {
        ...actual,
        useOrgCompany: () => ({
            activeOrgId: 49,
            org: { id: 49, name: "QA", is_personal: false },
            gymsQuery: { data: [] },
            showSite: true,
        }),
    };
});

vi.mock("../useOrgCenterRoute", () => ({
    useOrgCenterRoute: () => ({ gymId: route.gymId, gymName: "", isCenterScope: route.gymId != null }),
}));

function asked(path = "/"): CompareCall[] {
    const wrapper = ({ children }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    );
    renderHook(() => useOrgStatistics(), { wrapper });
    return calls.compare.filter((call) => !call.skip).map((call) => call.arg as CompareCall);
}

describe("useOrgStatistics", () => {
    beforeEach(() => {
        calls.compare = [];
        route.gymId = null;
    });

    it("la página de un centro solo pide los entrenadores de ese centro", () => {
        route.gymId = 40;
        const requests = asked();
        expect(requests.length).toBeGreaterThan(0);
        expect(requests.every((arg) => arg.gymId === 40)).toBe(true);
        expect(requests.every((arg) => arg.compareSubject === "trainers")).toBe(true);
    });

    it("la empresa pide las dos tablas y el filtro no las recorta", () => {
        const requests = asked("/?centro=7&entrenador=3");
        expect(new Set(requests.map((arg) => arg.compareSubject))).toEqual(new Set(["centers", "trainers"]));
        expect(requests.every((arg) => arg.gymId == null)).toBe(true);
    });
});
