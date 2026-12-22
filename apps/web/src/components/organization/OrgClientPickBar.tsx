/**
 * OrgClientPickBar.tsx — Cuántos clientes hay elegidos y qué se hace con ellos.
 * Contexto: misma barra que la de comparar. Solo aparece mientras se elige, y acompaña al
 * bajar: en móvil la lista ocupa muchas pantallas.
 * @author Frontend Team
 * @since 9.1.0
 */

import React from "react";
import { Button } from "@/components/ui/buttons/Button";
import type { OrgClientPick } from "@/hooks/organization/useOrgClientPick";
import { ORG_PICK_CANCEL, ORG_TRANSFER_TITLE, pickAllLabel, pickedLabel } from "./orgClientTransferCopy";
import { ORG_COMPARE_ACTION, ORG_COMPARE_PICK_BAR } from "./orgComparePresentation";

const STICKY = "sticky top-2 z-20 rounded-lg bg-background shadow-lg";

interface OrgClientPickBarProps {
    pick: OrgClientPick;
    onMove: () => void;
}

export const OrgClientPickBar: React.FC<OrgClientPickBarProps> = ({ pick, onMove }) => (
    <div className={STICKY}>
        <div className={ORG_COMPARE_PICK_BAR}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="text-sm font-medium text-foreground" role="status">
                    {pickedLabel(pick.picked.size)}
                </p>
                {pick.total > 1 && !pick.complete ? (
                    <Button variant="ghost-primary" size="sm" className={ORG_COMPARE_ACTION} onClick={pick.pickAll}>
                        {pickAllLabel(pick.total)}
                    </Button>
                ) : null}
            </div>
            <div className="flex gap-2">
                <Button
                    variant="outline-primary"
                    size="sm"
                    className={ORG_COMPARE_ACTION}
                    disabled={pick.picked.size === 0}
                    onClick={onMove}
                >
                    {ORG_TRANSFER_TITLE}
                </Button>
                <Button variant="ghost" size="sm" className={ORG_COMPARE_ACTION} onClick={pick.cancel}>
                    {ORG_PICK_CANCEL}
                </Button>
            </div>
        </div>
    </div>
);
