/**
 * ClientSettingsTab.tsx — Tab Settings del cliente
 *
 * Contexto:
 * - Configuración y acciones del cliente
 * - Edit profile, Delete client
 * - Zona de peligro (delete)
 *
 * Responsabilidades:
 * - Botón para editar cliente
 * - Botón para eliminar cliente (con confirmación usando DeleteClientModal)
 * - Mostrar metadata (created_at, updated_at)
 *
 * @author Frontend Team
 * @since v3.1.0
 */

import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { TYPOGRAPHY } from "@/utils/typography";
import { ClientServiceZone } from "@/components/clients/ClientServiceZone";

interface ClientSettingsTabProps {
    client: Client;
    onDelete: () => void;
}

export const ClientSettingsTab: React.FC<ClientSettingsTabProps> = ({
    client,
    onDelete,
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleEdit = () => {
        navigate(`/dashboard/clients/${client.id}/edit`, {
            state: returnToStateFromView(location),
        });
    };

    return (
        <div className="space-y-6">
            {/* General Settings */}
            <div className="rounded-lg border border-border bg-surface p-6">
                <h3 className={`${TYPOGRAPHY.sectionTitle} mb-4 text-center text-foreground lg:text-left`}>
                    Configuración General
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="mb-2 block text-center text-sm font-medium text-foreground lg:text-left">
                            Editar Perfil del Cliente
                        </label>
                        <p className="mb-3 text-center text-sm text-muted-foreground lg:text-left">
                            Modifica los datos personales, objetivos y métricas del cliente.
                        </p>
                        <div className="flex justify-center lg:justify-end pt-4">
                            <Button variant="primary" size="md" onClick={handleEdit}>
                                Editar Cliente
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Metadata */}
            <div className="rounded-lg border border-border bg-surface p-6">
                <h3 className={`${TYPOGRAPHY.sectionTitle} mb-4 text-center text-foreground lg:text-left`}>
                    Información del Sistema
                </h3>
                <div className="space-y-2 text-sm">
                    <InfoRow label="ID del cliente" value={client.id.toString()} />
                    <InfoRow label="Fecha de alta" value={client.fecha_alta} />
                    {client.created_at && (
                        <InfoRow
                            label="Creado el"
                            value={new Date(client.created_at).toLocaleString()}
                        />
                    )}
                    {client.updated_at && (
                        <InfoRow
                            label="Última actualización"
                            value={new Date(client.updated_at).toLocaleString()}
                        />
                    )}
                </div>
            </div>

            <ClientServiceZone client={client} onUnlink={onDelete} />
        </div>
    );
};

// ========================================
// HELPER COMPONENTS
// ========================================

interface InfoRowProps {
    label: string;
    value: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value }) => {
    return (
        <div className="flex justify-between border-b border-border py-2">
            <span className="text-muted-foreground">{label}:</span>
            <span className="font-medium text-foreground">{value}</span>
        </div>
    );
};