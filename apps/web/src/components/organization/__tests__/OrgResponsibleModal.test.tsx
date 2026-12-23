/**
 * OrgResponsibleModal.test.tsx — No se puede confirmar sin haber elegido entrenador.
 * @author Frontend Team
 * @since 9.2.0
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { OrgResponsibleModal } from "../OrgResponsibleModal";

const handover: AppointmentHandover = {
    groups: { clashing: [], changed: [], passing: [] },
    reading: false,
    failed: false,
    ready: true,
    decisions: [],
    checkingKey: null,
    rowError: null,
    move: vi.fn(),
    cancel: vi.fn(),
    undo: vi.fn(),
    clearRowError: vi.fn(),
    refresh: vi.fn(),
};

function open(mode: "Asignar" | "Reasignar", trainerName: string | null, ready = true) {
    render(
        <OrgResponsibleModal
            open
            mode={mode}
            clientName="Lia Costa"
            currentTrainerName={mode === "Asignar" ? null : "Bruno Gil"}
            options={[{ value: 34, label: "Leo Invitado" }]}
            unavailable={new Map()}
            sending={false}
            error={null}
            trainerId={trainerName == null ? null : 34}
            trainerName={trainerName}
            handover={{ ...handover, ready }}
            onChoose={vi.fn()}
            onClose={vi.fn()}
            onSubmit={vi.fn()}
        />,
    );
    return screen.getByRole("button", { name: mode });
}

describe("OrgResponsibleModal", () => {
    it.each(["Asignar", "Reasignar"] as const)("%s está desactivado hasta elegir, y dice qué falta", (mode) => {
        expect(open(mode, null)).toBeDisabled();
        expect(screen.getByText("Elige un entrenador.")).toBeInTheDocument();
    });

    it("con entrenador elegido se puede confirmar", () => {
        expect(open("Asignar", "Leo Invitado")).toBeEnabled();
    });

    it("dice de quién es el cliente y enseña a los entrenadores sin abrir otra lista", () => {
        open("Reasignar", null);
        expect(screen.getByRole("dialog", { name: "Reasignar a Lia Costa" })).toBeInTheDocument();
        expect(screen.getByText("Entrenador actual: Bruno Gil")).toBeInTheDocument();
        expect(screen.getByRole("radio", { name: /Leo Invitado/ })).not.toBeChecked();
    });

    it("con citas por resolver sigue desactivado", () => {
        expect(open("Reasignar", "Leo Invitado", false)).toBeDisabled();
    });
});
