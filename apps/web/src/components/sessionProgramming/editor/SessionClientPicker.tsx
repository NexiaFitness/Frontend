/**
 * SessionClientPicker.tsx — Para quién es la sesión, cuando se entra sin cliente.
 *
 * Contexto: desde Sesiones primero se elige al cliente; después se puede cambiar desde la cabecera.
 * Notas de mantenimiento: busca el servidor (useAppointmentClient), así que salen todos los
 * clientes y no solo los 50 primeros. El estado vive en la página para no perderse al recargar.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React, { useRef, useState } from "react";
import { getMutationErrorMessage } from "@nexia/shared";
import type { AppointmentClientChoice } from "@nexia/shared/hooks/scheduling/useAppointmentClient";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { NexiaSearchPicker } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    SESSION_EDITOR_CARD,
    SESSION_EDITOR_CHANGE_CLIENT,
    SESSION_EDITOR_CLIENT_BUTTON,
    SESSION_EDITOR_CLIENT_EMPTY,
    SESSION_EDITOR_CLIENT_TITLE,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_MUTED,
} from "./sessionEditorPresentation";

export const SessionClientPicker: React.FC<{
    choice: AppointmentClientChoice;
    /** card: todavía no hay cliente. inline: cambiar el que hay. */
    variant: "card" | "inline";
}> = ({ choice, variant }) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const isCard = variant === "card";

    const trigger = (
        <Button
            ref={buttonRef}
            type="button"
            variant={isCard ? "outline-primary" : "ghost-primary"}
            size="sm"
            className={isCard ? SESSION_EDITOR_CLIENT_BUTTON : SESSION_EDITOR_CHANGE_CLIENT}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
        >
            {isCard ? SESSION_EDITOR_COPY.chooseClient : SESSION_EDITOR_COPY.changeClient}
        </Button>
    );
    const picker = (
        <NexiaSearchPicker
            title={SESSION_EDITOR_COPY.chooseClient}
            options={choice.options}
            onSelect={choice.choose}
            searchPlaceholder={SESSION_EDITOR_COPY.clientSearch}
            emptyText={choice.isFiltered ? SESSION_EDITOR_COPY.clientNoMatch : SESSION_EDITOR_COPY.clientNone}
            open={isOpen}
            onOpenChange={setIsOpen}
            anchorRef={buttonRef}
            remote={{
                onSearch: choice.onSearch,
                isSearching: choice.isSearching,
                searchingText: SESSION_EDITOR_COPY.clientSearching,
                note: choice.hasMore ? SESSION_EDITOR_COPY.clientMore : null,
            }}
        />
    );

    if (!isCard) {
        return (
            <div>
                {trigger}
                {picker}
            </div>
        );
    }
    return (
        <section className={SESSION_EDITOR_CARD} aria-label={SESSION_EDITOR_COPY.chooseClient}>
            <NexiaGlassAccentRim />
            {choice.error ? <Alert variant="error">{getMutationErrorMessage(choice.error)}</Alert> : null}
            <div className={SESSION_EDITOR_CLIENT_EMPTY}>
                <div className="min-w-0">
                    <h2 className={SESSION_EDITOR_CLIENT_TITLE}>{SESSION_EDITOR_COPY.clientTitle}</h2>
                    <p className={SESSION_EDITOR_MUTED}>{SESSION_EDITOR_COPY.clientHint}</p>
                </div>
                {trigger}
            </div>
            {picker}
        </section>
    );
};
