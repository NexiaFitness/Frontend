/**
 * ClientEdit.tsx — Página de edición de cliente
 *
 * Contexto:
 * - Permite editar datos personales, objetivos y métricas del cliente
 * - Usa ClientEditForm component
 * - Layout consistente con ClientDetail
 *
 * @author Frontend Team
 * @since v4.5.0
 */

import React from "react";
import { useScrollDashboardWhenReady } from "@/hooks/useScrollDashboardWhenReady";
import { useParams, useNavigate } from "react-router-dom";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { Alert } from "@/components/ui/feedback/Alert";
import { useGetClientQuery } from "@nexia/shared/api/clientsApi";
import { ClientEditForm } from "@/components/clients/forms/ClientEditForm";
import { ClientEquipmentSection } from "@/components/clients/ClientEquipmentSection";
import { Button } from "@/components/ui/buttons";
import { ClientServiceZone } from "@/components/clients/ClientServiceZone";
import { useClientServiceStatus } from "@/hooks/clients/useClientServiceStatus";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageTitle } from "@/components/dashboard/shared/PageTitle";
import { PLATFORM_ONBOARDING_PAGE_EYEBROW } from "@/components/ui/forms/platformFormPresentation";
export const ClientEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const clientId = parseInt(id || "0", 10);
    const clientIsLeft = useClientServiceStatus(clientId) === "left";

    const { data: client, isLoading, error } = useGetClientQuery(clientId, {
        skip: !id || isNaN(clientId),
    });

    useScrollDashboardWhenReady(!isLoading && !!client);

    // Validación de ID
    if (!id || isNaN(clientId)) {
        return (
            <div className="space-y-8">
                <Alert variant="error">ID de cliente inválido</Alert>
                <Button variant="outline" onClick={() => navigate("/dashboard/clients")}>
                    Volver a Clientes
                </Button>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-16">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    // Error state
    if (error || !client) {
        return (
            <div className="space-y-8">
                <Alert variant="error">
                    Error al cargar el cliente. Por favor, intenta nuevamente.
                </Alert>
                <Button variant="outline" onClick={() => navigate("/dashboard/clients")}>
                    Volver a Clientes
                </Button>
            </div>
        );
    }

    // Success handler
    const handleSuccess = () => {
        navigate(`/dashboard/clients/${clientId}`);
    };

    // Handler para desvincular cliente
    const handleUnlinkSuccess = () => {
        navigate("/dashboard/clients", { replace: true });
    };

    const breadcrumbItems = [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Clientes", path: "/dashboard/clients" },
        { label: `${client.nombre} ${client.apellidos}`, path: `/dashboard/clients/${clientId}` },
        { label: "Editar perfil", active: true },
    ];

    return (
        <div className="space-y-8 pb-8 pt-1">
            <div className="flex min-w-0 flex-col gap-4">
                <Breadcrumbs items={breadcrumbItems} />
                <p className={PLATFORM_ONBOARDING_PAGE_EYEBROW}>Onboarding · Cliente</p>
                <PageTitle
                    title="Editar perfil"
                    subtitle="Modifica los datos personales, métricas antropométricas, parámetros de entrenamiento y notas del cliente."
                />
            </div>

            {clientIsLeft ? null : (
                <>
                    <ClientEditForm client={client} onSuccess={handleSuccess} />
                    <ClientEquipmentSection clientId={clientId} />
                </>
            )}

            <ClientServiceZone client={client} onUnlink={handleUnlinkSuccess} />
        </div>
    );
};


