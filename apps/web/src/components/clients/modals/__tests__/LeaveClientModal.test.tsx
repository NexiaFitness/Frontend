/**
 * LeaveClientModal.test.tsx — La baja no se confirma sin motivo.
 * Si quedan citas por delante lo dice, porque la baja no las cancela.
 * «Prefiere no decirlo» cuenta como motivo y llega tal cual a onConfirm.
 */

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test-utils/render";
import { LeaveClientModal } from "../LeaveClientModal";

function open(onConfirm = vi.fn(), appointments = 0, personal = false) {
    render(
        <LeaveClientModal
            isOpen
            name="Ana García"
            personal={personal}
            appointments={appointments}
            appointmentsFailed={false}
            isLoading={false}
            error={null}
            onClose={vi.fn()}
            onConfirm={onConfirm}
        />,
    );
    return onConfirm;
}

describe("LeaveClientModal", () => {
    it("no deja confirmar hasta elegir motivo", () => {
        const onConfirm = open();
        const confirm = screen.getByRole("button", { name: "Dar de baja" });
        expect(confirm).toBeDisabled();
        fireEvent.click(confirm);
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it("el título dice a quién y el texto no lo repite", () => {
        open();
        expect(screen.getByRole("dialog")).toHaveAccessibleName("Dar de baja a Ana García");
        expect(screen.getAllByText(/Ana García/)).toHaveLength(1);
    });

    it("avisa de las citas que tiene por delante, según de quién sea la agenda", () => {
        open(vi.fn(), 4);
        expect(screen.getByText("Tiene 4 citas por delante")).toBeInTheDocument();
        expect(screen.getByText(/salen de la agenda y vuelven si se le da de alta otra vez/)).toBeInTheDocument();
        expect(screen.getByText(/cancélalas en su ficha/)).toBeInTheDocument();
    });

    it("al entrenador le habla de su agenda", () => {
        open(vi.fn(), 1, true);
        expect(screen.getByText(/sale de tu agenda y vuelve/)).toBeInTheDocument();
        expect(screen.getByText(/cancélala en tu agenda antes de seguir/)).toBeInTheDocument();
    });

    it("sin citas no avisa de nada", () => {
        open();
        expect(screen.queryByText(/por delante/)).not.toBeInTheDocument();
    });

    it("Prefiere no decirlo es un motivo y confirma", () => {
        const onConfirm = open();
        fireEvent.change(screen.getByLabelText(/Motivo/), { target: { value: "prefer_not" } });
        const confirm = screen.getByRole("button", { name: "Dar de baja" });
        expect(confirm).toBeEnabled();
        fireEvent.click(confirm);
        expect(onConfirm).toHaveBeenCalledWith("prefer_not", "");
    });
});
