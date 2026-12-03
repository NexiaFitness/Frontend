/**
 * OrgContextSelector.tsx — Selector de contexto para una cuenta profesional.
 * Contexto: F1-P5b. Un atleta no lo monta con datos: el hook no pide la lista.
 * Notas de mantenimiento: la barra lo coloca encima del menú.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React from "react";
import { OrgContextMenu } from "./OrgContextMenu";
import { useOrgContextSwitch } from "@/hooks/organization/useOrgContextSwitch";

export interface OrgContextSelectorProps {
    compact: boolean;
    onPinnedChange?: (pinned: boolean) => void;
    onSettled?: () => void;
}

export const OrgContextSelector: React.FC<OrgContextSelectorProps> = ({
    compact,
    onPinnedChange,
    onSettled,
}) => {
    const context = useOrgContextSwitch();
    if (!context.enabled) return null;
    return (
        <OrgContextMenu
            compact={compact}
            organizations={context.organizations}
            activeOrgId={context.activeOrgId}
            switching={context.switching}
            creating={context.creating}
            switchError={context.switchError}
            createError={context.createError}
            listError={context.listError}
            onEnter={context.enter}
            onCreate={context.create}
            onPrepareCreate={context.clearCreateError}
            onPinnedChange={onPinnedChange}
            onSettled={onSettled}
        />
    );
};
