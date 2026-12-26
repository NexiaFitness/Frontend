/**
 * ClientOverviewQueryError.tsx — Fallo de una petición del Resumen, con Reintentar.
 * Contexto: un error no se lee como dato vacío. Cada bloque reintenta solo su petición.
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { OVERVIEW_QUERY_ERROR, OVERVIEW_SECTION_SHELL } from "./clientOverviewPresentation";
import { cn } from "@/lib/utils";

export interface ClientOverviewQueryErrorProps {
    message: string;
    onRetry: () => void;
    testId?: string;
    compact?: boolean;
    className?: string;
}

export const ClientOverviewQueryError: React.FC<ClientOverviewQueryErrorProps> = ({
    message,
    onRetry,
    testId,
    compact = false,
    className,
}) => (
    <div
        role="alert"
        data-testid={testId}
        className={cn(
            compact
                ? "flex h-full min-h-[112px] flex-col justify-center gap-2 rounded-lg border border-destructive/30 bg-surface p-4"
                : cn(OVERVIEW_SECTION_SHELL, "space-y-3"),
            className,
        )}
    >
        <p className="text-sm text-destructive">{message}</p>
        <Button
            type="button"
            variant="ghost-primary"
            size="sm"
            className="min-h-touch w-fit"
            onClick={onRetry}
        >
            {OVERVIEW_QUERY_ERROR.retry}
        </Button>
    </div>
);
