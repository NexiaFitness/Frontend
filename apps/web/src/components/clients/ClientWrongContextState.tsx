/**
 * ClientWrongContextState — 403 en ficha con oferta de cambiar de espacio.
 */

import React from "react";
import { useNavigate } from "react-router-dom";
import { useGetClientOpenContextsQuery } from "@nexia/shared/api/clientsApi";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { ScreenStateCard } from "@/components/ui/feedback/ScreenStateCard";
import {
    ScreenStateBackButton,
    ScreenStateHomeButton,
} from "@/components/ui/feedback/screenStateActions";
import { SCREEN_STATE_PAGE_CLASS } from "@/components/ui/feedback/screenStatePresentation";
import { Button } from "@/components/ui/buttons";
import { contextOptionLabel } from "@/components/organization/orgContextLabel";
import { useOrgContextSwitch } from "@/hooks/organization/useOrgContextSwitch";
import { CLIENT_WRONG_CONTEXT_COPY } from "./clientWrongContextPresentation";

export interface ClientWrongContextStateProps {
    clientId: number;
    fallbackPath?: string;
}

export const ClientWrongContextState: React.FC<ClientWrongContextStateProps> = ({
    clientId,
    fallbackPath = "/dashboard/clients",
}) => {
    const navigate = useNavigate();
    const { data: contexts, isLoading, isError } = useGetClientOpenContextsQuery(clientId);
    const { organizations, enter, switching } = useOrgContextSwitch();

    const options =
        contexts?.map((ctx) => {
            const full = organizations.find((o) => o.id === ctx.org_id);
            return { ctx, full, label: contextOptionLabel(ctx) };
        }) ?? [];

    const hasSwitch = options.length > 0;
    const body =
        isLoading || isError
            ? CLIENT_WRONG_CONTEXT_COPY.loadingContexts
            : hasSwitch
              ? CLIENT_WRONG_CONTEXT_COPY.bodyWithOptions
              : CLIENT_WRONG_CONTEXT_COPY.bodyNoOptions;

    const handleSwitch = async (orgId: number): Promise<void> => {
        const org = organizations.find((o) => o.id === orgId);
        if (org == null) return;
        const ok = await enter(org, `/dashboard/clients/${clientId}`);
        if (!ok) return;
    };

    return (
        <div className={SCREEN_STATE_PAGE_CLASS} data-testid="client-wrong-context-state">
            <ScreenStateCard
                title={CLIENT_WRONG_CONTEXT_COPY.title}
                body={body}
                role="status"
                aria-live="polite"
                actions={
                    <>
                        {isLoading ? (
                            <LoadingSpinner size="sm" />
                        ) : (
                            options.map(({ ctx, full, label }) =>
                                full != null ? (
                                    <Button
                                        key={ctx.org_id}
                                        type="button"
                                        variant="primary"
                                        className="min-h-11 w-full sm:w-auto"
                                        disabled={switching}
                                        onClick={() => void handleSwitch(ctx.org_id)}
                                    >
                                        {`${CLIENT_WRONG_CONTEXT_COPY.switchAction} · ${label}`}
                                    </Button>
                                ) : null,
                            )
                        )}
                        <ScreenStateHomeButton onHome={() => navigate("/dashboard")} />
                        <ScreenStateBackButton onBack={() => navigate(fallbackPath)} />
                    </>
                }
            />
        </div>
    );
};