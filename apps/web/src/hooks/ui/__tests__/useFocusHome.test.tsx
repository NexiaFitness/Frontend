/**
 * useFocusHome.test.tsx — Lo que tenía el foco desaparece o se apaga: el foco no se pierde.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useRef } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { useFocusHome } from "../useFocusHome";

interface ZoneProps {
    action?: string | null;
    isBusy?: boolean;
    isAsking?: boolean;
}

function Zone({ action = "Dar de baja", isBusy = false, isAsking = false }: ZoneProps) {
    const zoneRef = useRef<HTMLDivElement>(null);
    useFocusHome(zoneRef);
    return (
        <>
            <div ref={zoneRef}>
                <h1 data-focus-home tabIndex={-1}>
                    Lia Costa
                </h1>
                {action != null ? (
                    <button type="button" disabled={isBusy}>
                        {action}
                    </button>
                ) : null}
                <button type="button">Otra</button>
            </div>
            <button type="button">Fuera</button>
            <NexiaPremiumModal isOpen={isAsking} onClose={vi.fn()} title="Dar de baja a Lia Costa">
                <button type="button">Confirmar</button>
            </NexiaPremiumModal>
        </>
    );
}

const button = (name: string) => screen.getByRole("button", { name });
const title = () => screen.getByRole("heading", { name: "Lia Costa" });
/** Lo que tarda el navegador en contar que la página ha cambiado. */
const settle = () => act(async () => undefined);

describe("useFocusHome", () => {
    it("si desaparece el botón que tenía el foco, el foco va al título", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        rerender(<Zone action={null} />);
        await waitFor(() => expect(title()).toHaveFocus());
    });

    it("si el botón se va con la ventana abierta, el foco va al título al cerrarla", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        rerender(<Zone isAsking />);
        rerender(<Zone action={null} isAsking />);
        await settle();
        expect(title()).not.toHaveFocus();
        rerender(<Zone action={null} />);
        await waitFor(() => expect(title()).toHaveFocus());
    });

    it("si se va después de cerrar la ventana, también", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        rerender(<Zone isAsking />);
        rerender(<Zone />);
        expect(button("Dar de baja")).toHaveFocus();
        rerender(<Zone action={null} />);
        await waitFor(() => expect(title()).toHaveFocus());
    });

    it("si solo se apaga mientras guarda, el foco vuelve al mismo botón", async () => {
        const { rerender } = render(<Zone action="Pausar" />);
        const pause = button("Pausar");
        pause.focus();
        rerender(<Zone action="Pausando…" isBusy />);
        // jsdom deja el foco en un botón apagado; el navegador lo suelta.
        pause.blur();
        await settle();
        expect(title()).not.toHaveFocus();
        rerender(<Zone action="Reanudar" />);
        await waitFor(() => expect(button("Reanudar")).toHaveFocus());
    });

    it("no quita el foco a quien ya está en otro sitio", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        button("Fuera").focus();
        rerender(<Zone action={null} />);
        await settle();
        expect(button("Fuera")).toHaveFocus();
    });

    it("pulsar otra vez el botón que ya tenía el foco no lo suelta", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        fireEvent.pointerDown(button("Dar de baja"));
        rerender(<Zone action={null} />);
        await waitFor(() => expect(title()).toHaveFocus());
    });

    it("si el navegador no da el foco al botón pulsado (Safari), el foco va igual al título", async () => {
        const { rerender } = render(<Zone />);
        fireEvent.pointerDown(button("Dar de baja"));
        rerender(<Zone isAsking />);
        rerender(<Zone action={null} isAsking />);
        rerender(<Zone action={null} />);
        await waitFor(() => expect(title()).toHaveFocus());
    });

    it("si quien usa la pantalla ha tocado en vacío, no se mueve nada", async () => {
        const { rerender } = render(<Zone />);
        button("Dar de baja").focus();
        fireEvent.pointerDown(document.body);
        button("Dar de baja").blur();
        rerender(<Zone action={null} />);
        await settle();
        expect(document.body).toHaveFocus();
    });
});
