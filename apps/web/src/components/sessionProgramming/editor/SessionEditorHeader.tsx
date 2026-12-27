/**
 * SessionEditorHeader.tsx — Quién, en qué plan y en qué semana; Volver a la derecha.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { ClientAvatar } from "@/components/ui/avatar";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import {
    SESSION_EDITOR_CONTEXT,
    SESSION_EDITOR_HEADER,
    SESSION_EDITOR_IDENTITY,
    SESSION_EDITOR_TITLE,
    SESSION_EDITOR_TITLE_NAME,
} from "./sessionEditorPresentation";

export interface SessionEditorHeaderProps {
    title: string;
    client: { id: number; nombre: string; apellidos: string } | null;
    /** Plan, bloque y semana. */
    contextLine: string;
    onBack: () => void;
    /** Acción junto a la identidad, p. ej. cambiar de cliente. */
    action?: React.ReactNode;
}

export const SessionEditorHeader: React.FC<SessionEditorHeaderProps> = ({
    title,
    client,
    contextLine,
    onBack,
    action,
}) => (
    <header className={SESSION_EDITOR_HEADER}>
        <div className={SESSION_EDITOR_IDENTITY}>
            {client ? (
                <ClientAvatar
                    clientId={client.id}
                    nombre={client.nombre}
                    apellidos={client.apellidos}
                    size="lg"
                />
            ) : null}
            <div className="min-w-0">
                <h1 className={SESSION_EDITOR_TITLE}>
                    {title}
                    {client ? (
                        <>
                            {", "}
                            <span className={SESSION_EDITOR_TITLE_NAME}>
                                {`${client.nombre} ${client.apellidos}`.trim()}
                            </span>
                        </>
                    ) : null}
                </h1>
                {contextLine ? <p className={SESSION_EDITOR_CONTEXT}>{contextLine}</p> : null}
                {action}
            </div>
        </div>
        <PlatformHeaderBackButton onClick={onBack} />
    </header>
);
