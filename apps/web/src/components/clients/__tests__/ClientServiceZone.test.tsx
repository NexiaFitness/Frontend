/**
 * ClientServiceZone.test.tsx — Servicio en la ficha del entrenador: el foco y el tono de la zona.
 * Contexto: casi todas las acciones quitan su propio botón al terminar.
 * @author Frontend Team
 * @since 9.2.0
 */

import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Client } from "@nexia/shared/types/client";
import { render } from "@/test-utils/render";
import { ClientServiceZone } from "../ClientServiceZone";

const ACTIVE = { service_status: "active", is_personal: true, can_leave: true, can_pause: true };
const PAUSED = { ...ACTIVE, service_status: "paused", can_pause: false, can_resume: true };
const LEFT = { service_status: "left", is_personal: true, can_reactivate: true };

const net = vi.hoisted(() => ({ service: {} as object }));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useGetFutureAppointmentsQuery: () => ({ currentData: [], isError: false, isFetching: false, refetch: vi.fn() }),
}));
vi.mock("@nexia/shared/api/relationshipApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared/api/relationshipApi")>()),
    useGetClientServiceQuery: () => ({ data: net.service, isFetching: false, isError: false }),
}));

const zone = <ClientServiceZone client={{ id: 7, nombre: "Ana", apellidos: "Costa" } as Client} onUnlink={vi.fn()} />;
const button = (name: string) => screen.getByRole("button", { name });

describe("ClientServiceZone", () => {
    beforeEach(() => {
        net.service = ACTIVE;
    });

    it.each([
        ["Dar de baja", ACTIVE, LEFT, "Cliente de baja"],
        ["Pausar", ACTIVE, PAUSED, "Zona de peligro"],
        ["Volver a dar de alta", LEFT, ACTIVE, "Zona de peligro"],
    ])("tras «%s» el foco pasa al título de la zona", async (action, before, after, title) => {
        net.service = before;
        const view = render(zone);
        button(action).focus();
        net.service = after;
        view.rerender(<ClientServiceZone {...zone.props} />);
        expect(screen.queryByRole("button", { name: action })).not.toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole("heading", { name: title })).toHaveFocus());
    });

    it("de baja solo ofrece volver, y no lo presenta como un peligro", () => {
        net.service = LEFT;
        render(zone);
        expect(screen.getAllByRole("button")).toEqual([button("Volver a dar de alta")]);
        expect(screen.queryByText("Zona de peligro")).not.toBeInTheDocument();
    });
});
