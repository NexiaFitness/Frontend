/**
 * ErrorBoundary.spec.tsx — Requisitos B9: fallback por ruta y Reintentar local.
 *
 * Contexto: El boundary de ruta no debe exigir recarga completa para reintentar render.
 *
 * Notas de mantenimiento: mantener alineado con DashboardRouteErrorBoundary + shell.
 *
 * @author Frontend Team
 * @since 2026-10-01
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

let allowProbeRender = false;

function ConditionalThrowProbe(): JSX.Element {
    if (!allowProbeRender) {
        throw new Error("probe");
    }
    return <p>Contenido OK</p>;
}

vi.mock("@/lib/clientErrorReporter", () => ({
    reportReactBoundaryError: vi.fn(),
}));

afterEach(() => {
    vi.restoreAllMocks();
});

describe("ErrorBoundary route variant (B9)", () => {
    it("muestra Reintentar y recupera el hijo sin recargar la ventana", async () => {
        allowProbeRender = false;
        const user = userEvent.setup();

        render(
            <ErrorBoundary variant="route" resetKey="/test">
                <ConditionalThrowProbe />
            </ErrorBoundary>
        );

        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByText(/No hemos podido abrir esta pantalla/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

        allowProbeRender = true;
        await user.click(screen.getByRole("button", { name: "Reintentar" }));

        expect(screen.getByText("Contenido OK")).toBeInTheDocument();
    });

    it("sin red, un chunk fallido no pide actualizar ni recarga", async () => {
        const reload = vi.fn();
        Object.defineProperty(window, "location", {
            configurable: true,
            value: { ...window.location, reload, assign: vi.fn() },
        });
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

        function ChunkThrowProbe(): JSX.Element {
            throw new Error("Failed to fetch dynamically imported module: https://x/assets/Page.js");
        }

        render(
            <ErrorBoundary variant="route" resetKey="/dashboard/sessions">
                <ChunkThrowProbe />
            </ErrorBoundary>
        );

        expect(screen.getByText("Sin conexión")).toBeInTheDocument();
        expect(screen.queryByText("Hay una versión nueva de NEXIA")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
        expect(reload).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(reload).not.toHaveBeenCalled();
    });

    it("con red, un chunk fallido muestra el aviso de versión nueva y Actualizar recarga", async () => {
        const reload = vi.fn();
        Object.defineProperty(window, "location", {
            configurable: true,
            value: { ...window.location, reload, assign: vi.fn() },
        });
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);

        function ChunkThrowProbe(): JSX.Element {
            throw new Error("Failed to fetch dynamically imported module: https://x/assets/Page.js");
        }

        render(
            <ErrorBoundary variant="route" resetKey="/dashboard/sessions">
                <ChunkThrowProbe />
            </ErrorBoundary>
        );

        expect(screen.getByText("Hay una versión nueva de NEXIA")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Actualizar" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Ir al inicio" })).toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Actualizar" }));
        expect(reload).toHaveBeenCalledTimes(1);
    });

    it("en una pestaña, el aviso de versión no quita el contenido de alrededor", () => {
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);

        function ChunkThrowProbe(): JSX.Element {
            throw new Error("Failed to fetch dynamically imported module: https://x/assets/Tab.js");
        }

        render(
            <div>
                <p>Nota a medias</p>
                <ErrorBoundary variant="nested" resetKey="client-progress-tab">
                    <ChunkThrowProbe />
                </ErrorBoundary>
            </div>,
        );

        expect(screen.getByText("Nota a medias")).toBeInTheDocument();
        expect(screen.getByText("Hay una versión nueva de NEXIA")).toBeInTheDocument();
    });
});
