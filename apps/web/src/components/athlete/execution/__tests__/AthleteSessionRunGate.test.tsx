/**
 * AthleteSessionRunGate.test.tsx — Puertas de carga, error y reanudación offline del guiado.
 * Contexto: I5 exige aviso si /run abre sin red y sin progreso cacheado.
 * Notas: el error genérico de progreso solo aplica con conexión; sin red no debe tapar I5.
 * Sin estructura cargada el aviso I5 sigue ganando: el guiado tampoco puede reanudar.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
    resolveAthleteSessionRunGate,
    type AthleteSessionRunGateProps,
} from "../AthleteSessionRunGate";

vi.mock("@/hooks/useMediaQuery", () => ({
    useIsAthleteDesktopLayout: () => false,
}));

function gateProps(
    overrides: Partial<AthleteSessionRunGateProps> = {}
): AthleteSessionRunGateProps {
    return {
        isOnline: true,
        pendingCount: 0,
        isLoading: false,
        loadError: false,
        retryLoad: vi.fn(),
        runStepsLength: 3,
        hasCurrentRunStep: true,
        runProgress: { training_session_id: 42 },
        runProgressFetching: false,
        runProgressFetchSucceeded: true,
        runProgressFetchError: false,
        registrationEditable: true,
        refetchRunProgress: vi.fn(),
        goBack: vi.fn(),
        onOpenPreview: vi.fn(),
        ...overrides,
    };
}

function renderGate(overrides: Partial<AthleteSessionRunGateProps> = {}) {
    const gate = resolveAthleteSessionRunGate(gateProps(overrides));
    if (gate === "ready" || gate == null) {
        return { gate };
    }
    render(gate);
    return { gate };
}

describe("resolveAthleteSessionRunGate", () => {
    it("con conexión, un fallo de progreso muestra el error genérico", () => {
        renderGate({
            runProgress: null,
            runProgressFetchSucceeded: false,
            runProgressFetchError: true,
        });
        expect(screen.getByText(/No pudimos cargar tu registro/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Reintentar/i })).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: /Volver a la sesión/i })
        ).toBeInTheDocument();
        expect(
            screen.queryByText(/Sin conexión para reanudar el guiado/i)
        ).not.toBeInTheDocument();
    });

    it("sin red y sin progreso cacheado, muestra el aviso I5 aunque el fetch haya fallado", () => {
        renderGate({
            isOnline: false,
            runProgress: null,
            runProgressFetchSucceeded: false,
            runProgressFetchError: true,
            runProgressFetching: false,
        });
        expect(
            screen.getByText(/Sin conexión para reanudar el guiado/i)
        ).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Reintentar/i })).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /Ir a registro manual/i })
        ).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: /^Volver$/i })).toBeInTheDocument();
        expect(screen.queryByText(/No pudimos cargar tu registro/i)).not.toBeInTheDocument();
    });

    it("sin red y sin progreso cacheado, no espera al fetch ni deja el skeleton", () => {
        renderGate({
            isOnline: false,
            runProgress: null,
            runProgressFetchSucceeded: false,
            runProgressFetchError: false,
            runProgressFetching: true,
        });
        expect(
            screen.getByText(/Sin conexión para reanudar el guiado/i)
        ).toBeInTheDocument();
        expect(screen.queryByRole("status", { name: /Cargando/i })).not.toBeInTheDocument();
    });

    it("sin red, sin progreso y sin pasos cargados, I5 gana al error genérico", () => {
        renderGate({
            isOnline: false,
            runStepsLength: 0,
            hasCurrentRunStep: false,
            runProgress: null,
            runProgressFetchSucceeded: false,
            runProgressFetchError: true,
            runProgressFetching: false,
        });
        expect(
            screen.getByText(/Sin conexión para reanudar el guiado/i)
        ).toBeInTheDocument();
        expect(screen.queryByText(/No pudimos cargar tu registro/i)).not.toBeInTheDocument();
        expect(
            screen.queryByText(/Sin conexión y sin datos guardados/i)
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /Ir a registro manual/i })
        ).not.toBeInTheDocument();
    });

    it("sin red pero con progreso cacheado, deja continuar el guiado", () => {
        const { gate } = renderGate({
            isOnline: false,
            runProgress: { training_session_id: 42 },
            runProgressFetchSucceeded: true,
            runProgressFetchError: false,
        });
        expect(gate).toBe("ready");
    });
});
