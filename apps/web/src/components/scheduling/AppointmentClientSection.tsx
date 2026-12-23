/**
 * AppointmentClientSection.tsx — Con quién es la cita.
 * Contexto: en Nueva se elige; en Editar se enseña, porque el cliente de una cita no se cambia.
 * Notas de mantenimiento: la búsqueda la hace el servidor (useAppointmentClient). Un fallo se dice
 * aquí sin quitar el formulario ni lo que ya se haya escrito.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useRef, useState } from "react";
import { getMutationErrorMessage } from "@nexia/shared";
import type { AppointmentClient, AppointmentClientChoice } from "@nexia/shared/hooks/scheduling/useAppointmentClient";
import { ClientAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { NexiaSearchPicker } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AppointmentFieldError } from "./AppointmentFieldError";
import {
    APPOINTMENT_CARD,
    APPOINTMENT_CARD_TITLE,
    APPOINTMENT_CLIENT_NAME,
    APPOINTMENT_CLIENT_ROW,
    APPOINTMENT_CLIENT_TEXT,
    APPOINTMENT_COPY,
    APPOINTMENT_MUTED,
    APPOINTMENT_TOUCH_BUTTON,
    APPOINTMENT_WIDE_BUTTON,
} from "./appointmentFormPresentation";

const Who: React.FC<{ client: AppointmentClient; note?: string }> = ({ client, note }) => (
    <>
        <ClientAvatar clientId={client.id} nombre={client.nombre} apellidos={client.apellidos} />
        <div className={APPOINTMENT_CLIENT_TEXT}>
            <p className={APPOINTMENT_CLIENT_NAME}>{`${client.nombre} ${client.apellidos}`.trim()}</p>
            {note ? <p className={APPOINTMENT_MUTED}>{note}</p> : null}
        </div>
    </>
);

const Section: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <section className={APPOINTMENT_CARD} aria-label={APPOINTMENT_COPY.who}>
        <NexiaGlassAccentRim />
        <h2 className={APPOINTMENT_CARD_TITLE}>{APPOINTMENT_COPY.who}</h2>
        {children}
    </section>
);

export const AppointmentClientFixed: React.FC<{ client: AppointmentClient }> = ({ client }) => (
    <Section>
        <div className={APPOINTMENT_CLIENT_ROW}>
            <Who client={client} note={APPOINTMENT_COPY.clientFixed} />
        </div>
    </Section>
);

export const AppointmentClientPicker: React.FC<{ choice: AppointmentClientChoice; error?: string }> = ({
    choice,
    error,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const { client } = choice;
    return (
        <Section>
            {choice.linkNotice ? <Alert variant="warning">{choice.linkNotice}</Alert> : null}
            {choice.error ? <Alert variant="error">{getMutationErrorMessage(choice.error)}</Alert> : null}
            <div className={APPOINTMENT_CLIENT_ROW}>
                {client ? <Who client={client} /> : null}
                <Button
                    ref={buttonRef}
                    type="button"
                    variant={client ? "ghost-primary" : "outline-primary"}
                    size="sm"
                    className={client ? APPOINTMENT_TOUCH_BUTTON : APPOINTMENT_WIDE_BUTTON}
                    aria-haspopup="dialog"
                    aria-expanded={isOpen}
                    isLoading={choice.isLinkLoading}
                    disabled={choice.isLinkLoading}
                    onClick={() => setIsOpen((open) => !open)}
                >
                    {client ? APPOINTMENT_COPY.changeClient : APPOINTMENT_COPY.chooseClient}
                </Button>
            </div>
            <NexiaSearchPicker
                title={APPOINTMENT_COPY.chooseClient}
                options={choice.options}
                onSelect={choice.choose}
                searchPlaceholder={APPOINTMENT_COPY.clientSearch}
                emptyText={choice.isFiltered ? APPOINTMENT_COPY.clientNoMatch : APPOINTMENT_COPY.clientNone}
                open={isOpen}
                onOpenChange={setIsOpen}
                anchorRef={buttonRef}
                remote={{
                    onSearch: choice.onSearch,
                    isSearching: choice.isSearching,
                    searchingText: APPOINTMENT_COPY.clientSearching,
                    note: choice.hasMore ? APPOINTMENT_COPY.clientMore : null,
                }}
            />
            <AppointmentFieldError text={error} />
        </Section>
    );
};
