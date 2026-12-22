/**
 * useOrgContextSwitch.test.tsx — Al cambiar de empresa no queda nada de la anterior.
 * Contexto: una petición hecha con el acceso anterior puede responder después
 * del cambio; esa respuesta no puede quedarse como la lista de la empresa nueva.
 * @author Frontend Team
 * @since 9.1.0
 */

import { act, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_CONFIG, type OrganizationWithRoleOut } from "@nexia/shared";
import { useGetTrainerClientsQuery } from "@nexia/shared/api/clientsApi";
import { createTestStore } from "@/test-utils/utils/store";
import { useOrgContextSwitch } from "../useOrgContextSwitch";

vi.mock("react-router-dom", (importOriginal) => importOriginal());
vi.mock("react-redux", (importOriginal) => importOriginal());

const COMPANY = {
    id: 39,
    name: "Grupo",
    is_personal: false,
    org_role: "trainer",
} as OrganizationWithRoleOut;

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const page = (nombre: string) => ({
    items: [{ id: nombre.length, nombre }],
    total: 1,
    page: 1,
    page_size: 10,
    has_more: false,
});

/** Dos partes de la página piden la misma lista, como el perfil del entrenador en la app. */
function Clients({ page: number }: { page: number }) {
    useGetTrainerClientsQuery({ trainerId: 4, page: number });
    const { data } = useGetTrainerClientsQuery({ trainerId: 4, page: number });
    return <p>{data?.items.map((client) => client.nombre).join() ?? "sin datos"}</p>;
}

function Shell() {
    const { enter, switchError } = useOrgContextSwitch();
    const [result, setResult] = useState("");
    const [number, setNumber] = useState(1);
    const navigate = useNavigate();
    return (
        <>
            <button type="button" onClick={() => void enter(COMPANY).then((done) => setResult(String(done)))}>
                Cambiar
            </button>
            <button type="button" onClick={() => navigate("/clientes")}>
                Clientes
            </button>
            <button type="button" onClick={() => setNumber(2)}>
                Siguiente
            </button>
            <p>{`${result} ${switchError ?? ""}`}</p>
            <Routes>
                <Route path="/clientes" element={<Clients page={number} />} />
                <Route path="/dashboard" element={<p>Inicio</p>} />
            </Routes>
        </>
    );
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

describe("useOrgContextSwitch", () => {
    let held: Partial<Record<"list" | "switch", () => void>>;
    let hold: boolean;
    let refused: boolean;

    beforeEach(() => {
        held = {};
        hold = false;
        refused = false;
        localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, "acceso-anterior");
        vi.stubGlobal("fetch", async (input: Request) => {
            const url = input.url;
            if (url.includes("/auth/switch-org/")) {
                if (refused) return json({ detail: "Ya no estás en esa empresa." }, 403);
                await new Promise<void>((resolve) => (held.switch = resolve));
                return json({
                    access_token: "acceso-nuevo",
                    token_type: "bearer",
                    active_org_id: 39,
                    org_role: "trainer",
                });
            }
            if (!url.includes("/trainers/4/clients")) return json([]);
            if (input.headers.get("Authorization") === "Bearer acceso-nuevo") return json(page("Lia"));
            if (hold) await new Promise<void>((resolve) => (held.list = resolve));
            return json(page("Diana"));
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        localStorage.clear();
    });

    const open = async () => {
        const store = createTestStore({
            auth: {
                user: { id: 1, role: "trainer" },
                token: "acceso-anterior",
                isAuthenticated: true,
                isLoading: false,
                error: null,
                activeOrgId: 14,
                orgRole: "org_owner",
            },
        } as unknown as Parameters<typeof createTestStore>[0]);
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={["/clientes"]}>
                    <Shell />
                </MemoryRouter>
            </Provider>
        );
        expect(await screen.findByText("Diana")).toBeInTheDocument();
    };

    it("descarta la respuesta que llega tarde con el acceso anterior", async () => {
        await open();
        act(() => screen.getByText("Cambiar").click());
        hold = true;
        act(() => screen.getByText("Siguiente").click());
        await waitFor(() => expect(Object.keys(held).sort()).toEqual(["list", "switch"]));
        act(() => held.switch?.());
        expect(await screen.findByText("Inicio")).toBeInTheDocument();
        act(() => held.list?.());
        await settle();

        act(() => screen.getByText("Clientes").click());
        expect(await screen.findByText("Lia")).toBeInTheDocument();
        expect(screen.queryByText("Diana")).not.toBeInTheDocument();
    });

    it("si el cambio se rechaza, lo dice y deja la empresa en la que estaba", async () => {
        await open();
        refused = true;
        act(() => screen.getByText("Cambiar").click());
        expect(await screen.findByText("false Ya no estás en esa empresa.")).toBeInTheDocument();
        expect(screen.getByText("Diana")).toBeInTheDocument();
    });
});
