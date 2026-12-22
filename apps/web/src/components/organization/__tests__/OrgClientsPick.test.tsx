/**
 * OrgClientsPick.test.tsx — Elegir clientes de la lista para cambiarlos de centro.
 * Contexto: la vista y useOrgClientPick reales, con dos páginas de clientes.
 * @author Frontend Team
 * @since 9.1.0
 */

import { useState } from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SupervisionRosterRow } from "@nexia/shared";
import { useOrgClientPick } from "@/hooks/organization/useOrgClientPick";
import { render } from "@/test-utils/render";
import { OrgClientsView } from "../OrgClientsView";

function client(id: number, nombre: string): SupervisionRosterRow {
    return {
        client_id: id,
        nombre,
        apellidos: "Sur",
        is_active: true,
        trainer_id: null,
        trainer_nombre: null,
        trainer_apellidos: null,
        home_gym_id: 59,
        home_gym_name: "Centro Sur",
        last_completed_on: null,
        next_session_on: null,
        adherence_status: "insufficient",
        adherence_ratio: null,
        adherence_completed: 0,
        adherence_due: 0,
        satisfaction_rating: null,
        satisfaction_on: null,
    };
}

const everyone = [client(1, "Unai"), client(2, "Vera"), client(3, "Xavi")];
const nothing = () => undefined;
let nextPage: () => void = nothing;
let leave: () => void = nothing;

function Harness({ onMove }: { onMove: (names: string[]) => void }) {
    const [page, setPage] = useState(1);
    const [roster, setRoster] = useState(everyone);
    const pick = useOrgClientPick(roster, roster);
    nextPage = () => setPage(2);
    leave = () => setRoster(everyone.slice(1));
    return (
        <OrgClientsView
            clients={page === 1 ? roster.slice(0, 2) : roster.slice(2)}
            totalClients={roster.length}
            filteredCount={roster.length}
            attention={new Map()}
            gyms={[{ id: 59, name: "Centro Sur" }]}
            trainers={[]}
            showSite
            query=""
            trainerId=""
            centerId=""
            view="todos"
            sort={null}
            page={page}
            totalPages={2}
            openClient={null}
            openMissing={false}
            openReason={null}
            status="ready"
            error={undefined}
            onQueryChange={nothing}
            onTrainerChange={nothing}
            onCenterChange={nothing}
            onViewChange={nothing}
            onSortChange={nothing}
            onPageChange={nothing}
            onClear={nothing}
            onCloseClient={nothing}
            onAssignResponsible={nothing}
            onRetry={nothing}
            onInvite={nothing}
            clientHref={(id) => `/cliente/${id}`}
            pick={pick}
            onMovePicked={() => onMove(pick.people.map((person) => person.name))}
        />
    );
}

function start(onMove = vi.fn()) {
    render(<Harness onMove={onMove} />);
    fireEvent.click(screen.getByRole("button", { name: "Cambiar de centro" }));
    return onMove;
}

function box(name: string) {
    return screen.getAllByRole("checkbox", { name })[0];
}

describe("elegir clientes", () => {
    it("lo elegido se conserva al cambiar de página y la fila no abre la ficha", () => {
        const onMove = start();
        expect(screen.queryByRole("link", { name: /Unai/ })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Cambiar de centro" })).toBeDisabled();
        fireEvent.click(box("Unai Sur"));
        act(() => nextPage());
        fireEvent.click(box("Xavi Sur"));
        expect(screen.getByText("2 elegidos")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Cambiar de centro" }));
        expect(onMove).toHaveBeenCalledWith(["Unai Sur", "Xavi Sur"]);
    });

    it("elige a todos de una vez y Cancelar vuelve a la lista", () => {
        start();
        fireEvent.click(screen.getByRole("button", { name: "Elegir los 3" }));
        expect(screen.getByText("3 elegidos")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Elegir los 3" })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });

    it("quien deja la lista deja de contar", () => {
        start();
        fireEvent.click(box("Unai Sur"));
        fireEvent.click(box("Vera Sur"));
        act(() => leave());
        expect(screen.getByText("1 elegido")).toBeInTheDocument();
    });
});
