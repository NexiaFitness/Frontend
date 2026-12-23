/**
 * OrgClientHistoryRow.tsx — Una línea de las listas de la ficha: el dato y, a la derecha, su nota.
 * Contexto: valoraciones, sesiones por delante e historial comparten la misma línea.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { ORG_CLIENT_HISTORY_META, ORG_CLIENT_HISTORY_ROW } from "./orgClientHistoryPresentation";

export const OrgClientHistoryRow: React.FC<{ children: React.ReactNode; note: string }> = ({ children, note }) => (
    <li className={ORG_CLIENT_HISTORY_ROW}>
        <span className="min-w-0">{children}</span>
        <span className={`${ORG_CLIENT_HISTORY_META} shrink-0`}>{note}</span>
    </li>
);
